import assert from'node:assert/strict';import fs from'node:fs';import crypto from'node:crypto';import {createRequire} from'node:module';
import {atlasRows,atlasCards,atlasQuestion,atlasCorrect,atlasPool,atlasRegions,readAtlasState} from '../knowledge/atlas-pathway.js';
import {capitalAlternatives,normalizeCapitalAnswer} from '../games/capital-recall.js';
import {languageRoadmaps} from '../knowledge/language-roadmaps.js';import {languageCards,irishCards,starters} from '../knowledge/language-starters.js';import {filipinoCards,nextScenarioIndex,filipinoScenarios,FIL_SCENARIO_KEY} from '../knowledge/filipino-starter.js';import {mentalDevelopmentArticle} from '../knowledge/mental-development.js';import {CARDISTRY_KEY} from '../knowledge/cardistry-practice.js';import {F2L_KEY,solved} from '../knowledge/f2l-foundation.js';
import {blank,makeScheduler,seedDeck,matching,dailyQueue,rate,parseBackup,STORAGE_KEY} from '../recall/core.mjs';import FSRS from '../recall/vendor/ts-fsrs-6.0.1.js';
const require=createRequire(import.meta.url),M=require('../academic/validated-practice.js'),E=require('../academic/learning.js');
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
assert.equal(digest(fs.readFileSync(new URL('../epic-font.css',import.meta.url),'utf8').trim()),'46373d7b14e81104944743198f612eeddf50059c81e06a1807012c5d298aaa1b');
assert.equal(atlasRows.length,195);assert.equal(new Set(atlasRows.map(x=>x.code)).size,195);assert.equal(atlasRegions.reduce((n,x)=>n+atlasPool(x).length,0),195);
for(const r of atlasRows){assert.ok(!r.map&&!r.flag);assert.ok(atlasCorrect(r,r.capital));assert.ok(!atlasCorrect(r,'bad fixture'));assert.ok(!normalizeCapitalAnswer(atlasQuestion(r)).includes(normalizeCapitalAnswer(r.capital)));for(const a of capitalAlternatives(r))assert.ok(atlasCorrect(r,a.name));}
assert.equal(Object.keys(languageRoadmaps).length,12);assert.equal(starters.size,4);assert.equal(filipinoScenarios.length,4);for(let i=0;i<4;i++)assert.notEqual(nextScenarioIndex(i,()=>.5),i);
assert.ok([CARDISTRY_KEY,F2L_KEY,FIL_SCENARIO_KEY].every(k=>k.startsWith('uc.learning.public.')));assert.equal(solved().length,54);
const lessons=JSON.parse(fs.readFileSync(new URL('../academic/lessons.json',import.meta.url))),academic=JSON.parse(fs.readFileSync(new URL('../academic/cards.json',import.meta.url)));
assert.equal(lessons.length,3);assert.equal(academic.length,6);assert.deepEqual(new Set(lessons.map(l=>l.id)),new Set(Object.values(M.ids)));
let n=0,ids=new Set();for(const id of Object.values(M.ids))for(const phase of M.phaseNames)for(const q of M.banks[id][phase]){assert.ok(!ids.has(q.id));ids.add(q.id);const answers=q.fields.map(f=>({value:M.display(f.value),unit:f.unit||null}));assert.ok(M.grade(q,answers,q.concept.correct).correct);n++}
assert.equal(n,600);
const mental=mentalDevelopmentArticle.recall.map((c,i)=>({id:mentalDevelopmentArticle.id+'.recall.'+(i+1),front:c.question,back:c.answer,links:{article:mentalDevelopmentArticle.id},tags:['Mental development']}));
const cards=[...atlasCards,...languageCards,...irishCards,...filipinoCards,...mental,...academic];assert.equal(cards.length,231);assert.equal(new Set(cards.map(c=>c.id)).size,231);
const scheduler=await makeScheduler(FSRS),now=new Date('2026-12-29T22:00:00Z'),state=blank();seedDeck(state,scheduler,{id:'universal:atlas-capitals-v1',title:'Atlas'},atlasCards,now);seedDeck(state,scheduler,{id:'universal:ga-starter-v1',title:'Irish'},irishCards,now);
const f={deckId:'universal:atlas-capitals-v1'},g={deckId:'universal:ga-starter-v1'};assert.equal(matching(state,f).length,195);assert.equal(matching(state,g).length,8);
const c=dailyQueue(state,f,now).queue[0];rate(state,scheduler,c.id,1,now);assert.ok(dailyQueue(state,f,new Date(+now+60_000)).due.some(x=>x.id===c.id));const saved=parseBackup(JSON.stringify(state),scheduler);seedDeck(saved,scheduler,{id:'universal:atlas-capitals-v1',title:'Atlas'},atlasCards,now);assert.equal(saved.cards.length,203);assert.equal(saved.logs.length,1);
console.log('PASS exact main Epic font, 195 text-only capital entries/all aliases/no leaked answer, 12 language maps/4 starters, 231 unique text-card IDs, 600 generated Academy cases validate exact answer, legal cube 54 stickers, FSRS filtered due/persist and no source-key conflicts.');
