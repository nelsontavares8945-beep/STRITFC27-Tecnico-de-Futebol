'use strict';
const express = require('express');
const router = express.Router();
const { stmts, createLeague } = require('../db');
const { authMiddleware } = require('../auth');
const ws = require('../ws');

router.use(authMiddleware);

router.get('/', (req, res) => {
  const mine = stmts.listLeaguesForUser.all(req.user.sub);
  res.json({ ok: true, leagues: mine });
});

router.get('/open', (req, res) => {
  const list = stmts.listOpenLeagues.all();
  res.json({ ok: true, leagues: list });
});

router.post('/', (req, res) => {
  const { name } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ ok: false, error: 'Nome da liga obrigatório' });
  const league = createLeague(req.user.sub, String(name).trim());
  res.json({ ok: true, league });
});

router.get('/:code', (req, res) => {
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  const members = stmts.listMembers.all(league.id);
  res.json({ ok: true, league, members });
});

router.post('/:code/join', (req, res) => {
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  if (league.status !== 'open') return res.status(400).json({ ok: false, error: 'Liga fechada' });
  stmts.insertMember.run(league.id, req.user.sub, null);
  const members = stmts.listMembers.all(league.id);
  ws.broadcast(league.code, { type: 'league-update', league, members });
  res.json({ ok: true, league, members });
});

router.post('/:code/team', (req, res) => {
  const { teamName } = req.body || {};
  if (!teamName || !String(teamName).trim()) return res.status(400).json({ ok: false, error: 'Nome do time obrigatório' });
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  // check membership
  const mem = stmts.listMembers.all(league.id).find(m => m.user_id === req.user.sub);
  if (!mem) return res.status(403).json({ ok: false, error: 'Você não está nesta liga' });
  // check team not taken
  const taken = stmts.listMembers.all(league.id).some(m => m.team_name === teamName && m.user_id !== req.user.sub);
  if (taken) return res.status(409).json({ ok: false, error: 'Time já escolhido por outro jogador' });
  stmts.setTeam.run(String(teamName).trim(), league.id, req.user.sub);
  const members = stmts.listMembers.all(league.id);
  ws.broadcast(league.code, { type: 'league-update', league, members });
  res.json({ ok: true, members });
});

router.post('/:code/start', (req, res) => {
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  if (league.owner_id !== req.user.sub) return res.status(403).json({ ok: false, error: 'Apenas o dono pode iniciar' });
  // mark as running (simulation logic comes in later steps)
  const upd = require('../db').db.prepare("UPDATE leagues SET status = 'running' WHERE id = ?");
  upd.run(league.id);
  const updated = stmts.findLeagueByCode.get(league.code);
  const members = stmts.listMembers.all(league.id);
  ws.broadcast(league.code, { type: 'league-started', league: updated, members });
  res.json({ ok: true, league: updated, members });
});

module.exports = router;