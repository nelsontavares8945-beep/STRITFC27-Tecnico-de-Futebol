/* =====================================================================
   STRITFC27 â€” Motor de competiÃ§Ãµes (v1, mÃ³dulo independente)
   Regras configurÃ¡veis por temporada, calendÃ¡rios, classificaÃ§Ã£o,
   mata-matas, copas e fases continentais.
   O jogo ainda NÃƒO usa este mÃ³dulo atÃ© a integraÃ§Ã£o na carreira.
   ===================================================================== */
(function (root) {
  'use strict';

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || Math.random)() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* Regras por divisÃ£o. Temporada de referÃªncia no prompt; campos marcados
     verified:false ainda precisam de conferÃªncia no regulamento oficial. */
  const DIVISIONS = {
    'bra.1': { country: 'Brasil', name: 'SÃ©rie A', clubs: 20, format: 'double', rounds: 38, season: '2026', calendar: 'civil', tiebreak: ['pts', 'wins', 'gd', 'gf'], relegation: 4, promotion: 0, continental: { libertadores: 6, sulamericana: 6 }, verified: true },
    'bra.2': { country: 'Brasil', name: 'SÃ©rie B', clubs: 20, format: 'double', rounds: 38, season: '2026', calendar: 'civil', tiebreak: ['pts', 'wins', 'gd', 'gf'], promotion: 4, relegation: 0, relegationNote: 'SÃ©rie C nÃ£o existe no catÃ¡logo; nenhum clube Ã© rebaixado enquanto a divisÃ£o nÃ£o existir.', verified: false },
    'esp.1': { country: 'Espanha', name: 'LaLiga', clubs: 20, format: 'double', rounds: 38, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { ucl: 5, uel: 2, uecl: 1 }, verified: false },
    'esp.2': { country: 'Espanha', name: 'LaLiga 2', clubs: 22, format: 'double', rounds: 42, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 3, relegationNote: 'Categoria inferior nÃ£o existe no catÃ¡logo.', verified: false },
    'eng.1': { country: 'Inglaterra', name: 'Premier League', clubs: 20, format: 'double', rounds: 38, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { ucl: 5, uel: 2, uecl: 1 }, verified: false },
    'eng.2': { country: 'Inglaterra', name: 'Championship', clubs: 24, format: 'double', rounds: 46, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 3, verified: true },
    'eng.3': { country: 'Inglaterra', name: 'League One', clubs: 24, format: 'double', rounds: 46, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 4, verified: false },
    'eng.4': { country: 'Inglaterra', name: 'League Two', clubs: 24, format: 'double', rounds: 46, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 3, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 2, relegationNote: 'National League nÃ£o existe no catÃ¡logo.', verified: false },
    'fra.1': { country: 'FranÃ§a', name: 'Ligue 1', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, relegationPlayoff: { spots: 1 }, continental: { ucl: 3, uel: 2, uecl: 1 }, verified: false },
    'fra.2': { country: 'FranÃ§a', name: 'Ligue 2', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 4, spots: 1 }, relegation: 2, relegationNote: 'National nÃ£o existe no catÃ¡logo.', verified: false },
    'ger.1': { country: 'Alemanha', name: 'Bundesliga', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], relegation: 2, relegationPlayoff: { spots: 1 }, continental: { ucl: 4, uel: 2, uecl: 1 }, verified: true },
    'ger.2': { country: 'Alemanha', name: '2. Bundesliga', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'gd', 'gf'], promotion: 2, promotionPlayoff: { teams: 2, spots: 1 }, relegation: 2, relegationNote: '3. Liga nÃ£o existe no catÃ¡logo.', verified: true },
    'ksa.1': { country: 'ArÃ¡bia Saudita', name: 'Saudi Pro League', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 3, promotion: 0, continental: { afc: 4 }, verified: false },
    'prt.1': { country: 'Portugal', name: 'Primeira Liga', clubs: 18, format: 'double', rounds: 34, season: '2026/27', calendar: 'europeu', tiebreak: ['pts', 'h2h', 'gd', 'gf'], relegation: 2, remeŠw¬ÛÞ:ÙÈZ®Ç.µ8^¶Š%jZÞiÜ«jtè­æ¶¦­æ¶Š%¢ëiºØšT!ñ«Ó2å‰é]²×hºÚ~Ç­ëŸ6ce(i + 1).some((x) => !used.has(x))) { bad = true; break; }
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
    throw new Error('NÃ£o foi possÃ­vel sortear a fase de liga');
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
  /* Playoffs europeus: 9Âº a 24Âº jogam ida e volta; vencedores entram nas oitavas com 1Âº a 8Âº. */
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
    buildLeagueSchedule, validateLeagueSchedule, sssertSchedule,
    buildKnockout, advanceKnockout, drawLeaguePhase, buildGroups, buildUefaKnockout
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SFC_COMP = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
