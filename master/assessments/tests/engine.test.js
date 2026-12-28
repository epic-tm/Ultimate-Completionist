import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PROTOCOLS,PROTOCOL_VERSION,EXTENDED_PROTOCOL_VERSION,getProtocol,playableProtocols} from '../protocols.js';
import {makeRng,shuffled,combination,isLeap,weekdayFor,createChallenge,parseNumber,scoreQuestion,scoreQuestions,scoreSequence,scoreTyping,scorePatterns,scoreSignedGroups,scoreReactionSessions,scoreCubeAverage,STARTER_75,validateWorld,validateElements,flagAliases,normalizeName,DECK,TYPING_PARAGRAPHS} from '../engine.js';
const data=await Promise.allSettled([import('../../games/world-data.js'),import('../../games/extra-data.js')]);
const world=data[0].status==='fulfilled'?data[0].value.WORLD:[],elements=data[1].status==='fulfilled'?data[1].value.ELEMENTS:[];
const base=JSON.parse(await readFile(new URL('../../../catalogue-v2.json',import.meta.url),'utf8'));
const candidates=new Set(JSON.parse(await readFile(new URL('../../../docs/master/achievement-candidate-audit.json',import.meta.url),'utf8')).additions.map(n=>n.id));
test('registry has versioned published/candidate protocols with honest mode and evidence',()=>{
 assert.equal(PROTOCOLS.length,67);assert.equal(playableProtocols().length,29);
 const ids=new Set(PROTOCOLS.map(p=>p.id));assert.equal(ids.size,67);
 for(const p of PROTOCOLS){assert([PROTOCOL_VERSION,EXTENDED_PROTOCOL_VERSION].includes(p.version));assert(p.criterion&&p.conditions&&p.scoring&&p.failure&&p.retry&&p.evidence&&p.limitations&&p.assessment.includes('Never'));
  if(p.catalogue==='Candidate')assert(candidates.has(p.id));else assert(base.achievements.some(n=>n.id===p.id&&n.domain===p.domain&&n.counts));
  assert.equal(getProtocol(p.domain+'/'+p.id),p);assert.equal(getProtocol('unknown/'+p.id),null);
  for(const u of p.references)assert.equal(new URL(u).protocol,'https:');
  assert.equal(p.playable,p.kind!=='protocol-only');
 }
 assert.equal(getProtocol('unknown'),null);assert.equal(getProtocol('physical/x/m-digits'),null)
});
test('public deterministic sampler repeatability, seed separation, range and shuffle',()=>{
 const make=seed=>Array.from({length:500},(()=>{const r=makeRng(seed);return ()=>r.int(-99,99)})());
 assert.deepEqual(make('seed A'),make('seed A'));assert.notDeepEqual(make('seed A'),make('seed B'));assert(make('seed A').every(n=>Number.isInteger(n)&&n>=-99&&n<=99));
 assert.throws(()=>makeRng('a').int(3,2));assert.throws(()=>makeRng('a').int(0,4294967296));
 const a=[1,2,3,4,5],b=shuffled(a,makeRng('x'));assert.deepEqual(a,[1,2,3,4,5]);assert.deepEqual(b.slice().sort(),a);
 assert.throws(()=>createChallenge('m-arithmetic',''));assert.throws(()=>createChallenge('unknown','seed'))
});
test('published multiplication exact counts, independently generated operands, strict time',()=>{
 for(const id of ['m-arithmetic','m-bigmath']){
  const p=getProtocol(id),c=createChallenge(id,'mental 1');assert.equal(c.questions.length,p.count);
  for(const q of c.questions){const [a,b]=q.prompt.split(' × ').map(Number);assert(a>=p.min&&a<=p.max&&b>=p.min&&b<=p.max);assert.equal(q.answer,a*b)}
  const answers=c.questions.map(q=>String(q.answer));assert.equal(scoreQuestions(c,answers,{elapsedMs:p.seconds*1000}).numericDiagnostic,true);
  assert.equal(scoreQuestions(c,answers,{elapsedMs:p.seconds*1000+1}).numericDiagnostic,false);
  assert.equal(scoreQuestions(c,answers.slice(0,-1),{}).numericDiagnostic,false);
  assert.equal(scoreQuestions(c,answers,{invalid:true}).numericDiagnostic,false);assert.equal(scoreQuestions(c,answers,{}).verified,false);
  assert.throws(()=>scoreQuestions({...c,version:'outdated'},answers));
 }
});
test('Gregorian dates, leap century and single-year spread',()=>{
 assert.equal(isLeap(1900),false);assert.equal(isLeap(2000),true);assert.equal(isLeap(2024),true);
 assert.equal(weekdayFor(2000,2,29),'Tuesday');assert.equal(weekdayFor(1900,1,1),'Monday');assert.throws(()=>weekdayFor(1900,2,29));assert.throws(()=>weekdayFor(2024,2,30));
 for(let i=0;i<30;i++){
  const c=createChallenge('m-calendar','sample '+i),dates=c.questions.map(x=>JSON.stringify(x.date));
  assert.equal(dates.length,30);assert.equal(new Set(dates).size,30);assert(c.questions.filter(x=>isLeap(x.date.year)).length>=5);
  assert(c.questions.every(x=>x.answer===weekdayFor(x.date.year,x.date.month,x.date.day)));
  const y=1900+i,c2=createChallenge('m-calendar10','sample '+i,{year:y});assert.equal(c2.questions.length,10);assert(c2.questions.every(x=>x.date.year===y));assert(new Set(c2.questions.map(x=>x.date.month)).size>=6)
 }
 assert.throws(()=>createChallenge('m-calendar10','a',{year:1899}));
 const c=createChallenge('m-calendar10','b',{year:2000}),a=c.questions.map(q=>q.answer.slice(0,3).toUpperCase());assert.equal(scoreQuestions(c,a,{elapsedMs:180000}).numericDiagnostic,true)
});
test('decimal/binary sequences preserve leading zero, timing, length and order',()=>{
 const c=createChallenge('m-digits','a'),p=getProtocol('m-digits');
 assert.equal(c.sequence.length,100);assert(c.sequence.every(x=>/^[0-9]$/.test(x)));assert.equal(p.recallSeconds,300);
 let leading=null;for(let i=0;i<100;i++){const x=createChallenge('m-digits','leading '+i);if(x.sequence[0]==='0'){leading=x;break}}assert(leading);
 const exact=leading.sequence.join(' ');assert.equal(scoreSequence(leading,exact,{studyMs:300000,recallMs:300000}).numericDiagnostic,true);
 assert.equal(scoreSequence(leading,exact.trimStart().slice(1),{studyMs:299999,recallMs:1000}).numericDiagnostic,false);
 assert.equal(scoreSequence(leading,exact+' 0',{studyMs:299999,recallMs:1000}).numericDiagnostic,false);
 assert.equal(scoreSequence(c,c.sequence.join(''),{studyMs:300001,recallMs:1000}).numericDiagnostic,false);
 assert.equal(scoreSequence(c,c.sequence.join(''),{studyMs:1000,recallMs:300001}).numericDiagnostic,false);
 const bin=createChallenge('m-binary','seed');assert.equal(bin.sequence.length,100);assert(bin.sequence.every(x=>x==='0'||x==='1'));assert.equal(scoreSequence(bin,bin.sequence.join(''),{studyMs:300000,recallMs:300000}).verified,false);
 const short=createChallenge('m-digits60','seed');assert.equal(short.sequence.length,60);assert.equal(scoreSequence(short,short.sequence.join(''),{studyMs:60000,recallMs:180000}).numericDiagnostic,true)
});
test('full deck unique shuffle, card notation, strict deadlines and multi-attempt disclosure',()=>{
 const c=createChallenge('m-deck120','cards');assert.equal(c.sequence.length,52);assert.deepEqual(new Set(c.sequence),new Set(DECK));
 assert.equal(scoreSequence(c,c.sequence.join(' '),{studyMs:119999,recallMs:300000}).numericDiagnostic,true);
 assert.equal(scoreSequence(c,c.sequence.join(' '),{studyMs:120000,recallMs:1000}).numericDiagnostic,false);
 const c2=createChallenge('m-deck30','cards'),symbols=c2.sequence.map(x=>x.slice(0,-1)+({H:'♥',S:'♠',C:'♣',D:'♦'}[x.at(-1)])).join(' ');
 const s=scoreSequence(c2,symbols,{studyMs:29999,recallMs:300000});assert.equal(s.exact,true);assert.equal(s.requiredAttempts,2);assert.equal(s.verified,false)
});
test('auditory protocol can generate unseen-length data without falsely playable synthesis',()=>{
 for(const [id,n] of [['m-spoken30',30],['m-spoken60',60]]){assert.equal(getProtocol(id).playable,false);assert.equal(createChallenge(id,'public sequence').sequence.length,n)}
 assert.throws(()=>createChallenge('p-reflex','seed'));assert.throws(()=>createChallenge('p-cube30','seed'))
});
test('paced signed sums have legal magnitude, at least two negatives, exact threshold',()=>{
 const c=createChallenge('m-signedsum','sign');assert.equal(c.groups.length,10);
 for(const g of c.groups){assert.equal(g.values.length,8);assert(g.values.every(n=>Math.abs(n)>=10&&Math.abs(n)<=99));assert(g.values.filter(n=>n<0).length>=2);assert.equal(g.answer,g.values.reduce((a,b)=>a+b,0))}
 const exact=c.groups.map(g=>String(g.answer));assert.equal(scoreSignedGroups(c,exact).numericDiagnostic,true);exact[0]='?';exact[1]='?';assert.equal(scoreSignedGroups(c,exact).numericDiagnostic,true);exact[2]='?';assert.equal(scoreSignedGroups(c,exact).numericDiagnostic,false)
});
test('visual patterns balanced, distinct, scored by exact full grid',()=>{
 const c=createChallenge('m-pattern','pattern');assert.equal(c.patterns.length,12);assert.equal(new Set(c.patterns.map(x=>x.join(''))).size,12);
 for(const p of c.patterns){assert.equal(p.length,25);assert(p.every(v=>v===0||v===1));assert([12,13].includes(p.reduce((a,b)=>a+b,0)))}
 const x=c.patterns.map(p=>p.slice());x[0][0]=1-x[0][0];assert.equal(scorePatterns(c,x).correct,11);assert.equal(scorePatterns(c,x).numericDiagnostic,true);x[1][1]=1-x[1][1];assert.equal(scorePatterns(c,x).numericDiagnostic,false)
});
test('no full flag benchmark on partial roster; starter list is 75 distinct codes',()=>{
 assert.equal(validateWorld([]),false);assert.equal(STARTER_75.length,75);assert.equal(new Set(STARTER_75).size,75);
 assert.throws(()=>createChallenge('i-flags','country',{world:world.slice(0,87)}));
 assert.equal(normalizeName('Côte d’Ivoire'),'cote d ivoire');assert(!flagAliases({code:'CG',name:'Republic of the Congo',officialName:'Congo'}).includes('congo'))
});
test('real integrated 195 flags and six-region starter scope; aliases explicit; ambiguity reviewed', {skip:!world.length?'Integrated World roster not present; full flag challenge disabled.':false},()=>{
 assert.equal(validateWorld(world),true);
 const c=createChallenge('i-flags','flags',{world}),s=createChallenge('i-flags50','flags',{world});assert.equal(c.questions.length,195);assert.equal(new Set(c.questions.map(q=>q.id)).size,195);assert.equal(s.questions.length,50);assert(s.questions.every(q=>STARTER_75.includes(q.id)));
 const regions=new Set(STARTER_75.map(code=>world.find(r=>r.code===code).region));assert.equal(regions.size,6);
 assert.equal(scoreQuestion(c.questions.find(q=>q.id==='IE'),'  ireland ').correct,true);
 assert.equal(scoreQuestion(c.questions.find(q=>q.id==='CI'),'Ivory Coast').correct,true);
 assert.equal(scoreQuestion(c.questions.find(q=>q.id==='GB'),'Great Britain').correct,false);
 assert.equal(scoreQuestion(c.questions.find(q=>q.id==='CG'),'Congo').correct,false);
 assert.equal(scoreQuestion(c.questions.find(q=>q.id==='MC'),'Indonesia').status,'review');
 assert.equal(scoreQuestion(c.questions.find(q=>q.id==='RO'),'Chad').status,'review');
 assert.equal(scoreQuestions(c,c.questions.map(q=>q.answer)).correct,195);
 assert.equal(scoreQuestions(c,c.questions.map(q=>q.answer)).verified,false);
});
test('incomplete periodic table cannot run full test',()=>{assert.equal(validateElements([]),false);assert.throws(()=>createChallenge('i-periodic','a',{elements:elements.slice(0,36)}))});
test('actual IUPAC factual key has 118 unique elements, exact names AND symbol case', {skip:!elements.length?'Integrated element key missing; practice disabled.':false},()=>{
 assert.equal(validateElements(elements),true);const c=createChallenge('i-periodic','table',{elements});assert.equal(c.questions.length,118);assert.equal(new Set(c.questions.map(q=>q.id)).size,118);
 const al=c.questions.find(q=>q.id==='element-13');assert.equal(scoreQuestion(al,{name:'Aluminum',symbol:'Al'}).correct,true);assert.equal(scoreQuestion(al,{name:'Aluminium',symbol:'AL'}).correct,false);assert.equal(scoreQuestion(al,{name:'Aluminium',symbol:''}).correct,false);
 assert.equal(scoreQuestions(c,c.questions.map(q=>({name:q.answer.split(' / ')[0],symbol:q.symbol}))).correct,118)
});
test('numeric input is constrained, fractions/exponents parse safely, units reject percentages',()=>{
 for(const [v,n] of [['1/2',.5],['-.125',-.125],['3.2e-2',.032],['25%',.25],['1 / 4',.25]])assert.equal(parseNumber(v),n);
 for(const s of ['1/0','Infinity','NaN','Math.PI','3 cm','1+2','-','alert(1)','1,25','0x10','1e999'])assert.equal(parseNumber(s),null);
 const q={type:'number',answer:.02,tolerance:.0001,unit:'cm'};assert.equal(scoreQuestion(q,'2%').correct,false);assert.equal(scoreQuestion(q,'0.02').correct,true)
});
test('probability fresh structures, conditional reasoning, no official grading',()=>{
 assert.equal(combination(10,3),120);assert.equal(combination(15,4),1365);assert.throws(()=>combination(10,11));
 const c=createChallenge('i-probability','prob');assert.equal(c.questions.length,10);assert.equal(new Set(c.questions.map(x=>x.id)).size,10);
 const cats=new Set(c.questions.map(x=>x.category));for(const cat of ['Conditional','Independence','Combinations','Expected value','Misleading intuition'])assert(cats.has(cat));
 assert.equal(c.questions.find(x=>x.id==='misleading-intuition').answer,.5);
 const answers=c.questions.map(q=>q.type==='integer'?String(q.answer):q.answer.toFixed(q.precision));assert.equal(scoreQuestions(c,answers).correct,10);assert.equal(scoreQuestions(c,answers).verified,false);
 answers[0]='miss';answers[1]='miss';assert.equal(scoreQuestions(c,answers).numericDiagnostic,true);answers[2]='miss';assert.equal(scoreQuestions(c,answers).numericDiagnostic,false)
});
test('optics and quantitative analysis papers separate numerical and manual assessment',()=>{
 const c=createChallenge('i-optics','light');assert.equal(c.questions.length,10);assert.equal(c.questions.filter(q=>q.type==='manual').length,2);
 const answers=c.questions.map(q=>q.type==='manual'?'paper diagram completed':q.type==='text'?q.answer:q.answer.toFixed(q.precision));const score=scoreQuestions(c,answers);
 assert.equal(score.correct,8);assert.equal(score.review,2);assert.equal(score.numericDiagnostic,null);assert.equal(score.verified,false);assert(c.questions.find(q=>q.id==='diverging-lens').answer<0);assert(c.questions.find(q=>q.id==='converging-lens').answer>0);
 const t=createChallenge('i-titration','analysis');assert.equal(t.questions.length,5);const s=scoreQuestions(t,t.questions.map(q=>q.answer.toFixed(q.precision)));assert.equal(s.correct,5);assert.equal(s.numericDiagnostic,null);assert.equal(s.verified,false);
 assert(Math.abs(t.questions[1].answer-t.questions[0].answer/1000)<1e-12);assert(t.questions[4].answer<t.questions[3].answer)
});
test('typing passage and strict full-duration standard',()=>{
 assert(TYPING_PARAGRAPHS.every(s=>/^[\x20-\x7e]+$/.test(s)));
 const c=createChallenge('p-type','typed A');assert(c.text.length>2000);assert.notEqual(c.text,createChallenge('p-type','typed B').text);
 const target='x'.repeat(800),typed='x'.repeat(500);
 let s=scoreTyping(target,typed,{elapsedMs:60000,rawAttempts:510,rawCorrect:500});assert.equal(s.wpm,100);assert.equal(s.accuracy,100);assert.equal(s.numericDiagnostic,true);assert(Math.abs(s.rawAccuracy-500/510*100)<1e-12);
 s=scoreTyping(target,typed,{elapsedMs:59999});assert.equal(s.numericDiagnostic,false);
 s=scoreTyping(target,'x'.repeat(499)+'y',{elapsedMs:60000});assert.equal(s.numericDiagnostic,false);assert.equal(s.wpm,99.8);
 assert.equal(scoreTyping(target,'',{elapsedMs:60000}).accuracy,0);assert.equal(scoreTyping(target,typed,{invalid:true}).numericDiagnostic,false)
});
test('reaction statistics reflect preclassified data only; median strict below 180, no threshold from insufficient trials',()=>{
 const good=()=>Array.from({length:30},(_,i)=>({ms:150+i,valid:true})).concat({valid:false,exclusionReason:'predeclared early response'});
 const s=scoreReactionSessions([good(),good()]);assert.equal(s.sessions[0].median,164.5);assert.equal(s.sessions[0].valid,30);assert.equal(s.sessions[0].excluded,1);assert.equal(s.numericDiagnostic,true);assert.equal(s.verified,false);
 assert.equal(scoreReactionSessions([good().slice(0,29),good()]).numericDiagnostic,false);assert.equal(scoreReactionSessions([good(),Array.from({length:30},()=>({valid:true,ms:180}))]).numericDiagnostic,false);
 assert.throws(()=>scoreReactionSessions([[{valid:false}],good()]))
});
test('WCA average of five from judge-confirmed centiseconds, rounding, DNF and strict threshold',()=>{
 let s=scoreCubeAverage([1000,1100,1200,1300,1400],12);assert.equal(s.averageCs,1200);assert.equal(s.numericDiagnostic,false);assert.equal(s.verified,false);
 s=scoreCubeAverage([1000,1100,1200,1201,'DNF'],12);assert.equal(s.averageCs,1167);assert.equal(s.numericDiagnostic,true);
 assert.equal(scoreCubeAverage([1000,1100,1200,'DNF','DNS'],20).result,'DNF');
 assert.equal(scoreCubeAverage([1000,1100,1101,1101,2000],11.01).averageCs,1101);
 assert.throws(()=>scoreCubeAverage([1,2,3,4,5.5],10));assert.throws(()=>scoreCubeAverage([1,2,3,4,60000],10))
});
test('review data manifest freezes all 195 flag artwork hashes, exact roster/aliases and 118 facts', {skip:!world.length||!elements.length?'Integrated data absent; manifest comparison skipped.':false},async()=>{
 const manifest=JSON.parse(await readFile(new URL('../../../docs/master/ASSESSMENT-DATA-KEYS.json',import.meta.url),'utf8'));
 const {buildFlagKey,elementKeyVersion}=await import('../engine.js'),{createHash}=await import('node:crypto');
 const sha=b=>createHash('sha256').update(b).digest('hex'),key=buildFlagKey(world);
 assert.equal(manifest.protocolVersion,PROTOCOL_VERSION);
 assert.equal(manifest.flagKey.version,key.version);assert.equal(manifest.flagKey.rosterAndAliasSha256,sha(JSON.stringify(key.rows)));
 assert.deepEqual(manifest.flagKey.starter75,key.starter);
 assert.equal(manifest.flagKey.rows.length,195);
 for(const row of manifest.flagKey.rows){const svg=await readFile(new URL('../../games/assets/flags/'+row.code.toLowerCase()+'.svg',import.meta.url));assert.equal(row.sha256,sha(svg),'Artwork changed '+row.code)}
 assert.equal(manifest.elementKey.version,elementKeyVersion(elements));assert.equal(manifest.elementKey.sha256,sha(JSON.stringify(elements)));
 assert.equal(createChallenge('i-flags','version',{world}).dataKey,key.version);assert.equal(createChallenge('i-periodic','version',{elements}).dataKey,manifest.elementKey.version)
});
