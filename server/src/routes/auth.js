'use strict';
const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { authRateLimiter, loginGuard } = require('../security');
const { stmts, createUser } = require('../db');
const { hashPassword, verifyPassword, needsRehash, dummyVerify, signToken } = require('../auth');
const { normalizeUsername, cleanText } = require('../validation');

router.use(authRateLimiter);

const PASSWORD_MIN = 6;
const PASSWORD_MAX = 72; // bcrypt only uses the first 72 bytes

function readPassword(value) {
  if (typeof value !== 'string') return null;
  if (value.length < PASSWORD_MIN || value.length > PASSWORD_MAX) return null;
  return value;
}

function publicUser(user) {
  return { id: user.id, username: user.username };
}

router.post('/register', async (req, res, next) => {
  try {
    const username = normalizeUsername((req.body || {}).username);
    if (!username) {
      return res.status(400).json({ ok: false, error: 'Nome de usuário inválido. Use de 2 a 18 letras, números, espaço, ponto, hífen ou _.' });
    }
    const password = readPassword((req.body || {}).password);
    if (!password) {
      return res.status(400).json({ ok: false, error: `A senha deve ter de ${PASSWORD_MIN} a ${PASSWORD_MAX} caracteres.` });
    }
    if (stmts.findUserByName.get(username)) {
      return res.status(409).json({ ok: false, error: 'Este nome de usuário já existe. Entre com a senha.' });
    }
    const user = createUser(username, await hashPassword(password));
    res.json({ ok: true, token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', loginGuard.check, async (req, res, next) => {
  try {
    const username = normalizeUsername((req.body || {}).username);
    const password = typeof (req.body || {}).password === 'string' ? (req.body || {}).password : '';
    if (!username || !password || password.length > PASSWORD_MAX) {
      return res.status(400).json({ ok: false, error: 'Informe usuário e senha válidos.' });
    }
    const u = stmts.findUserByName.get(username);
    if (!u) {
      await dummyVerify(password);
      loginGuard.fail(req);
      return res.status(401).json({ ok: false, error: 'Usuário ou senha inválidos' });
    }
    const ok = await verifyPassword(password, u.password_hash);
    if (!ok) {
      loginGuard.fail(req);
      return res.status(401).json({ ok: false, error: 'Usuário ou senha inválidos' });
    }
    loginGuard.reset(req);
    if (needsRehash(u.password_hash)) {
      // Upgrades old scrypt hashes to bcrypt after a valid login.
      hashPassword(password).then((hash) => stmts.updateUserPassword.run(hash, u.id)).catch(() => {});
    }
    res.json({ ok: true, token: signToken(u), user: publicUser(u) });
  } catch (err) {
    next(err);
  }
});

// Guest access creates a brand-new account. It never opens an existing account.
router.post('/guest', loginGuard.check, async (req, res, next) => {
  try {
    const body = req.body || {};
    const requiredCode = String(process.env.GUEST_ACCESS_CODE || '').trim();
    if (requiredCode) {
      const given = cleanText(body.accessCode, { min: 1, max: 64 });
      if (!given || given !== requiredCode) {
        return res.status(403).json({ ok: false, error: 'Código de acesso inválido. Peça o código ao organizador da sala.' });
      }
    }
    const name = normalizeUsername(body.username);
    if (!name) {
      return res.status(400).json({ ok: false, error: 'Nome do técnico inválido (2 a 18 caracteres).' });
    }
    const existing = stmts.findUserByName.get(name);
    if (existing) {
      // A guest account can be resumed by name. An account with a password cannot.
      if (Number(existing.is_guest) !== 1) {
        return res.status(409).json({ ok: false, error: 'Este nome já tem senha. Entre com usuário e senha, ou escolha outro nome.' });
      }
      loginGuard.reset(req);
      return res.json({ ok: true, token: signToken(existing), user: publicUser(existing) });
    }
    // Random password: the guest account cannot be opened by a guessed password.
    const random = crypto.randomBytes(24).toString('base64');
    let user;
    try {
      user = createUser(name, await hashPassword(random), true);
    } catch (e) {
      if (String(e && e.message).includes('UNIQUE')) {
        return res.status(409).json({ ok: false, error: 'Este nome já está em uso. Escolha outro nome.' });
      }
      throw e;
    }
    loginGuard.reset(req);
    res.json({ ok: true, token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
