#!/usr/bin/env node
// Remove salas de teste antigas com segurança. Sem --confirm, só lista (simulação).
//
// Uso:
//   SITE_URL=https://tecnico-de-futebol-yq3g9a.freebuff.site ADMIN_TOKEN=... \
//     node scripts/cleanup-test-leagues.mjs                     # simulação (padrão: 1 dia)
//   ... node scripts/cleanup-test-leagues.mjs --confirm         # remove salas de teste com 1+ dia
//   ... node scripts/cleanup-test-leagues.mjs --older-than-days 7 --confirm
//   ... node scripts/cleanup-test-leagues.mjs --codes KT5CZ4,FCVU9X --confirm
//   ... node scripts/cleanup-test-leagues.mjs --list              # lista todas as salas
//
// A regra automática só pega salas cujo nome começa com "Teste" ou "Test".
// --codes manda só os códigos listados. O token nunca é impresso.

const args = process.argv.slice(2);
const has = (name) => args.includes(name);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};

const site = (process.env.SITE_URL || 'https://tecnico-de-futebol-yq3g9a.freebuff.site').replace(/\/+$/, '');
const token = String(process.env.ADMIN_TOKEN || '').trim();
if (token.length < 16) {
  console.error('Defina ADMIN_TOKEN (16+ caracteres) no ambiente. Ele é o mesmo configurado no site.');
  process.exit(2);
}
const confirm = has('--confirm');
const days = Number(opt('--older-than-days', '1'));
if (!Number.isFinite(days) || days < 0) {
  console.error('--older-than-days inválido.');
  process.exit(2);
}
const codes = String(opt('--codes', '') || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);

const body = { dryRun: !confirm, minAgeHours: Math.round(days * 24) };
if (codes.length) body.codes = codes;

let res;
try {
  if (has('--list')) {
    const lr = await fetch(site + '/api/admin/leagues', { headers: { Authorization: 'Bearer ' + token } });
    const ld = await lr.json().catch(() => ({}));
    if (!lr.ok || !ld.ok) {
      console.error('Falha (' + lr.status + '): ' + (ld.error || 'resposta inválida'));
      process.exit(1);
    }
    console.log(ld.count + ' sala(s) no servidor:');
    for (const l of ld.leagues || []) {
      console.log('  ' + l.code + '  ' + JSON.stringify(l.name) + '  ' + l.ageHours + 'h  dono: ' + (l.owner || '?') + '  membros: ' + l.members + (l.testName ? '  [teste]' : ''));
    }
    process.exit(0);
  }
  res = await fetch(site + '/api/admin/leagues/cleanup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify(body),
  });
} catch (e) {
  console.error('Falha de rede: ' + (e && e.message ? e.message : e));
  process.exit(1);
}
const data = await res.json().catch(() => ({}));
if (!res.ok || !data.ok) {
  console.error('Falha (' + res.status + '): ' + (data.error || 'resposta inválida'));
  process.exit(1);
}

if (data.dryRun) {
  const list = data.wouldDelete || [];
  console.log('Simulação: ' + list.length + ' sala(s) seriam removidas (regra: ' + data.rule + ', idade mínima: ' + data.minAgeHours + 'h).');
  for (const l of list) {
    console.log('  ' + l.code + '  ' + JSON.stringify(l.name) + '  criada em ' + l.createdAt + '  dono: ' + (l.owner || '?') + '  membros: ' + l.members + (l.testName ? '' : '  (por código)'));
  }
  if (list.length) console.log('Nada foi apagado. Para remover, rode de novo com --confirm.');
} else {
  const gone = data.deleted || [];
  console.log('Removidas ' + gone.length + ' sala(s): ' + (gone.join(', ') || 'nenhuma'));
}
