import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {CAPITAL_ALIASES,capitalAlternatives} from '../capital-recall.js';
import {GAMES,WORLD,WORLD_MAP,SUBDIVISIONS,GEOGRAPHY,KNOWLEDGE} from '../game-data.js';
import {ELEMENTS,MORSE,WEEKDAYS} from '../extra-data.js';
import {seeded,makeRng,shuffle,worldQuestion,worldPool,mathsQuestion,knowledgeQuestion,numericAnswer,memoryChallenge,memoryScore,typingTarget,typingScore,median,validRecord,loadRecords,saveRecord,bestRecord,RECORD_KEY,CARDS,WORLD_DATASET_VERSION,LEGACY_WORLD_DATASET_VERSION,FLAG_CONFUSABLES,variantSlug,variantFromSlug,capitalAnswer,normalizeCapitalAnswer,WORLD_CAPITAL_RECALL_VERSION,recordKey} from '../engine.js';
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
 assert.equal(variantFromSlug('world','flags'),'Flags');assert.equal(variantFromSlug('world','location-markers'),'Location markers');assert.equal(variantFromSlug('world','capital-recall'),'Capital recall');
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
    assert.ok(q.prompt&&q.answer&&q.why);
    if(q.textAnswer){assert.equal(v[0],'Capital recall');assert.equal(q.options,undefined);assert.ok(capitalAnswer(q.answer,q.answer,q.alternatives));}
    else{assert.ok(q.options.includes(q.answer));assert.equal(q.options.length,new Set(q.options).size)}
    assert.ok(!seen.has(q.id));seen.add(q.id);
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
 for(const [variant] of GAMES[5].variants.filter(v=>v[0]!=='Motion application'))for(const level of ['normal','challenge']){
   const seen=new Set(),rng=seeded(variant+level);
   for(let i=0;i<12;i++){const q=knowledgeQuestion(variant,rng,level,seen);assert.ok(q.options.includes(q.answer));assert.ok(!seen.has(q.id));seen.add(q.id)}
 }
});
test('motion numerical application generates fresh signed scenarios with independently checked answers',()=>{
 assert.equal(variantFromSlug('knowledge','motion-application'),'Motion application');
 for(let seed=0;seed<25;seed++){
  const seen=new Set(),answers=new Set(),rng=seeded('motion-test-'+seed);
  for(let i=0;i<12;i++){
   const q=knowledgeQuestion('Motion application',rng,'challenge',seen);
   assert.ok(q.numeric&&!q.options&&q.source.startsWith('https://')&&q.why);
   assert.ok(!seen.has(q.id)&&!answers.has(q.answer));seen.add(q.id);answers.add(q.answer);
   const fields=q.id.split('-'),a=Number(fields.pop()),t=Number(fields.pop()),kind=fields.slice(1).join('-'),initial=2+a;
   const independentlyComputed=kind==='velocity'?initial+a*t:kind==='displacement'?initial*t+a*t*t/2:kind==='deceleration'?-a:kind==='speed'?60*a*t/(60*t):kind==='displacement-direction'?-10*a:NaN;
   assert.equal(Number(q.answer),independentlyComputed);assert.ok(numericAnswer(String(independentlyComputed),q.answer));assert.ok(!numericAnswer(String(independentlyComputed+1),q.answer));
  }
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
 assert.equal(store.size,2);
});

test('old 87-entry record history is preserved and current 195-entry personal bests are edition-separated',()=>{
 const legacy={schema:1,id:'world',variant:'Flags',mode:'daily',level:'normal',metric:'accuracy',value:100,date:'2026-12-27T12:00:00Z',eligible:true};
 const current={...legacy,value:90,contentVersion:WORLD_DATASET_VERSION};
 assert.ok(validRecord(legacy));assert.ok(validRecord(current));assert.ok(!validRecord({...current,contentVersion:'<script>'}));
 const storage={getItem:()=>JSON.stringify([legacy,current])};
 const records=loadRecords(storage);assert.equal(records.length,2);assert.equal(records[0].value,100);
 const setting={id:'world',variant:'Flags',mode:'daily',level:'normal',date:'2026-12-27'};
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

test('every capital retrieval question uses the original roster fact and role, without choices or fuzzy matching',()=>{
 const rows=new Map(WORLD.map(r=>[r.code,r]));
 const owners=new Map();
 for(const r of WORLD){
  const names=[r.capital,...capitalAlternatives(r).map(a=>a.name)];
  for(const name of names){const normalized=normalizeCapitalAnswer(name);assert.ok(normalized);assert.ok(!owners.has(normalized),'ambiguous '+name);owners.set(normalized,r.code)}
 }
 assert.equal(owners.size,246);
 for(const level of ['normal','challenge']){
  const rng=seeded('all-capital-retrieval-'+level),seen=new Set();
  for(let i=0;i<195;i++){
   const q=worldQuestion('Capital recall',rng,level,seen),r=rows.get(q.id);
   assert.ok(r&&!seen.has(q.id));seen.add(q.id);assert.equal(q.textAnswer,true);assert.equal(q.options,undefined);assert.equal(q.visual,undefined);
   assert.equal(q.prompt,r.capitalQuestion||`What is the capital of ${r.name}?`);
   assert.equal(q.why,r.note||`${r.capital} is the capital of ${r.name}.`);
   assert.equal(q.answer,r.capital);assert.equal(q.relatedSource,r.relatedSource);
   assert.deepEqual(q.alternatives,capitalAlternatives(r));
   assert.ok(q.source.startsWith('https://'));
   for(const [name,owner] of owners)assert.equal(capitalAnswer(name,q.answer,q.alternatives),owner===r.code,`${name}, ${r.code}`);
  }
  assert.equal(seen.size,195);
  const next=worldQuestion('Capital recall',rng,level,seen);assert.ok(seen.has(next.id),'unlimited can continue after complete roster');
 }
});

test('accepted spelling variants are explicit, sourced and not other geopolitical roles',()=>{
 const by=Object.fromEntries(WORLD.map(r=>[r.code,r]));
 const accepts=(code,value)=>capitalAnswer(value,by[code].capital,capitalAlternatives(by[code]));
 const accepted={
  US:['  WASHINGTON, D.C.  ','Washington DC'], BR:['BRASILIA','Brasília'],CI:['yamoussoukro'],
  IS:['Reykjavik','Reykjavi\u0301k'],MD:['Chisinau'],CR:['San\u00a0  Jose'], DK:['København','Kobenhavn'],
  AG:["st. john's","St Johns"],GD:["ST. GEORGE’S"],TD:["N'Djaména",'ndjamena'],TO:["Nuku'alofa",'Nukuʻalofa'],
  BJ:['Porto‑Novo','porto novo'],HT:['port-au-prince'],MM:['Naypyidaw','Naypyitaw','Nay   Pyi Taw'],
  CH:['Berne'],LU:['Luxembourg','Luxembourg Ville'],NR:['Yaren','YAREN DISTRICT'],
  LK:['Sri Jayewardenepura Kotte','Sri Jayawardanapura Kotte','Sri Jayawardhanepura Kotte'],GT:['Ciudad de Guatemala'],
  UA:['Kyiv','Kiev'],TH:['Krung Thep Maha Nakhon'],VN:['Ha Noi'],YE:["Şan'ā'",'Sanaa'],AZ:['Bakı']
 };
 for(const [code,names] of Object.entries(accepted))for(const name of names)assert.ok(accepts(code,name),code+' '+name);
 const rejected={
  PS:['Jerusalem','Ramallah','Al-Quds'],IL:['East Jerusalem','Tel Aviv'],
  GQ:['Malabo','Bata','Djibloho'],ID:['Nusantara'],NR:['Naoero','Nauru','no capital'],
  LK:['Colombo','Kotte','Sri Jayawardenepura'],BO:['La Paz'],ZA:['Cape Town','Bloemfontein','Johannesburg'],
  NL:['The Hague'],MY:['Putrajaya'],SZ:['Lobamba'],BI:['Bujumbura'],BJ:['Cotonou'],
  PW:['Koror','Melekeok'],KI:['Tarawa','Bairiki'],ME:['Cetinje'],EG:['New Administrative Capital'],
  US:['Washington','DC','Washington State'],IN:['Delhi'],MM:['Yangon','Rangoon'],KZ:['Nur-Sultan'],
  IE:['','    ','---','Dublinn','Dub','D u b l i n','Dublin Ireland','<img src=x>','Dublin!','Dublin / Cork',null,42,'x'.repeat(121)]
 };
 for(const [code,names] of Object.entries(rejected))for(const name of names)assert.equal(accepts(code,name),false,code+' '+String(name));
 const wup=fs.readFileSync(new URL('../capital-source.tsv',import.meta.url),'utf8').trim().split('\n').map(l=>l.split('|'));
 for(const [code,rows] of Object.entries(CAPITAL_ALIASES)){
  assert.ok(by[code],code);
  for(const alias of rows){
   assert.ok(alias.name&&alias.source.startsWith('https://'));
   if(alias.source.includes('population.un.org'))assert.ok(wup.some(r=>r[0]===code&&r[2].includes(alias.name)&&!r[3].includes('Former Capital')),code+' '+alias.name);
  }
 }
 assert.equal(normalizeCapitalAnswer(123),'');
 assert.equal(normalizeCapitalAnswer('---'),'');
});

test('new variant has separate versioned Daily seeds and records; all seven old seed traces are byte-stable',()=>{
 const oldTrace={
  Flags:'52b33f1b4693c06e600922f416409f4572e52cdf2f4eefcbb1ba6f1ea47be95d',
  Capitals:'fb89d3a1d9137396319157d0480b8eb737fe5d0ef4b3f1ce5105adf28c6cfb37',
  Map:'7886b3c610e2fb6fd2e687aaabbcba9cdf72e48d366fcc26da0c19af1b0f1804',
  'Location markers':'c3802dbafadcafcb4a7b1ee70ae0e1fe6aa3bfa7fe7792dfbaa1b5a361c57aef',
  'Country clues':'eb3447c347ad2ea611ad421acfd6610cd97f4bda667cc377bd20ed93b8f17bdb',
  Subdivisions:'d1cb52a742b1f77c6742dc92429b96ad28f0c0d3efedf74bb23689126e4f8039',
  'Geographic knowledge':'6d2c0285ec7454d955ba564913db6722cbd25bd2824bee35d4f52ab7c39124d0'
 };
 for(const [variant,expected] of Object.entries(oldTrace)){
  const trace=[];for(const level of ['normal','challenge']){const seed=makeRng({id:'world',variant,level,mode:'daily',date:'2026-12-28'}),seen=new Set();for(let i=0;i<12;i++){const q=worldQuestion(variant,seed,level,seen);seen.add(q.id);trace.push([q.id,q.prompt,q.answer,q.options])}}
  assert.equal(createHash('sha256').update(JSON.stringify(trace)).digest('hex'),expected,variant);
 }
 const cfg={id:'world',variant:'Capital recall',level:'normal',mode:'daily',date:'2026-12-28'};
 const sequence=c=>{const rng=makeRng(c),seen=new Set();return Array.from({length:10},()=>{const q=worldQuestion(c.variant,rng,c.level,seen);seen.add(q.id);return q.id})};
 assert.deepEqual(sequence(cfg),sequence(cfg));assert.notDeepEqual(sequence(cfg),sequence({...cfg,date:'2026-12-29'}));assert.notDeepEqual(sequence(cfg),sequence({...cfg,variant:'Capitals'}));
 const original={schema:1,id:'world',variant:'Capitals',mode:'daily',level:'normal',metric:'accuracy',value:100,eligible:true,date:'2026-12-28T01:00:00Z',contentVersion:WORLD_DATASET_VERSION};
 const newRecord={...original,variant:'Capital recall',value:80,contentVersion:WORLD_CAPITAL_RECALL_VERSION};
 assert.ok(validRecord(original)&&validRecord(newRecord));assert.notEqual(recordKey(original),recordKey(newRecord));assert.equal(recordKey(cfg),recordKey(newRecord));
 assert.equal(bestRecord([original],cfg),null);
 assert.deepEqual(bestRecord([original,newRecord],cfg),newRecord);
 assert.deepEqual(bestRecord([original,newRecord],{...cfg,variant:'Capitals'}),original);
 const store=new Map([[RECORD_KEY,JSON.stringify([original])]]);const storage={getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)};
 const saved=saveRecord(storage,[original],newRecord);
 assert.equal(saved.persisted,true);assert.deepEqual(JSON.parse(store.get(RECORD_KEY)),[original,newRecord]);
});
