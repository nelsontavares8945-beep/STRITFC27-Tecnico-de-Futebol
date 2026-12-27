'use strict';
const express = require('express');
const router = express.Router();
const { stmts, db, createLeague, getLeagueState, saveLeagueState, withTransaction } = require('../db');
const { authMiddleware } = require('../auth');
const { normalizeCode, cleanText, isPlainObject, toInt, byteSize } = require('../validation');
const ws = require('../ws');

router.use(authMiddleware);

const STATE_MAX_BYTES = 4 * 1024 * 1024;
const COMPS = new Set(['liga', 'copa', 'continental']);

function loadLeague(req, res) {
  const code = normalizeCode(req.params.code);
  if (!code) {
    res.status(400).json({ ok: false, error: 'Código de liga inválido (4 a 12 letras ou números).' });
    return null;
  }
  const league = stmts.findLeagueByCode.get(code);
  if (!league) {
    res.status(404).json({ ok: false, error: 'Liga não encontrada' });
    return null;
  }
  return league;
}

function membership(league, userId) {
  return stmts.findMember.get(league.id, userId) || null;
}

function requireMember(league, req, res) {
  const mem = membership(league, req.user.sub);
  if (!mem) {
    res.status(403).json({ ok: false, error: 'Você não está nesta liga' });
    return null;
  }
  return mem;
}

function badRequest(res, error) {
  return res.status(400).json({ ok: false, error });
}

router.get('/', (req, res) => {
  res.json({ ok: true, leagues: stmts.listLeaguesForUser.all(req.user.sub) });
});

router.get('/open', (req, res) => {
  res.json({ ok: true, leagues: stmts.listOpenLeagues.all() });
});

router.post('/', (req, res) => {
  const name = cleanText((req.body || {}).name, { min: 2, max: 40 });
  if (!name) return badRequest(res, 'Informe o nome da liga (2 a 40 caracteres).');
  const league = createLeague(req.user.sub, name);
  res.json({ ok: true, league });
});

router.get('/:code', (req, res) => {
  const league = loadLeague(req, res);
  if (!league) return;
  const members = stmts.listMembers.all(league.id);
  res.json({ ok: true, league, members });
});

router.post('/:code/join', (req, res) => {
  const league = loadLeague(req, res);
  if (!league) return;
  if (league.status !== 'open') return res.status(400).json({ ok: false, error: 'Liga fechada' });
  const count = stmts.memberCount.get(league.id).c;
  if (count >= 8) return res.status(400).json({ ok: false, error: 'Esta liga já tem o máximo de técnicos.' });
  stmts.insertMember.run(league.id, req.user.sub, null);
  const members = stmts.listMembers.all(league.id);
  ws.broadcast(league.code, { type: 'league-update', league, members });
  res.json({ ok: true, league, members });
});

router.post('/:code/team', (req, res) => {
  const league = loadLeague(req, res);
  if (!league) return;
  const mem = requireMember(league, req, res);
  if (!mem) return;
  const teamName = cleanText((req.body || {}).teamName, { min: 1, max: 60 });
  if (!teamName) return badRequest(res, 'Informe o nome do time (1 a 60 caracteres).');
  const members = stmts.listMembers.all(league.id);
  if (members.some(m => m.team_name === teamName && m.user_id !== req.user.sub)) {
    return res.status(409).json({ ok: false, error: 'Time já escolhido por outro jogador' });
  }
  stmts.setTeam.run(teamName, league.id, req.user.sub);
  const updated = stmts.listMembers.all(league.id);
  ws.broadcast(league.code, { type: 'league-update', league, members: updated });
  res.json({ ok: true, members: updated });
});

router.post('/:code/start', (req, res) => {
  const league = loadLeague(req, res);
  if (!league) return;
  if (league.owner_id !== req.user.sub) return res.status(403).json({ ok: false, error: 'Apenas o dono pode iniciar' });
  db.prepare("UPDATE leagues SET status = 'running' WHERE id = ?").run(league.id);
  const updated = stmts.findLeagueById.get(league.id);
  const members = stmts.listMembers.all(league.id);
  ws.broadcast(league.code, { type: 'league-started', league: updated, members });
  res.json({ ok: true, league: updated, members });
});

// Get the authoritative league state (shared by all members).
router.get('/:code/state', (req, res) => {
  const league = loadLeague(req, res);
  if (!league) return;
  if (!requireMember(league, req, res)) return;
  const s = getLeagueState(league.id);
  res.json({ ok: true, version: s.version, updatedAt: s.updatedAt, state: s.state });
});

// Clubs of other human coaches stay as the server saved them. AI clubs are free:
// the coach who plays the round is the one that updates them.
function keepOtherTeams(stored, incoming, protectedNames) {
  if (!stored || !protectedNames || !protectedNames.size) return incoming;
  if (!Array.isArray(stored.teams) || !Array.isArray(incoming.teams)) return incoming;
  const storedByName = new Map(stored.teams.filter(t => t && t.name).map(t => [t.name, t]));
  const teams = incoming.teams.map((t) => (
    t && protectedNames.has(t.name) && storedByName.has(t.name) ? storedByName.get(t.name) : t
  ));
  return Object.assign({}, incoming, { teams });
}

