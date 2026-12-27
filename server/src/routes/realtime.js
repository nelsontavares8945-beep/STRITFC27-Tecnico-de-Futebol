'use strict';
const express = require('express');
const router = express.Router();
const { stmts } = require('../db');
const { authMiddleware } = require('../auth');
const { realtimeRateLimiter } = require('../security');
const { normalizeCode } = require('../validation');
const { issueTicket, SESSION_MS } = require('../realtime');

router.use(realtimeRateLimiter);

// Path only: the client resolves it against the API origin it already uses. A proxy
// may rewrite the host, so an absolute URL built here can point to a private address.
function websocketUrl(ticket) {
  return `/ws?ticket=${encodeURIComponent(ticket)}`;
}

// The browser calls this before every WebSocket connection.
router.post('/ticket', authMiddleware, (req, res) => {
  const room = normalizeCode((req.body || {}).room);
  if (!room) return res.status(400).json({ ok: false, error: 'Informe o código da sala (4 a 12 letras ou números).' });
  const league = stmts.findLeagueByCode.get(room);
  if (!league) return res.status(404).json({ ok: false, error: 'Sala não encontrada' });
  const mem = stmts.findMember.get(league.id, req.user.sub);
  if (!mem) return res.status(403).json({ ok: false, error: 'Você não está nesta sala' });
  const ticket = issueTicket({ userId: req.user.sub, username: req.user.username, room });
  if (!ticket) return res.status(503).json({ ok: false, error: 'Muitas conexões abertas. Tente de novo em instantes.' });
  res.json({
    ok: true,
    websocketUrl: websocketUrl(ticket.token),
    expiresInMs: SESSION_MS,
  });
});

module.exports = router;
