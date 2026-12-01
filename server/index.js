import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import dns from 'node:dns';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';

// Fix for Windows DNS resolving SRV records for MongoDB Atlas
dns.setServers(['8.8.8.8', '1.1.1.1']);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import crypto from 'node:crypto';
import Product from './models/Product.js';
import Order from './models/Order.js';
import User from './models/User.js';
import Coupon from './models/Coupon.js';
import Ebook from './models/Ebook.js';
import Subscriber from './models/Subscriber.js';
import DownloadLog from './models/DownloadLog.js';
import TrafficVisit from './models/TrafficVisit.js';
import SiteConfig from './models/SiteConfig.js';
import AdminApiKey from './models/AdminApiKey.js';
import { streamGeneratedEbookPdf } from './services/ebookPdfService.js';
import {
  validateRealEmail,
  checkAndRecordOtpSendRate,
  issueEbookOtp,
  verifyEbookOtp,
  revokeEbookOtp,
  getCanonicalEmail
} from './services/emailSecurityService.js';
import {
  getClientIp,
  securityHeadersMiddleware,
  globalApiDosShield,
  createRouteRateLimiter,
  pdfConcurrencyGuard
} from './services/dosProtectionService.js';
import { v2 as cloudinary } from 'cloudinary';
import { 
  sendOrderNotification, 
  sendOrderStatusUpdate, 
  sendWelcomeNotification, 
  sendEmailVerificationOtp,
  sendEbookDownloadOtp,
  sendMarketingBroadcast,
  getNotificationLogs 
} from './services/notificationService.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Resolve real client IP behind Cloudflare & Render
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex');
const MONGODB_URI = process.env.MONGODB_URI;

const ALLOWED_CORS_ORIGINS = new Set([
  'https://ratufresh.me',
  'https://www.ratufresh.me',
  'https://my-web-xrr5.onrender.com'
]);

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const deleteTempFileSafe = (filePath) => {
  if (!filePath) return;
  try { fs.unlinkSync(filePath); } catch {}
};

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function isValidCoverUpload(file) {
  if (!file) return false;
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  return ALLOWED_IMAGE_EXTS.has(ext) && ALLOWED_IMAGE_MIMES.has(mime);
}

function isValidPdfUpload(file) {
  if (!file || !file.path) return false;
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  if (ext !== '.pdf' || (mime && mime !== 'application/pdf' && mime !== 'application/octet-stream')) {
    return false;
  }
  try {
    const fd = fs.openSync(file.path, 'r');
    const buf = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, buf, 0, 5, 0);
    fs.closeSync(fd);
    return bytesRead === 5 && buf.toString('utf8') === '%PDF-';
  } catch {
    return false;
  }
}

function isSafePublicHttpUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl));
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('169.254.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host === '0.0.0.0'
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

if (!MONGODB_URI) {
  console.warn('⚠️ WARNING: MONGODB_URI environment variable is not defined!');
}

// Configure Cloudinary if credentials provided
const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log(`☁️ Cloudinary CDN configured with Cloud: "${process.env.CLOUDINARY_CLOUD_NAME}"`);
} else {
  console.log('📁 Cloudinary credentials not detected yet. Using fast local storage (/uploads/) with auto-switch.');
}

// Hardened Security & Layer-7 DoS Protection Middleware
app.use(securityHeadersMiddleware);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // Same-origin / server / curl calls without Origin header
    if (
      ALLOWED_CORS_ORIGINS.has(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS policy'), false);
  },
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
  credentials: true
}));
app.use(cookieParser());
app.use(globalApiDosShield);
app.use(express.json({ limit: '150kb' })); // Prevent giant JSON memory-exhaustion bombs

// Ultra-fast 24/7 Keep-Alive & Health Ping Route for cron-job.org
app.get(['/ping', '/api/ping', '/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'RatuMart / RatuFresh API',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Helper function to set bank-grade HTTP-only session cookie
const setSessionCookie = (res, token) => {
  res.cookie('ratumart_session', token, {
    httpOnly: true, // Prevents XSS script attacks from stealing token
    secure: process.env.NODE_ENV === 'production', // Encrypted over HTTPS in production
    sameSite: 'lax', // CSRF protection
    maxAge: 90 * 24 * 60 * 60 * 1000 // 90 Days (3 Months) Persistent Session
  });
};

// Helper: Hash API key with SHA-256 (plain keys are never stored in DB)
const hashBotApiKey = (rawKey) => crypto.createHash('sha256').update(String(rawKey)).digest('hex');

// Brute-force guard for invalid rf_bot_ key attempts (10 bad tries / 15 min -> 15 min IP block)
const botKeyFailureMap = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, rec] of botKeyFailureMap) {
    if (now > (rec.lockedUntil || rec.resetAt || 0)) botKeyFailureMap.delete(k);
  }
}, 5 * 60 * 1000).unref();

// Shared Admin Resolver: supports Human Admin HttpOnly JWT Cookie OR Bot API Key (Authorization: Bearer rf_bot_... / X-API-Key)
async function resolveAdminCaller(req) {
  const bearerHeader = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7).trim()
    : '';
  const xApiKey = typeof req.headers['x-api-key'] === 'string' ? req.headers['x-api-key'].trim() : '';
  const token = xApiKey || bearerHeader || req.cookies?.ratumart_session || '';

  if (!token) return { ok: false, status: 401, message: 'Admin authentication required. Please sign in.' };

  // 1. Check Bot Admin API Key (rf_bot_<64 hex chars>)
  if (token.startsWith('rf_bot_')) {
    const ip = getClientIp(req);
    const now = Date.now();
    const failRec = botKeyFailureMap.get(ip);
    if (failRec?.lockedUntil && now < failRec.lockedUntil) {
      return { ok: false, status: 429, message: 'Too many invalid API key attempts. Try again in 15 minutes.' };
    }

    if (!/^rf_bot_[a-f0-9]{64}$/i.test(token) || mongoose.connection.readyState !== 1) {
      const nextCount = (failRec && now < failRec.resetAt ? failRec.count : 0) + 1;
      botKeyFailureMap.set(ip, {
        count: nextCount,
        resetAt: now + 15 * 60 * 1000,
        lockedUntil: nextCount >= 10 ? now + 15 * 60 * 1000 : 0
      });
      return { ok: false, status: 401, message: 'Invalid Bot API Key.' };
    }

    const keyHash = hashBotApiKey(token);
    const keyDoc = await AdminApiKey.findOne({ keyHash, revoked: { $ne: true } });
    if (!keyDoc) {
      const nextCount = (failRec && now < failRec.resetAt ? failRec.count : 0) + 1;
      botKeyFailureMap.set(ip, {
        count: nextCount,
        resetAt: now + 15 * 60 * 1000,
        lockedUntil: nextCount >= 10 ? now + 15 * 60 * 1000 : 0
      });
      return { ok: false, status: 401, message: 'Invalid or revoked Bot API Key.' };
    }

    botKeyFailureMap.delete(ip);
    // Update last-used telemetry asynchronously without slowing down bot call
    AdminApiKey.findByIdAndUpdate(keyDoc._id, {
      $set: { lastUsedAt: new Date(), lastUsedIp: String(ip).slice(0, 64) },
      $inc: { usageCount: 1 }
    }).catch(() => {});

    return {
      ok: true,
      admin: {
        id: keyDoc._id.toString(),
        email: keyDoc.createdBy || 'admin@ratumart.com',
        role: 'admin',
        isBotKey: true,
        keyName: keyDoc.name,
        keyPrefix: keyDoc.keyPrefix
      }
    };
  }

  // 2. Check Human Admin Session JWT
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || decoded.role !== 'admin') {
      return { ok: false, status: 403, message: 'Forbidden: Admin privileges required.' };
    }
    return { ok: true, admin: { ...decoded, isBotKey: false } };
  } catch {
    return { ok: false, status: 401, message: 'Invalid or expired session. Please log in again.' };
  }
}

// Security Middleware: Protect Admin endpoints (allows Password Admin Session OR valid Bot API Key)
const requireAdmin = async (req, res, next) => {
  try {
    const auth = await resolveAdminCaller(req);
    if (!auth.ok) {
      return res.status(auth.status).json({ success: false, message: auth.message });
    }
    req.admin = auth.admin;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Authentication check failed.' });
  }
};

// Strict Privilege Separation: Only password-logged-in Human Admin can create, view, or delete Bot API keys!
const requireHumanAdmin = async (req, res, next) => {
  try {
    const auth = await resolveAdminCaller(req);
    if (!auth.ok) {
      return res.status(auth.status).json({ success: false, message: auth.message });
    }
    if (auth.admin.isBotKey) {
      return res.status(403).json({
        success: false,
        message: 'Security rule: Bot API keys cannot view, create, or delete other API keys. Sign in to Admin Panel directly.'
      });
    }
    req.admin = auth.admin;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Human Admin authentication required.' });
  }
};

// Rate Limiter for OTP & Auth endpoints (uses anti-spoofing getClientIp)
const rateLimitMap = new Map();
const rateLimiter = (limit = 15, windowMs = 60 * 1000) => (req, res, next) => {
  const ip = getClientIp(req);
  const now = Date.now();
  const record = rateLimitMap.get(ip) || { count: 0, resetAt: now + windowMs };

  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + windowMs;
  }

  record.count++;
  rateLimitMap.set(ip, record);

  if (record.count > limit) {
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please wait a minute and try again.'
    });
  }

  next();
};

// Uploads & Protected Private PDF Directories
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
const privatePdfDir = path.join(__dirname, 'private_pdfs');
if (!fs.existsSync(privatePdfDir)) {
  fs.mkdirSync(privatePdfDir, { recursive: true });
}

