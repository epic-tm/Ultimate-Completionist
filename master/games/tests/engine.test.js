import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GAMES,WORLD,WORLD_MAP,SUBDIVISIONS,GEOGRAPHY,KNOWLEDGE} from '../game-data.js';
import {ELEMENTS,MORSE,WEEKDAYS} from '../extra-data.js';
import {seeded,makeRng,shuffle,worldQuestion,mathsQuestion,knowledgeQuestion,numericAnswer,memoryChallenge,memoryScore,typingTarget,typingScore,median,validRecord,loadRecords,saveRecord,bestRecord,RECORD_KEY,CARDS} from '../engine.js';
test('87 countries have unique codes, capitals, vector maps and local flags',()=>{
  assert.equal(WORLD.length,87);assert.equal(new Set(WORLD.map(r=>r.code)).size,87);
  for(const r of WORLD){assert.ok(r.name&&r.capital&&r.region&&r.map.startsWith('M'));assert.ok(fs.existsSync(new URL('../assets/flags/'+r.code.toLowerCase()+'.svg',import.meta.url)))}
  assert.ok(WORLD_MAP.length>10000);assert.equal(SUBDIVISIONS.length,43);assert.equal(GEOGRAPHY.length,15);
});
test('daily seed repeatability, changes by date/mode/variant, valid deterministic shuffle',()=>{
  const config={id:'world',variant:'Flags',level:'normal',mode:'daily',date:'2026-12-27'};
  const a=makeRng(config),b=makeRng(config),c=makeRng({...config,date:'2026-12-28'});
  const aa=Array.from({length:20},a),bb=Array.from({length:20},b),cc=Array.from({length:20},c);
  assert.deepEqual(aa,bb);assert.notDeepEqual(aa,cc);
  assert.notDeepEqual(aa,Array.from({length:20},makeRng({...config,variant:'Map'})));
  assert.equal(new Set(shuffle(seeded('x'),CARDS.map(c=>c.code))).size,52);
});
for(const v of GAMES[0].variants){
 test('World '+v[0]+' produces valid unique questions and distractors',()=>{
  for(const level of ['normal','challenge']){
   const rng=seeded(v[0]+level),seen=new Set();
   for(let i=0;i<12;i++){
    const q=worldQuestion(v[0],rng,level,seen);
    assert.ok(q.prompt&&q.options.includes(q.answer)&&q.why);
    assert.equal(q.options.length,new Set(q.options).size);assert.ok(!seen.has(q.id));seen.add(q.id);
   }
  }
 });
}
for(const v of GAMES[2].variants){
 test('Maths '+v[0]+' produces valid answers, explanations and numeric inputs',()=>{
  for(const level of ['normal','challenge']){
   const rng=seeded(v[0]+level);
   for(let i=0;i<200;i++){
    const q=mathsQuestion(v[0],rng,level);
    assert.ok(q.prompt&&q.answer&&q.why);
    if(q.numeric){assert.ok(numericAnswer(q.answer,q.answer));assert.ok(!numericAnswer('Infinity',q.answer));assert.ok(!numericAnswer('0x10',q.answer));assert.ok(!numericAnswer('',q.answer));}
    else{assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.topic==='Calendar calculation'?WEEKDAYS.includes(q.answer):Number(q.answer)>0)}
   }
  }
 });
}
test('Gregorian calendar-code correction agrees with UTC weekdays and includes leap-year boundaries',()=>{
 const codes=[0,3,2,5,0,3,5,1,4,6,2,4];
 for(let y=1900;y<2100;y++)for(let m=1;m<=12;m++){
  const days=new Date(Date.UTC(y,m,0)).getUTCDate();
  for(let d=1;d<=days;d++){
   const year=y-(m<3?1:0),sum=year+Math.floor(year/4)-Math.floor(year/100)+Math.floor(year/400)+codes[m-1]+d;
   assert.equal(sum%7,new Date(Date.UTC(y,m-1,d)).getUTCDay());
  }
 }
});
test('all 118 element numbers/symbols and 36 Morse codes are unique and generate complete challenge pools',()=>{
 assert.equal(ELEMENTS.length,118);assert.equal(new Set(ELEMENTS.map(e=>e.symbol)).size,118);assert.equal(new Set(ELEMENTS.map(e=>e.name)).size,118);assert.equal(ELEMENTS[117].symbol,'Og');
 assert.equal(Object.keys(MORSE).length,36);assert.equal(new Set(Object.values(MORSE)).size,36);assert.equal(MORSE.S,'...');assert.equal(MORSE.O,'---');assert.equal(MORSE['0'],'-----');
 for(const [variant,n] of [['Periodic table',118],['Morse code',36]]){
  const seen=new Set(),rng=seeded(variant);for(let i=0;i<n;i++){const q=knowledgeQuestion(variant,rng,'challenge',seen);assert.ok(!seen.has(q.id));seen.add(q.id);assert.ok(q.options.includes(q.answer))}
  assert.equal(seen.size,n)
 }
});
test('numeric input is exact and rejects nonnumeric notation',()=>{
 assert.ok(numericAnswer('-5','-5'));assert.ok(numericAnswer(' 5.0 ','5'));assert.ok(!numericAnswer('5e0','5'));assert.ok(!numericAnswer('5x','5'));assert.ok(!numericAnswer('','0'));
});
test('all 62 knowledge questions have unique prompts, distinct options, explicit sources, and 12 distinct questions per group',()=>{
 assert.equal(KNOWLEDGE.length,62);assert.equal(new Set(KNOWLEDGE.map(q=>q.question)).size,62);
 for(const q of KNOWLEDGE){assert.equal(q.wrong.length,3);assert.ok(!q.wrong.includes(q.answer));assert.equal(new Set(q.wrong).size,3);assert.ok(/^https:\/\//.test(q.source));assert.ok(q.topic&&q.why)}
 for(const [variant] of GAMES[5].variants)for(const level of ['normal','challenge']){
   const seen=new Set(),rng=seeded(variant+level);
   for(let i=0;i<12;i++){const q=knowledgeQuestion(variant,rng,level,seen);assert.ok(q.options.includes(q.answer));assert.ok(!seen.has(q.id));seen.add(q.id)}
 }
});
for(const [variant] of GAMES[1].variants)test('Memory '+variant+' length, validity, exact and imperfect scoring',()=>{
 for(const level of ['normal','challenge']){
  const ch=memoryChallenge(variant,seeded(variant+level),level);assert.ok(ch.seconds>0&&ch.items.length>=5);
  assert.equal(memoryScore(ch.items,[...ch.items],variant==='Visual patterns').value,100);
  assert.ok(memoryScore(ch.items,[],variant==='Visual patterns').value===0);
  assert.ok(!memoryScore(ch.items,[...ch.items,'extra'],variant==='Visual patterns').exact);
  if(['Playing cards','Visual patterns','Names & faces'].includes(variant))assert.equal(new Set(ch.items).size,ch.items.length);
 }
});
test('typing measures positional final matches, malformed/zero time safe, custom text bounded',()=>{
 assert.equal(typingScore('abcdef','abcdef',60).wpm,1.2);assert.equal(typingScore('aXc','abc',60).accuracy,66.7);
 assert.equal(typingScore('abc','',0).wpm,0);assert.equal(typingScore('abc','abc',0).wpm,0);
 assert.equal(typingTarget('Custom text',seeded(1),'X'.repeat(1500)).length,1200);
 assert.ok(typingTarget('Endurance',seeded(2)).length>1000);
});
test('median and isolated local records: malformed ignored, mode-specific best, cap and storage failure',()=>{
 assert.equal(median([]),null);assert.equal(median([5,2,4,1,3]),3);assert.equal(median([4,1,3,2]),2.5);
 const base={schema:1,id:'reflex',variant:'Reaction time',mode:'practice',level:'normal',metric:'ms',value:200,date:'2026-12-27T12:00:00Z',eligible:true};
 assert.ok(validRecord(base));assert.ok(!validRecord({...base,value:NaN}));assert.ok(!validRecord({...base,value:-1}));assert.ok(!validRecord({...base,variant:'fake'}));
 const store=new Map();const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 assert.deepEqual(loadRecords(storage),[]);store.set(RECORD_KEY,'oops');assert.deepEqual(loadRecords(storage),[]);
 let records=[];for(let i=0;i<190;i++)records=saveRecord(storage,records,{...base,value:300-i}).records;
 assert.equal(records.length,180);assert.equal(loadRecords(storage).length,180);assert.equal(bestRecord(records,base).value,111);assert.equal(bestRecord(records,{...base,mode:'daily'}),null);
 assert.equal(bestRecord([...records,{...base,value:1,eligible:false}],base).value,111);
 assert.equal(saveRecord({setItem(){throw Error('quota')}},records,base).persisted,false);
 assert.equal(store.size,1);
});
