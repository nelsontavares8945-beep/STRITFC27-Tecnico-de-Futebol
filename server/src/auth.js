'use strict';
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 16) {
  console.error('JWT_SECRET ausente ou fraco. Defina no .env (veja .env.example).');
  process.exit(1);
}
const JWT_EXPIRES = '7d';
const BCRYPT_ROUNDS = 12;
const BCRYPT_PREFIX = 'bcrypt$';

// A valid hash used to spend the same time when the user does not exist.
const DUMMY_HASH = bcrypt.hashSync('senha-invalida-de-referencia', BCRYPT_ROUNDS);

async function hashPassword(password) {
  const hash = await bcrypt.hash(String(password), BCRYPT_ROUNDS);
  return BCRYPT_PREFIX + hash;
}

function verifyScrypt(password, stored) {
  const [saltHex, hashHex] = String(stored).split(':');
  if (!saltHex || !hashHex) return false;
  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    if (!salt.length || expected.length !== 64) return false;
    const calc = crypto.scryptSync(String(password), salt, 64);
    return crypto.timingSafeEqual(expected, calc);
  } catch (e) {
    return false;
  }
}

// Verifies bcrypt hashes and the legacy scrypt hashes (salt:hash).
async function verifyPassword(password, stored) {
  const s = String(stored || '');
  if (s.startsWith(BCRYPT_PREFIX)) {
    try { return await bcrypt.compare(String(password), s.slice(BCRYPT_PREFIX.length)); } catch (e) { return false; }
  }
  return verifyScrypt(password, s);
}

function needsRehash(stored) {
  return !String(stored || '').startsWith(BCRYPT_PREFIX);
}

async function dummyVerify(password) {
  try { await bcrypt.compare(String(password), DUMMY_HASH); } catch (e) { /* ignore */ }
  return false;
}

function signToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
}

function authMiddleware(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  const payload = token ? verifyToken(token) : null;
  if (!payload) return res.status(401).json({ ok: false, error: 'Não autorizado' });
  req.user = payload;
  next();
}

module.exports = {
  hashPassword, verifyPassword, needsRehash, dummyVerify, signToken, verifyToken, authMiddleware,
};
