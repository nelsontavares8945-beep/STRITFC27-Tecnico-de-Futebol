'use strict';
// End-to-end API tests: real server process, real SQLite file, real WebSocket.
// Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const WebSocket = require('ws');

const PORT = Number(process.env.TEST_PORT || 4599);
const BASE = `http://127.0.0.1:${PORT}`;
const DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'stritfc27-test-'));

let server;
const tokens = {};
let leagueCode = '';

async function api(pathname, { method = 'GET', token, body, raw } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const r = await fetch(BASE + pathname, {
    method,
    headers,
    body: body === undefined ? undefined : (raw ? body : JSON.stringify(body)),
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  return { status: r.status, data, text, headers: r.headers };
}

function waitForServer() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = async () => {
      try {
        const r = await fetch(BASE + '/api/health');
        if (r.ok) return resolve();
      } catch (e) { /* not up yet */ }
      if (Date.now() - started > 20000) return reject(new Error('server did not start'));
      setTimeout(tick, 150);
    };
    tick();
  });
}

function wsConnect(ticketUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(ticketUrl.replace(/^http/, 'ws'));
    ws.once('open', () => resolve(ws));
    ws.once('error', reject);
    ws.once('close', (code, reason) => reject(new Error(`closed ${code} ${reason}`)));
  });
}

function nextMessage(ws, type) {
  return new Promise((resolve) => {
    const handler = (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch (e) { return; }
      if (type && msg.type !== type) return;
      ws.off('message', handler);
      resolve(msg);
    };
    ws.on('message', handler);
  });
}

function closedCode(ws) {
  return new Promise((resolve) => {
    if (ws.readyState === WebSocket.CLOSED) return resolve(1008);
    ws.once('close', (code) => resolve(code));
  });
}

