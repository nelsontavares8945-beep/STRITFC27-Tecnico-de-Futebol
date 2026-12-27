export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // API routes
    if (path.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: String(e && e.message ? e.message : e) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    // static assets
    return env.ASSETS.fetch(request);
  }
};

// ---------- D1 schema ----------
// Os dois técnicos podem ver o mesmo jogo com casa e fora trocados, então a chave
// do claim usa os nomes em ordem. A temporada também entra na chave.
const MATCH_CLAIMS_SQL = `CREATE TABLE IF NOT EXISTS match_claims (league_id INTEGER NOT NULL, season INTEGER NOT NULL DEFAULT 0, comp TEXT NOT NULL, phase INTEGER NOT NULL, home TEXT NOT NULL, away TEXT NOT NULL, user_id INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (league_id, season, comp, phase, home, away));`;

// O schema é criado uma vez por isolate, não em cada requisição.
let schemaReady = null;
function ensureSchema(env) {
  if (!schemaReady) {
    schemaReady = initSchema(env).catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  return schemaReady;
}

async function initSchema(env) {
  const stmts = [
    `CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')));`,
    `CREATE TABLE IF NOT EXISTS leagues (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, owner_id INTEGER NOT NULL, season INTEGER NOT NULL DEFAULT 1, current_round INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'open', state_json TEXT, state_version INTEGER NOT NULL DEFAULT 0, state_updated_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));`,
    `CREATE TABLE IF NOT EXISTS league_members (league_id INTEGER NOT NULL, user_id INTEGER NOT NULL, team_name TEXT, joined_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (league_id, user_id));`,
    `CREATE TABLE IF NOT EXISTS matches (id INTEGER PRIMARY KEY AUTOINCREMENT, league_id INTEGER NOT NULL, round INTEGER NOT NULL, home TEXT NOT NULL, away TEXT NOT NULL, home_goals INTEGER NOT NULL, away_goals INTEGER NOT NULL, pen_home INTEGER, pen_away INTEGER, result_json TEXT, simulated_at TEXT NOT NULL DEFAULT (datetime('now')));`,
    MATCH_CLAIMS_SQL,
    `CREATE TABLE IF NOT EXISTS rate_limits (bucket_key TEXT PRIMARY KEY, window_start INTEGER NOT NULL, hits INTEGER NOT NULL);`,
  ];
  await env.DB.batch(stmts.map((s) => env.DB.prepare(s)));
  // fixture_claims foi trocada por match_claims, que também guarda a competição.
  // A tabela antiga é removida uma única vez, e só se ainda existir.
  const old = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'fixture_claims'").first();
  if (old) await env.DB.prepare('DROP TABLE fixture_claims').run();
  // match_claims ganhou a temporada na chave. A tabela antiga não tinha a coluna,
  // então é recriada e as reservas que ainda valem vão para a temporada 0.
  const claimCols = await env.DB.prepare('PRAGMA table_info(match_claims)').all();
  const claimNames = (claimCols.results || []).map((c) => c.name);
  if (!claimNames.includes('season')) {
    await env.DB.batch([
      env.DB.prepare('ALTER TABLE match_claims RENAME TO match_claims_old'),
      env.DB.prepare(MATCH_CLAIMS_SQL.replace('IF NOT EXISTS ', '')),
      env.DB.prepare('INSERT OR IGNORE INTO match_claims (league_id, season, comp, phase, home, away, user_id, created_at) SELECT league_id, 0, comp, phase, home, away, user_id, created_at FROM match_claims_old'),
      env.DB.prepare('DROP TABLE match_claims_old'),
    ]);
  }
  // Contas de convidado passam a ser marcadas. As contas antigas de convidado
  // ficaram sem senha, então elas são reconhecidas por isso.
  const userCols = await env.DB.prepare('PRAGMA table_info(users)').all();
  const userNames = (userCols.results || []).map((c) => c.name);
  if (!userNames.includes('is_guest')) {
    await env.DB.prepare('ALTER TABLE users ADD COLUMN is_guest INTEGER NOT NULL DEFAULT 0').run();
    await env.DB.prepare("UPDATE users SET is_guest = 1 WHERE password_hash = ''").run();
  }
}

// ---------- Validação e merge do estado ----------
const STATE_MAX_BYTES = 4 * 1024 * 1024;
const BODY_MAX_BYTES = 5 * 1024 * 1024;
const encoder = new TextEncoder();
function utf8Size(text) { return encoder.encode(text).length; }

// Os clubes dos outros técnicos humanos ficam como o servidor guardou.
// Os times da IA vão com o estado de quem jogou a rodada.
function keepOtherTeams(stored, incoming, lockedNames) {
  if (!stored || !lockedNames || !lockedNames.size) return incoming;
  if (!Array.isArray(stored.teams) || !Array.isArray(incoming.teams)) return incoming;
  const storedByName = new Map(stored.teams.filter((t) => t && t.name).map((t) => [t.name, t]));
  const teams = incoming.teams.map((t) => (
    t && lockedNames.has(t.name) && storedByName.has(t.name) ? storedByName.get(t.name) : t
  ));
  // Nenhum time some do estado da sala: o que estava guardado e não veio fica como estava.
  const present = new Set(teams.filter((t) => t && t.name).map((t) => t.name));
  for (const t of stored.teams) {
    if (t && t.name && !present.has(t.name)) {
      teams.push(t);
      present.add(t.name);
    }
  }
  return Object.assign({}, incoming, { teams });
}

// ---------- Schema do estado ----------
const TEAM_NAME_MAX = 60;
const MAX_TEAMS = 64;
const MAX_ROUNDS = 400;
const MAX_TIES_PER_ROUND = 64;

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}
function isName(value) {
  return typeof value === 'string' && value.trim() !== '' && value.length <= TEAM_NAME_MAX;
}
function isCount(value) {
  return Number.isInteger(value) && value >= 0 && value <= 9999;
}

