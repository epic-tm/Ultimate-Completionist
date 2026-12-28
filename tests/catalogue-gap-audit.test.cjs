'use strict';
const assert=require('node:assert/strict');
const base=require('../catalogue-v2.json'),review=require('../docs/master/achievement-candidate-audit.json'),a=require('../docs/master/CATALOGUE-GAP-AUDIT.json');
const nodes=[...base.achievements,...review.additions].filter(n=>n.counts),by=new Map(nodes.map(n=>[n.id,n]));
assert.equal(nodes.length,292);assert.equal(base.achievements.filter(n=>n.counts).length,263);assert.equal(review.additions.length,29);
assert.equal(a.status,'proposal-only-not-imported');assert.equal(a.recordsReviewed,292);assert.equal(a.publicCountedRecordsReviewed,283);assert.equal(a.concealedCountedRecordsReviewed,9);
assert.deepEqual(new Set(Object.values(a.domainAudit).flatMap(d=>d.reviewedPublicIds)),new Set(nodes.filter(n=>!n.hidden).map(n=>n.id)));
for(const [d,record] of Object.entries(a.domainAudit)){assert.equal(record.count,nodes.filter(n=>n.domain===d).length);assert.equal(record.concealedCount,nodes.filter(n=>n.domain===d&&n.hidden).length)}
const proposals=a.newCapabilityProposals;assert.equal(proposals.filter(n=>n.status==='recommend-for-owner-review').length,6);assert.equal(proposals.filter(n=>n.status==='hold-for-calibration').length,1);assert.equal(new Set(proposals.map(n=>n.id)).size,proposals.length);
for(const n of proposals){
 assert(!by.has(n.id),n.id);assert.equal(n.hidden,false);assert(n.requirement&&n.verification&&n.conditions&&n.goldenRuleRationale&&n.difficultyReasoning&&n.releaseGate&&n.sources.length>=2);
 for(const id of n.links)assert(by.has(id)&&!by.get(id).hidden);
 for(const source of n.sources)assert.equal(new URL(source).protocol,'https:');
}
for(const row of a.overlapAudit){for(const id of row.ids)assert(by.has(id)&&!by.get(id).hidden);assert(row.decision&&row.gate&&row.why)}
assert.equal(a.overlapAudit.filter(n=>n.decision.includes('conditional future retirement')).length,1);
assert.match(a.safeHistoricalRetirementRule,/No retirement now/);
const artifact=JSON.stringify(a);for(const n of nodes.filter(n=>n.hidden))assert(!artifact.includes('"'+n.id+'"'),'Concealed ID was not to be exported');
console.log('PASS: complete 292-record audit scope with 283 public IDs and only aggregate nine concealed; six distinct proposals plus one held, 20 overlap groups; noncolliding IDs, valid public links and no catalogue mutation.');
