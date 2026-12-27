/* ============ STRITFC27 shared league state helpers (pure, testable) ============ */
(function (root) {
  'use strict';

  function buildSharedLeagueState(S) {
    if (!S) return null;
    const teams = (S.teams || []).map((t) => t ? { name: t.name, country: t.country || '', league: t.league || '', leagueId: t.leagueId || '', strength: t.strength, c1: t.c1, c2: t.c2, formation: t.formation || null, plan: (t.plan && typeof t.plan === 'object') ? t.plan : null, squad: Array.isArray(t.squad) ? t.squad : [] } : null);
    const fixturesByName = (S.fixtures || []).map((round) => (round || []).map((fx) => (fx && S.teams[fx.home] && S.teams[fx.away]) ? { home: S.teams[fx.home].name, away: S.teams[fx.away].name } : null).filter(Boolean));
    const resultsByName = (S.resultsByRound || []).map((round) => (round || []).map((r) => (r && S.teams[r.homeId] && S.teams[r.awayId]) ? { homeName: S.teams[r.homeId].name, awayName: S.teams[r.awayId].name, hg: r.hg, ag: r.ag, pen: r.pen || null } : null).filter(Boolean));
    const tableByName = (S.table || []).map((row, i) => (row && S.teams[i]) ? { name: S.teams[i].name, p: row.p, w: row.w, d: row.d, l: row.l, gf: row.gf, ga: row.ga } : null).filter(Boolean);
    const cupByName = (c) => c ? {
      ties: (c.ties || []).map((ph) => (ph || []).map((fx) => (fx && S.teams[fx.home] && S.teams[fx.away]) ? { home: S.teams[fx.home].name, away: S.teams[fx.away].name } : null).filter(Boolean)),
      results: (c.results || []).map((ph) => (ph || []).map((r) => (r && S.teams[r.homeId] && S.teams[r.awayId]) ? { homeName: S.teams[r.homeId].name, awayName: S.teams[r.awayId].name, hg: r.hg, ag: r.ag, pen: r.pen || null } : null).filter(Boolean)),
      champ: (c.champ == null || !S.teams[c.champ]) ? null : S.teams[c.champ].name,
    } : null;
    return { season: S.season, round: S.round, teams: teams, table: tableByName, fixtures: fixturesByName, resultsByRound: resultsByName, schedule: S.schedule, champ: S.champ, seasonOver: S.seasonOver, scorers: S.scorers, goals: S.goals, cup: cupByName(S.cup), continental: cupByName(S.continental) };
  }

  function hydrateSharedLeagueState(S, state, targetName, genSquad) {
    if (!S || !state) return S;
    if (typeof state.season === 'number') S.season = state.season;
    if (typeof state.round === 'number') S.round = state.round;
    const oldToNew = {};
    if (Array.isArray(state.teams) && state.teams.length) {
      const shared = state.teams.map((t) => Object.assign({}, t || {}, { squad: Array.isArray(t && t.squad) ? t.squad.slice() : [], cash: (t && t.cash) || 0 }));
      let targetIdx = 0;
      const curName = (S.teams && S.teams[S.myClubIdx || 0]) ? S.teams[S.myClubIdx || 0].name : null;
      if (targetName) {
        const found = shared.findIndex((t) => t && t.name === targetName);
        if (found >= 0) targetIdx = found;
      } else if (curName) {
        const found = shared.findIndex((t) => t && t.name === curName);
        if (found >= 0) targetIdx = found;
      }
      // The coach's club goes to index 0. Fixtures, the table and the match engine
      // all treat index 0 as the user's club.
      const perm = [targetIdx];
      for (let i = 0; i < shared.length; i++) if (i !== targetIdx) perm.push(i);
      const squadByName = {};
      (S.teams || []).forEach((t) => { if (t && t.name) squadByName[t.name] = t.squad; });
      shared.forEach((t) => {
        if (squadByName[t.name] && squadByName[t.name].length) t.squad = squadByName[t.name];
        if (!Array.isArray(t.squad)) t.squad = [];
      });
      perm.forEach((old, pos) => { oldToNew[old] = pos; });
      S.teams = perm.map((old) => shared[old]);
      S.myClubIdx = 0;
      const mc = S.teams[S.myClubIdx || 0];
      if (mc && (!Array.isArray(mc.squad) || !mc.squad.length)) {
        mc.squad = (typeof genSquad === 'function') ? genSquad(mc.strength || 75) : [];
      }
    }
    const nameToIdx = {};
    (S.teams || []).forEach((t, i) => { if (t && t.name) nameToIdx[t.name] = i; });
    // Shared order used by the state we just read, so numeric ids can be moved
    // to the local order (the coach's club at 0).
    const sharedNameToNew = (typeof oldToNew === 'object' && oldToNew) ? oldToNew : null;
    const oldToNewIdx = (old) => (sharedNameToNew && sharedNameToNew[old] != null) ? sharedNameToNew[old] : old;
    if (Array.isArray(state.table)) {
      const newTable = (S.teams || []).map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
      if (state.table.length && state.table[0] && state.table[0].name === undefined && typeof state.table[0].p === 'number') {
        state.table.forEach((row, i) => { const pos = oldToNewIdx(i); if (row && pos < newTable.length) newTable[pos] = { p: row.p || 0, w: row.w || 0, d: row.d || 0, l: row.l || 0, gf: row.gf || 0, ga: row.ga || 0 }; });
      } else {
        (state.table || []).forEach((row) => {
          if (row && row.name && nameToIdx[row.name] != null) {
            const i = nameToIdx[row.name];
            newTable[i] = { p: row.p || 0, w: row.w || 0, d: row.d || 0, l: row.l || 0, gf: row.gf || 0, ga: row.ga || 0 };
          }
        });
      }
      S.table = newTable;
    }
    if (Array.isArray(state.fixtures)) {
      const newFixtures = (state.fixtures || []).map((round) => (round || []).map((fx) => {
        if (!fx || fx.home == null || fx.away == null) return null;
        let hi, ai;
        if (typeof fx.home === 'number') { const h = oldToNewIdx(fx.home); hi = (h >= 0 && h < (S.teams || []).length) ? h : null; }
        else { hi = nameToIdx[fx.home]; }
        if (typeof fx.away === 'number') { const a = oldToNewIdx(fx.away); ai = (a >= 0 && a < (S.teams || []).length) ? a : null; }
        else { ai = nameToIdx[fx.away]; }
        if (hi == null || ai == null) return null;
        return { home: hi, away: ai };
      }).filter(Boolean));
      S.fixtures = newFixtures;
    }
    if (Array.isArray(state.resultsByRound)) {
      const newResults = (state.resultsByRound || []).map((round) => (round || []).map((r) => {
        if (!r) return null;
        let hi = null, ai = null;
        if (typeof r.homeId === 'number') { const h = oldToNewIdx(r.homeId); hi = (h >= 0 && h < (S.teams || []).length) ? h : null; }
        else if (r.homeName && nameToIdx[r.homeName] != null) { hi = nameToIdx[r.homeName]; }
        else if (r.home != null && nameToIdx[r.home] != null) { hi = nameToIdx[r.home]; }
        if (typeof r.awayId === 'number') { const a = oldToNewIdx(r.awayId); ai = (a >= 0 && a < (S.teams || []).length) ? a : null; }
        else if (r.awayName && nameToIdx[r.awayName] != null) { ai = nameToIdx[r.awayName]; }
        else if (r.away != null && nameToIdx[r.away] != null) { ai = nameToIdx[r.away]; }
        if (hi == null || ai == null) return null;
        return { homeId: hi, awayId: ai, hg: r.hg, ag: r.ag, pen: r.pen || null, homeName: r.homeName || (S.teams[hi] && S.teams[hi].name), awayName: r.awayName || (S.teams[ai] && S.teams[ai].name) };
      }).filter(Boolean));
      S.resultsByRound = newResults;
    }
    // Chaves da Copa e da Continental também são da sala: os dois técnicos veem os mesmos confrontos.
    const hydrateCup = (src, dst) => {
      if (!src || !dst) return;
      if (Array.isArray(src.ties)) {
        dst.ties = src.ties.map((ph) => (ph || []).map((fx) => {
          if (!fx) return null;
          const h = nameToIdx[fx.home], a = nameToIdx[fx.away];
          if (h == null || a == null) return null;
          return { home: h, away: a };
        }).filter(Boolean));
      }
      if (Array.isArray(src.results)) {
        dst.results = src.results.map((ph) => (ph || []).map((r) => {
          if (!r) return null;
          const h = nameToIdx[r.homeName], a = nameToIdx[r.awayName];
          if (h == null || a == null) return null;
          return { homeId: h, awayId: a, hg: r.hg, ag: r.ag, pen: r.pen || null };
        }).filter(Boolean));
      }
      if (src.champ !== undefined) dst.champ = (src.champ != null && nameToIdx[src.champ] != null) ? nameToIdx[src.champ] : null;
    };
    if (state.cup) hydrateCup(state.cup, S.cup);
    if (state.continental) hydrateCup(state.continental, S.continental);
    if (Array.isArray(state.schedule)) S.schedule = state.schedule;
    if (state.champ !== undefined) S.champ = state.champ;
    if (typeof state.seasonOver === 'boolean') S.seasonOver = state.seasonOver;
    if (state.scorers) S.scorers = state.scorers;
    if (state.goals) S.goals = state.goals;
    return S;
  }

  const api = { buildSharedLeagueState, hydrateSharedLeagueState };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') { window.buildSharedLeagueState = buildSharedLeagueState; window.hydrateSharedLeagueState = hydrateSharedLeagueState; }
})(typeof globalThis !== 'undefined' ? globalThis : this);
