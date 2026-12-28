'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=require('../catalogue-v2.json'),review=require('../docs/master/achievement-candidate-audit.json'),reconciliation=require('../docs/master/CATALOGUE-VERIFICATION-RECONCILIATION.json');
const by=new Map(base.achievements.map(n=>[n.id,n]));
assert.equal(reconciliation.records.length,18);
assert.deepEqual(new Set(reconciliation.records.map(n=>n.id)),new Set(Object.keys(review.refinements).filter(id=>review.refinements[id].verification)));
const payload=JSON.parse(vm.runInNewContext(fs.readFileSync(require.resolve('../achievement-candidates.js'),'utf8')+'\nJSON.stringify(ucMasterAchievementCandidates)'));
assert.deepEqual(payload,{additions:review.additions,refinements:review.refinements});
for(const r of reconciliation.records){
 const n=by.get(r.id),actual=review.refinements[r.id].verification;
 assert(n&&!n.hidden&&n.counts);assert.equal(r.baseline,n.verification);assert.equal(r.reconciledVerification,actual);
 assert(actual.startsWith(n.verification+' '),r.id+' must preserve the entire frozen verification before any clarification');
 assert(!('tier' in review.refinements[r.id]),r.id+' tier unchanged');
}
const v=id=>review.refinements[id].verification;
assert.match(v('m-digits'),/five-minute memorisation, five-minute recall/);assert.doesNotMatch(v('m-digits'),/ten-minute/);
assert.match(v('m-calendar'),/30 distinct dates/);assert.match(v('m-calendar'),/at least five leap-year dates/);assert.match(v('m-calendar'),/all answers in ten minutes/);
assert.match(v('p-reflex'),/latency calibration/);assert.match(v('p-reflex'),/at least 30 valid trials in each of two sessions, each median <180 ms/);assert.match(v('p-reflex'),/uncalibrated system latency permits practice diagnostics only/);
assert.match(v('p-darts'),/three darts landing in triple 20/);assert.match(v('p-darts'),/no touching darts between throws/);
assert.match(v('p-splits'),/left and right front split, and middle split/);assert.match(v('p-splits'),/Legs straight/);
assert.match(v('i-countries'),/193 UN member states and two UN observer states/);assert.match(v('i-countries'),/195\/195/);assert.match(v('i-capitals'),/all correct, no aids/);
assert.match(v('i-physics'),/at least 80%/);assert.match(v('i-math'),/80% overall, at least half the marks in each area/);
for(const id of ['c-art','c-song'])assert.match(v(id),/at least 5\/8 points and no zero/);
assert.match(v('t-program'),/five fresh cases/);assert.match(v('t-app'),/failure\/recovery case/);assert.match(v('t-app'),/persistence after restart/);
for(const id of ['k-a2','k-b2']){assert.match(v(id),/All assessed skills must reach the stated level/);assert.match(v(id),/outside the participant’s declared primary language or languages/);assert.match(v(id),/signed languages count/);}
assert.match(v('k-public50'),/50 or more live audience members/);assert.match(v('k-public50'),/at least 6\/10 points and no zero/);
assert.match(v('r-firstaid'),/historical credit survives expiry/);
assert.equal(base.achievements.filter(n=>n.counts).length,263);assert.equal(review.additions.length,29);assert.equal(review.auditCount,263);
(async()=>{
 const {getProtocol}=await import('../master/assessments/protocols.js');
 const digits=getProtocol('m-digits');assert.equal(digits.studySeconds,300);assert.equal(digits.recallSeconds,300);assert.equal(digits.length,100);
 const cal=getProtocol('m-calendar');assert.match(cal.criterion,/30\/30/);assert.match(cal.criterion,/leap years/);assert.match(cal.criterion,/distinct/);assert.equal(cal.seconds,600);
 const reflex=getProtocol('p-reflex');assert.match(reflex.criterion,/at least 30 valid/);assert.match(reflex.criterion,/strictly below 180/);assert.match(reflex.conditions,/timing calibration/);assert.equal(reflex.playable,false);
 const art=getProtocol('c-art');assert.match(art.scoring,/5\/8 and no zero/);assert.equal(art.playable,false);
 const program=getProtocol('t-program');assert.match(program.conditions,/five fresh cases/);assert.match(program.scoring,/All five/);
 const firstaid=getProtocol('r-firstaid');assert.match(firstaid.scoring,/historical award expiry tracked separately/);assert.equal(firstaid.playable,false);
 console.log('PASS: all 18 verification strings preserve exact frozen baseline prefix; numerical/condition regressions and 6 workbench protocol parity checks, JS/JSON parity, 263/292 unchanged.');
})().catch(err=>{console.error(err);process.exit(1)});
