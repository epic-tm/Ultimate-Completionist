'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const review=require('../docs/master/CANDIDATE-QUALITY-REVIEW.json');
const manifest=require('../docs/master/achievement-candidate-audit.json');
const baseline=require('../catalogue-v2.json');
const payload=vm.runInNewContext(fs.readFileSync(require.resolve('../achievement-candidates.js'),'utf8')+'\nJSON.stringify(ucMasterAchievementCandidates)');
assert.deepEqual(JSON.parse(payload),{additions:manifest.additions,refinements:manifest.refinements});
assert.equal(baseline.achievements.filter(n=>n.counts).length,263);assert.equal(manifest.additions.length,29);assert.equal(review.recordsReviewed,29);assert.equal(review.proposedCount,292);
assert.deepEqual(new Set(Object.keys(review.checks)),new Set(manifest.additions.map(n=>n.id)));
for(const n of manifest.additions){const r=review.checks[n.id];assert.equal(n.status,'candidate');assert(r.ambiguity&&r.decision&&r.releaseGate);for(const uri of r.sourceChecks){assert(n.sources.includes(uri),uri);assert.equal(new URL(uri).protocol,'https:')}}
const ids=new Map(manifest.additions.map(n=>[n.id,n]));
assert.match(ids.get('m-spoken60').verification,/strictly less than five minutes/);
assert.match(ids.get('m-pattern').verification,/Freeze the recall-time rule/);
assert.match(ids.get('m-signedsum').verification,/Freeze answer window/);
assert.match(ids.get('i-optics').verification,/eight correct problems plus two/);
assert.match(ids.get('i-titration').verification,/Paper practice alone is insufficient/);
assert.match(ids.get('c-arrange').verification,/No protected melodies/);
assert.match(ids.get('x-oralarchive').verification,/explicitly approve release/);
console.log('PASS: 29 candidate gates, JS/JSON parity, 263/292 unchanged count, strict benchmark boundaries, source checks, protected-media and privacy guards.');
