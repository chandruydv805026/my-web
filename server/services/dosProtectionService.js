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

/**
 * Extracts real visitor IP behind Cloudflare & Render proxies
 */
export function getClientIp(req) {
  const cfIp = req.headers['cf-connecting-ip'];
  const raw = cfIp || req.ip || req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown';
  return String(raw).trim().replace(/^::ffff:/, '').slice(0, 64);
}

/**
 * Hardened Security HTTP Headers Middleware
 */
export function securityHeadersMiddleware(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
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
