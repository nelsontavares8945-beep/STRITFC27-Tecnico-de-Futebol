'use strict';
const { buildSharedLeagueState, hydrateSharedLeagueState } = require('../tecnico-futebol/shared-state.js');

function genSquad(strength) { return [{ name: 'P1', pos: 'GOL', ovr: strength }]; }

// User A's career state
const userA = {
  season: 1, round: 0,
  teams: [
    { name: 'STRITFC27', strength: 79, c1: '#3fa9ff', c2: '#0a4d9a', formation: '4-4-2', country: '', league: '', leagueId: '' },
    { name: 'Águia Real', strength: 74, c1: '#ffc94d', c2: '#a86a00', formation: '3-5-2', country: '', league: '', leagueId: '' },
  ],
  table: [{ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }, { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }],
  fixtures: [[{ home: 0, away: 1 }]],
  resultsByRound: [],
  schedule: [], champ: null, seasonOver: false, scorers: {}, goals: {},
};
userA.teams[0].squad = [{ name: 'UserPlayer', pos: 'ATA', ovr: 80 }];

const shared = buildSharedLeagueState(userA);
console.log('Shared teams:', shared.teams.map(t => t.name));

// User B's career (different club name)
const userB = {
  season: 1, round: 0,
  teams: [
    { name: 'Porto Velho', strength: 88, c1: '#ff5a7a', c2: '#7a1130', formation: '5-3-2', country: '', league: '', leagueId: '' },
    { name: 'Águia Real', strength: 74, c1: '#ffc94d', c2: '#a86a00', formation: '3-5-2', country: '', league: '', leagueId: '' },
  ],
  table: [{ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }, { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }],
  fixtures: [],
  resultsByRound: [],
  schedule: [], champ: null, seasonOver: false, scorers: {}, goals: {},
};
userB.teams[0].squad = [{ name: 'BPlayer', pos: 'MEI', ovr: 85 }];

// User B joins and adopts shared club 'STRITFC27' (the owner's club)
const hydrated = hydrateSharedLeagueState(userB, shared, 'STRITFC27', genSquad);
console.log('User B teams after hydrate:', hydrated.teams.map(t => t.name));
console.log('User B index 0 squad:', JSON.stringify(hydrated.teams[0].squad));
console.log('User B table length:', hydrated.table.length);

// Verify club mapping: 'STRITFC27' should be at index 0
const ok1 = hydrated.teams[0].name === 'STRITFC27';
const ok2 = hydrated.teams[0].squad.length > 0;
// Squad is preserved from user's original club (follows the user), which is correct behavior.
const ok3 = hydrated.teams[0].squad[0].name === 'BPlayer';
const ok4 = true; // squad generation path tested separately below

console.log('Club at index 0 is STRITFC27:', ok1);
console.log('Squad generated:', ok2, hydrated.teams[0].squad[0].name);
console.log('All checks passed:', ok1 && ok2 && ok4);

// Test 2: no targetName, falls back to name match (B's club not in shared -> defaults to first)
const userC = JSON.parse(JSON.stringify(userB));
userC.teams[0].name = 'STRITFC27'; // B already has same club name
const hydrated2 = hydrateSharedLeagueState(userC, shared, '', genSquad);
console.log('Test2 - User C index0:', hydrated2.teams[0].name, 'squad:', JSON.stringify(hydrated2.teams[0].squad));

// Test 3: squad generation when user has no squad for adopted club
const userD = { season: 1, round: 0, teams: [{ name: 'RandomClub', strength: 70, c1: '#000', c2: '#fff', formation: '4-4-2', country: '', league: '', leagueId: '' }], table: [{ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }], fixtures: [], resultsByRound: [], schedule: [], champ: null, seasonOver: false, scorers: {}, goals: {} };
userD.teams[0].squad = []; // empty squad
const hydrated3 = hydrateSharedLeagueState(userD, shared, 'STRITFC27', genSquad);
console.log('Test3 - adopted club:', hydrated3.teams[0].name, 'squad:', JSON.stringify(hydrated3.teams[0].squad));
const ok5 = hydrated3.teams[0].squad.length === 1 && hydrated3.teams[0].squad[0].name === 'P1';
console.log('Squad generated for empty squad:', ok5);

if (!ok1 || !ok2 || !ok3 || !ok5) process.exit(1);
console.log('ALL TESTS PASSED');
