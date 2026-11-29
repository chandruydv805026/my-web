/**
 * Layer-7 DoS / DDoS / Brute-Force / Resource Exhaustion Shield for RatuFresh Press
 * Works behind Cloudflare CDN + Render proxy using real client IPs without blocking legitimate traffic.
 */

const ONE_MINUTE_MS = 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const MAX_MAP_ENTRIES = 25000;

// Global flood tracker: ip -> { count, resetAt, violations }
const globalIpTracker = new Map();
// Temporary IP bans: ip -> banExpiresAt
const bannedIpMap = new Map();
// Endpoint-specific buckets: `${bucketName}:${ip}` -> { count, resetAt }
const routeRateBuckets = new Map();

// Periodic garbage collection to prevent memory exhaustion under DDoS
setInterval(() => {
  const now = Date.now();
  for (const [ip, rec] of globalIpTracker) {
    if (now > rec.resetAt + ONE_MINUTE_MS) globalIpTracker.delete(ip);
  }
  for (const [ip, exp] of bannedIpMap) {
    if (now > exp) bannedIpMap.delete(ip);
  }
  for (const [k, rec] of routeRateBuckets) {
    if (now > rec.resetAt) routeRateBuckets.delete(k);
  }
}, 5 * ONE_MINUTE_MS).unref();

// Official Cloudflare IPv4 CIDRs (so direct requests to Render cannot spoof CF-Connecting-IP)
const CLOUDFLARE_IPV4_CIDRS = [
  ['173.245.48.0', 20], ['103.21.244.0', 22], ['103.22.200.0', 22], ['103.31.4.0', 22],
  ['141.101.64.0', 18], ['108.162.192.0', 18], ['190.93.240.0', 20], ['188.114.96.0', 20],
  ['197.234.240.0', 22], ['198.41.128.0', 17], ['162.158.0.0', 15], ['104.16.0.0', 13],
  ['104.24.0.0', 14], ['172.64.0.0', 13], ['131.0.72.0', 22]
];

const CLOUDFLARE_IPV6_PREFIXES = [
  '2400:cb00:', '2606:4700:', '2803:f800:', '2405:b500:', '2405:8100:', '2a06:98c0:', '2c0f:f248:'
];

function ipv4ToInt(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    num = (num << 8) | n;
  }
  return num >>> 0;
}

function isCloudflareProxyIp(rawIp = '') {
  const ip = String(rawIp).trim().replace(/^::ffff:/, '').toLowerCase();
  const v4 = ipv4ToInt(ip);
  if (v4 !== null) {
    for (const [base, prefixLen] of CLOUDFLARE_IPV4_CIDRS) {
      const baseInt = ipv4ToInt(base);
      const mask = prefixLen === 0 ? 0 : (~0 << (32 - prefixLen)) >>> 0;
      if ((v4 & mask) === (baseInt & mask)) return true;
    }
    return false;
  }
  return CLOUDFLARE_IPV6_PREFIXES.some((prefix) => ip.startsWith(prefix));
}

/**
 * Extracts real visitor IP behind Cloudflare & Render proxies.
 * Trusts CF-Connecting-IP ONLY when peer req.ip actually belongs to Cloudflare (prevents header spoofing).
 */
export function getClientIp(req) {
  const peerIp = String(req.ip || req.socket?.remoteAddress || 'unknown').trim().replace(/^::ffff:/, '');
  const cfIp = req.headers['cf-connecting-ip'];
  if (cfIp && req.headers['cf-ray'] && isCloudflareProxyIp(peerIp)) {
    return String(cfIp).split(',')[0].trim().replace(/^::ffff:/, '').slice(0, 64);
  }
  return peerIp.slice(0, 64) || 'unknown';
}

/**
 * Hardened Security HTTP Headers Middleware
 */
