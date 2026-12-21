require('./crests_global.js');
const c=global.CRESTS;
console.log('crest clubs', Object.keys(c).length);
const sample=Object.keys(c).slice(0,5);
console.log(sample);
console.log(typeof c[sample[0]], (c[sample[0]]||'').slice(0,60));
