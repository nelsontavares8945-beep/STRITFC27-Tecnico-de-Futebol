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
  const r = Number.isFinite(+round) ? +round : 0;
  const league = stmts.findLeagueByCode.get(req.params.code.toUpperCase());
  if (!league) return res.status(404).json({ ok: false, error: 'Liga não encontrada' });
  const mem = stmts.listMembers.all(league.id).find(m => m.user_id === req.user.sub);
  if (!mem) return res.status(403).json({ ok: false, error: 'Você não está nesta liga' });

  const results = sim.simulateRound(fixtures || []);
  // persist
  stmts.deleteRoundMatches.run(league.id, r);
  for (const fx of results) {
    stmts.insertMatch.run(league.id, r, String(fx.home), String(fx.away), fx.hg, fx.ag, fx.pen ? fx.pen[0] : null, fx.pen ? fx.pen[1] : null, JSON.stringify(fx));
  }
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