test.before(async () => {
  server = spawn(process.execPath, ['src/index.js'], {
    cwd: path.join(__dirname, '..'),
    env: {
      ...process.env,
      PORT: String(PORT),
      DATA_DIR,
      ENV_FILE: '/dev/null',
      JWT_SECRET: 'test-secret-with-more-than-16-chars',
      CORS_ORIGIN: '*',
      GUEST_ACCESS_CODE: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stderr.on('data', (chunk) => process.stderr.write('[server] ' + chunk));
  await waitForServer();
});

test.after(async () => {
  if (server) {
    server.kill('SIGTERM');
    await new Promise((resolve) => server.once('exit', resolve));
  }
  fs.rmSync(DATA_DIR, { recursive: true, force: true });
});

test('serve o jogo novo em server/public', async () => {
  const page = await api('/');
  assert.equal(page.status, 200);
  assert.match(page.text, /realtime-browser\.js\?v=2/);
  assert.match(page.text, /shared-state\.js\?v=3/);
  assert.match(page.text, /app\.js\?v=131/);
  const realtime = await api('/realtime-browser.js?v=2');
  assert.equal(realtime.status, 200);
});

test('login: hash forte, validação e limite de tentativas', async () => {
  assert.equal((await api('/api/auth/register', { method: 'POST', body: { username: 'A', password: '123456' } })).status, 400);
  assert.equal((await api('/api/auth/register', { method: 'POST', body: { username: 'Tec A', password: '123' } })).status, 400);

  const a = await api('/api/auth/register', { method: 'POST', body: { username: 'Tec A', password: 'senha-forte-1' } });
  assert.equal(a.status, 200);
  assert.ok(a.data.token);
  tokens.a = a.data.token;

  const b = await api('/api/auth/register', { method: 'POST', body: { username: 'Tec B', password: 'senha-forte-2' } });
  assert.equal(b.status, 200);
  tokens.b = b.data.token;

  const c = await api('/api/auth/register', { method: 'POST', body: { username: 'Tec C', password: 'senha-forte-3' } });
  assert.equal(c.status, 200);
  tokens.c = c.data.token;

  const guest = await api('/api/auth/guest', { method: 'POST', body: { username: 'Convidado 1' } });
  assert.equal(guest.status, 200);
  tokens.guest = guest.data.token;

  const guestAgain = await api('/api/auth/guest', { method: 'POST', body: { username: 'Convidado 1' } });
  assert.equal(guestAgain.status, 200, 'conta de convidado pode ser retomada pelo nome');
  assert.equal(guestAgain.data.user.id, guest.data.user.id);

  const guestTaken = await api('/api/auth/guest', { method: 'POST', body: { username: 'Tec A' } });
  assert.equal(guestTaken.status, 409, 'convidado não pode abrir conta com senha');

  const noUser = await api('/api/auth/guest', { method: 'POST', body: { username: 'x' } });
  assert.equal(noUser.status, 400);

  // 8 wrong passwords lock this user for a while; the right password is refused too.
  for (let i = 0; i < 8; i++) {
    const bad = await api('/api/auth/login', { method: 'POST', body: { username: 'Tec A', password: 'errada' } });
    assert.equal(bad.status, 401);
  }
  const locked = await api('/api/auth/login', { method: 'POST', body: { username: 'Tec A', password: 'senha-forte-1' } });
  assert.equal(locked.status, 429);
  assert.ok(locked.data.error);

  const other = await api('/api/auth/login', { method: 'POST', body: { username: 'Tec B', password: 'senha-forte-2' } });
  assert.equal(other.status, 200);
});

test('liga, membros e times', async () => {
  const created = await api('/api/leagues', { method: 'POST', token: tokens.a, body: { name: 'Liga Teste' } });
  assert.equal(created.status, 200);
  leagueCode = created.data.league.code;
  assert.match(leagueCode, /^[A-Z0-9]{6}$/);

  assert.equal((await api(`/api/leagues/${leagueCode}/join`, { method: 'POST', token: tokens.b })).status, 200);
  assert.equal((await api(`/api/leagues/${leagueCode}/join`, { method: 'POST', token: tokens.c })).status, 200);

  assert.equal((await api(`/api/leagues/${leagueCode}/team`, { method: 'POST', token: tokens.a, body: { teamName: 'Alfa' } })).status, 200);
  assert.equal((await api(`/api/leagues/${leagueCode}/team`, { method: 'POST', token: tokens.b, body: { teamName: 'Beta' } })).status, 200);
  assert.equal((await api(`/api/leagues/${leagueCode}/team`, { method: 'POST', token: tokens.c, body: { teamName: 'Alfa' } })).status, 409);

  const badCode = await api('/api/leagues/nao-existe/state', { token: tokens.a });
  assert.equal(badCode.status, 400);
});

test('estado da sala: dono do time, versão e tamanho', async () => {
  const baseState = (over = {}) => ({
    season: 1,
    round: 0,
    teams: [
      { name: 'Alfa', strength: 80, squad: [] },
      { name: 'Beta', strength: 70, squad: [] },
      { name: 'Gama', strength: 60, squad: [] },
    ],
    table: [],
    fixtures: [],
    resultsByRound: [],
    ...over,
  });

  // C is a member without a team: cannot save the shared state.
  const noTeam = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.c, body: { state: baseState(), version: 1 } });
  assert.equal(noTeam.status, 403);

  // The state must include the coach's own team.
  const wrongTeams = await api(`/api/leagues/${leagueCode}/state`, {
    method: 'PUT', token: tokens.a,
    body: { state: baseState({ teams: [{ name: 'Outro', strength: 80 }] }), version: 1 },
  });
  assert.equal(wrongTeams.status, 400);

  const first = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.a, body: { state: baseState(), version: 1 } });
  assert.equal(first.status, 200);
  assert.equal(first.data.version, 1);

  const sameVersion = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.a, body: { state: baseState(), version: 1 } });
  assert.equal(sameVersion.status, 409, 'versao igual é recusada');
  assert.equal(sameVersion.data.version, 1);

  const lower = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.a, body: { state: baseState(), version: 0 } });
  assert.equal(lower.status, 409);

  const next = await api(`/api/leagues/${leagueCode}/state`, {
    method: 'PUT', token: tokens.a,
    body: { state: baseState({ round: 1 }), version: 2 },
  });
  assert.equal(next.status, 200);

  // B sends version 2 (stale) with a tampered copy of A's club: refused.
  const tampered = baseState({
    teams: [
      { name: 'Alfa', strength: 99, squad: [] },
      { name: 'Beta', strength: 55, squad: [] },
      { name: 'Gama', strength: 65, squad: [] },
    ],
  });
  const stale = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.b, body: { state: tampered, version: 2 } });
  assert.equal(stale.status, 409);
  assert.equal(stale.data.state.teams.find((t) => t.name === 'Alfa').strength, 80);

  // With the right version B changes only Beta; Alfa stays as the server saved it.
  const merged = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.b, body: { state: tampered, version: 3 } });
  assert.equal(merged.status, 200);
  const alfa = merged.data.state.teams.find((t) => t.name === 'Alfa');
  const beta = merged.data.state.teams.find((t) => t.name === 'Beta');
  assert.equal(alfa.strength, 80, 'outro técnico não altera o meu time');
  assert.equal(beta.strength, 55, 'o dono do time altera o próprio time');
  const gama = merged.data.state.teams.find((t) => t.name === 'Gama');
  assert.equal(gama.strength, 65, 'time da IA é gravado pelo técnico que jogou a rodada');

  // Size limit: a state above 4 MB is refused.
  const big = baseState({ padding: 'x'.repeat(4.6 * 1024 * 1024) });
  const tooBig = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.a, body: { state: big, version: 4 } });
  assert.equal(tooBig.status, 413);

  // Two coaches try to save version 4 at the same time: one wins, one gets 409.
  const [r1, r2] = await Promise.all([
    api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.a, body: { state: baseState({ round: 2 }), version: 4 } }),
    api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.b, body: { state: baseState({ round: 3 }), version: 4 } }),
  ]);
  const codes = [r1.status, r2.status].sort();
  assert.deepEqual(codes, [200, 409]);
  const current = await api(`/api/leagues/${leagueCode}/state`, { token: tokens.a });
  assert.equal(current.data.version, 4);

  // The loser retries with the next version and nothing is lost.
  const retry = await api(`/api/leagues/${leagueCode}/state`, { method: 'PUT', token: tokens.a, body: { state: baseState({ round: 4 }), version: 5 } });
  assert.equal(retry.status, 200);
});

