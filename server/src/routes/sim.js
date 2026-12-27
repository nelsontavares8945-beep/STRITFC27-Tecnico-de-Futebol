'use strict';
const express = require('express');
const router = express.Router();
const sim = require('../sim');
const { stmts, db, getLeagueState, withTransaction } = require('../db');
const { authMiddleware } = require('../auth');
const { normalizeCode, cleanText, toInt } = require('../validation');
const ws = require('../ws');

router.use(authMiddleware);

const MAX_FIXTURES = 60;

function loadLeague(rawCode, res) {
  const code = normalizeCode(rawCode);
  if (!code) {
    res.status(400).json({ ok: false, error: 'Código de liga inválido.' });
    return null;
  }
  const league = stmts.findLeagueByCode.get(code);
  if (!league) {
    res.status(404).json({ ok: false, error: 'Liga não encontrada' });
    return null;
  }
  return league;
}

function requireMember(league, req, res) {
  const mem = stmts.findMember.get(league.id, req.user.sub);
  if (!mem) {
    res.status(403).json({ ok: false, error: 'Você não está nesta liga' });
    return null;
  }
  return mem;
}

// Team strengths come from the league state saved on the server, never from the client.
function teamStrengths(leagueId) {
  const stored = getLeagueState(leagueId).state;
  const map = new Map();
  if (stored && Array.isArray(stored.teams)) {
    for (const t of stored.teams) {
      if (!t || typeof t.name !== 'string') continue;
      const s = Number(t.strength);
      map.set(t.name, Number.isFinite(s) ? Math.max(30, Math.min(99, s)) : 70);
    }
  }
  return map;
}

function clampStrength(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 70;
  return Math.max(30, Math.min(99, n));
}

// One match, used for cup ties. In a league, the strengths are read from the DB.
router.post('/sim/match', (req, res) => {
  const body = req.body || {};
  const cup = body.cup === true;
  const homeName = cleanText(body.home, { min: 1, max: 60 });
  const awayName = cleanText(body.away, { min: 1, max: 60 });
  const rawCode = typeof body.leagueCode === 'string' ? body.leagueCode.trim() : '';
  const code = rawCode ? normalizeCode(rawCode) : null;
  if (rawCode && !code) return res.status(400).json({ ok: false, error: 'Código de liga inválido.' });
  let hs, as;
  if (code) {
    const league = loadLeague(code, res);
    if (!league) return;
    if (!requireMember(league, req, res)) return;
    if (!homeName || !awayName) return res.status(400).json({ ok: false, error: 'home e away são obrigatórios na liga' });
    const map = teamStrengths(league.id);
    if (!map.has(homeName)) return res.status(400).json({ ok: false, error: `Time desconhecido na liga: ${homeName}` });
    if (!map.has(awayName)) return res.status(400).json({ ok: false, error: `Time desconhecido na liga: ${awayName}` });
    hs = map.get(homeName);
    as = map.get(awayName);
  } else if (homeName && awayName) {
    hs = clampStrength(body.homeStrength);
    as = clampStrength(body.awayStrength);
  } else if (!homeName && !awayName) {
    hs = clampStrength(body.homeStrength);
    as = clampStrength(body.awayStrength);
  } else {
    return res.status(400).json({ ok: false, error: 'Informe os dois times (home e away).' });
  }
  if (cup) {
    const r = sim.simCupTie(hs, as);
    return res.json({ ok: true, homeGoals: r.hg, awayGoals: r.ag, pen: r.pen, winner: r.winner });
  }
  const s = sim.simMatch(hs, as);
  return res.json({ ok: true, homeGoals: s[0], awayGoals: s[1] });
});

// Simulate a full round for a league, persist the results in one transaction.
// The client only names the fixtures; strengths and scores are server-side.
router.post('/leagues/:code/simulate-round', (req, res, next) => {
  const league = loadLeague(req.params.code, res);
  if (!league) return;
  if (!requireMember(league, req, res)) return;
  const body = req.body || {};
  const round = toInt(body.round, { min: 0, max: 10000 });
  if (round === null) return res.status(400).json({ ok: false, error: 'Rodada inválida (inteiro >= 0)' });
  if (!Array.isArray(body.fixtures) || body.fixtures.length === 0) {
    return res.status(400).json({ ok: false, error: 'fixtures deve ser um array não vazio' });
  }
  if (body.fixtures.length > MAX_FIXTURES) {
    return res.status(400).json({ ok: false, error: `fixtures aceita no máximo ${MAX_FIXTURES} jogos` });
  }
  const fixtures = [];
  for (const fx of body.fixtures) {
    if (!fx || typeof fx !== 'object' || Array.isArray(fx)) {
      return res.status(400).json({ ok: false, error: 'Cada jogo deve ser um objeto com home e away' });
    }
    const home = cleanText(fx.home, { min: 1, max: 60 });
    const away = cleanText(fx.away, { min: 1, max: 60 });
    if (!home || !away) return res.status(400).json({ ok: false, error: 'home e away são obrigatórios' });
    if (home === away) return res.status(400).json({ ok: false, error: 'home e away devem ser times diferentes' });
    if (fx.cup !== undefined && typeof fx.cup !== 'boolean') {
      return res.status(400).json({ ok: false, error: 'cup deve ser boolean' });
    }
    fixtures.push({ home, away, cup: fx.cup === true });
  }

  try {
    const results = withTransaction(() => {
      const strengths = teamStrengths(league.id);
      for (const fx of fixtures) {
        if (!strengths.has(fx.home)) throw Object.assign(new Error(`Time desconhecido na liga: ${fx.home}`), { status: 400 });
        if (!strengths.has(fx.away)) throw Object.assign(new Error(`Time desconhecido na liga: ${fx.away}`), { status: 400 });
      }
      const simulated = sim.simulateRound(fixtures.map(fx => ({
        home: fx.home,
        away: fx.away,
        homeStrength: strengths.get(fx.home),
        awayStrength: strengths.get(fx.away),
        cup: fx.cup,
      })));
      stmts.deleteRoundMatches.run(league.id, round);
      for (const fx of simulated) {
        stmts.insertMatch.run(
          league.id, round, fx.home, fx.away, fx.hg, fx.ag,
          fx.pen ? fx.pen[0] : null, fx.pen ? fx.pen[1] : null, JSON.stringify(fx),
        );
      }
      db.prepare('UPDATE leagues SET current_round = MAX(current_round, ?) WHERE id = ?').run(round + 1, league.id);
      return simulated;
    });
    ws.broadcast(league.code, { type: 'round-simulated', round, results });
    res.json({ ok: true, round, results });
  } catch (err) {
    if (err && err.status === 400) return res.status(400).json({ ok: false, error: err.message });
    next(err);
  }
});

// List matches for a league (optionally by round).
router.get('/leagues/:code/matches', (req, res) => {
  const league = loadLeague(req.params.code, res);
  if (!league) return;
  if (!requireMember(league, req, res)) return;
  const round = req.query.round;
  let rows;
  if (round !== undefined && round !== '') {
    const r = toInt(round, { min: 0, max: 10000 });
    if (r === null) return res.status(400).json({ ok: false, error: 'Rodada inválida' });
    rows = stmts.listMatchesByRound.all(league.id, r);
  } else {
    rows = stmts.listMatches.all(league.id);
  }
  res.json({ ok: true, matches: rows });
});

module.exports = router;