// Names of the clubs of the other coaches in the league (not the caller's club).
function otherHumanTeams(league, userId) {
  const names = new Set();
  for (const m of stmts.listMembers.all(league.id)) {
    const name = cleanText(m.team_name, { min: 1, max: 60 });
    if (name && m.user_id !== userId) names.add(name);
  }
  return names;
}

// Save the league state. Only a coach with a team, or the league owner, can save.
// The client sends the version it wants to write (last seen + 1). The server only
// accepts exactly current + 1, so an out-of-date client can never overwrite.
router.put('/:code/state', (req, res, next) => {
  const league = loadLeague(req, res);
  if (!league) return;
  const mem = requireMember(league, req, res);
  if (!mem) return;
  const isOwner = league.owner_id === req.user.sub;
  const teamName = cleanText(mem.team_name, { min: 1, max: 60 });
  if (!isOwner && !teamName) {
    return res.status(403).json({ ok: false, error: 'Escolha um time na liga antes de salvar o estado da sala.' });
  }
  const lockedTeams = otherHumanTeams(league, req.user.sub);
  const body = req.body || {};
  if (!isPlainObject(body.state)) return badRequest(res, 'state deve ser um objeto');
  if (byteSize(body.state) > STATE_MAX_BYTES) {
    return res.status(413).json({ ok: false, error: 'Estado grande demais. O limite da sala é 4 MB.' });
  }
  const clientVer = toInt(body.version, { min: 0, max: 1000000 });
  if (clientVer === null) return badRequest(res, 'version deve ser um número inteiro maior ou igual a 0');
  let round = null;
  if (body.currentRound !== undefined && body.currentRound !== null) {
    round = toInt(body.currentRound, { min: 0, max: 10000 });
    if (round === null) return badRequest(res, 'currentRound deve ser um número inteiro maior ou igual a 0');
  }
  if (teamName && Array.isArray(body.state.teams) && !body.state.teams.some(t => t && t.name === teamName)) {
    return badRequest(res, `O estado precisa incluir o seu time (${teamName}).`);
  }

  try {
    const saved = withTransaction(() => {
      const cur = getLeagueState(league.id);
      const curVer = cur.version || 0;
      // The first save seeds the version. After that only current + 1 is accepted.
      if (cur.state && clientVer !== curVer + 1) {
        const err = new Error('stale');
        err.status = 409;
        err.version = curVer;
        err.state = cur.state;
        throw err;
      }
      const nextVer = cur.state ? curVer + 1 : Math.max(1, clientVer);
      const merged = keepOtherTeams(cur.state, body.state, lockedTeams);
      saveLeagueState(league.id, merged, nextVer, round);
      return { version: nextVer, state: merged };
    });
    ws.broadcast(league.code, { type: 'league-state-updated', version: saved.version, state: saved.state });
    res.json({ ok: true, version: saved.version, state: saved.state });
  } catch (err) {
    if (err && err.status === 409) {
      return res.status(409).json({
        ok: false,
        error: 'Estado desatualizado. Recarregue a liga.',
        version: err.version,
        state: err.state,
      });
    }
    next(err);
  }
});

// Lock one fixture to one coach. Called when the coach starts the match.
// A coach who does not own the claim gets { claimed: false } so the client can
// show the result instead of playing the same match twice.
router.post('/:code/claim', (req, res, next) => {
  const league = loadLeague(req, res);
  if (!league) return;
  const mem = requireMember(league, req, res);
  if (!mem) return;
  const body = req.body || {};
  const comp = cleanText(body.comp, { min: 3, max: 12 });
  if (!comp || !COMPS.has(comp)) return badRequest(res, 'comp deve ser liga, copa ou continental');
  const phase = toInt(body.phase, { min: 0, max: 999 });
  if (phase === null) return badRequest(res, 'phase deve ser um inteiro maior ou igual a 0');
  const season = toInt(body.season ?? 0, { min: 0, max: 999 });
  if (season === null) return badRequest(res, 'season inválido');
  const home = cleanText(body.home, { min: 1, max: 60 });
  const away = cleanText(body.away, { min: 1, max: 60 });
  if (!home || !away) return badRequest(res, 'home e away são obrigatórios');
  if (home === away) return badRequest(res, 'home e away devem ser times diferentes');
  const teamName = cleanText(mem.team_name, { min: 1, max: 60 });
  const isOwner = league.owner_id === req.user.sub;
  if (!isOwner && !teamName) {
    return res.status(403).json({ ok: false, error: 'Escolha um time na liga antes de jogar.' });
  }
  if (teamName && home !== teamName && away !== teamName) {
    return res.status(403).json({ ok: false, error: 'Você só pode jogar as partidas do seu time.' });
  }
  // The two coaches may see the same fixture with home and away swapped.
  // Sorting the names gives both the same claim key.
  const [t1, t2] = [home, away].sort();
  const args = [league.id, season, comp, phase, t1, t2];
  const existing = stmts.findClaim.get(...args);
  if (existing) {
    return res.json({ ok: true, claimed: existing.user_id === req.user.sub, mine: existing.user_id === req.user.sub });
  }
  try {
    stmts.insertClaim.run(...args, req.user.sub);
    return res.json({ ok: true, claimed: true, mine: true });
  } catch (err) {
    if (!String(err && err.message).includes('UNIQUE')) return next(err);
    const now = stmts.findClaim.get(...args);
    return res.json({ ok: true, claimed: !!now && now.user_id === req.user.sub, mine: !!now && now.user_id === req.user.sub });
  }
});

module.exports = router;