test('claim: a partida fica travada para um técnico', async () => {
  const fixture = { comp: 'liga', phase: 0, home: 'Alfa', away: 'Beta', season: 1 };

  const a = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.a, body: fixture });
  assert.equal(a.status, 200);
  assert.equal(a.data.claimed, true);

  const b = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.b, body: fixture });
  assert.equal(b.status, 200);
  assert.equal(b.data.claimed, false, 'o segundo técnico não joga a mesma partida');

  const again = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.a, body: fixture });
  assert.equal(again.data.claimed, true);

  // Home and away swapped is the same fixture.
  const swapped = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.b, body: { ...fixture, home: 'Beta', away: 'Alfa' } });
  assert.equal(swapped.data.claimed, false);

  const stranger = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.b, body: { ...fixture, home: 'Gama', away: 'Delta' } });
  assert.equal(stranger.status, 403);

  const badComp = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.a, body: { ...fixture, comp: 'outra' } });
  assert.equal(badComp.status, 400);

  const outsider = await api(`/api/leagues/${leagueCode}/claim`, { method: 'POST', token: tokens.guest, body: fixture });
  assert.equal(outsider.status, 403);
});

test('rodada é calculada no servidor, ignorando forças do cliente', async () => {
  const fake = [
    { home: 'Alfa', away: 'Beta', homeStrength: 999, awayStrength: 1 },
  ];
  const sim = await api(`/api/leagues/${leagueCode}/simulate-round`, { method: 'POST', token: tokens.a, body: { round: 0, fixtures: fake } });
  assert.equal(sim.status, 200);
  assert.equal(sim.data.results.length, 1);
  const r = sim.data.results[0];
  assert.ok(r.hg >= 0 && r.hg <= 8, 'placar coerente com a força do banco');
  assert.ok(r.ag >= 0 && r.ag <= 8);

  const matches = await api(`/api/leagues/${leagueCode}/matches?round=0`, { token: tokens.b });
  assert.equal(matches.status, 200);
  assert.equal(matches.data.matches.length, 1);
  assert.equal(matches.data.matches[0].home, 'Alfa');

  const unknown = await api(`/api/leagues/${leagueCode}/simulate-round`, { method: 'POST', token: tokens.a, body: { round: 1, fixtures: [{ home: 'Alfa', away: 'Fantasma' }] } });
  assert.equal(unknown.status, 400);
  assert.match(unknown.data.error, /desconhecido/i);

  const empty = await api(`/api/leagues/${leagueCode}/simulate-round`, { method: 'POST', token: tokens.a, body: { round: 1, fixtures: [] } });
  assert.equal(empty.status, 400);

  const outsider = await api(`/api/leagues/${leagueCode}/simulate-round`, { method: 'POST', token: tokens.guest, body: { round: 1, fixtures: fake } });
  assert.equal(outsider.status, 403);

  // Cup tie in a league also uses the strength from the DB.
  const one = await api('/api/sim/match', { method: 'POST', token: tokens.a, body: { cup: true, home: 'Alfa', away: 'Beta', leagueCode: leagueCode, homeStrength: 999, awayStrength: 1 } });
  assert.equal(one.status, 200);
  assert.ok(one.data.homeGoals <= 8 && one.data.awayGoals <= 8);
  const unknownMatch = await api('/api/sim/match', { method: 'POST', token: tokens.a, body: { home: 'Alfa', away: 'Fantasma', leagueCode: leagueCode } });
  assert.equal(unknownMatch.status, 400);
});

