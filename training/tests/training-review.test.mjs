import test from 'node:test';import assert from 'node:assert/strict';
import {loadBests,loadRecords,saveRecord,bestRecord,seeded,memoryChallenge,memoryScore,mathsQuestion,WORLD_DATASET_VERSION} from '../engine.js';
import {worldItems,worldCoverage,practiceWorldQuestion,updateWeak,readWeak,itemKey,mathsSkill,updateMathWeak,readMathWeak,mathsReviewVariant} from '../training.mjs';
import {readBests,readRecords,record,personalBest,questionFor,midiName,midiToHz} from '../ear-lab/engine.mjs';
const store=()=>{const m=new Map;return{getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
test('old eligible PB remains after 200 poorer records, exact day and variant isolated, history capped',()=>{
 const storage=store(),day='2026-12-29',base={schema:1,id:'world',variant:'Capitals',mode:'daily',level:'normal',metric:'accuracy',value:100,eligible:true,date:day+'T12:00:00Z',contentVersion:WORLD_DATASET_VERSION,dailyDate:day};
 let records=saveRecord(storage,[],base).records;
 for(let i=0;i<200;i++)records=saveRecord(storage,records,{...base,value:60}).records;
 assert.equal(loadRecords(storage).length,180);assert.equal(bestRecord(loadRecords(storage),base).value,60);
 assert.equal(bestRecord(loadBests(storage,loadRecords(storage)),base).value,100);
 assert.equal(bestRecord(loadBests(storage),{...base,dailyDate:'2026-12-30'}),null);
 assert.equal(bestRecord(loadBests(storage),{...base,variant:'Flags'}),null)
});
test('geography full 195 unique country coverage, regional selection, weak item persists and prioritizes, separate days',()=>{
 const storage=store(),variant='Capitals',region='All regions',rng=seeded('weak'),seen=new Set();let data=readWeak(storage);
 for(let i=0;i<195;i++){const q=practiceWorldQuestion(variant,region,rng,'normal',seen,data,'2026-12-29');assert(!seen.has(q.id));seen.add(q.id);data=updateWeak(storage,data,variant,q.id,i!==0,'2026-12-29').state;}
 const c=worldCoverage(readWeak(storage),variant,region);assert.equal(c.total,195);assert.equal(c.seen,195);assert.equal(c.weak,1);assert.equal(c.crossDay,0);
 const q=practiceWorldQuestion(variant,region,rng,'normal',new Set,readWeak(storage),'2026-12-30');assert(!data[itemKey(variant,q.id)].lastCorrect);
 data=updateWeak(storage,data,variant,q.id,true,'2026-12-30').state;data=updateWeak(storage,data,variant,q.id,true,'2026-12-31').state;
 assert.equal(worldCoverage(data,variant,region).crossDay,1);
 for(const variant of ['Map','Location markers','Subdivisions','Geographic knowledge','Flags'])for(const r of ['All regions','Europe'])if(worldItems(variant,r).length){const q=practiceWorldQuestion(variant,r,rng,'normal',new Set,{},'2026-12-29');assert(worldItems(variant,r).some(x=>x.id===q.id))}
});
test('fresh whole 52-card deck, 100 digits, honest missing positions and multiplication exact',()=>{
 const rng=seeded('memory'),a=memoryChallenge('Playing cards',rng,'normal',{length:52,seconds:180}),b=memoryChallenge('Playing cards',rng,'normal',{length:52,seconds:180});
 assert.equal(new Set(a.items).size,52);assert.notDeepEqual(a.items,b.items);assert.equal(memoryChallenge('Digits',rng,'normal',{length:100,seconds:120}).items.length,100);
 assert.equal(memoryScore(a.items,a.items.slice(0,51)).exact,false);assert.equal(memoryScore(a.items,a.items).exact,true);
 for(let i=0;i<1000;i++){const q=mathsQuestion('Multiplication',rng,'challenge'),m=q.prompt.match(/(\d+) × (\d+)/);assert.equal(Number(q.answer),Number(m[1])*Number(m[2]));}
});
test('Ear PB survives 181 lesser sessions; UTC daily edition separate; note and octave options valid',()=>{
 const storage=store(),session={variant:'note-with-reference',level:'foundation',mode:'daily'},date=new Date('2026-12-29T23:59:59Z');
 record(storage,session,Array.from({length:10},()=>({correct:true})),date);
 for(let i=0;i<181;i++)record(storage,session,Array.from({length:10},(_,i)=>({correct:i<5,expected:'C4'})),date);
 assert.equal(readRecords(storage).length,100);assert.equal(personalBest(readBests(storage),session.variant,session.level,session.mode,date),10);
 assert.equal(personalBest(readBests(storage),session.variant,session.level,session.mode,new Date('2026-12-30T00:00:00Z')),null);
 for(const variant of ['note-with-reference','unaided-note'])for(const level of ['foundation','challenge'])for(let i=0;i<120;i++){const q=questionFor(variant,level,'pitch-test',i);assert.equal(q.tones.length,variant==='note-with-reference'?2:1);assert.equal(q.answer,midiName(q.tones.at(-1).midi));assert.equal(new Set(q.choices).size,4);assert(q.choices.includes(q.answer));assert(q.choices.some(v=>v.slice(0,-1)===q.answer.slice(0,-1)&&v!==q.answer));}
 assert.equal(midiToHz(69),440);
});

test('Math weak skill data is content-specific and persisted, not a mastery claim',()=>{
 const storage=store(),rng=seeded('skill'),q=mathsQuestion('Multiplication',rng,'challenge'),skill=mathsSkill(q);
 assert.equal(skill,'Multiplication');assert.equal(mathsReviewVariant(skill),'Multiplication');
 let weak=updateMathWeak(storage,{},skill,false).state;
 assert.equal(readMathWeak(storage)[skill].misses,1);assert.equal(readMathWeak(storage)[skill].lastCorrect,false);
 weak=updateMathWeak(storage,weak,skill,true).state;assert.equal(weak[skill].attempts,2);assert.equal(weak[skill].misses,1);assert.equal(weak[skill].lastCorrect,true);
});
