'use strict';
const express = require('express');
const router = express.Router();
const sim = require('../sim');
const { stmts } = require('../db');
const { authMiddleware } = require('../auth');
const ws = require('../ws');

router.use(authMiddleware);

// Simulate a single match (source of truth).
router.post('/sim/match', (req, res) => {
  const { homeStrength, awayStrength, cup } = req.body || {};
  const hs = Number(homeStrength) || 70;
  const as = Number(awayStrength) || 70;
  if (cup) {
    const r = sim.simCupTie(hs, as);
    return res.json({ ok: true, homeGoals: r.hg, awayGoals: r.ag, pen: r.pen, winner: r.winner });
  }
  const s = sim.simMatch(hs, as);
  return res.json({ ok: true, homeGoals: s[0], awayGoals: s[1] });
});

// Simulate a full round for a league, persist results, broadcast.
router.post('/leagues/:code/simulate-round', (req, res) => {
  const { round, fixtures } = req.body || {};
  if (!Number.isInteger(+round) || +round < 0) return res.status(400).json({ ok: false, error: 'Rodada inválida (inteiro >= 0)' });
  const r = +round;
  if (!Array.isArray(fixtures) || fixtures.length === 0) return res.status(400).json({ ok: false, error: 'fixtures deve ser um array não vazio' });
  for (const fx of fixtures) {
    if (!fx || typeof fx !== 'object') return res.status(400).json({ ok: false, error: 'Fixture inválido' });
    if (fx.home === undefined || fx.home === null || String(fx.home).trim() === '') return res.status(400).json({ ok: false, error: 'home obrigatório' });
    if (fx.away === undefined || fx.away === null || String(fx.away).trim() === '') return res.status(400).json({ ok: false, error: 'away obrigatório' });
    if (!Number.isFinite(+fx.homeStrength)) return res.status(400).json({ ok: false, error: 'homeStrength deve ser número' });
    if (!Number.isFinite(+fx.awayStrength)) return res.status(400).json({ ok: false, error: 'awayStrength deve ser número' });
    if (fx.cup !== undefined && typeof fx.cup !== 'boolean') return res.status(400).json({ ok: false, error: 'cup deve ser boolean' });
  }
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  const mem = stmts.listMembers.all(league.id).find(m => m.user_id === req.user.sub);
  if (!mem) return res.status(403).json({ ok: false, error: 'Você não está nesta liga' });

  // normalize
  const norm = fixtures.map(fx => ({
    home: String(fx.home), away: String(fx.away),
    homeStrength: +fx.homeStrength, awayStrength: +fx.awayStrength,
    cup: !!fx.cup,
  }));
  const results = sim.simulateRound(norm);
  // persist
  stmts.deleteRoundMatches.run(league.id, r);
  for (const fx of results) {
    stmts.insertMatch.run(league.id, r, String(fx.home), String(fx.away), fx.hg, fx.ag, fx.pen ? fx.pen[0] : null, fx.pen ? fx.pen[1] : null, JSON.stringify(fx));
  }
  // advance current round on the server (source of truth)
  try { require('../db').db.prepare('UPDATE leagues SET current_round = MAX(current_round, ?) WHERE id = ?').run(r + 1, league.id); } catch (e) {}
  ws.broadcast(league.code, { type: 'round-simulated', round: r, results });
  res.json({ ok: true, round: r, results });
});

// List matches for a league (optionally by round).
router.get('/leagues/:code/matches', (req, res) => {
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  const round = req.query.round;
  const rows = (round !== undefined && round !== '')
    ? stmts.listMatchesByRound.all(league.id, +round)
    : stmts.listMatches.all(league.id);
  res.json({ ok: true, matches: rows });
});

module.exports = router;