test('ticket de tempo real: curto, de uso único e ligado à sala', async () => {
  const noAuth = await api('/api/realtime/ticket', { method: 'POST', body: { room: leagueCode } });
  assert.equal(noAuth.status, 401);

  const noRoom = await api('/api/realtime/ticket', { method: 'POST', token: tokens.a, body: {} });
  assert.equal(noRoom.status, 400);

  const unknown = await api('/api/realtime/ticket', { method: 'POST', token: tokens.a, body: { room: 'ZZZZZZ' } });
  assert.equal(unknown.status, 404);

  const outsider = await api('/api/realtime/ticket', { method: 'POST', token: tokens.guest, body: { room: leagueCode } });
  assert.equal(outsider.status, 403);

  const ok = await api('/api/realtime/ticket', { method: 'POST', token: tokens.a, body: { room: leagueCode } });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.expiresInMs > 0 && ok.data.expiresInMs <= 300000);

  const ws = await wsConnect(BASE.replace(/^http/, 'ws') + ok.data.websocketUrl);
  const ready = await nextMessage(ws, 'ready');
  assert.ok(ready.expiresInMs > 0);

  // The URL is a path; the client resolves it against the API origin.
  assert.match(ok.data.websocketUrl, /^\/ws\?ticket=/);

  // The same ticket cannot be used twice.
  const reused = new WebSocket(BASE.replace(/^http/, 'ws') + ok.data.websocketUrl);
  const code = await closedCode(reused);
  assert.equal(code, 1008);

  // Broadcast reaches the other coach in the room.
  const ticketB = await api('/api/realtime/ticket', { method: 'POST', token: tokens.b, body: { room: leagueCode } });
  const wsB = await wsConnect(BASE.replace(/^http/, 'ws') + ticketB.data.websocketUrl);
  await nextMessage(wsB, 'ready');
  const incoming = nextMessage(wsB, 'broadcast');
  ws.send(JSON.stringify({ type: 'broadcast', event: 'league-state-updated', data: { version: 9 } }));
  const got = await incoming;
  assert.equal(got.event, 'league-state-updated');
  assert.equal(got.data.version, 9);

  ws.close();
  wsB.close();
});
