'use strict';
// Verify the integration contains review routes only, never a catalogue migration.
// Exact original font/asset/data contracts are separately guarded by
// main-baseline-preservation.test.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const cat=require('../catalogue-v2.json'),proposal=require('../docs/review/golden-rule/proposal.json');
assert.equal(cat.achievements.filter(n=>n.counts).length,263);
assert.equal(cat.achievements.length,264);
assert.equal(cat.achievements.find(n=>n.id==='x-final').counts,false);
assert.deepEqual(proposal.historicalPublishedDefinitions,cat.achievements.filter(n=>n.counts));
assert.equal(proposal.activeRecords.filter(n=>n.counts).length,470);
assert.equal(proposal.activeRecords.find(n=>n.id==='x-final').counts,false);
const read=f=>fs.readFileSync(f,'utf8');
for(const f of ['index.html','portal.js','achievement-data-v2.js','achievement-progress.js','profile.js','sync.js']){
 const s=read(f);
 assert.ok(!s.includes('review/golden-rule-rework/')&&!s.includes('golden-rule/proposal.json')&&!s.includes('ucReviewAdditions'),f+' must not activate candidate data');
}
for(const path of ['catalogue-balance','golden-rule-rework','golden-rule-art']){
 const html=read('review/'+path+'/index.html');
 assert.ok(html.includes('sandbox="allow-scripts"')&&!html.includes('allow-same-origin')&&html.includes("connect-src 'none'"),path);
 assert.ok(!html.includes('achievement-progress.js')&&!html.includes('sync.js')&&!html.includes('supabase'),path);
}
const projected=JSON.parse(vm.runInNewContext(read('review/golden-rule-rework/catalogue-projection.js')+'\nJSON.stringify(ucGoldenRecords)'));
assert.deepEqual(projected,proposal.activeRecords);
const art=require('../review/golden-rule-art/draft-assets/manifest.json');
assert.deepEqual(art.counts,{approved:10,draftPendingOwner:337,draftUnresolvedIdentity:10,draftUnresolvedDepth:7,pendingNewOrReworked:106,derivedFinalPending:1});
console.log('PASS: 263 counted release records, noncounted derived final, 470 isolated Golden Rule proposal, exact historical records and sandboxed routes; no automatic candidate activation');