// Block direct access to PDFs and active-script/HTML/SVG files under /uploads — safe raster images only!
app.use('/uploads', (req, res, next) => {
  const lp = req.path.toLowerCase();
  if (
    lp.endsWith('.pdf') ||
    lp.endsWith('.html') ||
    lp.endsWith('.htm') ||
    lp.endsWith('.svg') ||
    lp.endsWith('.js') ||
    lp.endsWith('.mjs') ||
    lp.endsWith('.xml') ||
    lp.endsWith('.xhtml')
  ) {
    return res.status(403).json({ success: false, message: 'Direct access to this file type is disabled.' });
  }
  res.setHeader('Content-Security-Policy', "default-src 'none'");
  next();
}, express.static(uploadsDir));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `asset_${Date.now()}_${cleanName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }
});

// ================= CONNECT TO MONGODB ================= //

async function connectDB() {
  try {
    console.log('Connecting to MongoDB Atlas Database...');
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 15000
    });
    console.log(`✅ CONNECTED TO MONGODB ATLAS: ${mongoose.connection.name}`);
    await seedInitialData();
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
  }
}

// Seed initial inventory for Kids, Men, Women & default Admin if empty
async function seedInitialData() {
  try {
    const prodCount = await Product.countDocuments();
    if (prodCount === 0) {
      console.log('Seeding initial clothes inventory in MongoDB (Kids, Men, Women)...');
      await Product.insertMany([
        // 1. Kids Wear
        {
          name: "Boys 3-Piece Festive Royal Blazer, Waistcoat & Trouser Suit Set",
          brand: "Little Gentleman",
          category: "kids",
          audience: "kids",
          price: 1199,
          originalPrice: 3299,
          discount: 63,
          rating: 4.8,
          ratingCount: 890,
          assured: true,
          tag: "Kids Party Bestseller",
          image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=700&auto=format&fit=crop&q=80",
          images: [
            "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=700&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=700&auto=format&fit=crop&q=80"
          ],
          sizes: ["2-3 Yrs", "4-5 Yrs", "6-7 Yrs", "8-9 Yrs", "10-12 Yrs"],
          colors: ["Midnight Blue", "Classic Black", "Wine Royal"],
          fabric: "Premium Poly-Viscose Suiting Fabric with Satin Lapel",
          fit: "Tailored Smart Fit for Boys",
          washCare: "Dry Clean Only",
          stockLeft: 15,
          deliveryDays: "Tomorrow, 2:00 PM",
          description: "Royal 3-piece tailored suit set for boys, ideal for birthdays, weddings, and festive occasions."
        },
        {
          name: "Girls Princess Sparkle Sequin Tiered Birthday Party Frock Gown",
          brand: "Tiny Diva Couture",
          category: "kids",
          audience: "kids",
          price: 849,
          originalPrice: 2499,
          discount: 66,
          rating: 4.7,
          ratingCount: 960,
          assured: true,
          tag: "Girls Birthday Gown",
          image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=700&auto=format&fit=crop&q=80",
          images: [
            "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=700&auto=format&fit=crop&q=80"
          ],
          sizes: ["1-2 Yrs", "2-3 Yrs", "4-5 Yrs", "6-7 Yrs", "8-9 Yrs"],
          colors: ["Lavender Shimmer", "Baby Pink", "Sky Blue"],
          fabric: "Soft Fluffy Tulle Net with 100% Cotton Scratch-Free Inner Lining",
          fit: "Flared Princess Gown",
          washCare: "Gentle Hand Wash Cold",
          stockLeft: 22,
          deliveryDays: "Tomorrow, 4:00 PM",
          description: "Princess party frock for girls crafted with 100% scratch-free pure cotton inner lining."
        },
        {
          name: "Boys Traditional Silk Kurta & Dhoti Pant Festive Set",
          brand: "Ratu Little Royals",
          category: "kids",
          audience: "kids",
          price: 699,
          originalPrice: 1899,
          discount: 63,
          rating: 4.6,
          ratingCount: 540,
          assured: true,
          tag: "Festive Kids Pick",
          image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=700&auto=format&fit=crop&q=80",
          images: ["https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=700&auto=format&fit=crop&q=80"],
          sizes: ["1-2 Yrs", "3-4 Yrs", "5-6 Yrs", "7-8 Yrs"],
          colors: ["Haldi Yellow", "Peacock Green", "Ruby Red"],
          fabric: "Pure Art Silk with Soft Cotton Lining",
          fit: "Comfortable Festive Dhoti Fit",
          washCare: "Gentle Machine Wash",
          stockLeft: 18,
          deliveryDays: "Delivery in 2 Days",
          description: "Comfortable traditional art silk kurta dhoti set for boys, perfect for festivals and puja ceremonies."
        },

        // 2. Men's Fashion
        {
          name: "Men Slim Fit Washed Pure Denim Biker Jacket",
          brand: "RoadRider Urban",
          category: "men",
          audience: "men",
          price: 1299,
          originalPrice: 3499,
          discount: 62,
          rating: 4.5,
          ratingCount: 2190,
          assured: true,
          tag: "Bestseller Men's Denim",
          image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700&auto=format&fit=crop&q=80",
          images: [
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=700&auto=format&fit=crop&q=80"
          ],
          sizes: ["S", "M", "L", "XL", "XXL"],
          colors: ["Vintage Blue", "Charcoal Black", "Washed Grey"],
          fabric: "100% Heavyweight Cotton Denim (12.5 oz)",
          fit: "Regular Slim Fit",
          washCare: "Machine Wash Cold inside out",
          stockLeft: 14,
          deliveryDays: "Tomorrow, 6:00 PM",
          description: "Rugged denim biker jacket for men featuring heavyweight premium cotton."
        },
        {
          name: "Men's Luxury Jacquard Silk Kurta with Churidar Pyjama Set",
          brand: "Manyavar Elegance",
          category: "men",
          audience: "men",
          price: 1699,
          originalPrice: 4499,
          discount: 62,
          rating: 4.6,
          ratingCount: 1845,
          assured: true,
          tag: "Festive Wedding Special",
          image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=700&auto=format&fit=crop&q=80",
          images: ["https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=700&auto=format&fit=crop&q=80"],
          sizes: ["38 (S)", "40 (M)", "42 (L)", "44 (XL)", "46 (XXL)"],
          colors: ["Cream Gold", "Wine Red", "Navy Sapphire"],
          fabric: "Rich Silk Blend Jacquard Weave",
          fit: "Straight Classic Fit with Mandarin Collar",
          washCare: "Dry Clean Only",
          stockLeft: 12,
          deliveryDays: "Tomorrow, 1:00 PM",
          description: "Regal self-embossed floral Jacquard kurta set for men designed for traditional ceremonies."
        },
        {
          name: "Men Regular Fit Pure Linen Breathable Casual Shirt",
          brand: "Allen Solly Casuals",
          category: "men",
          audience: "men",
          price: 799,
          originalPrice: 2299,
          discount: 65,
          rating: 4.4,
          ratingCount: 3410,
          assured: true,
          tag: "Daily Wear Shirt",
          image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700&auto=format&fit=crop&q=80",
          images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700&auto=format&fit=crop&q=80"],
          sizes: ["38 (S)", "40 (M)", "42 (L)", "44 (XL)"],
          colors: ["Crisp White", "Pastel Sky Blue", "Olive Sage", "Dusty Pink"],
          fabric: "100% Breathable Organic Linen-Cotton Weave",
          fit: "Modern Regular Fit with Curved Hem",
          washCare: "Machine Wash Warm",
          stockLeft: 28,
          deliveryDays: "Tomorrow, 11:00 AM",
          description: "Breathable pure linen-cotton casual shirt designed for all-day comfort and office wear."
        },

        // 3. Women's Fashion
        {
          name: "Royal Banarasi Silk Embroidered Zari Saree with Blouse Piece",
          brand: "Ratu Heritage",
          category: "women-ethnic",
          audience: "women",
          price: 1499,
          originalPrice: 4999,
          discount: 70,
          rating: 4.7,
          ratingCount: 3840,
          assured: true,
          tag: "Women's Ethnic #1",
          image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700&auto=format&fit=crop&q=80",
          images: [
            "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=700&auto=format&fit=crop&q=80"
          ],
          sizes: ["Free Size (5.5m + 0.8m Blouse)"],
          colors: ["Deep Maroon", "Royal Emerald", "Peacock Blue"],
          fabric: "Pure Banarasi Art Silk with Woven Jacquard Gold Border",
          fit: "Traditional Draped Fit",
          washCare: "Dry Clean Preferred",
          stockLeft: 9,
          deliveryDays: "Tomorrow, 3:00 PM",
          description: "Exquisite Banarasi silk saree featuring heavy gold Zari woven borders for weddings and festivities."
        },
        {
          name: "Embroidered Anarkali Kurta, Pant & Dupatta 3-Piece Festive Set",
          brand: "Biba Couture",
          category: "women-ethnic",
          audience: "women",
          price: 1899,
          originalPrice: 5999,
          discount: 68,
          rating: 4.8,
          ratingCount: 4210,
          assured: true,
          tag: "Top Rated Kurti Set",
          image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=700&auto=format&fit=crop&q=80",
          images: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=700&auto=format&fit=crop&q=80"],
          sizes: ["XS", "S", "M", "L", "XL", "XXL"],
          colors: ["Rani Pink", "Mustard Yellow", "Powder Blue"],
          fabric: "Chanderi Cotton Silk with Organza Gota Patti Dupatta",
          fit: "Flared Anarkali Silhouette",
          washCare: "Gentle Hand Wash",
          stockLeft: 7,
          deliveryDays: "Tomorrow, 12:00 PM",
          description: "Handcrafted mirror-work Anarkali 3-piece ensemble paired with a scalloped organza dupatta."
        },
        {
          name: "Women Heavily Embroidered Velvet Bridal Lehenga Choli Set",
          brand: "Ratu Royal Bride",
          category: "festive",
          audience: "women",
          price: 3499,
          originalPrice: 12999,
          discount: 73,
          rating: 4.9,
          ratingCount: 1420,
          assured: true,
          tag: "Bridal Lehenga Steal",
          image: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=700&auto=format&fit=crop&q=80",
          images: ["https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=700&auto=format&fit=crop&q=80"],
          sizes: ["Semi-Stitched (Up to 44 Bust)"],
          colors: ["Deep Crimson Red", "Emerald Royalty", "Plum Velvet"],
          fabric: "Micro Velvet with Dori, Zari, and Sequence Hand Embroidery",
          fit: "Semi-Stitched with 3.8 Meter Flared Can-Can Included",
          washCare: "Specialist Dry Clean Only",
          stockLeft: 4,
          deliveryDays: "Delivery in 3 Days",
          description: "Heavy wedding bridal lehenga set with intricate gold threadwork and double dupatta."
        },
        {
          name: "Women French Floral Print Chiffon A-Line Maxi Dress",
          brand: "Zara Chic Studio",
          category: "women-western",
          audience: "women",
          price: 999,
          originalPrice: 2899,
          discount: 65,
          rating: 4.5,
          ratingCount: 1540,
          assured: true,
          tag: "Western Wear Dress",
          image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=700&auto=format&fit=crop&q=80",
          images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=700&auto=format&fit=crop&q=80"],
          sizes: ["XS", "S", "M", "L", "XL"],
          colors: ["Blush Floral", "Sage Green Floral", "Sky Blue"],
          fabric: "Breathable Georgette Chiffon with Soft Viscose Inner Lining",
          fit: "Tiered A-Line with Elasticated Smocked Waist",
          washCare: "Machine Wash Delicate",
          stockLeft: 19,
          deliveryDays: "Tomorrow, 5:00 PM",
          description: "Chic French floral print chiffon maxi dress featuring an elasticated smocked waist."
        }
      ]);
      console.log('✅ Initial clothes inventory seeded in MongoDB!');
    }

    // Seed default coupons in MongoDB
    const coupCount = await Coupon.countDocuments();
    if (coupCount === 0) {
      await Coupon.insertMany([
        { code: 'RATU50', type: 'percent', value: 50, maxDiscount: 500, minOrder: 999, description: 'Flat 50% Off up to ₹500 on all fashion items' },
        { code: 'FIRSTORDER', type: 'flat', value: 150, minOrder: 499, description: 'Flat ₹150 Off + FREE Express Delivery on first purchase' },
        { code: 'FESTIVE100', type: 'flat', value: 100, minOrder: 799, description: 'Instant ₹100 Flat discount on festive wear' }
      ]);
    }

    // Seed / Update Admin User with password 'localmart1234'
    const adminEmail = 'admin@ratumart.com';
    let adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      await User.create({
        name: 'Ratu Store Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'localmart1234',
        phone: '+91 9955054109',
        role: 'admin',
        address: {
          name: 'RatuMart Admin',
          phone: '+91 9955054109',
          street: 'Dandai Phutaltoli, Ratu',
          city: 'Ranchi',
          state: 'Jharkhand',
          pincode: '835222'
        }
      });
      console.log('✅ Default Admin User created in MongoDB.');
    } else {
      if (adminUser.role !== 'admin') {
        adminUser.role = 'admin';
        await adminUser.save();
      }
      console.log('✅ Admin User account verified in MongoDB.');
    }

    console.log('ℹ️ eBook auto-seeding disabled — keeping real MongoDB catalog only.');

  } catch (err) {
    console.error('Seeding error:', err.message);
  }
}

// Connect to MongoDB
connectDB();

// In-memory OTP storage for registration confirmation (keyed by lowercase email)
const emailOtpStore = new Map();
const adminLoginFailureMap = new Map();

const legacyAuthVerifyLimiter = createRouteRateLimiter({
  max: 6,
  windowMs: 5 * 60 * 1000,
  bucket: 'legacy_auth_otp_verify',
  message: 'Too many verification attempts. Please wait 5 minutes.'
});

const adminPasswordLoginLimiter = createRouteRateLimiter({
  max: 10,
  windowMs: 15 * 60 * 1000,
  bucket: 'auth_login_attempts',
  message: 'Too many login attempts from your network. Please try again in 15 minutes.'
});

function verifyLegacyOtpEntry(cleanEmail, expectedType, rawCode) {
  const rec = emailOtpStore.get(cleanEmail);
  if (!rec || (expectedType && rec.type !== expectedType)) {
    return { valid: false, message: 'No active verification code found or it has expired. Please request a new code.' };
  }
  if (Date.now() > rec.expiresAt) {
    emailOtpStore.delete(cleanEmail);
    return { valid: false, message: 'Verification code has expired. Please request a new code.' };
  }
  const cleanCode = typeof rawCode === 'string' ? rawCode.trim() : '';
  const codeMatch =
    cleanCode.length === rec.code.length &&
    crypto.timingSafeEqual(Buffer.from(rec.code, 'utf8'), Buffer.from(cleanCode, 'utf8'));
  if (!codeMatch) {
    rec.attempts = (rec.attempts || 0) + 1;
    if (rec.attempts >= 3) {
      emailOtpStore.delete(cleanEmail);
      return { valid: false, message: 'Too many incorrect code attempts. Please request a new verification code.' };
    }
    return { valid: false, message: `Incorrect verification code. ${3 - rec.attempts} attempt(s) remaining.` };
  }
  emailOtpStore.delete(cleanEmail);
  return { valid: true, stored: rec };
}

// Store Location Center: Dandai Phutaltoli, Ratu, Ranchi - 835222
const STORE_COORDS = {
  lat: 23.414532,
  lng: 85.216414,
  name: "Dandai Phutaltoli, Ratu, Ranchi",
  pincode: "835222",
  maxRadiusKm: 5.0
};

function calcHaversineDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // Earth radius in KM
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
    Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Exact Sateek Reverse-Geocode & Live Location Verification Endpoint
app.get('/api/location/reverse-geocode', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ success: false, message: 'Invalid GPS coordinates provided.' });
    }

    const distanceKm = Math.round(calcHaversineDistanceKm(STORE_COORDS.lat, STORE_COORDS.lng, lat, lng) * 10) / 10;
    const isDeliverable = distanceKm <= STORE_COORDS.maxRadiusKm;

    let locationDetails = {
      area: '',
      town: 'Ratu',
      city: 'Ranchi',
      state: 'Jharkhand',
      pincode: '835222',
      formatted: ''
    };

    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'RatuMart-Geo/1.0 (support@ratumart.com)',
            'Accept-Language': 'en'
          },
          signal: AbortSignal.timeout(4500)
        }
      );

      if (geoRes.ok) {
        const data = await geoRes.json();
        const addr = data.address || {};
        
        const area = addr.suburb || addr.neighbourhood || addr.village || addr.residential || addr.road || addr.county || 'Ratu Area';
        const town = addr.town || addr.city_district || addr.county || 'Ratu';
        const city = addr.city || addr.state_district || 'Ranchi';
        const rawPin = addr.postcode || '835222';
        const cleanPin = rawPin.replace(/\D/g, '').slice(0, 6) || '835222';
        const state = addr.state || 'Jharkhand';

        locationDetails = {
          area,
          town,
          city: city.includes('Ranchi') ? 'Ranchi' : city,
          state,
          pincode: cleanPin,
          formatted: `${area}, ${town}, ${city} - ${cleanPin}`
        };
      }
    } catch (geoErr) {
      console.warn('Reverse Geocoding Notice:', geoErr.message);
      locationDetails.formatted = distanceKm <= 5.0 ? 'Dandai Phutaltoli, Ratu, Ranchi - 835222' : 'Outside 5 KM Delivery Zone';
    }

    return res.json({
      success: true,
      lat,
      lng,
      distanceKm,
      isDeliverable,
      maxRadiusKm: STORE_COORDS.maxRadiusKm,
      storeName: STORE_COORDS.name,
      address: locationDetails
    });
  } catch (err) {
    console.error('Reverse Geocode Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to reverse geocode location.' });
  }
});

// ================= PASSWORDLESS OTP LOGIN & GEOFENCE AUTH ROUTES ================= //

// A. Request Login OTP (by Phone Number OR Email — strictly disabled for Admin accounts)
app.post('/api/auth/login-otp-request', rateLimiter(6, 60000), async (req, res) => {
  try {
    const { identifier } = req.body || {};
    if (typeof identifier !== 'string' || !identifier.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter your Mobile Number or Email Address.' });
    }

    const cleanInput = identifier.trim();
    let user;

    if (cleanInput.includes('@')) {
      user = await User.findOne({ email: cleanInput.toLowerCase() });
    } else {
      const phoneDigits = cleanInput.replace(/\D/g, '').slice(-10);
      if (phoneDigits.length < 10) {
        return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number or email.' });
      }
      user = await User.findOne({ phone: new RegExp(escapeRegex(phoneDigits) + '$') });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        notFound: true,
        message: 'No account found with this Phone/Email. Please create a new account.'
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin accounts require password sign-in.'
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    emailOtpStore.set(user.email, {
      code,
      userId: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      type: 'LOGIN',
      attempts: 0,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    try {
      await sendEmailVerificationOtp({ email: user.email, name: user.name, code });
    } catch (e) {
      console.warn('⚠️ Login OTP email send error:', e.message);
    }

    const maskedEmail = user.email.replace(/(.{2})(.*)(?=@)/, (_, g1, g2) => g1 + '*'.repeat(Math.max(1, g2.length)));

    res.json({
      success: true,
      maskedEmail,
      message: `Verification code sent to your registered email (${maskedEmail}).`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// B. Verify Login OTP
app.post('/api/auth/login-otp-verify', legacyAuthVerifyLimiter, async (req, res) => {
  try {
    const { email, code } = req.body || {};
    if (typeof email !== 'string' || typeof code !== 'string' || !email.trim() || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide Email and 6-digit verification code.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const check = verifyLegacyOtpEntry(cleanEmail, 'LOGIN', code);
    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'User not permitted for OTP login.' });
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '90d' });
    setSessionCookie(res, token);

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({
      success: true,
      message: `Welcome back, ${user.name}! 🎉`,
      token,
      user: safeUser
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// C. Request Register OTP with Address and 5 KM Geofence Check
app.post('/api/auth/register-otp-request', async (req, res) => {
  try {
    const { name, email, phone, address, location } = req.body;
    if (!name || !email || !phone || !address) {
      return res.status(400).json({ success: false, message: 'Please fill all required personal and delivery details.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const phoneDigits = phone.replace(/\D/g, '').slice(-10);

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'An account is already registered with this email. Please sign in.' });
    }

    const existingPhone = await User.findOne({ phone: new RegExp(phoneDigits + '$') });
    if (existingPhone) {
      return res.status(400).json({ success: false, message: 'An account is already registered with this mobile number. Please sign in.' });
    }

    // 5 KM Geofence Check
    let distanceKm = 0;
    if (location && location.lat && location.lng) {
      distanceKm = calcHaversineDistanceKm(STORE_COORDS.lat, STORE_COORDS.lng, location.lat, location.lng);
      if (distanceKm > STORE_COORDS.maxRadiusKm) {
        return res.status(400).json({
          success: false,
          distanceKm,
          message: `Delivery Unavailable: We strictly deliver within a 5.0 KM radius of Ratu, Ranchi. Your location is ${distanceKm} KM away.`
        });
      }
    }

    const code = String(crypto.randomInt(100000, 1000000));
    emailOtpStore.set(cleanEmail, {
      code,
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      address: {
        ...address,
        lat: location?.lat || STORE_COORDS.lat,
        lng: location?.lng || STORE_COORDS.lng,
        distanceKm
      },
      type: 'REGISTER',
      attempts: 0,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    try {
      await sendEmailVerificationOtp({ email: cleanEmail, name: name.trim(), code });
    } catch (e) {
      console.warn('⚠️ Register OTP email send error:', e.message);
    }

    res.json({
      success: true,
      distanceKm,
      message: `Verification code sent to ${cleanEmail}.`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// D. Verify Register OTP & Create Account
app.post('/api/auth/register-otp-verify', legacyAuthVerifyLimiter, async (req, res) => {
  try {
    const { email, code } = req.body || {};
    if (typeof email !== 'string' || typeof code !== 'string' || !email.trim() || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter Email and 6-digit confirmation code.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const check = verifyLegacyOtpEntry(cleanEmail, 'REGISTER', code);
    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }
    const stored = check.stored;

    const user = await User.create({
      name: stored.name,
      email: stored.email,
      phone: stored.phone,
      password: '',
      address: stored.address,
      addresses: stored.address ? [stored.address] : [],
      activeAddressIndex: 0
    });

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '90d' });
    setSessionCookie(res, token);

    try {
      await sendWelcomeNotification(user);
    } catch {}

    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(201).json({
      success: true,
      message: `Account created successfully! Welcome, ${user.name}! 🎉`,
      token,
      user: safeUser
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ================= EMAIL AUTHENTICATION ROUTES ================= //

// 1. Send 6-Digit Email Confirmation Code
app.post('/api/auth/send-otp', rateLimiter(6, 60000), async (req, res) => {
  try {
    const { name, email, phone } = req.body || {};
    if (typeof name !== 'string' || typeof email !== 'string' || typeof phone !== 'string' || !name.trim() || !email.trim() || !phone.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide Full Name, Email Address, and Mobile Number.' 
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ 
        success: false, 
        message: 'This email is already registered! Please login directly.' 
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    emailOtpStore.set(cleanEmail, {
      code,
      name: name.trim(),
      phone: phone.trim(),
      attempts: 0,
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
    });

    // Send confirmation email via Resend
    try {
      await sendEmailVerificationOtp({ email: cleanEmail, name: name.trim(), code });
    } catch (err) {
      console.warn('⚠️ OTP Email delivery notice:', err.message);
    }

    res.json({
      success: true,
      message: `Confirmation code sent to ${cleanEmail}. Please check your inbox.`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Verify Confirmation Code & Create New Account (Passwordless)
app.post('/api/auth/verify-otp', legacyAuthVerifyLimiter, async (req, res) => {
  try {
    const { email, code, name, phone } = req.body || {};
    if (typeof email !== 'string' || typeof code !== 'string' || !email.trim() || !code.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide Email and the 6-digit confirmation code.' 
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const check = verifyLegacyOtpEntry(cleanEmail, null, code);
    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }
    const stored = check.stored;

    // Create user without password
    const user = await User.create({
      name: stored.name || (typeof name === 'string' ? name : 'Shopper'),
      email: cleanEmail,
      phone: stored.phone || (typeof phone === 'string' ? phone : ''),
      password: '',
      address: null
    });

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '90d' });

    // Send Welcome Notification
    try {
      await sendWelcomeNotification(user);
    } catch (notifErr) {
      console.warn('Welcome notification error:', notifErr.message);
    }

    // Set persistent secure HTTP-Only session cookie
    setSessionCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account verified and created successfully! 🎉',
      token,
      user
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Save User Delivery Address (Authenticated owner or admin only)
app.post('/api/auth/save-address', async (req, res) => {
  try {
    const token = req.cookies?.ratumart_session || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const { email, address } = req.body || {};
    if (typeof email !== 'string' || !address || typeof address !== 'object') {
      return res.status(400).json({ success: false, message: 'Missing email or address details.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (decoded.role !== 'admin' && String(decoded.email || '').toLowerCase() !== cleanEmail) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot modify another account address.' });
    }

    const user = await User.findOneAndUpdate(
      { email: cleanEmail },
      { address },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({
      success: true,
      message: 'Delivery address saved successfully! 🏠',
      address: user.address,
      user
    });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired session.' });
  }
});

// 4. Register with Email (Fallback direct endpoint)
app.post('/api/auth/register', rateLimiter(10, 60000), async (req, res) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (typeof name !== 'string' || typeof email !== 'string' || typeof phone !== 'string' || !name.trim() || !email.trim() || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide Full Name, Email, and Mobile Number.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'admin@ratufresh.me' || cleanEmail === 'admin@ratumart.com') {
      return res.status(403).json({ success: false, message: 'Reserved system email.' });
    }
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'This email is already registered! Please login.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: typeof password === 'string' ? password : '',
      phone: phone.trim(),
      role: 'customer',
      address: null
    });

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '90d' });

    // Set persistent session cookie
    setSessionCookie(res, token);

    try {
      await sendWelcomeNotification(user);
    } catch (notifErr) {
      console.warn('Welcome notification error:', notifErr.message);
    }

    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: safeUser
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. Login with Email + Password (Strictly Password-Only for Admin; Brute-Force Protected)
app.post('/api/auth/login', adminPasswordLoginLimiter, async (req, res) => {
  try {
    const { email, password, code } = req.body || {};
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter your email address.' });
    }

    let cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'admin@ratufresh.me') {
      cleanEmail = 'admin@ratumart.com';
    }

    // Check per-account brute-force lock
    const now = Date.now();
    const failRec = adminLoginFailureMap.get(cleanEmail);
    if (failRec?.lockedUntil && now < failRec.lockedUntil) {
      const waitMin = Math.max(1, Math.ceil((failRec.lockedUntil - now) / 60000));
      return res.status(429).json({
        success: false,
        message: `Too many wrong password attempts. Account temporarily locked for ${waitMin} minute(s).`
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please check and try again.' });
    }

    // Strict Security: Admin accounts MUST sign in via verified password only (zero OTP bypass!)
    if (user.role === 'admin' && (typeof password !== 'string' || !password)) {
      return res.status(401).json({ success: false, message: 'Admin password is required.' });
    }

    if (typeof password === 'string' && password.length > 0) {
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        const nextCount = (failRec && now - failRec.lastAt < 15 * 60 * 1000 ? failRec.count : 0) + 1;
        adminLoginFailureMap.set(cleanEmail, {
          count: nextCount,
          lastAt: now,
          lockedUntil: nextCount >= 8 ? now + 15 * 60 * 1000 : 0
        });
        return res.status(401).json({ success: false, message: 'Invalid password. Please check and try again.' });
      }
      adminLoginFailureMap.delete(cleanEmail);
    } else if (typeof code === 'string' && code.length > 0) {
      const check = verifyLegacyOtpEntry(cleanEmail, null, code);
      if (!check.valid) {
        return res.status(401).json({ success: false, message: check.message });
      }
    } else {
      const loginCode = String(crypto.randomInt(100000, 1000000));
      emailOtpStore.set(cleanEmail, {
        code: loginCode,
        name: user.name,
        phone: user.phone,
        attempts: 0,
        expiresAt: Date.now() + 10 * 60 * 1000
      });
      try {
        await sendEmailVerificationOtp({ email: cleanEmail, name: user.name, code: loginCode });
      } catch (e) {
        console.warn('Login OTP send error:', e.message);
      }
      return res.json({
        success: true,
        requiresOtp: true,
        message: `Login code sent to ${cleanEmail}`
      });
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '90d' });

    // Set persistent session cookie
    setSessionCookie(res, token);

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: safeUser
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. Get Current Authenticated User via Session Cookie (GET /api/auth/me)
app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.cookies?.ratumart_session || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) {
      return res.status(401).json({ success: false, message: 'No active session' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id, '-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User session not found' });
    }

    if (user.address && (!user.addresses || user.addresses.length === 0)) {
      user.addresses = [user.address];
      user.activeAddressIndex = 0;
      await user.save();
    }

    res.json({
      success: true,
      user
    });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Session expired or invalid' });
  }
});

// ================= USER MULTI-ADDRESS MANAGEMENT (MAX 2 ADDRESSES) ================= //

// 1. Get user addresses
app.get('/api/user/addresses', async (req, res) => {
  try {
    const token = req.cookies.ratumart_session || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if ((!user.addresses || user.addresses.length === 0) && user.address) {
      user.addresses = [user.address];
      user.activeAddressIndex = 0;
      await user.save();
    }

    res.json({
      success: true,
      addresses: user.addresses || [],
      activeAddressIndex: user.activeAddressIndex || 0,
      activeAddress: user.address || (user.addresses && user.addresses[0]) || null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Manage user addresses (Add, Edit, Select, Delete - Max 2)
app.post('/api/user/addresses', async (req, res) => {
  try {
    const token = req.cookies.ratumart_session || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!user.addresses) user.addresses = [];
    if (user.addresses.length === 0 && user.address) {
      user.addresses.push(user.address);
      user.activeAddressIndex = 0;
    }

    const { action, address, index } = req.body;

    if (action === 'add') {
      if (user.addresses.length >= 2) {
        return res.status(400).json({
          success: false,
          message: 'Maximum 2 delivery locations allowed per account. Please edit an existing one.'
        });
      }

      let dist = 0;
      if (address?.lat && address?.lng) {
        dist = calcHaversineDistanceKm(STORE_COORDS.lat, STORE_COORDS.lng, address.lat, address.lng);
      }

      if (dist > STORE_COORDS.maxRadiusKm) {
        return res.status(400).json({
          success: false,
          message: `This location is ${dist} KM away. We strictly deliver within 5.0 KM of Ratu Hub.`
        });
      }

      const newAddr = {
        name: address.name || user.name,
        phone: address.phone || user.phone,
        street: address.street || '',
        city: address.city || 'Ranchi',
        state: address.state || 'Jharkhand',
        pincode: address.pincode || '835222',
        landmark: address.landmark || '',
        type: address.type || 'Home',
        lat: address.lat || STORE_COORDS.lat,
        lng: address.lng || STORE_COORDS.lng,
        distanceKm: dist
      };

      user.addresses.push(newAddr);
      user.activeAddressIndex = user.addresses.length - 1;
      user.address = newAddr;
      await user.save();

      return res.json({
        success: true,
        message: 'New delivery address added successfully! 📍',
        addresses: user.addresses,
        activeAddressIndex: user.activeAddressIndex,
        user
      });
    }

    if (action === 'edit') {
      const idx = Number(index);
      if (idx < 0 || idx >= user.addresses.length) {
        return res.status(400).json({ success: false, message: 'Invalid address index.' });
      }

      let dist = user.addresses[idx].distanceKm || 0;
      if (address?.lat && address?.lng) {
        dist = calcHaversineDistanceKm(STORE_COORDS.lat, STORE_COORDS.lng, address.lat, address.lng);
      }

      if (dist > STORE_COORDS.maxRadiusKm) {
        return res.status(400).json({
          success: false,
          message: `This location is ${dist} KM away. We strictly deliver within 5.0 KM of Ratu Hub.`
        });
      }

      const updated = {
        ...user.addresses[idx].toObject(),
        ...address,
        distanceKm: dist
      };

      user.addresses[idx] = updated;
      if (user.activeAddressIndex === idx) {
        user.address = updated;
      }
      await user.save();

      return res.json({
        success: true,
        message: 'Delivery address updated successfully! ✏️',
        addresses: user.addresses,
        activeAddressIndex: user.activeAddressIndex,
        user
      });
    }

    if (action === 'select') {
      const idx = Number(index);
      if (idx < 0 || idx >= user.addresses.length) {
        return res.status(400).json({ success: false, message: 'Invalid address index.' });
      }

      user.activeAddressIndex = idx;
      user.address = user.addresses[idx];
      await user.save();

      return res.json({
        success: true,
        message: `Delivery location set to ${user.address.street || user.address.city}! 🚚`,
        addresses: user.addresses,
        activeAddressIndex: user.activeAddressIndex,
        user
      });
    }

    if (action === 'delete') {
      const idx = Number(index);
      if (user.addresses.length <= 1) {
        return res.status(400).json({ success: false, message: 'At least one delivery address is required.' });
      }

      user.addresses.splice(idx, 1);
      user.activeAddressIndex = 0;
      user.address = user.addresses[0];
      await user.save();

      return res.json({
        success: true,
        message: 'Address removed successfully.',
        addresses: user.addresses,
        activeAddressIndex: 0,
        user
      });
    }

    return res.status(400).json({ success: false, message: 'Unknown address action.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. Logout & Clear Session Cookie (POST /api/auth/logout)
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('ratumart_session', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  res.json({ success: true, message: 'Session cookie cleared successfully' });
});

// ================= PRODUCT ENDPOINTS (MONGODB) ================= //

// GET /api/products
app.get('/api/products', async (req, res) => {
  try {
    const { audience, category, search, sort, maxPrice } = req.query;
    const filter = {};

    if (audience && audience !== 'all') {
      filter.audience = audience;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (maxPrice) {
      filter.price = { $lte: Number(maxPrice) };
    }

    if (search && typeof search === 'string') {
      const safeSearch = escapeRegex(search.trim().slice(0, 80));
      if (safeSearch) {
        filter.$or = [
          { name: { $regex: safeSearch, $options: 'i' } },
          { brand: { $regex: safeSearch, $options: 'i' } },
          { description: { $regex: safeSearch, $options: 'i' } }
        ];
      }
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price-low') sortObj = { price: 1 };
    else if (sort === 'price-high') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { rating: -1 };
    else if (sort === 'discount') sortObj = { discount: -1 };

    const products = await Product.find(filter).sort(sortObj);
    res.json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/products/:id
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/products (Save to MongoDB - Protected by Admin Session)
app.post('/api/products', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice || body.price);
    const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

    // Detect audience if not specified
    let audience = body.audience || 'men';
    const cat = (body.category || '').toLowerCase();
    const nameLower = (body.name || '').toLowerCase();
    if (cat.includes('kid') || nameLower.includes('boy') || nameLower.includes('girl') || nameLower.includes('child') || nameLower.includes('bachhe')) {
      audience = 'kids';
    } else if (cat.includes('women') || cat.includes('ethnic') || nameLower.includes('saree') || nameLower.includes('kurti') || nameLower.includes('lehenga') || nameLower.includes('dress') || nameLower.includes('gown') || nameLower.includes('ladki')) {
      audience = 'women';
    }

    const sizes = Array.isArray(body.sizes) ? body.sizes : (body.sizes ? body.sizes.split(',').map(s => s.trim()) : ['S', 'M', 'L', 'XL']);
    const colors = Array.isArray(body.colors) ? body.colors : (body.colors ? body.colors.split(',').map(c => c.trim()) : ['Standard']);
    const image = body.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=700&auto=format&fit=crop&q=80';

    const product = await Product.create({
      name: body.name,
      brand: body.brand || 'Ratu Originals',
      category: body.category || 'men',
      audience,
      price,
      originalPrice,
      discount,
      rating: 4.8,
      ratingCount: 1,
      assured: Boolean(body.assured),
      tag: body.tag || 'New Arrival',
      image,
      images: [image],
      sizes,
      colors,
      fabric: body.fabric || '100% Pure Cotton',
      fit: body.fit || 'Regular Fit',
      washCare: body.washCare || 'Machine Wash',
      stockLeft: Number(body.stockLeft) || 25,
      deliveryDays: body.deliveryDays || 'Tomorrow, 4:00 PM',
      description: body.description || ''
    });

    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT & PATCH /api/products/:id (Admin Session Protected + Strict Field Whitelist)
const handleProductUpdate = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID.' });
    }
    const ALLOWED_FIELDS = [
      'name', 'brand', 'category', 'audience', 'price', 'originalPrice',
      'discount', 'rating', 'ratingCount', 'assured', 'tag', 'image',
      'images', 'sizes', 'colors', 'fabric', 'fit', 'washCare',
      'stockLeft', 'deliveryDays', 'description'
    ];
    const updatePayload = {};
    for (const key of ALLOWED_FIELDS) {
      if (req.body?.[key] !== undefined) updatePayload[key] = req.body[key];
    }
    if (updatePayload.price !== undefined && updatePayload.originalPrice !== undefined) {
      const p = Number(updatePayload.price);
      const op = Number(updatePayload.originalPrice);
      updatePayload.discount = op > p ? Math.round(((op - p) / op) * 100) : 0;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, { $set: updatePayload }, { new: true });
    res.json({ success: true, product: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
app.put('/api/products/:id', requireAdmin, handleProductUpdate);
app.patch('/api/products/:id', requireAdmin, handleProductUpdate);

// DELETE /api/products/:id (Admin Session Protected)
app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product deleted from MongoDB' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= REAL PHOTO UPLOAD (CLOUDINARY / LOCAL) ================= //

app.post('/api/upload', requireAdmin, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No photo selected' });
    }
    if (!isValidCoverUpload(req.file)) {
      deleteTempFileSafe(req.file.path);
      return res.status(400).json({ success: false, message: 'Only JPG, PNG, WebP, or GIF images are allowed.' });
    }

    // Check if Cloudinary is configured (either from startup or dynamically provided)
    const hasCloudConfig = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME && 
      process.env.CLOUDINARY_API_KEY && 
      process.env.CLOUDINARY_API_SECRET
    );

    if (hasCloudConfig) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET
        });

        console.log(`☁️ Uploading "${req.file.originalname}" to Cloudinary CDN...`);
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'ratumart/clothes',
          resource_type: 'image'
        });

        // Clean up temporary local file
        try { fs.unlinkSync(req.file.path); } catch (e) {}

        console.log(`✅ Uploaded to Cloudinary successfully: ${result.secure_url}`);
        return res.json({
          success: true,
          url: result.secure_url,
          public_id: result.public_id,
          storage: 'cloudinary'
        });
      } catch (cloudErr) {
        console.error('⚠️ Cloudinary upload error, using local fallback:', cloudErr.message);
      }
    }

    // Fallback: Local Server Storage
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
      storage: 'local'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= ORDER ENDPOINTS (MONGODB) ================= //

// GET /api/orders (Admins get all orders; customers get only their own orders)
app.get('/api/orders', async (req, res) => {
  try {
    const token = req.cookies?.ratumart_session || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    let caller = null;
    if (token) {
      try {
        caller = jwt.verify(token, JWT_SECRET);
      } catch (e) {}
    }

    const { phone, email } = req.query;

    let filter = {};
    if (caller && caller.role === 'admin') {
      // Admin sees all customer orders
      filter = {};
    } else if (caller) {
      // Logged in customer only sees their own orders
      const userDoc = await User.findById(caller.id);
      const userPhone = userDoc?.phone ? userDoc.phone.replace(/\D/g, '').slice(-10) : '';
      const userEmail = (userDoc?.email || caller.email || '').toLowerCase().trim();

      const conditions = [];
      if (userEmail) conditions.push({ customerEmail: userEmail });
      if (userPhone) conditions.push({ customerPhone: new RegExp(escapeRegex(userPhone) + '$') });

      filter = conditions.length > 0 ? { $or: conditions } : { _id: null };
    } else {
      // Unauthenticated callers cannot query other people's order PII by phone/email
      return res.json({ success: true, count: 0, orders: [] });
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/orders (Saves order & decrements stock in MongoDB)
app.post('/api/orders', async (req, res) => {
  try {
    const body = req.body;
    const addr = body.address || {};
    const items = body.items || [];

    // Robust input validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty. Please select clothes to place an order.' });
    }

    if (items.length > 50) {
      return res.status(400).json({ success: false, message: 'Too many items in a single order (Max 50).' });
    }

    const totalAmount = Number(body.totalAmount);
    if (isNaN(totalAmount) || totalAmount < 0) {
      return res.status(400).json({ success: false, message: 'Invalid order amount.' });
    }

    if (!addr.name || !addr.phone) {
      return res.status(400).json({ success: false, message: 'Recipient name and phone number are required.' });
    }

    const orderId = `RATU-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    // Verify 5 KM Delivery Radius
    if (addr.lat && addr.lng) {
      const dist = calcHaversineDistanceKm(STORE_COORDS.lat, STORE_COORDS.lng, addr.lat, addr.lng);
      addr.distanceKm = dist;
      if (dist > STORE_COORDS.maxRadiusKm) {
        return res.status(400).json({
          success: false,
          message: `Delivery Unavailable: We strictly deliver within a 5.0 KM radius of Ratu, Ranchi. Your location is ${dist} KM away.`
        });
      }
    }

    const order = await Order.create({
      orderId,
      customerName: addr.name || 'Customer',
      customerPhone: addr.phone || '+91 9999999999',
      customerEmail: addr.email || '',
      shippingAddress: addr,
      items,
      totalAmount,
      savings: Number(body.savings) || 0,
      paymentMethod: body.paymentMethod || 'COD',
      status: 'Confirmed',
      deliveryDate: 'Expected in 2 Days'
    });

    // Automatically decrement stock in MongoDB
    for (const it of items) {
      if (it.id && mongoose.Types.ObjectId.isValid(it.id)) {
        await Product.findByIdAndUpdate(it.id, {
          $inc: { stockLeft: -Math.max(1, Number(it.quantity) || 1) }
        });
      }
    }

    // Send Real-time Order Notification (SMS/Email/In-App)
    try {
      await sendOrderNotification({
        orderId,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        items,
        totalAmount: order.totalAmount,
        status: order.status
      });
    } catch (notifErr) {
      console.warn('Order notification dispatch error:', notifErr.message);
    }

    res.status(201).json({ success: true, orderId, order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/orders/:id/status (Admin Session Protected)
app.patch('/api/orders/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findOneAndUpdate(
      { $or: [{ orderId: req.params.id }, { _id: mongoose.Types.ObjectId.isValid(req.params.id) ? req.params.id : null }] },
      { status },
      { new: true }
    );

    if (order) {
      try {
        await sendOrderStatusUpdate(order.orderId || req.params.id, status, {
          email: order.customerEmail,
          phone: order.customerPhone
        });
      } catch (notifErr) {
        console.warn('Status update notification error:', notifErr.message);
      }
    }

    res.json({ success: true, message: `Status updated to ${status}`, order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/orders/:id (Admin Session Protected)
app.delete('/api/orders/:id', requireAdmin, async (req, res) => {
  try {
    await Order.findOneAndDelete({
      $or: [{ orderId: req.params.id }, { _id: mongoose.Types.ObjectId.isValid(req.params.id) ? req.params.id : null }]
    });
    res.json({ success: true, message: 'Order deleted from MongoDB' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= COUPONS (MONGODB) ================= //

app.get('/api/coupons', async (req, res) => {
  try {
    const coupons = await Coupon.find({ isActive: true });
    res.json({ success: true, coupons });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/coupons', requireAdmin, async (req, res) => {
  try {
    const { code, type, value, maxDiscount, minOrder, description } = req.body;
    const coupon = await Coupon.findOneAndUpdate(
      { code: code.toUpperCase() },
      { type, value, maxDiscount, minOrder, description, isActive: true },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/coupons/:code', requireAdmin, async (req, res) => {
  try {
    await Coupon.findOneAndDelete({ code: req.params.code.toUpperCase() });
    res.json({ success: true, message: 'Coupon deleted from MongoDB' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= REAL CUSTOMERS DIRECTORY (MONGODB - Admin Protected) ================= //

app.get('/api/customers', requireAdmin, async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }, '-password').sort({ createdAt: -1 });
    const allOrders = await Order.find({}, 'customerName customerPhone customerEmail shippingAddress totalAmount createdAt');

    const registeredPhones = new Set();
    const registeredEmails = new Set();

    const customerList = users.map((u) => {
      const uPhoneDigits = (u.phone || '').replace(/\D/g, '').slice(-10);
      const uEmail = (u.email || '').toLowerCase().trim();

      if (uPhoneDigits) registeredPhones.add(uPhoneDigits);
      if (uEmail) registeredEmails.add(uEmail);

      const customerOrders = allOrders.filter(o => {
        const oPhone = (o.customerPhone || '').replace(/\D/g, '').slice(-10);
        const oEmail = (o.customerEmail || '').toLowerCase().trim();
        return (uPhoneDigits && oPhone === uPhoneDigits) || (uEmail && oEmail === uEmail);
      });

      const totalSpent = customerOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

      const addr = u.address || (u.addresses && u.addresses[0]) || {};
      const city = addr.city ? `${addr.city}, Jharkhand` : (addr.street ? addr.street : 'Ratu, Ranchi');

      const dateStr = u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }) : 'Recently';

      return {
        id: u._id.toString(),
        name: u.name,
        phone: u.phone.startsWith('+91') ? u.phone : `+91 ${u.phone}`,
        email: u.email,
        totalOrders: customerOrders.length,
        totalSpent,
        city: city || 'Ratu, Ranchi',
        address: addr.street ? `${addr.street}, ${addr.city || 'Ranchi'}` : '',
        joined: dateStr,
        status: customerOrders.length >= 3 ? 'VIP' : 'Active'
      };
    });

    // Also include buyers from Orders who ordered via COD but haven't created a login account
    for (const ord of allOrders) {
      const oPhoneDigits = (ord.customerPhone || '').replace(/\D/g, '').slice(-10);
      const oEmail = (ord.customerEmail || '').toLowerCase().trim();

      if (oPhoneDigits && !registeredPhones.has(oPhoneDigits)) {
        registeredPhones.add(oPhoneDigits);
        if (oEmail) registeredEmails.add(oEmail);

        const customerOrders = allOrders.filter(o => {
          const p = (o.customerPhone || '').replace(/\D/g, '').slice(-10);
          return p === oPhoneDigits;
        });

        const totalSpent = customerOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const addr = ord.shippingAddress || {};
        const city = addr.city ? `${addr.city}, Jharkhand` : (addr.street ? addr.street : 'Ratu, Ranchi');
        const dateStr = ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }) : 'Recently';

        customerList.push({
          id: ord._id.toString(),
          name: ord.customerName || 'COD Customer',
          phone: ord.customerPhone.startsWith('+91') ? ord.customerPhone : `+91 ${ord.customerPhone}`,
          email: ord.customerEmail || 'Guest Shopper',
          totalOrders: customerOrders.length,
          totalSpent,
          city: city || 'Ratu, Ranchi',
          address: addr.street ? `${addr.street}, ${addr.city || 'Ranchi'}` : '',
          joined: dateStr,
          status: customerOrders.length >= 3 ? 'VIP' : 'Active'
        });
      }
    }

    res.json({
      success: true,
      count: customerList.length,
      customers: customerList
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/customers/:id (Admin Session Protected)
app.delete('/api/customers/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    if (mongoose.Types.ObjectId.isValid(id)) {
      await User.findByIdAndDelete(id);
    }
    res.json({ success: true, message: 'Customer removed' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= DASHBOARD STATS (Admin Protected) ================= //

app.get('/api/stats', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find();
    const totalRevenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const totalOrders = orders.length;
    const totalProducts = await Product.countDocuments();
    const lowStock = await Product.countDocuments({ stockLeft: { $lt: 10 } });

    res.json({
      success: true,
      totalRevenue,
      totalOrders,
      totalProducts,
      lowStock
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= NOTIFICATIONS LOGS & TEST (Admin Protected) ================= //

app.get('/api/notifications', requireAdmin, (req, res) => {
  try {
    const logs = getNotificationLogs();
    res.json({ success: true, count: logs.length, notifications: logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Test Notification Dispatch Endpoint (Admin Protected)
app.post('/api/notifications/test', requireAdmin, async (req, res) => {
  try {
    const { title = '🎉 Test Alert from RatuMart', message = 'Testing OneSignal & Resend integration!', email } = req.body;
    
    // Trigger test order notification
    const result = await sendOrderNotification({
      orderId: `TEST-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: 'RatuMart Tester',
      customerEmail: email || 'delivered@resend.dev',
      customerPhone: '+91 9999999999',
      items: [
        { name: 'Boys Royal Silk Kurta Set', price: 699, selectedSize: '4-5 Yrs', selectedColor: 'Royal Yellow', quantity: 1 }
      ],
      totalAmount: 699,
      status: 'Confirmed'
    });

    res.json({
      success: true,
      message: 'Test notification triggered via Resend Email!',
      result
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Broadcast Marketing / Promotional Push Notification (Admin Session Protected)
app.post('/api/notifications/broadcast', requireAdmin, async (req, res) => {
  try {
    const { title, message, url = 'https://ratufresh.me' } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required for marketing push.' });
    }

    const result = await sendMarketingBroadcast({ title, message, url });
    res.json({
      success: true,
      message: 'Marketing push notification sent successfully to all subscribers!',
      result
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= RATUFRESH PRESS — PROTECTED EBOOK & ANALYTICS ROUTES ================= //

const buildSlug = (title = '') =>
  String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `edition-${Date.now()}`;

// Sanitize eBook before returning publicly (NEVER leak raw pdfUrl OR full chapters text without OTP!)
const sanitizePublicEbook = (doc, isAdminCaller = false) => {
  const obj = typeof doc?.toJSON === 'function' ? doc.toJSON() : { ...doc };
  const hasCustomPdf = Boolean(obj.pdfUrl);
  if (!isAdminCaller) {
    delete obj.pdfUrl;
    delete obj.chapters;
  }
  obj.hasCustomPdf = hasCustomPdf;
  return obj;
};

// Short-lived in-memory signed token registry for protected PDF downloads
const issuedDownloadTokens = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of issuedDownloadTokens) {
    if (now > v.expiresAt) issuedDownloadTokens.delete(k);
  }
}, 5 * 60 * 1000).unref();

// Helper to resolve eBook by ObjectId or slug (strictly real MongoDB records — no sample resurrection)
async function resolveEbookByIdOrSlug(param) {
  if (!param) return null;
  if (mongoose.connection.readyState === 1) {
    if (mongoose.Types.ObjectId.isValid(param)) {
      const found = await Ebook.findById(param);
      if (found) return found;
    }
    const bySlug = await Ebook.findOne({ slug: param });
    if (bySlug) return bySlug;
  }
  return null;
}

// Helper to get or initialize SiteConfig
async function getOrCreateSiteConfig() {
  if (mongoose.connection.readyState !== 1) {
    return { downloadRule: 'multi', dailyOtpLimit: 8, gaMeasurementId: '', contactEmail: 'hello@ratufresh.me' };
  }
  let cfg = await SiteConfig.findOne({ key: 'main' });
  if (!cfg) {
    cfg = await SiteConfig.create({ key: 'main', downloadRule: 'multi', dailyOtpLimit: 8, contactEmail: 'hello@ratufresh.me' });
  }
  return cfg;
}

// 1. GET /api/ebooks — Public catalog (raw PDF links completely stripped!)
app.get('/api/ebooks', async (req, res) => {
  try {
    const { category, search, sort, all } = req.query;

    let isAdminCaller = false;
    if (all === 'true') {
      const auth = await resolveAdminCaller(req);
      isAdminCaller = auth.ok;
    }

    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, count: 0, ebooks: [] });
    }

    const filter = {};
    if (!isAdminCaller) {
      filter.published = { $ne: false };
    }
    if (category && category !== 'All Editions' && category !== 'all') {
      filter.category = category;
    }
    if (search && typeof search === 'string') {
      const safeSearch = escapeRegex(search.trim().slice(0, 80));
      if (safeSearch) {
        filter.$or = [
          { title: { $regex: safeSearch, $options: 'i' } },
          { subtitle: { $regex: safeSearch, $options: 'i' } },
          { author: { $regex: safeSearch, $options: 'i' } },
          { description: { $regex: safeSearch, $options: 'i' } }
        ];
      }
    }

    let sortObj = { featured: -1, downloadCount: -1, createdAt: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'quickest') sortObj = { pageCount: 1 };
    else if (sort === 'rating') sortObj = { rating: -1, downloadCount: -1 };

    const rawEbooks = await Ebook.find(filter).sort(sortObj);
    const ebooks = rawEbooks.map((b) => sanitizePublicEbook(b, isAdminCaller));
    res.json({ success: true, count: ebooks.length, ebooks });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. POST /api/ebooks/request-otp — Validate real email, block temp-mail/+alias, honeypot, rate limits & send 4-digit OTP
app.post('/api/ebooks/request-otp', async (req, res) => {
  try {
    const { email, ebookId, website_hp } = req.body || {};
    if (website_hp && String(website_hp).trim().length > 0) {
      return res.status(400).json({ success: false, message: 'Automated spam submission rejected.' });
    }
    const ip = getClientIp(req);

    if (typeof ebookId !== 'string' || !ebookId.trim() || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Valid email and book selection are required.' });
    }

    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ success: false, message: emailCheck.message });
    }

    const ebook = await resolveEbookByIdOrSlug(ebookId.trim());
    if (!ebook || ebook.published === false) {
      return res.status(404).json({ success: false, message: 'Selected eBook could not be found.' });
    }

    const config = await getOrCreateSiteConfig();

    // Enforce Option A (Strict: max 1 eBook per real email) if toggled in Admin
    if (config.downloadRule === 'strict' && mongoose.connection.readyState === 1) {
      const priorDownload = await DownloadLog.findOne({ canonicalEmail: emailCheck.canonicalEmail });
      if (priorDownload) {
        return res.status(403).json({
          success: false,
          ruleBlocked: true,
          message: `This email (${emailCheck.email}) has already unlocked "${priorDownload.bookTitle}". Only 1 free eBook is allowed per email — please enter another valid email address to download this edition.`
        });
      }
    }

    // Enforce 60s cooldown, max 3 requests/10min, daily OTP cap & IP limit
    const rate = checkAndRecordOtpSendRate({
      email: emailCheck.email,
      canonicalEmail: emailCheck.canonicalEmail,
      ip,
      dailyLimit: config.dailyOtpLimit || 8
    });

    if (!rate.allowed) {
      return res.status(rate.status || 429).json({
        success: false,
        retryAfterSeconds: rate.retryAfterSeconds,
        message: rate.message
      });
    }

    const code = issueEbookOtp({
      email: emailCheck.email,
      canonicalEmail: emailCheck.canonicalEmail,
      ebookId: ebook._id ? ebook._id.toString() : ebook.id,
      bookTitle: ebook.title
    });

    const mailResult = await sendEbookDownloadOtp({
      email: emailCheck.email,
      code,
      bookTitle: ebook.title
    });

    if (!mailResult.success) {
      console.warn('⚠️ OTP send note:', mailResult.error);
      if (process.env.RESEND_API_KEY) {
        revokeEbookOtp({ email: emailCheck.email, canonicalEmail: emailCheck.canonicalEmail });
        return res.status(502).json({
          success: false,
          message: 'Could not deliver OTP email right now. Please check your email address and try again.'
        });
      }
    }

    res.json({
      success: true,
      message: `A 4-digit verification code has been sent to ${emailCheck.email}. It expires in 10 minutes.`,
      cooldownSeconds: 60
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Strict anti-brute-force limit on 4-digit OTP verification (max 6 tries / 5 mins per IP)
const otpVerifyIpLimiter = createRouteRateLimiter({
  max: 6,
  windowMs: 5 * 60 * 1000,
  bucket: 'ebook_otp_verify',
  message: 'Too many OTP verification attempts from your network. Please wait 5 minutes and try again.'
});

// 3. POST /api/ebooks/verify-otp — Verify 4-digit OTP, log conversion with traffic source & issue protected download token
app.post('/api/ebooks/verify-otp', otpVerifyIpLimiter, async (req, res) => {
  try {
    const { email, code, ebookId, trafficSource = 'Direct', utmCampaign = '' } = req.body || {};
    const ip = getClientIp(req);

    if (typeof email !== 'string' || typeof code !== 'string' || typeof ebookId !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid verification payload.' });
    }

    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ success: false, message: emailCheck.message });
    }

    const ebook = await resolveEbookByIdOrSlug(ebookId.trim());
    if (!ebook || ebook.published === false) {
      return res.status(404).json({ success: false, message: 'Selected eBook could not be found.' });
    }
    const targetEbookId = ebook._id ? ebook._id.toString() : ebook.id;

    const otpResult = verifyEbookOtp({
      email: emailCheck.email,
      canonicalEmail: emailCheck.canonicalEmail,
      code,
      ebookId: targetEbookId
    });

    if (!otpResult.valid) {
      return res.status(400).json({ success: false, message: otpResult.message });
    }

    const config = await getOrCreateSiteConfig();
    if (config.downloadRule === 'strict' && mongoose.connection.readyState === 1) {
      const priorDownload = await DownloadLog.findOne({ canonicalEmail: emailCheck.canonicalEmail });
      if (priorDownload) {
        return res.status(403).json({
          success: false,
          ruleBlocked: true,
          message: 'This email has already downloaded its 1 allowed free eBook. Please use a different email address.'
        });
      }
    }

    // Record Verified Download & Subscriber in MongoDB
    if (mongoose.connection.readyState === 1) {
      await DownloadLog.create({
        email: emailCheck.email,
        canonicalEmail: emailCheck.canonicalEmail,
        ebookId: targetEbookId,
        bookTitle: ebook.title,
        trafficSource: String(trafficSource || 'Direct').slice(0, 60),
        utmCampaign: String(utmCampaign || '').slice(0, 100),
        ipAddress: String(ip).slice(0, 80)
      });

      await Subscriber.findOneAndUpdate(
        { email: emailCheck.email },
        {
          $setOnInsert: { email: emailCheck.email, source: `otp_${String(trafficSource || 'direct').toLowerCase()}` },
          $addToSet: { downloadedBooks: ebook.title }
        },
        { upsert: true }
      );

      if (ebook._id) {
        await Ebook.findByIdAndUpdate(ebook._id, { $inc: { downloadCount: 1 } });
      }
    }

    // Issue Short-Lived Signed Protected Token (15 minutes validity, max 5 hits)
    const jti = crypto.randomBytes(16).toString('hex');
    const token = jwt.sign(
      {
        jti,
        type: 'protected_pdf',
        ebookId: targetEbookId,
        email: emailCheck.email
      },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    issuedDownloadTokens.set(jti, {
      ebookId: targetEbookId,
      email: emailCheck.email,
      hits: 0,
      expiresAt: Date.now() + 15 * 60 * 1000
    });

    const safeFilename = (ebook.title || 'RatuFresh-Edition')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') + '.pdf';

    res.json({
      success: true,
      message: 'Email verified! Your protected PDF download is unlocked.',
      downloadUrl: `/api/ebooks/protected-download?token=${encodeURIComponent(token)}`,
      filename: safeFilename,
      bookTitle: ebook.title
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. GET /api/ebooks/protected-download — Token-gated PDF delivery with concurrency DoS shield
app.get('/api/ebooks/protected-download', pdfConcurrencyGuard(15), async (req, res) => {
  try {
    const token = req.query.token;
    if (!token) {
      return res.status(403).json({ success: false, message: 'Protected download token missing. Verify your email first.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(String(token), JWT_SECRET);
    } catch {
      return res.status(403).json({ success: false, message: 'Download link expired or invalid. Please request a fresh verification code.' });
    }

    if (!decoded || decoded.type !== 'protected_pdf' || !decoded.jti) {
      return res.status(403).json({ success: false, message: 'Invalid download token.' });
    }

    const tokenState = issuedDownloadTokens.get(decoded.jti);
    if (!tokenState || Date.now() > tokenState.expiresAt) {
      issuedDownloadTokens.delete(decoded.jti);
      return res.status(403).json({ success: false, message: 'Download session expired. Please verify your email again.' });
    }

    if (tokenState.hits >= 5) {
      return res.status(403).json({ success: false, message: 'Maximum download attempts reached for this link.' });
    }
    tokenState.hits += 1;

    const ebook = await resolveEbookByIdOrSlug(decoded.ebookId);
    if (!ebook || ebook.published === false) {
      return res.status(404).json({ success: false, message: 'eBook not found.' });
    }

    const safeFilename = (ebook.title || 'RatuFresh-Edition')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') + '.pdf';

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // If admin uploaded custom private local PDF
    if (ebook.pdfUrl && ebook.pdfUrl.startsWith('private://')) {
      const localFile = path.join(privatePdfDir, path.basename(ebook.pdfUrl.replace('private://', '')));
      if (fs.existsSync(localFile)) {
        return res.download(localFile, safeFilename);
      }
    }

    // Legacy local uploads check
    if (ebook.pdfUrl && ebook.pdfUrl.startsWith('/uploads/')) {
      const localFile = path.join(uploadsDir, path.basename(ebook.pdfUrl));
      if (fs.existsSync(localFile)) {
        return res.download(localFile, safeFilename);
      }
    }

    // Proxy Cloudinary RAW PDF via Signed Private Download URL (bypasses 401 ACL restrictions safely)
    if (ebook.pdfUrl && (ebook.pdfUrl.startsWith('cld-raw://') || ebook.pdfUrl.includes('res.cloudinary.com/'))) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET
        });

        let publicId = '';
        if (ebook.pdfUrl.startsWith('cld-raw://')) {
          publicId = ebook.pdfUrl.replace('cld-raw://', '');
        } else {
          const match = ebook.pdfUrl.match(/\/raw\/upload\/(?:v\d+\/)?(.+)$/);
          if (match && match[1]) publicId = decodeURIComponent(match[1]);
        }

        if (publicId) {
          const signedDownloadUrl = cloudinary.utils.private_download_url(publicId, '', {
            resource_type: 'raw',
            type: 'upload',
            expires_at: Math.floor(Date.now() / 1000) + 180
          });
          const pdfRes = await fetch(signedDownloadUrl);
          if (pdfRes.ok) {
            const arrayBuf = await pdfRes.arrayBuffer();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
            return res.send(Buffer.from(arrayBuf));
          }
        }
      } catch (cloudErr) {
        console.warn('Cloudinary signed PDF stream notice:', cloudErr.message);
      }
    }

    // Proxy external non-Cloudinary HTTPS/HTTP URLs only if safe public internet host (SSRF guard)
    if (ebook.pdfUrl && isSafePublicHttpUrl(ebook.pdfUrl)) {
      try {
        const pdfRes = await fetch(ebook.pdfUrl, { signal: AbortSignal.timeout(15000) });
        if (pdfRes.ok) {
          const arrayBuf = await pdfRes.arrayBuffer();
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
          return res.send(Buffer.from(arrayBuf));
        }
      } catch (proxyErr) {
        console.warn('PDF remote fetch fallback to dynamic generator:', proxyErr.message);
      }
    }

    return streamGeneratedEbookPdf(ebook, res);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. POST /api/ebooks/upload-cover — Admin Cover Upload (Cloudinary / Local, Safe Raster Images Only)
app.post('/api/ebooks/upload-cover', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image file uploaded.' });
    if (!isValidCoverUpload(req.file) || req.file.size > 10 * 1024 * 1024) {
      deleteTempFileSafe(req.file.path);
      return res.status(400).json({ success: false, message: 'Invalid cover image. Upload JPG, PNG, WebP, or GIF under 10 MB.' });
    }

    const hasCloud = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );

    if (hasCloud) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET
        });
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'ratufresh/covers',
          resource_type: 'image'
        });
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.json({ success: true, url: result.secure_url, storage: 'cloudinary' });
      } catch (err) {
        console.warn('Cloudinary cover upload fallback to local:', err.message);
      }
    }

    return res.json({ success: true, url: `/uploads/${req.file.filename}`, storage: 'local' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. POST /api/ebooks/upload-pdf — Admin Private PDF Upload (Cloudinary RAW / Private Directory)
app.post('/api/ebooks/upload-pdf', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No PDF file selected.' });
    if (!isValidPdfUpload(req.file)) {
      deleteTempFileSafe(req.file.path);
      return res.status(400).json({ success: false, message: 'Invalid PDF file. Please upload a real .pdf document.' });
    }

    const hasCloud = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );

    const fileSizeMb = `${Math.max(0.1, (req.file.size / (1024 * 1024))).toFixed(1)} MB`;

    if (hasCloud) {
      if (req.file.size > 10 * 1024 * 1024) {
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.status(400).json({
          success: false,
          message: `PDF is ${fileSizeMb}. Cloudinary Free supports up to 10 MB per PDF—please compress it under 10 MB and try again.`
        });
      }

      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET
        });
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'ratufresh/pdfs',
          resource_type: 'raw',
          use_filename: true,
          unique_filename: true
        });
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.json({
          success: true,
          url: `cld-raw://${result.public_id}`,
          fileSize: fileSizeMb,
          storage: 'cloudinary_private'
        });
      } catch (err) {
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.status(500).json({
          success: false,
          message: `Cloudinary PDF upload failed: ${err.message}`
        });
      }
    }

    // Store securely in non-public privatePdfDir
    const privateFilename = `protected_${req.file.filename}`;
    fs.renameSync(req.file.path, path.join(privatePdfDir, privateFilename));
    return res.json({
      success: true,
      url: `private://${privateFilename}`,
      fileSize: fileSizeMb,
      storage: 'private'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. GET /api/ebooks/:id — Single eBook details (Admins/Bots see full editable fields; Public never sees pdfUrl/chapters/drafts)
app.get('/api/ebooks/:id', async (req, res) => {
  try {
    const auth = await resolveAdminCaller(req);
    const isAdminCaller = auth.ok;
    const ebook = await resolveEbookByIdOrSlug(req.params.id);
    if (!ebook || (!isAdminCaller && ebook.published === false)) {
      return res.status(404).json({ success: false, message: 'Edition not found.' });
    }
    res.json({ success: true, ebook: sanitizePublicEbook(ebook, isAdminCaller) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Lock old direct download path permanently
app.get('/api/ebooks/:id/download', (req, res) => {
  res.status(403).json({
    success: false,
    message: 'Direct PDF downloads are disabled. Please verify your email OTP to unlock this download.'
  });
});

// 9. POST /api/ebooks — Create New eBook (Admin Protected)
app.post('/api/ebooks', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    if (!b.title || !b.title.trim()) {
      return res.status(400).json({ success: false, message: 'Book title is required.' });
    }

    if (b.featured) {
      await Ebook.updateMany({}, { $set: { featured: false } });
    }

    const ebook = await Ebook.create({
      title: b.title.trim(),
      slug: `${buildSlug(b.title)}-${Math.floor(100 + Math.random() * 900)}`,
      subtitle: b.subtitle || '',
      author: b.author || 'RatuFresh Editorial',
      category: b.category || 'Business & Strategy',
      coverImage: b.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&auto=format&fit=crop&q=85',
      accentColor: b.accentColor || '#0F172A',
      pdfUrl: b.pdfUrl || '',
      description: b.description || '',
      keyTakeaways: Array.isArray(b.keyTakeaways)
        ? b.keyTakeaways.filter(Boolean)
        : String(b.keyTakeaways || '').split('\n').map(s => s.trim()).filter(Boolean),
      tableOfContents: Array.isArray(b.tableOfContents) ? b.tableOfContents : [],
      chapters: Array.isArray(b.chapters) && b.chapters.length > 0
        ? b.chapters
        : (b.sampleContent ? [{ title: 'Chapter 1: Preview Edition', content: b.sampleContent }] : []),
      pageCount: Number(b.pageCount) || 84,
      readingTime: b.readingTime || `${Math.max(15, Math.round((Number(b.pageCount) || 84) * 0.35))} min read`,
      fileSize: b.fileSize || '2.4 MB',
      language: b.language || 'English',
      edition: b.edition || '2026 Digital Edition',
      price: typeof b.price === 'string' ? b.price.trim().slice(0, 24) : (b.price !== undefined && b.price !== null ? String(b.price).trim().slice(0, 24) : ''),
      buyUrl: typeof b.buyUrl === 'string' && isSafePublicHttpUrl(b.buyUrl.trim()) ? b.buyUrl.trim() : '',
      isFree: Boolean(b.isFree) && !(typeof b.buyUrl === 'string' && b.buyUrl.trim()),
      compareAtValue: typeof b.compareAtValue === 'string' ? b.compareAtValue.trim().slice(0, 24) : '',
      rating: Number(b.rating) || 4.9,
      reviewCount: Number(b.reviewCount) || 0,
      downloadCount: Number(b.downloadCount) || 0,
      featured: Boolean(b.featured),
      hideOverlayText: Boolean(b.hideOverlayText),
      published: b.published !== false
    });

    res.status(201).json({ success: true, ebook });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. PUT / PATCH /api/ebooks/:id — Update eBook (Admin Protected + Strict Field Whitelist)
const handleEbookUpdate = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid eBook ID.' });
    }
    const raw = req.body || {};
    const ALLOWED_EBOOK_FIELDS = [
      'title', 'subtitle', 'author', 'category', 'coverImage', 'accentColor',
      'pdfUrl', 'description', 'keyTakeaways', 'tableOfContents', 'chapters',
      'pageCount', 'readingTime', 'fileSize', 'language', 'edition',
      'price', 'buyUrl', 'isFree', 'compareAtValue', 'featured', 'hideOverlayText', 'published'
    ];
    const updatePayload = {};
    for (const key of ALLOWED_EBOOK_FIELDS) {
      if (raw[key] !== undefined) updatePayload[key] = raw[key];
    }
    if (updatePayload.buyUrl !== undefined) {
      const cleanBuy = String(updatePayload.buyUrl || '').trim();
      if (cleanBuy && !isSafePublicHttpUrl(cleanBuy)) {
        return res.status(400).json({ success: false, message: 'Buy URL must be a valid public https:// or http:// link.' });
      }
      updatePayload.buyUrl = cleanBuy;
      if (cleanBuy) updatePayload.isFree = false;
    }
    if (updatePayload.price !== undefined) {
      updatePayload.price = String(updatePayload.price || '').trim().slice(0, 24);
    }
    if (typeof updatePayload.keyTakeaways === 'string') {
      updatePayload.keyTakeaways = updatePayload.keyTakeaways.split('\n').map(s => s.trim()).filter(Boolean);
    }
    if (updatePayload.featured === true) {
      await Ebook.updateMany({ _id: { $ne: req.params.id } }, { $set: { featured: false } });
    }
    const ebook = await Ebook.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { returnDocument: 'after' }
    );
    if (!ebook) return res.status(404).json({ success: false, message: 'eBook not found.' });
    res.json({ success: true, ebook });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
app.put('/api/ebooks/:id', requireAdmin, handleEbookUpdate);
app.patch('/api/ebooks/:id', requireAdmin, handleEbookUpdate);

// 11. DELETE /api/ebooks/:id — Delete eBook (Admin Protected)
app.delete('/api/ebooks/:id', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid eBook ID.' });
    }
    await Ebook.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'eBook deleted permanently.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. Site Config (Public Read / Admin Update for Strict vs Multi-Download Rule + GA4 ID)
app.get('/api/site-config', async (req, res) => {
  try {
    const cfg = await getOrCreateSiteConfig();
    res.json({
      success: true,
      config: {
        downloadRule: cfg.downloadRule || 'multi',
        dailyOtpLimit: cfg.dailyOtpLimit || 8,
        gaMeasurementId: cfg.gaMeasurementId || '',
        contactEmail: cfg.contactEmail || 'hello@ratufresh.me'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/site-config', requireAdmin, async (req, res) => {
  try {
    const { downloadRule, dailyOtpLimit, gaMeasurementId, contactEmail } = req.body || {};
    const updateSet = {};
    if (downloadRule === 'strict' || downloadRule === 'multi') {
      updateSet.downloadRule = downloadRule;
    }
    if (dailyOtpLimit !== undefined && !isNaN(Number(dailyOtpLimit))) {
      updateSet.dailyOtpLimit = Math.min(50, Math.max(1, Math.round(Number(dailyOtpLimit))));
    }
    if (typeof gaMeasurementId === 'string') {
      const cleanGa = gaMeasurementId.trim();
      if (cleanGa !== '' && !/^G-[A-Z0-9]{4,20}$/i.test(cleanGa)) {
        return res.status(400).json({ success: false, message: 'Invalid Google Analytics ID (expected G-XXXXXXXXXX).' });
      }
      updateSet.gaMeasurementId = cleanGa;
    }
    if (typeof contactEmail === 'string' && contactEmail.trim()) {
      const cleanContact = contactEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact)) {
        return res.status(400).json({ success: false, message: 'Invalid contact email format.' });
      }
      updateSet.contactEmail = cleanContact;
    }

    const cfg = await SiteConfig.findOneAndUpdate(
      { key: 'main' },
      { $set: updateSet },
      { upsert: true, returnDocument: 'after' }
    );
    res.json({ success: true, config: cfg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13. Traffic & UTM Tracking Endpoints (Pinterest, Reels, YouTube, X, Threads) with anti-spam rate cap
const visitTrackLimiter = createRouteRateLimiter({
  max: 20,
  windowMs: 60 * 1000,
  bucket: 'visit_track'
});

app.post('/api/track/visit', visitTrackLimiter, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json({ success: true });
    const { source = 'Direct', utmMedium = '', utmCampaign = '', referrer = '', landingPath = '/' } = req.body;
    await TrafficVisit.create({
      source: String(source).slice(0, 60),
      utmMedium: String(utmMedium).slice(0, 80),
      utmCampaign: String(utmCampaign).slice(0, 120),
      referrer: String(referrer).slice(0, 250),
      landingPath: String(landingPath).slice(0, 120)
    });
    res.json({ success: true });
  } catch {
    res.json({ success: true });
  }
});

app.get('/api/traffic-stats', requireAdmin, async (req, res) => {
  try {
    const [visitAgg, downloadAgg, totalVisits, totalLogs] = await Promise.all([
      TrafficVisit.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      DownloadLog.aggregate([{ $group: { _id: '$trafficSource', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      TrafficVisit.countDocuments(),
      DownloadLog.countDocuments()
    ]);

    res.json({
      success: true,
      totalVisits,
      totalVerifiedDownloads: totalLogs,
      visitsBySource: visitAgg.map((v) => ({ source: v._id || 'Direct', count: v.count })),
      downloadsBySource: downloadAgg.map((d) => ({ source: d._id || 'Direct', count: d.count }))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 14. Verified Email Download Logs + 1-Click CSV / Excel Export (Admin Protected)
app.get('/api/download-logs', requireAdmin, async (req, res) => {
  try {
    const logs = await DownloadLog.find().sort({ createdAt: -1 }).limit(1000);
    const uniqueEmailsCount = new Set(logs.map((l) => l.canonicalEmail || l.email)).size;
    res.json({ success: true, count: logs.length, uniqueEmailsCount, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/download-logs/export', requireAdmin, async (req, res) => {
  try {
    const logs = await DownloadLog.find().sort({ createdAt: -1 });
    // Escape quotes AND neutralize Excel formula injection (=, +, -, @, tab, CR)
    const escapeCsv = (val) => {
      let str = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const header = ['Email ID', 'Downloaded Book Name', 'Traffic Source', 'Campaign', 'Date & Time (UTC)'].join(',');
    const rows = logs.map((log) =>
      [
        escapeCsv(log.email),
        escapeCsv(log.bookTitle),
        escapeCsv(log.trafficSource || 'Direct'),
        escapeCsv(log.utmCampaign || ''),
        escapeCsv(log.createdAt ? new Date(log.createdAt).toISOString() : '')
      ].join(',')
    );

    // UTF-8 BOM ensures Excel opens formatting cleanly
    const csvContent = '\uFEFF' + [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="ratufresh-verified-emails-${Date.now()}.csv"`);
    res.send(csvContent);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 15. Legacy Newsletter / Subscriber endpoints
app.post('/api/subscribers', rateLimiter(20, 60000), async (req, res) => {
  try {
    const { email, name = '', bookTitle = '', source = 'newsletter' } = req.body;
    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ success: false, message: emailCheck.message });
    }

    const updateOps = {
      $setOnInsert: { email: emailCheck.email, source },
      ...(name.trim() ? { $set: { name: name.trim() } } : {})
    };
    if (bookTitle.trim()) {
      updateOps.$addToSet = { downloadedBooks: bookTitle.trim() };
    }

    const subscriber = await Subscriber.findOneAndUpdate(
      { email: emailCheck.email },
      updateOps,
      { upsert: true, returnDocument: 'after' }
    );

    res.json({
      success: true,
      message: 'Subscribed! You will receive new free eBook releases.',
      subscriber
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/subscribers', requireAdmin, async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.json({ success: true, count: subscribers.length, subscribers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/subscribers/:id', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid subscriber ID.' });
    }
    await Subscriber.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Subscriber removed.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= ADMIN BOT API KEY MANAGER (HUMAN ADMIN ONLY + PRIVILEGE SEPARATION) ================= //

// Bot Ping / Verify Key (Accepts Bot API Key or Human Session)
app.get('/api/bot/me', requireAdmin, (req, res) => {
  res.json({
    success: true,
    authenticatedAs: req.admin.isBotKey ? 'bot_api_key' : 'human_admin_session',
    keyName: req.admin.keyName || null,
    keyPrefix: req.admin.keyPrefix || null,
    permissions: 'full_admin'
  });
});

// List API Keys (Human Admin Cookie Only — never exposes keyHash or raw key)
app.get('/api/admin-keys', requireHumanAdmin, async (req, res) => {
  try {
    const keys = await AdminApiKey.find({ revoked: { $ne: true } }).sort({ createdAt: -1 });
    res.json({ success: true, count: keys.length, keys });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create New Bot API Key (Human Admin Cookie Only — shows raw key ONE TIME only!)
app.post('/api/admin-keys', requireHumanAdmin, async (req, res) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const name = rawName.slice(0, 80) || 'Automation Bot';

    const activeCount = await AdminApiKey.countDocuments({ revoked: { $ne: true } });
    if (activeCount >= 10) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 10 active Bot API keys allowed. Please revoke an unused key first.'
      });
    }

    const rawSecret = crypto.randomBytes(32).toString('hex');
    const apiKey = `rf_bot_${rawSecret}`;
    const keyHash = hashBotApiKey(apiKey);
    const keyPrefix = `${apiKey.slice(0, 15)}...`;

    const created = await AdminApiKey.create({
      name,
      keyPrefix,
      keyHash,
      permissions: 'full_admin',
      createdBy: req.admin.email || 'admin@ratumart.com'
    });

    res.status(201).json({
      success: true,
      message: 'Bot API key created! Copy it now — it cannot be retrieved again.',
      apiKey,
      key: created
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Revoke / Permanently Delete Bot API Key (Human Admin Cookie Only)
app.delete('/api/admin-keys/:id', requireHumanAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid API key ID.' });
    }
    const removed = await AdminApiKey.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'API key not found.' });
    }
    res.json({ success: true, message: `API key "${removed.name}" revoked and deleted.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/ebooks-stats', requireAdmin, async (req, res) => {
  try {
    const ebooks = await Ebook.find();
    const totalEbooks = ebooks.length;
    const totalDownloads = ebooks.reduce((acc, b) => acc + (b.downloadCount || 0), 0);
    const verifiedDownloadsCount = await DownloadLog.countDocuments();
    const totalSubscribers = await Subscriber.countDocuments();
    const publishedCount = ebooks.filter(b => b.published !== false).length;

    res.json({
      success: true,
      totalEbooks,
      publishedCount,
      totalDownloads,
      verifiedDownloadsCount,
      totalSubscribers
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= SERVE FRONTEND IN PRODUCTION (RENDER) ================= //

const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // SPA Fallback for Express 5
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile('index.html', { root: distPath });
    }
    next();
  });
  console.log('📦 Serving production frontend build from /dist');
}

// Start Express Server with Slowloris & Hanging-Socket DoS Timeouts
const server = app.listen(PORT, () => {
  console.log(`🚀 RatuFresh MongoDB Backend Server running on http://localhost:${PORT}`);
});
server.headersTimeout = 15000;   // 15s max to send HTTP headers (stops Slowloris DoS)
server.requestTimeout = 30000;   // 30s max full request execution
server.keepAliveTimeout = 61000; // Render / Cloudflare keep-alive alignment
