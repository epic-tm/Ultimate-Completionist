const assert=require('node:assert/strict');
const r=require('../dashboard-routines.js');
const d=(date,zone='Europe/Dublin',value=r.defaults)=>r.current(new Date(date),zone,value);
assert.equal(d('2026-12-29T05:59:00Z'),'night');
assert.equal(d('2026-12-29T06:00:00Z'),'morning');
assert.equal(d('2026-12-29T08:00:00Z'),'daytime');
assert.equal(d('2026-12-29T21:00:00Z'),'night');
assert.equal(d('2026-12-29T23:59:00Z'),'night');
assert.equal(d('2026-12-30T00:00:00Z'),'night');
// Ireland daylight saving: phase follows configured local clock rather than UTC offset.
assert.equal(d('2027-03-28T05:00:00Z'),'morning');
assert.equal(d('2027-03-28T07:00:00Z'),'daytime');
assert.equal(d('2027-10-31T06:00:00Z'),'morning');
assert.equal(d('2026-12-29T00:00:00Z','Asia/Tokyo'),'daytime');
const custom={morning:'05:30',daytime:'10:00',night:'22:15'};
assert(r.valid(custom));assert.equal(d('2026-12-29T09:00:00Z','Europe/Dublin',custom),'morning');assert.equal(d('2026-12-29T22:15:00Z','Europe/Dublin',custom),'night');
for(const v of [null,{}, {morning:'9:00',daytime:'10:00',night:'21:00'},{morning:'21:00',daytime:'08:00',night:'06:00'},{morning:'06:00',daytime:'06:00',night:'21:00'}]){assert.equal(r.valid(v),false);assert.equal(d('2026-12-29T09:00:00Z','Europe/Dublin',v),'daytime')}
assert.equal(r.taskPhase('Wake up and hygiene'),'morning');assert.equal(r.taskPhase('Prepare for tomorrow'),'night');assert.equal(r.taskPhase('Study'),'daytime');assert.equal(r.taskPhase('Study','night'),'night');assert.equal(r.taskPhase('Custom','garbage'),'daytime');
console.log('PASS: phase boundaries, overnight and date rollover, Dublin DST, time-zone change, valid/invalid windows, legacy task IDs and explicit overrides');
