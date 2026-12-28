import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PROTOCOLS,getProtocol,EXTENDED_PROTOCOL_VERSION,EXTENDED_GENERATOR_VERSION} from '../protocols.js';
import {createChallenge,scoreQuestion,scoreQuestions} from '../engine.js';
import {MORSE_KEY,MORSE_KEY_VERSION} from '../extended-questions.js';
import {MORSE} from '../../games/extra-data.js';
import {GAMES} from '../../games/game-data.js';
import {getEntry} from '../../knowledge/content.js';
const source=JSON.parse(await readFile(new URL('../../../catalogue-v2.json',import.meta.url),'utf8'));
const candidate=JSON.parse(await readFile(new URL('../../../docs/master/achievement-candidate-audit.json',import.meta.url),'utf8'));
const exact=new Map([...source.achievements,...candidate.additions].map(n=>[n.id,n]));
const extension=PROTOCOLS.filter(p=>p.version===EXTENDED_PROTOCOL_VERSION);
test('67 protocol IDs with 39 additions preserve exact criteria and legitimate crosslinks',()=>{
 assert.equal(extension.length,39);assert.equal(extension.filter(p=>p.playable).length,8);
 assert.equal(extension.filter(p=>p.catalogue==='Candidate').length,16);
 for(const p of extension){const n=exact.get(p.id);assert(n&&!n.hidden&&n.counts);assert.equal(n.domain,p.domain);assert.equal(n.requirement,p.criterion);assert.equal(n.title,p.title);
  assert.equal(p.generatorVersion,EXTENDED_GENERATOR_VERSION);assert.equal(getProtocol(p.domain+'/'+p.id),p);
  assert(p.practiceScope&&p.conditions&&p.scoring&&p.evidence&&p.limitations&&p.failure&&p.references.length);
  assert(getEntry(p.links.guide),p.id+' guide');for(const a of p.links.articles)assert(getEntry(a),p.id+' '+a);if(p.links.game)assert(GAMES.some(g=>g.id===p.links.game),p.id+' game');
 }
 for(const p of PROTOCOLS.slice(0,28)){assert.equal(p.version,'2026-12-28.1');assert.equal(p.generatorVersion,'uc-practice-v1')}
});
test('seven paper diagnostics deterministic across seeds, independent scoring never implies performance',()=>{
 const ids=extension.filter(p=>p.playable&&p.id!=='k-morse').map(p=>p.id);
 for(const id of ids){const p=getProtocol(id);for(let i=0;i<30;i++){const c=createChallenge(id,'test-'+i);assert.deepEqual(c,createChallenge(id,'test-'+i));assert.equal(c.questions.length,p.count);assert.equal(c.version,p.version);assert.equal(c.generatorVersion,p.generatorVersion);assert.equal(new Set(c.questions.map(q=>q.id)).size,p.count);assert.equal(c.questions.filter(q=>q.type==='manual').length,1);
   const full=c.questions.map(q=>q.type==='manual'?'Original response':String(q.answer));const result=scoreQuestions(c,full);
   assert.equal(result.correct,p.count-1);assert.equal(result.review,1);assert.equal(result.numericDiagnostic,null);assert.equal(result.verified,false);assert.equal(result.results.at(-1).submitted,true);
   const incorrect=scoreQuestions(c,[]);assert.equal(incorrect.correct,0);assert.equal(incorrect.review,1);assert.equal(incorrect.results.at(-1).submitted,false);assert.equal(incorrect.numericDiagnostic,null);
   assert.throws(()=>scoreQuestions({...c,version:'2026-12-28.1'},full));assert.throws(()=>scoreQuestions({...c,generatorVersion:'uc-practice-v1'},full));
  }
  assert.notDeepEqual(createChallenge(id,'test-A').questions,createChallenge(id,'test-B').questions);
 }
});
test('independent arithmetic oracle for synthetic data, models and budgets across 100 seeds',()=>{
 for(let i=0;i<100;i++){
  const c=createChallenge('t-program','oracle'+i),q=c.questions;const [cap,price,pack]=[...q[0].context.matchAll(/(?:0 to |costs |charge of )(\d+)/g)].map(x=>Number(x[1]));const input=Number(q[0].prompt.match(/input (\d+)/)[1]);assert.equal(q[0].answer,input*price+pack);assert.equal(q[1].answer,0);assert.equal(q[2].answer,cap*price+pack);assert.equal(q[3].answer,'INVALID');
  const d=createChallenge('t-data','oracle'+i).questions,vals=[...d[0].context.matchAll(/[ABDEF]:(\d+)/g)].map(x=>Number(x[1]));vals.splice(2,1);assert.equal(d[1].answer,vals.reduce((a,b)=>a+b));assert.equal(d[2].answer,vals[2]);assert.equal(d[3].answer,Math.max(...vals)-Math.min(...vals));
  const s=createChallenge('t-spreadsheet','oracle'+i).questions,[o,r,u,p,counted]=[...s[0].context.matchAll(/(?:stock |received |issued |cost |closing )(\d+)/g)].map(x=>Number(x[1]));assert.equal(s[0].answer,o+r-u);assert.equal(s[1].answer,counted-(o+r-u));assert.equal(s[2].answer,(o+r-u)*p);assert.equal(s[3].answer,o+r+5-u);
  const a=createChallenge('r-admin','oracle'+i).questions,euros=[...a[0].context.matchAll(/€(\d+)/g)].map(x=>Number(x[1])),units=Number(a[0].context.match(/(\d+) units/)[1]);assert.equal(a[0].answer,euros[0]+euros[1]);assert.equal(a[1].answer,euros[2]+euros[3]);assert.equal(a[2].answer,euros[4]+units*euros[5]+euros[6]-euros[7]);const tm=Number(a[0].context.match(/travel (\d+) minutes/)[1]);assert.equal(a[3].answer*60+a[4].answer,840-tm-15);
  const b=createChallenge('r-budget','oracle'+i).questions,m=[...b[0].context.matchAll(/€(\d+)/g)].map(x=>Number(x[1]));assert.equal(b[0].answer,m.slice(1,5).reduce((a,b)=>a+b));assert.equal(b[1].answer,m[0]-m.slice(1,7).reduce((a,b)=>a+b));assert.equal(b[2].answer,m[7]+m[8]-m[9]-m[10]);assert.equal(b[3].answer,m[12]+m[13]-m[11]);assert.equal(b[4].answer,m[14]+m[15]-m[11]);assert.equal(b[5].answer,m[12]-m[11]);
 }
});
test('ITU 36 exact mappings, 72 distinct encode/decode prompts; punctuation never normalized away',async()=>{
 assert.deepEqual(MORSE_KEY,MORSE);assert.equal(Object.keys(MORSE_KEY).length,36);assert.equal(new Set(Object.values(MORSE_KEY)).size,36);
 for(const seed of ['alpha','beta','gamma']){
 const c=createChallenge('k-morse',seed);assert.equal(c.dataKey,MORSE_KEY_VERSION);assert.equal(c.questions.length,72);
 for(const q of c.questions){const char=q.id.at(-1);assert.equal(q.answer,q.type==='morse'?MORSE_KEY[char]:char)}
 const answers=c.questions.map(q=>q.answer);const full=scoreQuestions(c,answers);assert.equal(full.correct,72);assert.equal(full.numericDiagnostic,true);assert.equal(full.verified,false);
 answers[0]='.'+answers[0];assert.equal(scoreQuestions(c,answers).numericDiagnostic,false);
 }
 const q={type:'morse',answer:'.-'};assert.equal(scoreQuestion(q,'.-').correct,true);for(const wrong of ['','-','.','.-.','.-x','.-!','—','.- .'])assert.equal(scoreQuestion(q,wrong).correct,false);
 for(const wrong of ['invalid','INVALID!','INVALID FAILED'])assert.equal(scoreQuestion({type:'token',answer:'INVALID'},wrong).correct,false);
 const dec={type:'letter',answer:'A'};assert.equal(scoreQuestion(dec,'a').correct,true);assert.equal(scoreQuestion(dec,'A!').correct,false);
 const key=JSON.parse(await readFile(new URL('../../../docs/master/MORSE-PRACTICE-KEY.json',import.meta.url),'utf8'));
 assert.equal(key.dataKeyVersion,MORSE_KEY_VERSION);assert.equal(key.sha256,createHash('sha256').update(JSON.stringify(MORSE_KEY)).digest('hex'));
});
test('all 31 observer-only protocols reject browser challenge generation',()=>{
 for(const p of extension.filter(x=>!x.playable))assert.throws(()=>createChallenge(p.id,'seed'),/independent apparatus\/observer/);
});
test('observer helpers aggregate exact edits and given 0–2 judgments, never verify timing or art',async()=>{
 const {morseEditDistance,summarizeObserverRubric}=await import('../observer-scoring.js');
 const s='ABCD '.repeat(20);assert.equal(s.length,100);
 for(const [t,n] of [[s,0],[s.slice(1),1],[s+'Z',1],['Z'+s.slice(1),1],[s.slice(2)+'Z',3]]){
  const r=morseEditDistance(s,t);assert.equal(r.errors,n);assert.equal(r.numericDiagnostic,n<=2);assert.equal(r.verified,false);assert.equal(r.requiresIndependentTiming,true);
 }
 assert.throws(()=>morseEditDistance('A','A'));assert.throws(()=>morseEditDistance(s,'A'.repeat(401)));
 assert.equal(summarizeObserverRubric('c-art',[2,1,1,1]).numericDiagnostic,true);
 assert.equal(summarizeObserverRubric('c-art',[2,2,2,0]).numericDiagnostic,false);
 assert.equal(summarizeObserverRubric('c-photo',[1,1,1,1]).numericDiagnostic,false);
 assert.equal(summarizeObserverRubric('c-design',[2,2,1,1]).verified,false);
 assert.equal(summarizeObserverRubric('k-write',[2,1,1,1,1]).numericDiagnostic,true);
 assert.equal(summarizeObserverRubric('k-write',[2,2,2,2,0]).numericDiagnostic,false);
 assert.throws(()=>summarizeObserverRubric('c-art',[3,1,1,1]));assert.throws(()=>summarizeObserverRubric('x-oralarchive',[1,1,1]));
});
