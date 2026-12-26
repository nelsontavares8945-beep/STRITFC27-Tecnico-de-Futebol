'use strict';
const { buildSharedLeagueState, hydrateSharedLeagueState } = require('../tecnico-futebol/shared-state.js');

function genSquad(strength) { return [{ name: 'P1', pos: 'GOL', ovr: strength }]; }

const userA = {
  season: 1, round: 0,
  teams: [
    { name: 'STRITFC27', strength: 79, c1: '#3fa9ff', c2: '#0a4d9a', formation: '4-4-2', country: '', league: '', leagueId: '' },
    { name: 'Aguia Real', strength: 74, c1: '#ffc94d', c2: '#a86a00', formation: '3-5-2', country: '', league: '', leagueId: '' },
  ],
  table: [{ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }, { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }],
  fixtures: [[{ home: 0, away: 1 }]],
  resultsByRound: [],
  schedule: [], champ: null, seasonOver: false, scorers: {}, goals: {},
};
userA.teams[0].squad = [{ name: 'UserPlayer', pos: 'ATA', ovr: 80 }];
userA.teams[1].squad = [{ name: 'AISquadPlayer', pos: 'MEI', ovr: 70 }];

const shared = buildSharedLeagueState(userA);
console.log('Shared teams:', shared.teams.map(t => t.name));
console.log('Shared AI squad:', JSON.stringify(shared.teams[1].squad));

if (!shared.teams[1].squad.length || shared.teams[1].squad[0].name !== 'AISquadPlayer') { console.error('FAIL: AI squad not in shared'); process.exit(1); }

const userB = {
  season: 1, round: 0,
  teams: [
    { name: 'Porto Velho', strength: 88, c1: '#ff5a7a', c2: '#7a1130', formation: '5-3-2', country: '', league: '', leagueId: '' },
    { name: 'Aguia Real', strength: 74, c1: '#ffc94d', c2: '#a86a00', formation: '3-5-2', country: '', league: '', leagueId: '' },
  ],
  table: [{ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }, { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }],
  fixtures: [],
  resultsByRound: [],
  schedule: [], champ: null, seasonOver: false, scorers: {}, goals: {},
};
userB.teams[0].squad = [{ name: 'BPlayer', pos: 'MEI', ovr: 85 }];

const hydrated = hydrateSharedLeagueState(userB, shared, 'STRITFC27', genSquad);
console.log('Hydrated teams:', hydrated.teams.map(t => t.name));
console.log('myClubIdx:', hydrated.myClubIdx);
console.log('User club:', hydrated.teams[hydrated.myClubIdx || 0].name);
console.log('AI squad after hydrate:', JSON.stringify(hydrated.teams[1].squad));

if (hydrated.teams[hydrated.myClubIdx || 0].name !== 'STRITFC27') { console.error('FAIL: club not at index 0'); process.exit(1); }
if (!hydrated.teams[1].squad.length || hydrated.teams[1].squad[0].name !== 'AISquadPlayer') { console.error('FAIL: AI squad not preserved'); process.exit(1); }

// Test genSquad path: shared squad empty + user squad empty
const sharedEmpty = JSON.parse(JSON.stringify(shared));
sharedEmpty.teams.forEach(t => t.squad = []);
const userD = { season: 1, round: 0, myClubIdx: 0, teams: [{ name: 'RandomClub', strength: 70, c1: '#000', c2: '#fff', formation: '4-4-2', country: '', league: '', leagueId: '' }], table: [{ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }], fixtures: [], resultsByRound: [], schedule: [], champ: null, seasonOver: false, scorers: {}, goals: {} };
userD.teams[0].squad = [];
const hydrated3 = hydrateSharedLeagueState(userD, sharedEmpty, 'STRITFC27', genSquad);
if (!hydrated3.teams[hydrated3.myClubIdx || 0].squad.length || hydrated3.teams[hydrated3.myClubIdx || 0].squad[0].name !== 'P1') { console.error('FAIL: squad not generated'); process.exit(1); }

console.log('ALL TESTS PASSED');
