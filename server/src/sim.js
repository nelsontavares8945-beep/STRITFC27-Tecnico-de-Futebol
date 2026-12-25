'use strict';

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
    let hp = 3 + Math.floor(Math.random() * 3); // 3-5
    let ap = 3 + Math.floor(Math.random() * 3);
    if (homeWinsPen) { if (hp <= ap) hp = ap + 1; } else { if (ap <= hp) ap = hp + 1; }
    pen = [hp, ap];
    w = hp > ap ? 0 : 1; // 0 home, 1 away
  } else {
    w = hg > ag ? 0 : 1;
  }
  return { hg, ag, pen, winner: w };
}

// Simulate a full round of fixtures.
// fixtures: [{ home, away, homeStrength, awayStrength, cup? }]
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

// Generate scorer names for a team's goals (best-effort, mirrors pickSimScorer).
function pickSimScorer(names) {
  if (!names || !names.length) return 'Camisa 9';
  const r = Math.random();
  const arr = r < 0.58 ? [names[8], names[9], names[10]] : r < 0.88 ? [names[5], names[6], names[7]] : [names[1], names[2], names[3], names[4]];
  const filtered = arr.filter(Boolean);
  if (!filtered.length) return names[0] || 'Camisa 9';
  return filtered[Math.floor(Math.random() * filtered.length)];
}

function simScorers(names, goals) {
  const out = [];
  for (let i = 0; i < (goals || 0); i++) out.push(pickSimScorer(names));
  return out;
}

module.exports = { clamp, poisson, simMatch, simCupTie, simulateRound, pickSimScorer, simScorers };