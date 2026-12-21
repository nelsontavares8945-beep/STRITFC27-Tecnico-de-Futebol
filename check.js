require('./rosters_global.js');
console.log('countries', Object.keys(global.ROSTERS).length);
let clubs=0, players=0;
for(const c in global.ROSTERS){
  for(const club in global.ROSTERS[c]){
    clubs++;
    players += global.ROSTERS[c][club].length;
  }
}
console.log('clubs', clubs, 'players', players);
