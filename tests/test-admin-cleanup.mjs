// Testa a rota de limpeza de salas com um banco falso em memória.
import worker from '../worker.js';

const isoAgo = (h) => new Date(Date.now() - h * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const db = {
  leagues: [
    { id: 1, code: 'TESTA1', name: 'Teste antiga', status: 'open', created_at: isoAgo(50), state_version: 3, owner_id: 1 },
    { id: 2, code: 'TESTN1', name: 'Teste nova', status: 'open', created_at: isoAgo(2), state_version: 1, owner_id: 1 },
    { id: 3, code: 'REAL01', name: 'Liga dos Amigos', status: 'started', created_at: isoAgo(500), state_version: 9, owner_id: 2 },
    { id: 4, code: 'OLDX01', name: 'Liga Antiga', status: 'open', created_at: isoAgo(900), state_version: 2, owner_id: 2 },
  ],
  users: [{ id: 1, username: 'TecTeste' }, { id: 2, username: 'JogadorReal' }],
  members: [{ league_id: 1, user_id: 1 }, { league_id: 2, user_id: 1 }, { league_id: 3, user_id: 2 }, { league_id: 4, user_id: 2 }],
  matches: [{ league_id: 1 }, { league_id: 3 }],
  match_claims: [{ league_id: 1 }],
};
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
function makeStmt(sql, args) {
  const q = norm(sql);
  return {
    bind: (...a) => makeStmt(sql, a),
    async first() {
      if (q.includes('SELECT name FROM sqlite_master')) return null;
      return null;
    },
    async all() {
      // O banco falso já vem com as colunas atuais: assim o init do schema não migra nada.
      if (q.startsWith('PRAGMA table_info(match_claims)')) {
        return { results: ['league_id', 'season', 'comp', 'phase', 'home', 'away', 'user_id', 'created_at'].map((name) => ({ name })) };
      }
      if (q.startsWith('PRAGMA table_info(users)')) {
        return { results: ['id', 'username', 'password_hash', 'created_at', 'is_guest'].map((name) => ({ name })) };
      }
      if (q.includes('FROM leagues l LEFT JOIN users')) {
        const rows = db.leagues.map((l) => ({
          ...l,
          owner: (db.users.find((u) => u.id === l.owner_id) || {}).username || null,
          members: db.members.filter((m) => m.league_id === l.id).length,
        }));
        rows.sort((a, b) => q.includes('DESC') ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at));
        return { results: rows };
      }
      return { results: [] };
    },
    async run() {
      if (q === 'DELETE FROM match_claims WHERE league_id = ?') db.match_claims = db.match_claims.filter((r) => r.league_id !== args[0]);
      else if (q === 'DELETE FROM matches WHERE league_id = ?') db.matches = db.matches.filter((r) => r.league_id !== args[0]);
      else if (q === 'DELETE FROM league_members WHERE league_id = ?') db.members = db.members.filter((r) => r.league_id !== args[0]);
      else if (q === 'DELETE FROM leagues WHERE id = ? AND code = ?') db.leagues = db.leagues.filter((r) => !(r.id === args[0] && r.code === args[1]));
      else if (!q.startsWith('CREATE TABLE') && !q.startsWith('DROP TABLE')) throw new Error('SQL inesperado: ' + q);
      return { success: true };
    },
  };
}
const DB = { prepare: (sql) => makeStmt(sql, []), batch: async (stmts) => { for (const s of stmts) await s.run(); } };
const SECRET = 'um-segredo-de-teste-bem-longo';
const env = { DB };
const call = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await worker.fetch(new Request('https://s.local' + path, { method, headers, body: body ? JSON.stringify(body) : undefined }), env, {});
  return { status: res.status, data: await res.json() };
};
const assert = (c, m) => { if (!c) { console.error('FALHOU: ' + m); process.exit(1); } };

let r = await call('/api/admin/leagues', {});
assert(r.status === 503, 'sem segredo deve desativar (503): ' + r.status);
env.ADMIN_TOKEN = 'curto';
r = await call('/api/admin/leagues', { token: 'curto' });
assert(r.status === 503, 'segredo curto deve desativar');
env.ADMIN_TOKEN = SECRET;
r = await call('/api/admin/leagues', { token: 'x'.repeat(SECRET.length) });
assert(r.status === 401, 'token errado deve dar 401: ' + r.status);

r = await call('/api/admin/leagues', { token: SECRET });
assert(r.status === 200 && r.data.count === 4, 'lista todas as salas');
assert(r.data.leagues.find((l) => l.code === 'TESTA1').testName === true, 'marca nome de teste');
assert(r.data.leagues.find((l) => l.code === 'REAL01').testName === false, 'sala de jogador não é teste');

r = await call('/api/admin/leagues/cleanup', { method: 'POST', token: env.ADMIN_TOKEN, body: {} });
assert(r.status === 200 && r.data.dryRun === true, 'padrão é simulação');
assert(r.data.wouldDelete.length === 1 && r.data.wouldDelete[0].code === 'TESTA1', 'só a de teste e antiga entra: ' + JSON.stringify(r.data.wouldDelete));
assert(db.leagues.length === 4, 'simulação não apaga');

r = await call('/api/admin/leagues/cleanup', { method: 'POST', token: env.ADMIN_TOKEN, body: { confirm: true } });
assert(r.status === 200 && r.data.deleted.join(',') === 'TESTA1', 'remove só a de teste antiga: ' + JSON.stringify(r.data));
assert(!db.leagues.some((l) => l.id === 1), 'sala removida');
assert(db.members.every((m) => m.league_id !== 1) && db.matches.every((m) => m.league_id !== 1) && db.match_claims.every((m) => m.league_id !== 1), 'dados ligados removidos');
assert(db.leagues.some((l) => l.code === 'REAL01') && db.leagues.some((l) => l.code === 'OLDX01') && db.leagues.some((l) => l.code === 'TESTN1'), 'salas de jogador e teste recente ficam');

r = await call('/api/admin/leagues/cleanup', { method: 'POST', token: env.ADMIN_TOKEN, body: { codes: ['OLDX01'], minAgeHours: 0 } });
assert(r.data.dryRun === true && r.data.wouldDelete.length === 1 && r.data.wouldDelete[0].code === 'OLDX01', 'código explícito precisa de confirm');
r = await call('/api/admin/leagues/cleanup', { method: 'POST', token: env.ADMIN_TOKEN, body: { codes: ['OLDX01'], minAgeHours: 0, dryRun: false } });
assert(r.data.deleted.join(',') === 'OLDX01', 'código explícito antigo removido: ' + JSON.stringify(r.data));
assert(db.leagues.some((l) => l.code === 'REAL01'), 'sala real protegida');

r = await call('/api/admin/leagues/cleanup', { method: 'POST', token: env.ADMIN_TOKEN, body: { codes: Array.from({ length: 201 }, (_, i) => 'C' + i), minAgeHours: 0, dryRun: false } });
assert(r.status === 400, 'limite de 200 códigos');
r = await call('/api/admin/leagues/cleanup', { method: 'GET', token: env.ADMIN_TOKEN });
assert(r.status === 405, 'método inválido');
console.log('ADMIN CLEANUP TESTS PASSED');
