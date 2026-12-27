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

const realtimeRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Muitas conexões em tempo real. Aguarde um instante.'
});

// Counts failed logins per IP + username and locks the pair for a while.
function createLoginGuard({ maxFailures = 8, lockMs = 15 * 60 * 1000 } = {}) {
  const failures = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, rec] of failures) {
      if (now - rec.start > lockMs) failures.delete(key);
    }
  }, 60000).unref();

  function keyOf(req) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const username = String((req.body && req.body.username) || '').trim().toLowerCase().slice(0, 40);
    return ip + '|' + username;
  }

  return {
    check(req, res, next) {
      const rec = failures.get(keyOf(req));
      if (rec && rec.count >= maxFailures) {
        const left = Math.ceil((lockMs - (Date.now() - rec.start)) / 1000);
        res.setHeader('Retry-After', String(left));
        return res.status(429).json({ ok: false, error: `Muitas tentativas de login. Tente de novo em ${Math.ceil(left / 60)} min.` });
      }
      next();
    },
    fail(req) {
      const key = keyOf(req);
      const now = Date.now();
      const rec = failures.get(key);
      if (!rec || now - rec.start > lockMs) failures.set(key, { start: now, count: 1 });
      else rec.count++;
    },
    reset(req) {
      failures.delete(keyOf(req));
    },
  };
}

const loginGuard = createLoginGuard();

module.exports = {
  corsMiddleware, authRateLimiter, realtimeRateLimiter, createRateLimiter, createLoginGuard, loginGuard,
};
