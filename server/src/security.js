'use strict';

// ---- CORS ----
function parseOrigins() {
  const raw = process.env.CORS_ORIGIN || '';
  if (raw.trim() === '' || raw.trim() === '*') return null; // null => allow any (dev)
  return raw.split(',').map(s => s.trim()).filter(Boolean);
}
const ALLOWED_ORIGINS = parseOrigins();

function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  let allow = null;
  if (ALLOWED_ORIGINS === null) {
    allow = origin || '*';
  } else if (origin && ALLOWED_ORIGINS.includes(origin)) {
    allow = origin;
  }
  if (allow) {
    res.setHeader('Access-Control-Allow-Origin', allow);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
}

// ---- Rate limiter (in-memory, per IP) ----
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  // cleanup
  setInterval(() => {
    const now = Date.now();
    for (const [ip, rec] of hits) {
      if (now - rec.start > windowMs) hits.delete(ip);
    }
  }, Math.min(windowMs, 60000)).unref();

  return function (req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let rec = hits.get(ip);
    if (!rec || now - rec.start > windowMs) {
      rec = { start: now, count: 0 };
      hits.set(ip, rec);
    }
    rec.count++;
    if (rec.count > max) {
      res.setHeader('Retry-After', Math.ceil((windowMs - (now - rec.start)) / 1000));
      return res.status(429).json({ ok: false, error: message || 'Muitas tentativas. Tente mais tarde.' });
    }
    next();
  };
}

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.'
});

module.exports = { corsMiddleware, authRateLimiter, createRateLimiter };