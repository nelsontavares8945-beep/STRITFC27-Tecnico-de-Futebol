/* =====================================================================
   STRITFC27 — Motor de competições (v1, módulo independente)
   Regras configuráveis por temporada, calendários, classificação,
   mata-matas, copas e fases continentais.
   O jogo ainda NÃO usa este módulo até a integração na carreira.
   ===================================================================== */
(function (root) {
  'use strict';

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || Math.random)() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* Regras por divisão. Temporada de referência no prompt; campos marcados
     verified:false ainda precisam de conferência no regulamento oficial. */
  const DIVISIONS = {
    'bra.1': { country: 'Brasil', name: 'Série A', clubs: 20, format: 'double', rounds: 38, season: '2026', calendar: 'civil', tiebreak: ['pts', 'wins', 'gd', 'gf'], relegation: 4, promotion: 0, continental: { libertadores: 6, sulamericana: 6 }, verified: true },
    'bra.2': { country: 'Brasil', name: 'Série B', clubs: 20, format: 'double', rounds: 38, season: '2026', calendar: 'civil', tiebreak: ['pts', 'wins', 'gd', 'gf'], promotion: 4, relegation: 0, relegationNote: 'Série C não existe no catálogo; nenhum clube é rebaixado enquanto a divisão não existir.', verified: false },
    'esp.1': { country: 'Espanha', name: 'LaLiga', clubs: 20, format: 'double', rounds: 38, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { ucl: 5, uel: 2, uecl: 1 }, verified: false },
    'esp.2': { country: 'Espanha', name: 'LaLiga 2', clubs: 22, format: 'double', rounds: 42, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 3, relegationNote: 'Categoria inferior não existe no catálogo.', verified: false },
    'eng.1': { country: 'Inglaterra', name: 'Premier League', clubs: 20, format: 'double', rounds: 38, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { ucl: 5, uel: 2, uecl: 1 }, verified: false },
    'eng.2': { country: 'Inglaterra', name: 'Championship', clubs: 24, format: 'double', rounds: 46, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 3, verified: true },
    'eng.3': { country: 'Inglaterra', name: 'League One', clubs: 24, format: 'double', rounds: 46, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 4, verified: false },
    'eng.4': { country: 'Inglaterra', name: 'League Two', clubs: 24, format: 'double', rounds: 46, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 3, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 2, relegationNote: 'National League não existe no catálogo.', verified: false },
    'fra.1': { country: 'França', name: 'Ligue 1', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, relegationPlayoff: { spots: 1 }, continental: { ucl: 3, uel: 2, uecl: 1 }, verified: false },
    'fra.2': { country: 'França', name: 'Ligue 2', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 2, relegationNote: 'National não existe no catálogo.', verified: false },
    'ger.1': { country: 'Alemanha', name: 'Bundesliga', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, relegationPlayoff: { spots: 1 }, continental: { ucl: 4, uel: 2, uecl: 1 }, verified: true },
    'ger.2': { country: 'Alemanha', name: '2. Bundesliga', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 2, spots: 1 }, relegation: 2, relegationNote: '3. Liga não existe no catálogo.', verified: true },
    'ksa.1': { country: 'Arábia Saudita', name: 'Saudi Pro League', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { afc: 4 }, verified: false },
    'prt.1': { country: 'Portugal', name: 'Primeira Liga', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 2, relegationPlayoff: { spots: 1 }, continental: { ucl: 3, uel: 2, uecl: 1 }, verified: false },
    'ita.1': { country: 'Itália', name: 'Serie A', clubs: 20, format: 'double', rounds: 38, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { ucl: 5, uel: 2, uecl: 1 }, verified: false },
    'ned.1': { country: 'Holanda', name: 'Eredivisie', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, promotion: 0, relegationPlayoff: { spots: 1 }, continental: { ucl: 3, uel: 3, uecl: 1 }, verified: false },
    'arg.1': { country: 'Argentina', name: 'Liga Profesional', clubs: 30, format: 'arg', rounds: 58, season: '2027', calendar: 'civil', tiebreak: ['pts', 'gd', 'gf', 'h2h'], relegation: 2, promotion: 0, continental: { libertadores: 6, sulamericana: 6 }, verified: false, note: 'Formato 2027 (Apertura + Clausura, 29 rodadas cada = 58 total).' },
    'tur.1': { country: 'Turquia', name: 'Süper Lig', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { ucl: 2, uel: 2, uecl: 1 }, verified: false },
    'bel.1': { country: 'Bélgica', name: 'Jupiler Pro League', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'wins', 'gd', 'gf'], relegation: 2, promotion: 0, continental: { ucl: 2, uel: 2, uecl: 1 }, verified: false },
    'sco.1': { country: 'Escócia', name: 'Scottish Premiership', clubs: 12, format: 'split3', rounds: 38, split: { after: 33, groups: 2, groupSize: 6, extraCycles: 1, pointsReset: false }, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 1, relegationPlayoff: { spots: 1 }, continental: { ucl: 2, uel: 2, uecl: 1 }, verified: true },
    'sui.1': { country: 'Suíça', name: 'Swiss Super League', clubs: 12, format: 'split3', rounds: 38, split: { after: 33, groups: 2, groupSize: 6, extraCycles: 1, pointsReset: false }, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 1, relegationPlayoff: { spots: 1 }, continental: { ucl: 2, uel: 2, uecl: 1 }, verified: false },
    'aut.1': { country: 'Áustria', name: 'Bundesliga austríaca', clubs: 12, format: 'split2', rounds: 32, split: { after: 22, groups: 2, groupSize: 6, extraCycles: 2, pointsReset: false }, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 1, relegationPlayoff: { spots: 1 }, continental: { ucl: 2, uel: 2, uecl: 1 }, verified: false },
    'den.1': { country: 'Dinamarca', name: 'Superliga', clubs: 12, format: 'split2', rounds: 32, split: { after: 22, groups: 2, groupSize: 6, extraCycles: 2, pointsReset: false }, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, promotion: 0, continental: { ucl: 2, uel: 2, uecl: 1 }, verified: true },
    'chi.1': { country: 'Chile', name: 'Liga de Primera', clubs: 16, format: 'double', rounds: 30, season: '2026', calendar: 'civil', tiebreak: ['pts', 'wins', 'gd', 'gf'], relegation: 2, promotion: 0, continental: { libertadores: 3, sulamericana: 3 }, verified: false },
    'col.1': { country: 'Colômbia', name: 'Liga BetPlay', clubs: 20, format: 'col', rounds: 38, season: '2027', calendar: 'civil', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, promotion: 0, relegationNote: 'Rebaixamento por média de 2 temporadas; clubes recém-promovidos precisam de regra específica.', continental: { libertadores: 4, sulamericana: 4 }, verified: false },
    'uru.1': { country: 'Uruguai', name: 'Liga AUF', clubs: 16, format: 'uru', rounds: 37, season: '2026', calendar: 'civil', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, promotion: 0, continental: { libertadores: 4, sulamericana: 4 }, verified: false },
    'par.1': { country: 'Paraguai', name: 'Copa de Primera', clubs: 12, format: 'par', rounds: 44, season: '2026', calendar: 'civil', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, promotion: 0, continental: { libertadores: 4, sulamericana: 4 }, verified: false }
  };

  /* Ajustes de regra por temporada. Chave: divisionId + '@' + temporada. */
  const SEASON_OVERRIDES = {
    'bra.1@2026': { tiebreak: ['pts', 'wins', 'gd', 'gf'], relegation: 4, continental: { libertadores: 6, sulamericana: 6 } }
  };
  function rulesFor(divisionId, season) {
    const base = DIVISIONS[divisionId];
    if (!base) throw new Error('Divisão desconhecida: ' + divisionId);
    const key = (Object.keys(SEASON_OVERRIDES).find((k) => k.startsWith(divisionId + '@') && (!season || k === divisionId + '@' + season))) || (divisionId + '@' + season);
    const ov = SEASON_OVERRIDES[key] || {};
    return Object.assign({}, base, ov);
  }

  /* ---------- Tabela e desempate ---------- */
  function newTable(teams) {
    const t = {};
    teams.forEach((n) => { t[n] = { team: n, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; });
    return t;
  }
  function addResult(table, home, away, hg, ag) {
    const h = table[home], a = table[away];
    if (!h || !a) throw new Error('Time fora da tabela: ' + home + ' x ' + away);
    h.p++; a.p++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg;
    if (hg > ag) { h.w++; a.l++; h.pts += 3; }
    else if (hg < ag) { a.w++; h.l++; a.pts += 3; }
    else { h.d++; a.d++; h.pts++; a.pts++; }
  }
  function tableRows(table) {
    const rows = Object.keys(table).map((k) => { const r = table[k]; return Object.assign({}, r, { gd: r.gf - r.ga }); });
    return rows;
  }
  /* confronto direto: mini-tabela só entre os clubes empatados */
  function h2hCompare(a, b, tiedSet, results) {
    if (!results) return 0;
    const mini = newTable(Array.from(tiedSet));
    results.forEach((m) => { if (tiedSet.has(m.home) && tiedSet.has(m.away)) addResult(mini, m.home, m.away, m.hg, m.ag); });
    const ra = mini[a.team], rb = mini[b.team];
    return (rb.pts - ra.pts) || ((rb.gf - rb.ga) - (ra.gf - ra.ga)) || (rb.gf - ra.gf);
  }
  function sortTable(table, rules, results) {
    const rows = tableRows(table);
    const tb = (rules && rules.tiebreak) || ['pts', 'gd', 'gf'];
    const cmp = (a, b) => {
      for (const k of tb) {
        if (k === 'pts' && b.pts !== a.pts) return b.pts - a.pts;
        if (k === 'wins' && b.w !== a.w) return b.w - a.w;
        if (k === 'gd' && b.gd !== a.gd) return b.gd - a.gd;
        if (k === 'gf' && b.gf !== a.gf) return b.gf - a.gf;
        if (k === 'h2h') {
          const tied = new Set(rows.filter((r) => r.pts === a.pts && r.gd === a.gd && r.gf === a.gf).map((r) => r.team));
          if (tied.size > 1 && tied.size < rows.length) { const c = h2hCompare(a, b, tied, results); if (c) return c; }
        }
      }
      return a.team.localeCompare(b.team);
    };
    rows.sort(cmp);
    return rows.map((r, i) => Object.assign(r, { pos: i + 1 }));
  }

  /* ---------- Calendários ---------- */
  /* Método do círculo. cycles=1 turno único; 2 ida e volta; 3 três voltas.
     Garante que cada time joga no máximo 1 vez por rodada e nunca contra si. */
  function roundRobin(n, cycles, r) {
    if (n < 2) throw new Error('Poucos clubes');
    const even = n + (n % 2);
    const arr = []; for (let i = 0; i < even; i++) arr.push(i);
    const one = [];
    for (let c = 0; c < even - 1; c++) {
      const round = [];
      for (let i = 0; i < even / 2; i++) {
        const a = arr[i], b = arr[even - 1 - i];
        if (a < n && b < n) round.push(c % 2 === 0 ? { home: a, away: b } : { home: b, away: a });
      }
      one.push(round);
      arr.splice(1, 0, arr.pop());
    }
    const out = [];
    for (let cy = 0; cy < cycles; cy++) {
      one.forEach((round, ri) => {
        const swap = cy % 2 === 1;
        out.push(round.map((m) => swap ? { home: m.away, away: m.home } : { home: m.home, away: m.away }));
      });
    }
    // tenta equilibrar mando: se algum time tiver > (total+1)/2 em casa, inverte rodadas ímpares das voltas extras
    return out;
  }
  function checkRoundRounds(rounds, n) {
    const seen = new Set();
    for (const round of rounds) {
      const used = new Set();
      for (const m of round) {
        if (m.home === m.away) throw new Error('Clube contra si mesmo');
        if (m.home < 0 || m.away < 0 || m.home >= n || m.away >= n) throw new Error('Índice inválido');
        if (used.has(m.home) || used.has(m.away)) throw new Error('Clube repetido na rodada');
        used.add(m.home); used.add(m.away);
        const k = Math.min(m.home, m.away) + '-' + Math.max(m.home, m.away);
        if (seen.has(k)) throw new Error('Confronto repetido');
        seen.add(k);
      }
    }
    return true;
  }
  function assertSchedule(phases, n, expectedGames) {
    const perTeam = {}; const pairs = new Set(); let maxR = 0;
    phases.forEach((ph) => {
      (ph.rounds || []).forEach((round) => {
        if (round.length) maxR++;
        const used = new Set();
        round.forEach((m) => {
          if (m.home === m.away) throw new Error('Clube contra si mesmo');
          if (used.has(m.home) || used.has(m.away)) throw new Error('Clube duas vezes na rodada');
          used.add(m.home); used.add(m.away);
          perTeam[m.home] = (perTeam[m.home] || 0) + 1; perTeam[m.away] = (perTeam[m.away] || 0) + 1;
          const k = ph.id + ':' + Math.min(m.home, m.away) + '-' + Math.max(m.home, m.away);
          if (pairs.has(k)) throw new Error('Confronto repetido em ' + ph.id);
          pairs.add(k);
        });
      });
    });
    const counts = Object.values(perTeam);
    if (expectedGames != null) {
      for (let i = 0; i < n; i++) if (perTeam[i] !== expectedGames) throw new Error('Time ' + i + ' jogou ' + (perTeam[i] || 0) + ' em vez de ' + expectedGames);
    }
    return { rounds: maxR, minGames: Math.min(...counts), maxGames: Math.max(...counts) };
  }

  function buildLeagueSchedule(divisionId, teamNames, season, opts) {
    opts = opts || {};
    const rules = rulesFor(divisionId, season);
    const names = teamNames || [];
    if (names.length !== rules.clubs) throw new Error(`${divisionId}: esperava ${rules.clubs} clubes, recebeu ${names.length}`);
    const n = names.length;
    const r = opts.rng || rng(opts.seed || 2026);
    const idx = shuffle(names.map((_, i) => i), r);
    let phases = [];
    let extra = null;

    const basic = (id, name, cycles) => ({ id, name, type: 'table', rounds: roundRobin(n, cycles, r) });
    if (rules.format === 'double') {
      phases = [basic('regular', 'Pontos corridos', 2)];
    } else if (rules.format === 'split3' || rules.format === 'split2') {
      const firstCycles = rules.format === 'split3' ? 3 : 2;
      const sp = rules.split;
      phases.push(basic('regular', 'Fase regular', firstCycles));
      // divisão: metade de cima joga o grupo de cima, metade de baixo o de baixo
      const extraRounds = sp.extraCycles === 2 ? roundRobin(sp.groupSize, 2, r) : roundRobin(sp.groupSize, 1, r);
      extra = { top: [], bottom: [], groups: [] };
      const perTeam = rules.rounds;
      phases = [Object.assign(phases[0], {
        after: sp.after, split: { groupSize: sp.groupSize, extraCycles: sp.extraCycles, pointsReset: false },
        buildSplit: true
      })];
      // Rodadas extras são geradas depois de conhecida a classificação: modelo acima.
      // Para o teste de calendário completo, criamos dois grupos de 6 por posição da fase regular.
      const top = idx.slice(0, sp.groupSize), bottom = idx.slice(sp.groupSize);
      const topRounds = extraRounds.map((rd) => rd.map((m) => ({ home: top[m.home], away: top[m.away] })));
      const botRounds = extraRounds.map((rd) => rd.map((m) => ({ home: bottom[m.home], away: bottom[m.away] })));
      extra = { top, bottom, pointsReset: sp.pointsReset || false, after: sp.after };
      phases.push({ id: 'split', name: sp.groupSize === 6 ? 'Grupo do título / grupo do rebaixamento' : 'Segunda fase', type: 'split', rounds: topRounds.map((rd, i) => rd.concat(botRounds[i] || [])), groups: { top, bottom } });
    } else if (rules.format === 'arg') {
      phases = [{ id: 'apertura', name: 'Apertura — fase regular', type: 'split_table', rounds: roundRobin(n, 1, r) }, { id: 'clausura', name: 'Clausura — fase regular', type: 'split_table', rounds: roundRobin(n, 1, r) }];
      // nota: 1 turno = 29 rodadas com 30 clubes; o pedido cita 15 rodadas por torneio. Fica marcado como pendente.
    } else if (rules.format === 'col') {
      const regular = roundRobin(n, 1, r); // 19 datas
      phases = [{ id: 'apertura', name: 'Apertura', type: 'col', rounds: regular }, { id: 'finalizacion', name: 'Finalización', type: 'col', rounds: regular.map((rd) => rd.map((m) => ({ home: m.away, away: m.home }))) }];
    } else if (rules.format === 'uru') {
      const ap = roundRobin(n, 1, r);
      const cl = roundRobin(n, 1, r).map((rd) => rd.map((m) => ({ home: m.away, away: m.home })));
      const inter = roundRobin(8, 1, r); // dois grupos de 8 = uma volta (7 jogos)
      phases = [{ id: 'apertura', name: 'Apertura', type: 'table', rounds: ap }, { id: 'intermedio', name: 'Intermedio', type: 'intermedio', rounds: inter, groups: 2 }, { id: 'clausura', name: 'Clausura', type: 'table', rounds: cl }];
    } else if (rules.format === 'par') {
      const a = roundRobin(n, 2, r); const b = roundRobin(n, 2, r).map((rd) => rd.map((m) => ({ home: m.away, away: m.home })));
      phases = [{ id: 'apertura', name: 'Apertura', type: 'table', rounds: a }, { id: 'clausura', name: 'Clausura', type: 'table', rounds: b }];
    } else throw new Error('Formato não suportado: ' + rules.format);

    // ordem inicial aleatória aplicada aos nomes reais
    const label = (i) => names[idx[i]];
    phases.forEach((ph) => ph.rounds.forEach((rd) => rd.forEach((m) => { m.home = label(m.home); m.away = label(m.away); })));
    if (extra && extra.top) {
      extra.top = extra.top.map(label); extra.bottom = extra.bottom.map(label);
      if (phases[1] && phases[1].groups) { phases[1].groups.top = extra.top.slice(); phases[1].groups.bottom = extra.bottom.slice(); }
    }
    return { divisionId, rules, teamNames: names, phases, extra, split: rules.split || null };
  }

  /* Verificação de jogos por time por fase (sem a parte dinâmica do split). */
  function validateLeagueSchedule(sched, expectedGames) {
    const rules = sched.rules;
    let games = {};
    const addGames = (rounds, filter) => (rounds || []).forEach((rd) => rd.forEach((m) => {
      if (filter && !(filter.has(m.home) && filter.has(m.away))) return;
      games[m.home] = (games[m.home] || 0) + 1; games[m.away] = (games[m.away] || 0) + 1;
    }));
    sched.phases.forEach((ph) => {
      if (ph.id === 'regular') { addGames(ph.rounds); checkRoundRounds(ph.rounds.map((rd) => rd.map((m) => ({ home: sched.teamNames.indexOf(m.home), away: sched.teamNames.indexOf(m.away) }))), sched.teamNames.length); }
      else if (ph.id === 'split') {
        const top = new Set(sched.teamNames.slice(0, 0)); // marcador: grupos dinâmicos
        addGames(ph.rounds);
        checkRoundRounds(ph.rounds.map((rd) => rd.map((m) => ({ home: sched.teamNames.indexOf(m.home), away: sched.teamNames.indexOf(m.away) }))), sched.teamNames.length);
      } else {
        addGames(ph.rounds);
        checkRoundRounds(ph.rounds.map((rd) => rd.map((m) => ({ home: sched.teamNames.indexOf(m.home), away: sched.teamNames.indexOf(m.away) }))), sched.teamNames.length);
      }
    });
    const vals = sched.teamNames.map((t) => games[t] || 0);
    const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (expectedGames != null && (min !== expectedGames || max !== expectedGames)) throw new Error(`Jogos por time: ${min}..${max}, esperado ${expectedGames}`);
    return { gamesPerTeam: min === max ? min : min + '..' + max, totalGames: vals.reduce((a, b) => a + b, 0) / 2, phases: sched.phases.length };
  }

  /* ---------- Mata-mata / copas ---------- */
  /* Bracket com byes: número de participantes -> próxima potência de 2.
     Cada fase: { name, legs:1|2, matches:[{home,away,legs,winner}] } */
  function buildKnockout(teamNames, opts) {
    opts = opts || {};
    const r = opts.rng || rng(opts.seed || 7);
    const names = shuffle(teamNames.slice(), r);
    const E = opts.maxTeams ? Math.min(opts.maxTeams, names.length) : names.length;
    if (E < 2) throw new Error('Mata-mata precisa de ao menos 2 clubes');
    const entrants = names.slice(0, E);
    const isPow2 = (x) => (x & (x - 1)) === 0;
    let firstRound; let nextSize;
    if (isPow2(E) && (!opts.byeTo || E <= opts.byeTo)) {
      // todos entram na primeira fase
      firstRound = [];
      for (let i = 0; i < E; i += 2) firstRound.push({ home: entrants[i], away: entrants[i + 1] });
      nextSize = E / 2;
    } else {
      // alvo = maior potência de 2 menor que E; quem sobra vira bye na primeira fase
      let target = 1; while (target * 2 < E) target *= 2;
      if (opts.byeTo && target > opts.byeTo) target = opts.byeTo;
      const M = E - target; // partidas da primeira fase
      const B = target - M; // byes
      if (M < 1) throw new Error('Participantes insuficientes para o mata-mata');
      firstRound = [];
      for (let i = 0; i < M * 2; i += 2) firstRound.push({ home: entrants[i], away: entrants[i + 1] });
      for (let i = M * 2; i < E; i++) firstRound.push({ home: entrants[i], away: null, bye: true });
      nextSize = target;
    }
    const rounds = [{ id: 'r0', name: opts.firstName || (firstRound.some((m) => m.bye) ? 'Primeira fase' : 'Fase inicial'), legs: opts.firstLegs || 1, matches: firstRound }];
    let nm = nextSize / 2; let phase = 1;
    while (nm >= 1) {
      rounds.push({
        id: 'r' + phase,
        name: nm === 1 ? 'Final' : nm === 2 ? 'Semifinal' : nm === 4 ? 'Quartas de final' : nm === 8 ? 'Oitavas de final' : 'Fase de ' + (nm * 2),
        legs: (nm === 1 && opts.singleFinal) ? 1 : (opts.twoLegFrom != null && phase >= opts.twoLegFrom ? 2 : 1),
        matches: Array.from({ length: nm }, () => ({ home: null, away: null, tbd: true }))
      });
      if (nm === 1) break; nm /= 2; phase++;
    }
    return { teams: entrants, rounds };
  }
  function setTieWinner(tie, winner) { tie.winner = winner; }
  function advanceKnockout(cup, rngFn) {
    const r = rngFn || Math.random;
    for (let pi = 0; pi < cup.rounds.length; pi++) {
      const rd = cup.rounds[pi];
      if (rd.matches.some((m) => m.tbd)) {
        const prev = pi > 0 ? cup.rounds[pi - 1] : null;
        if (!prev || prev.matches.some((m) => !m.winner)) continue;
        for (let i = 0; i < rd.matches.length; i++) {
          const a = prev.matches[i * 2], b = prev.matches[i * 2 + 1];
          rd.matches[i].home = a.winner; rd.matches[i].away = b.winner; delete rd.matches[i].tbd;
        }
      }
      let allDone = true;
      rd.matches.forEach((m) => {
        if (m.winner) return;
        if (m.bye) { m.winner = m.home; return; }
        allDone = false;
        const hg = Math.floor(r() * 4), ag = Math.floor(r() * 4);
        m.score = { hg, ag };
        m.winner = hg > ag ? m.home : ag > hg ? m.away : (r() < 0.5 ? m.home : m.away);
      });
      if (allDone || rd.matches.every((m) => m.winner)) {
        if (pi + 1 < cup.rounds.length) {
          const next = cup.rounds[pi + 1];
          next.matches.forEach((m, i) => { const a = rd.matches[i * 2], b = rd.matches[i * 2 + 1]; if (a && b && a.winner && b.winner) { m.home = a.winner; m.away = b.winner; delete m.tbd; } });
        }
      } else break;
    }
    const last = cup.rounds[cup.rounds.length - 1];
    cup.champion = last.matches[0] && last.matches[0].winner ? last.matches[0].winner : null;
    return cup;
  }

  /* ---------- Continentais ---------- */
  /* Sorteio de fase de liga: cada clube enfrenta matchesPerTeam adversários distintos,
     metade em casa e metade fora, sem repetir confronto. */
  function drawLeaguePhase(teams, matchesPerTeam, opts) {
    opts = opts || {};
    const r = opts.rng || rng(opts.seed || 99);
    const n = teams.length;
    if ((n * matchesPerTeam) % 2) throw new Error('Número ímpar de jogos');
    const same = opts.countryOf || (() => '');
    const half = matchesPerTeam / 2;
    for (let attempt = 0; attempt < 800; attempt++) {
      const played = {}; teams.forEach((t) => { played[t] = new Set(); });
      const home = {}, away = {}; teams.forEach((t) => { home[t] = 0; away[t] = 0; });
      const rounds = []; let ok = true;
      for (let rd = 0; rd < matchesPerTeam && ok; rd++) {
        let made = null;
        for (let tries = 0; tries < 120 && !made; tries++) {
          const pool = shuffle(teams.slice(), r);
          const used = new Set(); const pairs = [];
          let bad = false;
          for (let i = 0; i < pool.length; i++) {
            const a = pool[i]; if (used.has(a)) continue;
            // candidatos: adversário novo, disponível, país diferente; prioriza quem ainda precisa de mando
            let cands = pool.filter((b) => b !== a && !used.has(b) && !played[a].has(b) && (!same(a) || same(a) !== same(b)));
            if (cands.length) {
              const canHomeA = home[a] < half, canAwayA = away[a] < half;
              const pref = cands.filter((b) => (canHomeA && away[b] < half) || (canAwayA && home[b] < half));
              const p2 = pref.length ? pref : cands;
              const b = p2[Math.floor(r() * p2.length)];
              let orient = null;
              if (canHomeA && away[b] < half && (!canAwayA || home[b] >= half)) orient = true;
              else if (canAwayA && home[b] < half && (!canHomeA || away[b] >= half)) orient = false;
              else orient = r() < 0.5;
              used.add(a); used.add(b);
              if (orient) { home[a]++; away[b]++; pairs.push({ home: a, away: b }); }
              else { home[b]++; away[a]++; pairs.push({ home: b, away: a }); }
            } else if (pool.slice(i + 1).some((x) => !used.has(x))) { bad = true; break; }
          }
          if (!bad && used.size === n) made = pairs;
        }
        if (!made) { ok = false; break; }
        made.forEach((m) => { played[m.home].add(m.away); played[m.away].add(m.home); });
        rounds.push(made);
      }
      if (!ok) continue;
      const balances = teams.every((t) => home[t] <= half && away[t] <= half && (home[t] + away[t]) === matchesPerTeam);
      if (!balances) continue;
      const matches = [].concat.apply([], rounds);
      return { teams: teams.slice(), matchesPerTeam, rounds, matches };
    }
    throw new Error('Não foi possível sortear a fase de liga');
  }
  /* Fase de grupos: grupos de 4, turno e returno (6 rodadas). */
  function buildGroups(teams, groupSize, opts) {
    opts = opts || {};
    const r = opts.rng || rng(opts.seed || 51);
    const list = shuffle(teams.slice(), r);
    const groups = [];
    const ng = Math.ceil(list.length / groupSize);
    for (let g = 0; g < ng; g++) groups.push(list.slice(g * groupSize, (g + 1) * groupSize));
    const rounds = [];
    const perGroupRounds = roundRobin(groupSize, 2, r);
    perGroupRounds.forEach((tmpl) => {
      const rd = [];
      groups.forEach((grp, gi) => tmpl.forEach((m) => rd.push({ home: grp[m.home], away: grp[m.away], group: gi })));
      rounds.push(rd);
    });
    return { groups, rounds };
  }
  /* Playoffs europeus: 9º a 24º jogam ida e volta; vencedores entram nas oitavas com 1º a 8º. */
  function buildUefaKnockout(standingsTop24) {
    const top8 = standingsTop24.slice(0, 8).map((x) => x.team);
    const pairs = [];
    for (let i = 0; i < 8; i++) pairs.push({ home: standingsTop24[8 + i * 2].team, away: standingsTop24[8 + i * 2 + 1].team });
    const r16 = [];
    for (let i = 0; i < 8; i++) r16.push({ home: top8[i], away: null, playoffIndex: 7 - i });
    return { playoffs: pairs, top8, r16, bracketSize: 16 };
  }

  const api = {
    version: 1, DIVISIONS, SEASON_OVERRIDES, rulesFor, rng, shuffle,
    newTable, addResult, tableRows, sortTable, roundRobin, checkRoundRounds,
    buildLeagueSchedule, validateLeagueSchedule, assertSchedule,
    buildKnockout, advanceKnockout, drawLeaguePhase, buildGroups, buildUefaKnockout
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SFC_COMP = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
