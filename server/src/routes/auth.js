'use strict';
const express = require('express');
const router = express.Router();
const { authRateLimiter } = require('../security');
router.use(authRateLimiter);
const { stmts, createUser } = require('../db');
const { hashPassword, verifyPassword, signToken } = require('../auth');

router.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ ok: false, error: 'Usuário e senha obrigatórios' });
  if (String(username).length < 3) return res.status(400).json({ ok: false, error: 'Usuário deve ter ao menos 3 caracteres' });
  if (String(password).length < 4) return res.status(400).json({ ok: false, error: 'Senha deve ter ao menos 4 caracteres' });
  if (stmts.findUserByName.get(username)) return res.status(409).json({ ok: false, error: 'Usuário já existe' });
  const user = createUser(username, hashPassword(password));
  const token = signToken(user);
  res.json({ ok: true, token, user: { id: user.id, username: user.username } });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ ok: false, error: 'Usuário e senha obrigatórios' });
  const u = stmts.findUserByName.get(username);
  if (!u || !verifyPassword(password, u.password_hash)) {
    return res.status(401).json({ ok: false, error: 'Usuário ou senha inválidos' });
  }
  const token = signToken(u);
  res.json({ ok: true, token, user: { id: u.id, username: u.username } });
});

const crypto = require('crypto');

router.post('/guest', (req, res) => {
  const { username } = req.body || {};
  if (!username || String(username).trim().length < 2) return res.status(400).json({ ok: false, error: 'Nome do técnico obrigatório (mín. 2 caracteres)' });
  const name = String(username).trim().slice(0, 18);
  let u = stmts.findUserByName.get(name);
  if (!u) {
    const dummyHash = crypto.randomBytes(16).toString('hex') + ':' + crypto.randomBytes(32).toString('hex');
    u = createUser(name, dummyHash);
  }
  const token = signToken(u);
  res.json({ ok: true, token, user: { id: u.id, username: u.username } });
});

module.exports = router;