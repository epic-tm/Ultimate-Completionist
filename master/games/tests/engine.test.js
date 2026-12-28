import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GAMES,WORLD,WORLD_MAP,SUBDIVISIONS,GEOGRAPHY,KNOWLEDGE} from '../game-data.js';
import {ELEMENTS,MORSE,WEEKDAYS} from '../extra-data.js';
import {seeded,makeRng,shuffle,worldQuestion,worldPool,mathsQuestion,knowledgeQuestion,numericAnswer,memoryChallenge,memoryScore,typingTarget,typingScore,median,validRecord,loadRecords,saveRecord,bestRecord,RECORD_KEY,CARDS,WORLD_DATASET_VERSION,LEGACY_WORLD_DATASET_VERSION,FLAG_CONFUSABLES,variantSlug,variantFromSlug} from '../engine.js';
test('authoritative 195-entry roster, 195 capitals and flags, 165 shape maps plus 30 mapped locations',()=>{
  const roster=fs.readFileSync(new URL('../country-roster.tsv',import.meta.url),'utf8').trim().split('\n').map(l=>l.split('|'));
  const capitalRows=fs.readFileSync(new URL('../capital-source.tsv',import.meta.url),'utf8').trim().split('\n').map(l=>l.split('|'));
  assert.equal(roster.length,195);assert.equal(new Set(roster.map(x=>x[0])).size,195);assert.equal(roster.filter(x=>x[5]==='member').length,193);assert.deepEqual(roster.filter(x=>x[5]==='observer').map(x=>x[0]).sort(),['PS','VA']);
  assert.equal(capitalRows.length,210);assert.equal(new Set(capitalRows.map(x=>x[0])).size,195);
  assert.equal(WORLD.length,195);assert.deepEqual(WORLD.map(r=>r.code).sort(),roster.map(r=>r[0]).sort());
  const legacy=["IE", "GB", "FR", "ES", "PT", "DE", "IT", "NO", "SE", "FI", "DK", "PL", "CZ", "AT", "CH", "GR", "NL", "BE", "HU", "RO", "UA", "HR", "RS", "IS", "EE", "LV", "LT", "CA", "US", "MX", "GT", "CU", "JM", "PA", "CR", "BR", "AR", "CL", "PE", "CO", "EC", "UY", "PY", "JP", "KR", "CN", "MN", "IN", "PK", "BD", "NP", "TH", "VN", "PH", "KH", "LA", "MM", "BT", "KZ", "UZ", "KG", "SA", "OM", "AE", "JO", "IQ", "IR", "EG", "MA", "DZ", "TN", "NG", "GH", "KE", "ET", "TZ", "UG", "RW", "SN", "NA", "BW", "ZM", "ZW", "MG", "AU", "NZ", "PG"];
  assert.equal(legacy.length,87);assert.ok(legacy.every(c=>WORLD.some(r=>r.code===c)));
  assert.equal(new Set(WORLD.map(r=>r.capital)).size,195);assert.equal(new Set(WORLD.map(r=>r.name)).size,195);
  for(const r of WORLD){
   assert.ok(r.name&&r.capital&&r.region&&r.m49&&r.iso3);assert.ok(fs.existsSync(new URL('../assets/flags/'+r.code.toLowerCase()+'.svg',import.meta.url)));
   if(r.mapType==='polygon'){assert.ok(r.map.startsWith('M'));assert.equal(r.mapFrame.length,4);assert.ok(r.mapFrame.every(Number.isFinite));assert.ok(r.mapFrame[2]>0&&r.mapFrame[3]>0)}
   else{assert.equal(r.mapType,'point');assert.equal(r.mapPoint.length,2);assert.ok(r.mapPoint.every(Number.isFinite));assert.ok(r.mapPoint[0]>=0&&r.mapPoint[0]<=720&&r.mapPoint[1]>=0&&r.mapPoint[1]<=360);assert.equal(r.map,'')}
  }
  assert.equal(worldPool('Map').length,165);assert.equal(worldPool('Location markers').length,30);assert.ok(WORLD_MAP.length>10000);assert.equal(SUBDIVISIONS.length,238);assert.equal(GEOGRAPHY.length,15);
});
test('all flag illustrations exist; near-identical alternatives never compete; qualified capital claims cannot collide',()=>{
 for(const level of ['normal','challenge'])for(const variant of ['Flags','Capitals','Country clues','Map','Location markers']){
  const seen=new Set(),pool=worldPool(variant),rng=seeded('all-'+variant+level);
  for(let i=0;i<pool.length;i++){
   const q=worldQuestion(variant,rng,level,seen);assert.ok(!seen.has(q.id));seen.add(q.id);assert.equal(q.options.length,level==='challenge'?6:4);assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.options.includes(q.answer));
   const row=WORLD.find(r=>r.code===q.id);assert.ok(row);
   if(variant==='Flags')for(const group of FLAG_CONFUSABLES)if(group.includes(q.id))for(const other of WORLD.filter(r=>group.includes(r.code)&&r.code!==q.id))assert.ok(!q.options.includes(other.name));
   if(['IL','PS'].includes(q.id)&&variant!=='Flags'){const other=WORLD.find(r=>['IL','PS'].includes(r.code)&&r.code!==q.id);assert.ok(!q.options.includes(variant==='Capitals'?other.capital:other.name))}
   if(variant==='Country clues')assert.ok(!q.prompt.toLowerCase().includes(q.answer.toLowerCase()),q.id+' answer leaked');
   if(variant==='Map')assert.ok(q.visual.path&&q.visual.frame.length===4);
   if(variant==='Location markers')assert.ok(q.visual.type==='map-marker'&&q.visual.point.every(Number.isFinite));
  }
  assert.equal(seen.size,pool.length);
 }
});
test('capital role/update cases: 2026 Equatorial Guinea and Naoero, observer distinctions and multi-capital states',()=>{
 const by=Object.fromEntries(WORLD.map(r=>[r.code,r]));
 const expected={GQ:'Ciudad de la Paz',NR:'Yaren district',BI:'Gitega',PW:'Ngerulmud',KI:'South Tarawa',LK:'Sri Jayawardenepura Kotte',BO:'Sucre',ZA:'Pretoria',CH:'Bern',NL:'Amsterdam',PS:'East Jerusalem',IL:'Jerusalem',VA:'Vatican City',ID:'Jakarta',SZ:'Mbabane',ME:'Podgorica',YE:"Sana'a"};
 for(const [code,answer] of Object.entries(expected)){assert.equal(by[code].capital,answer);assert.ok(by[code].capitalQuestion&&by[code].note&&by[code].source)}
 assert.match(by.NR.name,/Naoero/);assert.match(by.NR.note,/26 June 2026/);assert.match(by.GQ.capitalQuestion,/January 2026/);
 assert.equal(by.ME.iso3,'MNE');assert.equal(by.RS.iso3,'SRB');assert.equal(by.VA.membership,'observer');assert.equal(by.PS.membership,'observer');
});
test('all 238 named subdivisions have unique ids, valid parent codes, explicit kinds and sourced complete sets',()=>{
 assert.equal(new Set(SUBDIVISIONS.map(x=>x.id)).size,238);assert.ok(SUBDIVISIONS.every(x=>WORLD.some(r=>r.code===x.code)&&x.kind&&x.source.startsWith('https://')));
 const counts={US:51,CA:13,DE:16,JP:47,IE:26,GB:4,FR:18,PH:20,AU:12,ZA:9};
 for(const [code,n] of Object.entries(counts))assert.equal(SUBDIVISIONS.filter(x=>x.code===code).length,n);
 const rng=seeded('all-subdivisions'),seen=new Set();for(let i=0;i<238;i++){const q=worldQuestion('Subdivisions',rng,'challenge',seen);assert.ok(!seen.has(q.id));seen.add(q.id);assert.ok(q.options.includes(q.answer))}
 assert.equal(seen.size,238);
});
test('variant deep links only resolve canonical known labels, not arbitrary URL input',()=>{
 assert.equal(variantSlug('Morse code'),'morse-code');assert.equal(variantSlug('Computing & mathematics'),'computing-and-mathematics');
 assert.equal(variantFromSlug('world','flags'),'Flags');assert.equal(variantFromSlug('world','location-markers'),'Location markers');
 assert.equal(variantFromSlug('knowledge','morse-code'),'Morse code');
 assert.equal(variantFromSlug('typing','accuracy'),'Accuracy');
 for(const bad of ['__proto__','<img>','javascript:alert(1)','flags\u0000','FLAGS','article-recall','x'.repeat(65)])assert.equal(variantFromSlug('world',bad),null);
 assert.equal(variantFromSlug('world','morse-code'),null);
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

test('old 87-entry record history is preserved and current 195-entry personal bests are edition-separated',()=>{
 const legacy={schema:1,id:'world',variant:'Flags',mode:'daily',level:'normal',metric:'accuracy',value:100,date:'2026-12-27T12:00:00Z',eligible:true};
 const current={...legacy,value:90,contentVersion:WORLD_DATASET_VERSION};
 assert.ok(validRecord(legacy));assert.ok(validRecord(current));assert.ok(!validRecord({...current,contentVersion:'<script>'}));
 const storage={getItem:()=>JSON.stringify([legacy,current])};
 const records=loadRecords(storage);assert.equal(records.length,2);assert.equal(records[0].value,100);
 const setting={id:'world',variant:'Flags',mode:'daily',level:'normal'};
 assert.equal(bestRecord(records,setting).value,90);assert.equal(bestRecord(records,{...setting,contentVersion:LEGACY_WORLD_DATASET_VERSION}).value,100);
});

test('Proportions independently validates all five exact arithmetic families and unchanged deterministic seeds',()=>{
 const seen=new Set(),a=seeded('proportion-test'),b=seeded('proportion-test');
 for(let i=0;i<500;i++){
  const q=mathsQuestion('Proportions',a,'challenge'),same=mathsQuestion('Proportions',b,'challenge');assert.deepEqual(q,same);
  const m=q.model;seen.add(m.family);let expected;
  if(m.family==='fraction')expected=m.total*m.n/m.d;
  else if(m.family==='scale')expected=m.amount/m.original*m.target;
  else if(m.family==='percent')expected=m.base*(100+(m.down?-m.pct:m.pct))/100;
  else if(m.family==='rate')expected=m.total/m.minutes;
  else if(m.family==='reverse')expected=m.after*100/m.remaining;
  assert.ok(Number.isInteger(expected)&&expected>0);assert.equal(Number(q.answer),expected);assert.ok(numericAnswer(String(expected),q.answer));assert.ok(!numericAnswer(String(expected+1),q.answer));
 }
 assert.deepEqual([...seen].sort(),['fraction','percent','rate','reverse','scale']);
 const config={id:'maths',variant:'Mixed',mode:'daily',date:'2026-12-28',level:'normal'},rng=makeRng(config);
 for(let i=0;i<100;i++)assert.notEqual(mathsQuestion('Mixed',rng).topic,'Proportions');
 assert.equal(variantFromSlug('maths','proportions'),'Proportions');
});