function validateFixtures(value, label) {
  if (!Array.isArray(value) || value.length > MAX_ROUNDS) return `${label} deve ser uma lista de rodadas`;
  for (const round of value) {
    if (!Array.isArray(round) || round.length > MAX_TIES_PER_ROUND) return `${label}: cada rodada deve ser uma lista de confrontos`;
    for (const fx of round) {
      if (!isPlainObject(fx) || !isName(fx.home) || !isName(fx.away) || fx.home === fx.away) return `${label}: confronto inválido`;
    }
  }
  return null;
}

function validateResults(value, label) {
  if (!Array.isArray(value) || value.length > MAX_ROUNDS) return `${label} deve ser uma lista de rodadas`;
  for (const round of value) {
    if (!Array.isArray(round) || round.length > MAX_TIES_PER_ROUND) return `${label}: cada rodada deve ser uma lista de resultados`;
    for (const r of round) {
      if (!isPlainObject(r) || !isName(r.homeName) || !isName(r.awayName)) return `${label}: resultado sem os dois times`;
      if (!isCount(r.hg) || !isCount(r.ag)) return `${label}: placar inválido`;
      if (r.pen != null && (!Array.isArray(r.pen) || r.pen.length !== 2 || !isCount(r.pen[0]) || !isCount(r.pen[1]))) return `${label}: pênaltis inválidos`;
    }
  }
  return null;
}

function validateCup(value, label) {
  if (value == null) return null;
  if (!isPlainObject(value)) return `${label} deve ser um objeto`;
  let problem = validateFixtures(value.ties, `${label}.ties`);
  if (problem) return problem;
  problem = validateResults(value.results, `${label}.results`);
  if (problem) return problem;
  if (value.champ != null && !isName(value.champ)) return `${label}.champ inválido`;
  return null;
}

// O estado da sala tem a mesma forma que o jogo grava (save v4 e migração v3).
// Só a forma é conferida: campos a mais passam, então save antigo continua abrindo.
function validateLeagueState(state) {
  if (!isPlainObject(state)) return 'state deve ser um objeto';
  const teams = state.teams;
  if (!Array.isArray(teams) || teams.length === 0 || teams.length > MAX_TEAMS) return `teams deve ter de 1 a ${MAX_TEAMS} times`;
  const names = new Set();
  for (const t of teams) {
    if (!isPlainObject(t)) return 'cada time deve ser um objeto';
    if (!isName(t.name)) return 'cada time precisa de um nome';
    if (names.has(t.name)) return `time repetido: ${t.name}`;
    names.add(t.name);
    if (t.strength !== undefined && !(isFiniteNumber(t.strength) && t.strength > 0 && t.strength <= 200)) return `força inválida em ${t.name}`;
    if (t.squad !== undefined && !Array.isArray(t.squad)) return `elenco inválido em ${t.name}`;
  }
  if (state.table !== undefined) {
    if (!Array.isArray(state.table) || state.table.length > MAX_TEAMS) return 'table deve ser uma lista de times';
    for (const row of state.table) if (!isPlainObject(row)) return 'table: cada linha deve ser um objeto';
  }
  let problem = validateFixtures(state.fixtures, 'fixtures');
  if (problem) return problem;
  problem = validateResults(state.resultsByRound, 'resultsByRound');
  if (problem) return problem;
  problem = validateCup(state.cup, 'cup');
  if (problem) return problem;
  problem = validateCup(state.continental, 'continental');
  if (problem) return problem;
  if (state.season !== undefined && !isFiniteNumber(state.season)) return 'season deve ser número';
  if (state.round !== undefined && !isCount(state.round)) return 'round deve ser inteiro';
  if (state.seasonOver !== undefined && typeof state.seasonOver !== 'boolean') return 'seasonOver deve ser booleano';
  if (state.champ != null && !isName(state.champ)) return 'champ inválido';
  if (state.scorers !== undefined && !Array.isArray(state.scorers)) return 'scorers deve ser uma lista';
  if (state.goals !== undefined && !Array.isArray(state.goals)) return 'goals deve ser uma lista';
  if (state.schedule !== undefined && !Array.isArray(state.schedule)) return 'schedule deve ser uma lista';
  return null;
}

async function readJsonBody(request) {
  const raw = await request.text();
  if (utf8Size(raw) > BODY_MAX_BYTES) return { tooBig: true };
  try { return { body: raw ? JSON.parse(raw) : {} }; } catch (e) { return { body: {} }; }
}

// ---------- JWT ----------
// O segredo vem só da variável de ambiente do site. Sem ele, o login fica desligado.
const JWT_TTL_SECONDS = 7 * 24 * 60 * 60;

function jwtSecret(env) {
  const secret = String(env.JWT_SECRET || '');
  return secret.length >= 16 ? secret : '';
}

function b64urlEncodeBytes(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function b64urlEncodeJson(value) {
  return b64urlEncodeBytes(new TextEncoder().encode(JSON.stringify(value)));
}
function b64urlDecodeBytes(text) {
  const pad = text.length % 4 ? '='.repeat(4 - (text.length % 4)) : '';
  const bin = atob(String(text).replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlDecodeJson(text) {
  return JSON.parse(new TextDecoder().decode(b64urlDecodeBytes(text)));
}

function hmacKey(env, usage) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(jwtSecret(env)), { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);
}

async function signJwt(env, payload) {
  const now = Math.floor(Date.now() / 1000);
  const data = b64urlEncodeJson({ alg: 'HS256', typ: 'JWT' }) + '.'
    + b64urlEncodeJson({ ...payload, iat: now, exp: now + JWT_TTL_SECONDS });
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env, 'sign'), new TextEncoder().encode(data));
  return data + '.' + b64urlEncodeBytes(new Uint8Array(sig));
}