export function securityHeadersMiddleware(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

/**
 * Global API Flood & Auto-Ban Shield
 */
export function globalApiDosShield(req, res, next) {
  // Never rate-limit 24/7 keep-alive health pings
  const p = req.path.toLowerCase();
  if (p === '/ping' || p === '/api/ping' || p === '/health' || p === '/api/health') {
    return next();
  }

  // Only police API & protected routes (static Vite assets served via CDN/static cleanly)
  if (!p.startsWith('/api')) {
    return next();
  }

  const ip = getClientIp(req);
  const now = Date.now();

  // Check active 15-minute flood ban
  const banExpiry = bannedIpMap.get(ip);
  if (banExpiry) {
    if (now < banExpiry) {
      const retrySec = Math.ceil((banExpiry - now) / 1000);
      res.setHeader('Retry-After', String(retrySec));
      return res.status(429).json({
        success: false,
        message: 'Excessive automated traffic detected. Access temporarily restricted.'
      });
    }
    bannedIpMap.delete(ip);
  }

  // Prevent unbounded Map growth during distributed floods
  if (globalIpTracker.size >= MAX_MAP_ENTRIES && !globalIpTracker.has(ip)) {
    const oldestKey = globalIpTracker.keys().next().value;
    if (oldestKey) globalIpTracker.delete(oldestKey);
  }

  let rec = globalIpTracker.get(ip);
  if (!rec || now > rec.resetAt) {
    rec = { count: 0, resetAt: now + ONE_MINUTE_MS, violations: rec?.violations || 0 };
  }

  rec.count += 1;
  globalIpTracker.set(ip, rec);

  // Soft rate threshold: > 120 API calls per minute per IP
  if (rec.count > 120) {
    rec.violations += 1;

    // Auto-ban severe bursts (>= 240 req/min or 5+ repeated flood minutes)
    if (rec.count >= 240 || rec.violations >= 5) {
      bannedIpMap.set(ip, now + FIFTEEN_MINUTES_MS);
      res.setHeader('Retry-After', '900');
      return res.status(429).json({
        success: false,
        message: 'IP temporarily blocked due to DoS/flood activity. Try again in 15 minutes.'
      });
    }

    const retrySec = Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retrySec));
    return res.status(429).json({
      success: false,
      retryAfterSeconds: retrySec,
      message: 'Too many requests. Please wait a moment and try again.'
    });
  }

  next();
}

/**
 * Factory for tight endpoint-specific brute-force / spam protection
 */
export function createRouteRateLimiter({ max = 10, windowMs = ONE_MINUTE_MS, bucket = 'route', message }) {
  return (req, res, next) => {
    const ip = getClientIp(req);
    const key = `${bucket}:${ip}`;
    const now = Date.now();

    if (routeRateBuckets.size >= MAX_MAP_ENTRIES && !routeRateBuckets.has(key)) {
      const oldestKey = routeRateBuckets.keys().next().value;
      if (oldestKey) routeRateBuckets.delete(oldestKey);
    }

    let rec = routeRateBuckets.get(key);
    if (!rec || now > rec.resetAt) {
      rec = { count: 0, resetAt: now + windowMs };
    }

    rec.count += 1;
    routeRateBuckets.set(key, rec);

    if (rec.count > max) {
      const retrySec = Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySec));
      return res.status(429).json({
        success: false,
        retryAfterSeconds: retrySec,
        message: message || `Rate limit exceeded. Please wait ${retrySec} seconds and try again.`
      });
    }

    next();
  };
}

/**
 * Concurrency Guard for CPU/Memory intensive routes (e.g., PDF generation)
 */
let activePdfStreams = 0;
export function pdfConcurrencyGuard(maxConcurrent = 15) {
  return (req, res, next) => {
    if (activePdfStreams >= maxConcurrent) {
      res.setHeader('Retry-After', '3');
      return res.status(503).json({
        success: false,
        message: 'High download traffic right now. Please retry in a few seconds.'
      });
    }
    activePdfStreams += 1;
    let released = false;
    const release = () => {
      if (!released) {
        released = true;
        activePdfStreams = Math.max(0, activePdfStreams - 1);
      }
    };
    res.on('finish', release);
    res.on('close', release);
    next();
  };
}