async function verifyJwt(env, token) {
  if (!token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  let header;
  try { header = b64urlDecodeJson(h); } catch (e) { return null; }
  if (!header || header.alg !== 'HS256') return null;
  let ok = false;
  try {
    ok = await crypto.subtle.verify('HMAC', await hmacKey(env, 'verify'), b64urlDecodeBytes(s), new TextEncoder().encode(h + '.' + p));
  } catch (e) { return null; }
  if (!ok) return null;
  let payload;
  try { payload = b64urlDecodeJson(p); } catch (e) { return null; }
  if (!payload || !payload.sub) return null;
  const now = Math.floor(Date.now() / 1000);
  // Token sem data de validade ou vencido não vale.
  if (typeof payload.exp !== 'number' || payload.exp <= now) return null;
  if (typeof payload.iat === 'number' && payload.iat > now + 60) return null;
  return payload;
}

// ---------- Senhas ----------
const PASSWORD_PREFIX = 'pbkdf2$';
const PBKDF2_ITERATIONS = 100000;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

async function pbkdf2Bits(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await pbkdf2Bits(password, salt, PBKDF2_ITERATIONS);
  return `${PASSWORD_PREFIX}${PBKDF2_ITERATIONS}$${b64urlEncodeBytes(salt)}$${b64urlEncodeBytes(bits)}`;
}

function isHashedPassword(stored) {
  return String(stored || '').startsWith(PASSWORD_PREFIX);
}

function timingSafeEqual(a, b) {
  const x = String(a);
  const y = String(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

// Confere a senha nova (PBKDF2) e as senhas antigas gravadas em texto puro.
async function verifyPassword(password, stored) {
  const s = String(stored || '');
  if (!s) return false;
  if (!isHashedPassword(s)) return timingSafeEqual(password, s);
  const parts = s.split('$');
  const iterations = parseInt(parts[1], 10);
  if (!iterations || iterations < 10000 || !parts[2] || !parts[3]) return false;
  const expected = b64urlDecodeBytes(parts[3]);
  const calc = await pbkdf2Bits(password, b64urlDecodeBytes(parts[2]), iterations);
  if (calc.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < calc.length; i++) diff |= calc[i] ^ expected[i];
  return diff === 0;
}

// ---------- Limite de pedidos ----------
const RATE_LIMITS = {
  auth: { max: 20, windowMs: 15 * 60 * 1000 },
  guest: { max: 12, windowMs: 15 * 60 * 1000 },
  login: { max: 8, windowMs: 15 * 60 * 1000 },
  write: { max: 240, windowMs: 60 * 1000 },
};

function clientIp(request) {
  return String(request.headers.get('CF-Connecting-IP') || request.headers.get('X-Real-IP') || 'local').slice(0, 60);
}

function rateKey(bucket, request, extra) {
  return `${bucket}:${clientIp(request)}${extra ? ':' + String(extra).slice(0, 40).toLowerCase() : ''}`;
}

// Contador por janela fixa. Fica no banco para valer entre isolates.
async function rateLimit(env, request, bucket, extra) {
  const rule = RATE_LIMITS[bucket] || RATE_LIMITS.auth;
  const now = Date.now();
  const start = Math.floor(now / rule.windowMs) * rule.windowMs;
  const key = rateKey(bucket, request, extra);
  const row = await env.DB.prepare('SELECT window_start, hits FROM rate_limits WHERE bucket_key = ?').bind(key).first();
  const hits = row && row.window_start === start ? (row.hits || 0) + 1 : 1;
  await env.DB.prepare(`INSERT INTO rate_limits (bucket_key, window_start, hits) VALUES (?, ?, ?)
    ON CONFLICT(bucket_key) DO UPDATE SET window_start = excluded.window_start, hits = excluded.hits`).bind(key, start, hits).run();
  if (hits === 1) {
    // Limpa janelas velhas de vez em quando.
    await env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?').bind(now - 24 * 60 * 60 * 1000).run();
  }
  return { ok: hits <= rule.max, retryAfter: Math.max(1, Math.ceil((start + rule.windowMs - now) / 1000)) };
}

async function clearRateLimit(env, bucket, request, extra) {
  await env.DB.prepare('DELETE FROM rate_limits WHERE bucket_key = ?').bind(rateKey(bucket, request, extra)).run();
}

function limited(retryAfter) {
  return new Response(JSON.stringify({ ok: false, error: 'Muitas tentativas. Tente de novo mais tarde.' }), {
    status: 429,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Retry-After': String(retryAfter) },
  });
}

// ---------- Nome e senha do cliente ----------
const USERNAME_RE = /^[\p{L}\p{N} ._-]+$/u;

function normalizeUsername(value) {
  const name = String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (name.length < 2 || name.length > 18) return null;
  if (!USERNAME_RE.test(name)) return null;
  return name;
}

function readPassword(value) {
  if (typeof value !== 'string') return null;
  if (value.length < PASSWORD_MIN || value.length > PASSWORD_MAX) return null;
  return value;
}

async function authMiddleware(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  const payload = await verifyJwt(env, m ? m[1] : null);
  if (!payload || !payload.sub) return null;
  return payload;
}

// ---------- helpers ----------
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[bytes[i] % chars.length];
  return s;
}

// ---------- admin: limpeza de salas de teste ----------
function adminCheck(request, env) {
  const secret = String(env.ADMIN_TOKEN || '').trim();
  if (secret.length < 16) return { ok: false, disabled: true };
  const auth = request.headers.get('Authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  const given = String(m ? m[1] : (request.headers.get('X-Admin-Token') || '')).trim();
  if (!given || given.length !== secret.length) return { ok: false };
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
  return { ok: diff === 0 };
}
// Só nomes de sala de teste entram na regra automática. Salas de jogadores não começam assim.
function isTestRoomName(name) {
  return /^\s*(teste|test)\b/i.test(String(name || ''));
}
function ageHoursSince(createdAt) {
  const t = Date.parse(String(createdAt || '').replace(' ', 'T') + 'Z');
  return Number.isFinite(t) ? (Date.now() - t) / 3600000 : null;
}

// ---------- sim ----------
function clamp(v, lo, hi) { v = +v; if (isNaN(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
function poisson(l) {
  const L = Math.exp(-l);
  let k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return k - 1;
}
function simMatch(sh, sa) {
  const lh = clamp(1.35 * Math.pow(sh / sa, 1.7), 0.25, 4.2);
  const la = clamp(1.35 * Math.pow(sa / sh, 1.7), 0.25, 4.2);
  return [poisson(lh), poisson(la)];
}
function simCupTie(homeStrength, awayStrength) {
  const sim = simMatch(homeStrength, awayStrength);
  const hg = sim[0], ag = sim[1];
  let pen = null, w;
  if (hg === ag) {
    const homeWinsPen = Math.random() < clamp(0.5 + (homeStrength - awayStrength) * 0.02, 0.35, 0.65);
    let hp = 3 + Math.floor(Math.random() * 3);
    let ap = 3 + Math.floor(Math.random() * 3);
    if (homeWinsPen) { if (hp <= ap) hp = ap + 1; } else { if (ap <= hp) ap = hp + 1; }
    pen = [hp, ap];
    w = hp > ap ? 0 : 1;
  } else {
    w = hg > ag ? 0 : 1;
  }
  return { hg, ag, pen, winner: w };
}
function simulateRound(fixtures) {
  return (fixtures || []).map((fx) => {
    if (fx.cup) {
      const r = simCupTie(fx.homeStrength, fx.awayStrength);
      return { home: fx.home, away: fx.away, hg: r.hg, ag: r.ag, pen: r.pen, winner: r.winner };
    }
    const sim = simMatch(fx.homeStrength, fx.awayStrength);
    return { home: fx.home, away: fx.away, hg: sim[0], ag: sim[1], pen: null, winner: sim[0] > sim[1] ? 0 : sim[0] < sim[1] ? 1 : null };
  });
}

// ---------- API handler ----------
async function handleApi(request, env, url) {
  await ensureSchema(env);
  const path = url.pathname;
  const method = request.method;

  // health
  if (path === '/api/health') {
    return json({ ok: true, service: 'stritfc27-online', time: new Date().toISOString() });
  }


  // ---------- admin: listar e remover salas de teste antigas ----------
  // Protegido pelo segredo ADMIN_TOKEN. Sem ele, a rota fica desativada.
  if (path === '/api/admin/leagues' || path === '/api/admin/leagues/cleanup') {
    const admin = adminCheck(request, env);
    if (admin.disabled) return json({ ok: false, error: 'Limpeza desativada: configure ADMIN_TOKEN (16+ caracteres) nas variáveis de ambiente do site.' }, 503);
    if (!admin.ok) return json({ ok: false, error: 'Não autorizado' }, 401);

    if (path === '/api/admin/leagues' && method === 'GET') {
      const rows = await env.DB.prepare(`
        SELECT l.id, l.code, l.name, l.status, l.created_at, l.state_version, l.state_updated_at, l.owner_id, u.username AS owner,
          (SELECT COUNT(*) FROM league_members m WHERE m.league_id = l.id) AS members
        FROM leagues l LEFT JOIN users u ON u.id = l.owner_id
        ORDER BY l.created_at DESC LIMIT 500
      `).all();
      const leagues = (rows.results || []).map((l) => ({
        code: l.code, name: l.name, status: l.status, createdAt: l.created_at, ageHours: Math.round((ageHoursSince(l.created_at) || 0) * 10) / 10,
        owner: l.owner || null, members: l.members || 0, stateVersion: l.state_version || 0, testName: isTestRoomName(l.name),
      }));
      return json({ ok: true, count: leagues.length, testNameRule: 'nome da sala começa com "Teste" ou "Test"', leagues });
    }

    if (path === '/api/admin/leagues/cleanup' && method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      // Por padrão só simula. Para apagar de verdade: dryRun:false ou confirm:true.
      const dryRun = !(body.dryRun === false || body.confirm === true);
      const hasCodes = Array.isArray(body.codes) && body.codes.length > 0;
      const codes = hasCodes ? [...new Set(body.codes.map((c) => String(c == null ? '' : c).trim().toUpperCase()).filter(Boolean))] : [];
      if (codes.length > 200) return json({ ok: false, error: 'Muitos códigos de uma vez (máximo 200)' }, 400);
      let minAgeHours = 24;
      if (body.minAgeHours != null) {
        const n = +body.minAgeHours;
        if (!Number.isFinite(n) || n < 0) return json({ ok: false, error: 'minAgeHours inválido' }, 400);
        minAgeHours = n;
      }
      // A regra automática por nome sempre exige pelo menos 1 hora de idade.
      if (!hasCodes && minAgeHours < 1) minAgeHours = 1;
      const rows = await env.DB.prepare(`
        SELECT l.id, l.code, l.name, l.created_at, l.state_version, l.owner_id, u.username AS owner,
          (SELECT COUNT(*) FROM league_members m WHERE m.league_id = l.id) AS members
        FROM leagues l LEFT JOIN users u ON u.id = l.owner_id
        ORDER BY l.created_at ASC LIMIT 5000
      `).all();
      const wanted = new Set(codes);
      const picked = (rows.results || []).filter((l) => {
        const byCode = hasCodes && wanted.has(String(l.code || '').toUpperCase());
        const byName = !hasCodes && isTestRoomName(l.name);
        if (!byCode && !byName) return false;
        const age = ageHoursSince(l.created_at);
        return age != null && age >= minAgeHours;
      }).slice(0, 200);
      const summary = picked.map((l) => ({ code: l.code, name: l.name, owner: l.owner || null, members: l.members || 0, createdAt: l.created_at, testName: isTestRoomName(l.name) }));
      const rule = hasCodes ? 'codigos explicitos' : 'nome de teste';
      if (dryRun) return json({ ok: true, dryRun: true, minAgeHours, rule, wouldDelete: summary, deleted: [] });
      const deleted = [];
      for (const l of picked) {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM match_claims WHERE league_id = ?').bind(l.id),
          env.DB.prepare('DELETE FROM matches WHERE league_id = ?').bind(l.id),
          env.DB.prepare('DELETE FROM league_members WHERE league_id = ?').bind(l.id),
          env.DB.prepare('DELETE FROM leagues WHERE id = ? AND code = ?').bind(l.id, l.code),
        ]);
        deleted.push(l.code);
      }
      return json({ ok: true, dryRun: false, minAgeHours, rule, deleted, deletedRooms: summary.filter((s) => deleted.includes(s.code)) });
    }
    return json({ ok: false, error: 'Método não permitido' }, 405);
  }

  // Sem segredo configurado nada de login funciona. Não existe segredo padrão no código.
  // A limpeza de salas (ADMIN_TOKEN) fica acima disso e segue funcionando.
  if (!jwtSecret(env)) {
    return json({ ok: false, error: 'Servidor sem JWT_SECRET configurado. Defina a variável de ambiente no site.' }, 503);
  }

  // auth guest: cria conta nova ou retoma uma conta de convidado. Nunca abre conta com senha.
  if (path === '/api/auth/guest' && method === 'POST') {
    const limit = await rateLimit(env, request, 'guest');
    if (!limit.ok) return limited(limit.retryAfter);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const requiredCode = String(env.GUEST_ACCESS_CODE || '').trim();
    if (requiredCode) {
      const given = String(body.accessCode || '').trim();
      if (!given || !timingSafeEqual(given, requiredCode)) {
        return json({ ok: false, error: 'Código de acesso inválido. Peça o código ao organizador da sala.' }, 403);
      }
    }
    const username = normalizeUsername(body.username);
    if (!username) return json({ ok: false, error: 'Nome do técnico inválido (2 a 18 caracteres, sem símbolos).' }, 400);
    const existing = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
    let user = existing;
    if (existing) {
      const hasPassword = String(existing.password_hash || '') !== '';
      // Uma conta com senha não é assumida por um convidado.
      if (hasPassword && Number(existing.is_guest) !== 1) {
        return json({ ok: false, error: 'Este nome já tem senha. Entre com usuário e senha, ou escolha outro nome.' }, 409);
      }
      if (!hasPassword && Number(existing.is_guest) !== 1) {
        // Conta antiga de convidado (sem senha) passa a ser marcada como convidado.
        await env.DB.prepare('UPDATE users SET is_guest = 1 WHERE id = ?').bind(existing.id).run();
      }
    } else {
      // Senha aleatória: a conta de convidado não abre por senha adivinhada.
      const randomPassword = b64urlEncodeBytes(crypto.getRandomValues(new Uint8Array(24)));
      const hash = await hashPassword(randomPassword);
      const r = await env.DB.prepare('INSERT INTO users (username, password_hash, is_guest) VALUES (?, ?, 1)').bind(username, hash).run();
      user = { id: Number(r.meta.last_row_id), username };
    }
    const token = await signJwt(env, { sub: user.id, username: user.username });
    return json({ ok: true, token, user: { id: user.id, username: user.username } });
  }

  // auth register
  if (path === '/api/auth/register' && method === 'POST') {
    const limit = await rateLimit(env, request, 'auth');
    if (!limit.ok) return limited(limit.retryAfter);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const username = normalizeUsername(body.username);
    if (!username) return json({ ok: false, error: 'Nome de usuário inválido (2 a 18 letras, números, espaço, ponto, hífen ou _).' }, 400);
    const password = readPassword(body.password);
    if (!password) return json({ ok: false, error: `A senha deve ter de ${PASSWORD_MIN} a ${PASSWORD_MAX} caracteres.` }, 400);
    const exists = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
    if (exists) return json({ ok: false, error: 'Este nome de usuário já existe. Entre com a senha.' }, 409);
    const hash = await hashPassword(password);
    const r = await env.DB.prepare('INSERT INTO users (username, password_hash, is_guest) VALUES (?, ?, 0)').bind(username, hash).run();
    const user = { id: Number(r.meta.last_row_id), username };
    const token = await signJwt(env, { sub: user.id, username: user.username });
    return json({ ok: true, token, user });
  }
  if (path === '/api/auth/login' && method === 'POST') {
    const limit = await rateLimit(env, request, 'auth');
    if (!limit.ok) return limited(limit.retryAfter);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const username = normalizeUsername(body.username);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!username || !password || password.length > PASSWORD_MAX) {
      return json({ ok: false, error: 'Informe usuário e senha válidos.' }, 400);
    }
    // 8 falhas por IP e usuário travam o par por 15 min.
    const guard = await rateLimit(env, request, 'login', username);
    if (!guard.ok) return limited(guard.retryAfter);
    const user = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
    const ok = !!user && Number(user.is_guest) !== 1 && await verifyPassword(password, user.password_hash);
    if (!ok) {
      // Gasta o mesmo tempo quando a conta não existe.
      if (!user) await hashPassword(password);
      return json({ ok: false, error: 'Usuário ou senha inválidos' }, 401);
    }
    await clearRateLimit(env, 'login', request, username);
    if (!isHashedPassword(user.password_hash)) {
      // A senha antiga estava em texto puro. Troca por PBKDF2 no primeiro login com sucesso.
      const hash = await hashPassword(password);
      await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, user.id).run();
    }
    const token = await signJwt(env, { sub: user.id, username: user.username });
    return json({ ok: true, token, user: { id: user.id, username: user.username } });
  }

  // me
  if (path === '/api/me' && method === 'GET') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    return json({ ok: true, user });
  }

  // leagues list
  if (path === '/api/leagues' && method === 'GET') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const rows = await env.DB.prepare(`
      SELECT l.* FROM leagues l
      JOIN league_members m ON m.league_id = l.id
      WHERE m.user_id = ?
      ORDER BY l.created_at DESC
    `).bind(user.sub).all();
    return json({ ok: true, leagues: rows.results || [] });
  }
  if (path === '/api/leagues' && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const name = (body.name || '').trim();
    if (!name) return json({ ok: false, error: 'Nome da liga obrigatório' }, 400);
    // unique code
    let code = genCode();
    for (let i = 0; i < 10; i++) {
      const exists = await env.DB.prepare('SELECT id FROM leagues WHERE code = ?').bind(code).first();
      if (!exists) break;
      code = genCode();
    }
    const r = await env.DB.prepare('INSERT INTO leagues (name, code, owner_id) VALUES (?, ?, ?)').bind(name, code, user.sub).run();
    const leagueId = r.meta.last_row_id;
    await env.DB.prepare('INSERT OR IGNORE INTO league_members (league_id, user_id, team_name) VALUES (?, ?, ?)').bind(leagueId, user.sub, null).run();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE id = ?').bind(leagueId).first();
    return json({ ok: true, league });
  }

  // open leagues
  if (path === '/api/leagues/open' && method === 'GET') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const rows = await env.DB.prepare('SELECT id, name, code, season, status, created_at FROM leagues WHERE status = ? ORDER BY created_at DESC LIMIT 50').bind('open').all();
    return json({ ok: true, leagues: rows.results || [] });
  }

  // league by code
  const leagueCodeMatch = path.match(/^\/api\/leagues\/([^/]+)$/);
  if (leagueCodeMatch && method === 'GET') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const code = leagueCodeMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const members = await env.DB.prepare(`
      SELECT m.user_id, m.team_name, m.joined_at, u.username
      FROM league_members m JOIN users u ON u.id = m.user_id
      WHERE m.league_id = ? ORDER BY m.joined_at ASC
    `).bind(league.id).all();
    return json({ ok: true, league, members: members.results || [] });
  }

  // join league
  const joinMatch = path.match(/^\/api\/leagues\/([^/]+)\/join$/);
  if (joinMatch && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const code = joinMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    await env.DB.prepare('INSERT OR IGNORE INTO league_members (league_id, user_id, team_name) VALUES (?, ?, ?)').bind(league.id, user.sub, null).run();
    return json({ ok: true, league });
  }

  // set team
  const teamMatch = path.match(/^\/api\/leagues\/([^/]+)\/team$/);
  if (teamMatch && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const code = teamMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const teamName = (body.teamName || body.team_name || '').trim();
    if (!teamName) return json({ ok: false, error: 'Nome do time obrigatório' }, 400);
    // check if team already taken
    const taken = await env.DB.prepare('SELECT user_id FROM league_members WHERE league_id = ? AND team_name = ?').bind(league.id, teamName).first();
    if (taken && taken.user_id !== user.sub) return json({ ok: false, error: 'Time já escolhido' }, 409);
    await env.DB.prepare('UPDATE league_members SET team_name = ? WHERE league_id = ? AND user_id = ?').bind(teamName, league.id, user.sub).run();
    return json({ ok: true });
  }

  // start league
  const startMatch = path.match(/^\/api\/leagues\/([^/]+)\/start$/);
  if (startMatch && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const code = startMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    await env.DB.prepare('UPDATE leagues SET status = ? WHERE id = ?').bind('started', league.id).run();
    return json({ ok: true });
  }

  // simulate-round: a força vem do estado guardado e cada rodada é simulada uma vez só.
  // O nome difere da função simMatch() de propósito: um const aqui esconderia a função.
  const simRoundMatch = path.match(/^\/api\/leagues\/([^/]+)\/simulate-round$/);
  if (simRoundMatch && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const limit = await rateLimit(env, request, 'write');
    if (!limit.ok) return limited(limit.retryAfter);
    const code = simRoundMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const mem = await env.DB.prepare('SELECT * FROM league_members WHERE league_id = ? AND user_id = ?').bind(league.id, user.sub).first();
    if (!mem) return json({ ok: false, error: 'Você não está nesta liga' }, 403);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const round = +body.round;
    if (!Number.isInteger(round) || round < 0) return json({ ok: false, error: 'Rodada inválida (inteiro >= 0)' }, 400);
    const fixtures = body.fixtures;
    if (!Array.isArray(fixtures) || fixtures.length === 0) return json({ ok: false, error: 'fixtures deve ser um array não vazio' }, 400);
    for (const fx of fixtures) {
      if (!fx || typeof fx !== 'object') return json({ ok: false, error: 'Fixture inválido' }, 400);
      if (fx.home === undefined || fx.home === null || String(fx.home).trim() === '') return json({ ok: false, error: 'home obrigatório' }, 400);
      if (fx.away === undefined || fx.away === null || String(fx.away).trim() === '') return json({ ok: false, error: 'away obrigatório' }, 400);
    }
    // Rodada já simulada: devolve o resultado guardado, sem simular de novo.
    const done = await env.DB.prepare('SELECT * FROM matches WHERE league_id = ? AND round = ? ORDER BY id ASC').bind(league.id, round).all();
    const doneRows = done.results || [];
    if (doneRows.length) {
      return json({
        ok: true, round, alreadySimulated: true,
        results: doneRows.map((r) => ({ home: r.home, away: r.away, hg: r.home_goals, ag: r.away_goals, pen: (r.pen_home == null ? null : [r.pen_home, r.pen_away]), winner: r.home_goals > r.away_goals ? 0 : (r.home_goals < r.away_goals ? 1 : (r.pen_home == null ? null : (r.pen_home > r.pen_away ? 0 : 1))) })),
      });
    }
    // Ordem estrita: só a rodada atual pode ser simulada.
    const currentRound = league.current_round || 0;
    if (round !== currentRound) {
      return json({ ok: false, error: `Rodada fora de ordem. A rodada atual é ${currentRound}.`, currentRound }, 409);
    }
    // A força do time vem do estado guardado no banco, não do cliente.
    let storedState = null;
    try { if (league.state_json) storedState = JSON.parse(league.state_json); } catch (e) {}
    const strengthByName = new Map(((storedState && storedState.teams) || [])
      .filter((t) => t && t.name)
      .map((t) => [t.name, Number(t.strength)]));
    const norm = [];
    for (const fx of fixtures) {
      const home = String(fx.home);
      const away = String(fx.away);
      const sh = strengthByName.has(home) ? strengthByName.get(home) : +fx.homeStrength;
      const sa = strengthByName.has(away) ? strengthByName.get(away) : +fx.awayStrength;
      if (!Number.isFinite(sh) || !Number.isFinite(sa) || sh <= 0 || sa <= 0) {
        return json({ ok: false, error: `Sem força conhecida para ${home} ou ${away}.` }, 400);
      }
      norm.push({ home, away, homeStrength: sh, awayStrength: sa, cup: !!fx.cup });
    }
    const results = simulateRound(norm);
    // Gravação em um lote: ou entra a rodada inteira, ou nada.
    const stmts = results.map((fx) => env.DB.prepare('INSERT INTO matches (league_id, round, home, away, home_goals, away_goals, pen_home, pen_away, result_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(
      league.id, round, String(fx.home), String(fx.away), fx.hg, fx.ag, fx.pen ? fx.pen[0] : null, fx.pen ? fx.pen[1] : null, JSON.stringify(fx)
    ));
    stmts.push(env.DB.prepare('UPDATE leagues SET current_round = ? WHERE id = ? AND current_round = ?').bind(round + 1, league.id, currentRound));
    await env.DB.batch(stmts);
    return json({ ok: true, round, results });
  }

  // claim: um jogo entre dois técnicos da sala só tem um resultado
  const claimMatch = path.match(/^\/api\/leagues\/([^/]+)\/claim$/);
  if (claimMatch && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const limit = await rateLimit(env, request, 'write');
    if (!limit.ok) return limited(limit.retryAfter);
    const code = claimMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const mem = await env.DB.prepare('SELECT * FROM league_members WHERE league_id = ? AND user_id = ?').bind(league.id, user.sub).first();
    if (!mem) return json({ ok: false, error: 'Você não está nesta liga' }, 403);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const comp = String(body.comp || 'liga').trim();
    // Cliente antigo manda apenas round; a liga é o mesmo número da fase.
    const phase = body.phase != null ? +body.phase : +body.round;
    const season = body.season == null ? 0 : +body.season;
    const home = String(body.home || '').trim();
    const away = String(body.away || '').trim();
    if (!['liga', 'copa', 'continental'].includes(comp) || !Number.isInteger(phase) || phase < 0
      || !Number.isInteger(season) || season < 0 || !home || !away || home === away) {
      return json({ ok: false, error: 'Dados inválidos' }, 400);
    }
    // O outro clube tem técnico nesta sala?
    const myTeam = (mem.team_name || '').trim();
    const oppTeam = (myTeam === home) ? away : (myTeam === away ? home : '');
    const rival = oppTeam
      ? await env.DB.prepare('SELECT user_id FROM league_members WHERE league_id = ? AND user_id != ? AND team_name = ?').bind(league.id, user.sub, oppTeam).first()
      : null;
    // Contra a IA a partida sempre pode ser jogada.
    if (!rival) return json({ ok: true, claimed: true });
    // Os dois técnicos podem ver o mesmo jogo com casa e fora trocados.
    // Ordenar os nomes dá aos dois a mesma chave de reserva.
    const [t1, t2] = [home, away].sort();
    const key = [league.id, season, comp, phase, t1, t2];
    // Uma reserva antiga (15 min) expira, para a rodada não travar para sempre.
    await env.DB.prepare("DELETE FROM match_claims WHERE league_id = ? AND season = ? AND comp = ? AND phase = ? AND home = ? AND away = ? AND created_at < datetime('now', '-15 minutes')").bind(...key).run();
    await env.DB.prepare('INSERT OR IGNORE INTO match_claims (league_id, season, comp, phase, home, away, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(...key, user.sub).run();
    const row = await env.DB.prepare('SELECT user_id FROM match_claims WHERE league_id = ? AND season = ? AND comp = ? AND phase = ? AND home = ? AND away = ?').bind(...key).first();
    return json({ ok: true, claimed: !!(row && String(row.user_id) === String(user.sub)) });
  }

  // matches list
  const matchesMatch = path.match(/^\/api\/leagues\/([^/]+)\/matches$/);
  if (matchesMatch && method === 'GET') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const code = matchesMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const round = url.searchParams.get('round');
    let rows;
    if (round !== null && round !== '') {
      rows = await env.DB.prepare('SELECT * FROM matches WHERE league_id = ? AND round = ?').bind(league.id, +round).all();
    } else {
      rows = await env.DB.prepare('SELECT * FROM matches WHERE league_id = ? ORDER BY round ASC, id ASC').bind(league.id).all();
    }
    return json({ ok: true, matches: rows.results || [] });
  }

  // state GET
  const stateGetMatch = path.match(/^\/api\/leagues\/([^/]+)\/state$/);
  if (stateGetMatch && method === 'GET') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const code = stateGetMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT id, state_json, state_version, state_updated_at, current_round FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const mem = await env.DB.prepare('SELECT user_id FROM league_members WHERE league_id = ? AND user_id = ?').bind(league.id, user.sub).first();
    if (!mem) return json({ ok: false, error: 'Você não está nesta liga' }, 403);
    let state = null;
    try { if (league.state_json) state = JSON.parse(league.state_json); } catch (e) {}
    return json({ ok: true, version: league.state_version || 0, updatedAt: league.state_updated_at, state, currentRound: league.current_round });
  }

  // state PUT
  if (stateGetMatch && method === 'PUT') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const limit = await rateLimit(env, request, 'write');
    if (!limit.ok) return limited(limit.retryAfter);
    const code = stateGetMatch[1].toUpperCase();
    const league = await env.DB.prepare('SELECT * FROM leagues WHERE code = ?').bind(code).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const mem = await env.DB.prepare('SELECT user_id, team_name FROM league_members WHERE league_id = ? AND user_id = ?').bind(league.id, user.sub).first();
    if (!mem) return json({ ok: false, error: 'Você não está nesta liga' }, 403);
    const read = await readJsonBody(request);
    if (read.tooBig) return json({ ok: false, error: 'Estado grande demais. O limite da sala é 4 MB.' }, 413);
    const body = read.body || {};
    const state = body.state;
    if (!state || typeof state !== 'object' || Array.isArray(state)) return json({ ok: false, error: 'state deve ser um objeto' }, 400);
    const problem = validateLeagueState(state);
    if (problem) return json({ ok: false, error: `Estado inválido: ${problem}` }, 422);
    const stateJson = JSON.stringify(state);
    if (utf8Size(stateJson) > STATE_MAX_BYTES) return json({ ok: false, error: 'Estado grande demais. O limite da sala é 4 MB.' }, 413);
    // Só o dono do time (ou o criador da liga) grava o estado da sala.
    const myTeam = String(mem.team_name || '').trim();
    if (league.owner_id !== user.sub && !myTeam) {
      return json({ ok: false, error: 'Escolha um time na liga antes de salvar o estado da sala.' }, 403);
    }
    if (myTeam && Array.isArray(state.teams) && !state.teams.some((t) => t && t.name === myTeam)) {
      return json({ ok: false, error: `O estado precisa incluir o seu time (${myTeam}).` }, 400);
    }
    const version = body.version;
    const currentRound = body.currentRound;
    if (currentRound != null && (!Number.isInteger(+currentRound) || +currentRound < 0)) {
      return json({ ok: false, error: 'currentRound inválido' }, 400);
    }
    // Versão estrita: só a próxima versão grava. Qualquer outra recebe 409 e relê o estado.
    const baseVersion = league.state_version || 0;
    const newVersion = baseVersion + 1;
    if (!Number.isInteger(version) || version !== newVersion) {
      return json({ ok: false, error: 'Conflito de versão', currentVersion: baseVersion }, 409);
    }
    // O estado anterior fica no banco: os clubes dos outros técnicos humanos
    // não podem ser trocados por quem está gravando agora.
    let stored = null;
    try { if (league.state_json) stored = JSON.parse(league.state_json); } catch (e) {}
    const members = await env.DB.prepare('SELECT user_id, team_name FROM league_members WHERE league_id = ?').bind(league.id).all();
    const locked = new Set((members.results || [])
      .filter((m) => String(m.user_id) !== String(user.sub))
      .map((m) => String(m.team_name || '').trim())
      .filter(Boolean));
    const merged = keepOtherTeams(stored, state, locked);
    // A gravação só vale se a versão ainda for a mesma que foi lida.
    const saved = await env.DB.prepare('UPDATE leagues SET state_json = ?, state_version = ?, state_updated_at = datetime(\'now\'), current_round = COALESCE(?, current_round) WHERE id = ? AND state_version = ?').bind(JSON.stringify(merged), newVersion, (currentRound == null ? null : +currentRound), league.id, baseVersion).run();
    if (!saved.meta || !saved.meta.changes) {
      return json({ ok: false, error: 'Conflito de versão', currentVersion: baseVersion }, 409);
    }
    // broadcast to realtime room (best effort)
    try {
      if (env.REALTIME) {
        const hub = env.REALTIME.get(env.REALTIME.idFromName('hub'));
        await hub.fetch(new Request('https://realtime/publish', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: code, event: 'league-state-updated', data: { version: newVersion } }) }));
      }
    } catch (e) {}
    return json({ ok: true, version: newVersion, state: merged });
  }

  // sim match: na liga a força dos dois times vem do estado guardado no banco.
  if (path === '/api/sim/match' && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const limit = await rateLimit(env, request, 'write');
    if (!limit.ok) return limited(limit.retryAfter);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    let hs = Number(body.homeStrength) || 70;
    let as = Number(body.awayStrength) || 70;
    const leagueCode = String(body.leagueCode || '').trim().toUpperCase();
    const homeName = String(body.home || '').trim();
    const awayName = String(body.away || '').trim();
    if (leagueCode && homeName && awayName) {
      const league = await env.DB.prepare('SELECT id, state_json FROM leagues WHERE code = ?').bind(leagueCode).first();
      if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
      const mem = await env.DB.prepare('SELECT user_id FROM league_members WHERE league_id = ? AND user_id = ?').bind(league.id, user.sub).first();
      if (!mem) return json({ ok: false, error: 'Você não está nesta liga' }, 403);
      let storedState = null;
      try { if (league.state_json) storedState = JSON.parse(league.state_json); } catch (e) {}
      const byName = new Map(((storedState && storedState.teams) || []).filter((t) => t && t.name).map((t) => [t.name, Number(t.strength)]));
      if (byName.has(homeName)) hs = byName.get(homeName);
      if (byName.has(awayName)) as = byName.get(awayName);
      if (!Number.isFinite(hs) || hs <= 0 || !Number.isFinite(as) || as <= 0) {
        return json({ ok: false, error: 'Sem força conhecida para os times do jogo.' }, 400);
      }
    }
    if (body.cup) {
      const r = simCupTie(hs, as);
      return json({ ok: true, homeGoals: r.hg, awayGoals: r.ag, pen: r.pen, winner: r.winner });
    }
    const s = simMatch(hs, as);
    return json({ ok: true, homeGoals: s[0], awayGoals: s[1] });
  }

  // realtime ticket
  if (path === '/api/realtime/ticket' && method === 'POST') {
    const user = await authMiddleware(request, env);
    if (!user) return json({ ok: false, error: 'Não autorizado' }, 401);
    const reqOrigin = request.headers.get('Origin');
    if (reqOrigin && reqOrigin !== url.origin) return json({ ok: false, error: 'Origem inválida' }, 403);
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const room = String(body.room || '').trim();
    if (!room || !/^[A-Za-z0-9][A-Za-z0-9_:.\/-]{0,95}$/.test(room)) return json({ ok: false, error: 'Sala inválida' }, 400);
    const league = await env.DB.prepare('SELECT id FROM leagues WHERE code = ?').bind(room.toUpperCase()).first();
    if (!league) return json({ ok: false, error: 'Liga não encontrada' }, 404);
    const mem = await env.DB.prepare('SELECT user_id FROM league_members WHERE league_id = ? AND user_id = ?').bind(league.id, user.sub).first();
    if (!mem) return json({ ok: false, error: 'Você não está nesta liga' }, 403);
    if (!env.REALTIME) return json({ ok: false, error: 'Realtime não disponível' }, 503);
    try {
      const hub = env.REALTIME.get(env.REALTIME.idFromName('hub'));
      const r = await hub.fetch(new Request('https://realtime/ticket', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: room, userId: String(user.sub), origin: url.origin, publish: false, presence: true }) }));
      if (!r.ok) return json({ ok: false, error: 'Falha ao criar ticket realtime' }, 500);
      const ticket = await r.json();
      return json(ticket);
    } catch (e) {
      return json({ ok: false, error: String(e && e.message ? e.message : e) }, 500);
    }
  }

  return json({ ok: false, error: 'Endpoint não encontrado' }, 404);
}
