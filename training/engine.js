import {GAMES,MODES,WORLD,SUBDIVISIONS,GEOGRAPHY,KNOWLEDGE,PASSAGES,PRECISION_PASSAGES,FACES} from './game-data.js';
import {ELEMENTS,MORSE,WEEKDAYS} from './extra-data.js';
import {capitalAlternatives} from './capital-recall.js';
export {capitalAnswer,normalizeCapitalAnswer} from './capital-recall.js';
export const RECORD_KEY='uc.master.games.v1';
export const SCORE_SCHEMA=1;
export const WORLD_DATASET_VERSION='world-195-v2';
export const LEGACY_WORLD_DATASET_VERSION='world-87-v1';
export const WORLD_CAPITAL_RECALL_VERSION='world-195-capital-recall-v1';
export const worldEdition=variant=>variant==='Capital recall'?WORLD_CAPITAL_RECALL_VERSION:WORLD_DATASET_VERSION;
export const WUP_CAPITAL_SOURCE='https://population.un.org/wup/downloads/?tab=Cities';
export const FLAG_ROSTER_SOURCE='https://www.un.org/en/model-united-nations/un-glance';
export function variantSlug(label){return String(label).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
export function variantFromSlug(gameId,slug){if(typeof slug!=='string'||!slug||slug.length>64)return null;return GAMES.find(g=>g.id===gameId)?.variants.find(v=>variantSlug(v[0])===slug)?.[0]||null}
export const UTCday=(date=new Date())=>date.toISOString().slice(0,10);
export function hashSeed(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function seeded(seed){let n=hashSeed(seed);return()=>{n=(n+0x6D2B79F5)|0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export const randint=(rng,min,max)=>Math.floor(rng()*(max-min+1))+min;
export const choose=(rng,a)=>a[randint(rng,0,a.length-1)];
export function shuffle(rng,a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=randint(rng,0,i);[b[i],b[j]]=[b[j],b[i]]}return b}
export function choices(rng,correct,others,count=4){return shuffle(rng,[correct,...shuffle(rng,[...new Set(others)].filter(x=>x!==correct)).slice(0,count-1)])}
export const randomSeed=()=>globalThis.crypto?.getRandomValues?Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-'):`${Date.now()}-${Math.random()}`;
export function makeRng({id,variant,level,mode,date}){return seeded(mode==='daily'?`uc-games-v1/${date||UTCday()}/${id}/${variant}/${level}${id==='world'?'/'+worldEdition(variant):''}`:randomSeed())}
export const countriesByCode=new Map(WORLD.map(r=>[r.code,r]));
export const CARDS=Array.from('♠♥♦♣').flatMap((s,si)=>Array.from({length:13},(_,i)=>({label:`${['A','2','3','4','5','6','7','8','9','10','J','Q','K'][i]}${s}`,code:`${i+1}${'SHDC'[si]}`,red:si===1||si===2})));
export const ARROWS=['↑','→','↓','←'];
// Standardised flag images may be visually almost identical. Never offer
// such pairs as competing choices (especially when a 4:3 crop erases ratios).
export const FLAG_CONFUSABLES=[['TD','RO'],['ID','MC'],['NL','LU']];
const RELATED_CAPITAL_CLAIMS=['IL','PS'];
// When a capital repeats the country name, test geographical recognition
// rather than disclosing the answer in the question.
const GEOGRAPHIC_CLUE_SOURCE='https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/';
const GEOGRAPHIC_CLUES={
 MX:'Which North American country borders the United States, Guatemala and Belize?',
 GT:'Which Central American country borders Mexico, Belize, Honduras and El Salvador?',
 PA:'Which country lies between Costa Rica and Colombia, joining North and South America?',
 AD:'Which independent country lies in the Pyrenees between France and Spain?',
 DJ:'Which country borders Eritrea, Ethiopia and Somalia at the Horn of Africa?',
 KW:'Which Gulf country borders Iraq and Saudi Arabia?',
 LU:'Which independent country borders Belgium, France and Germany?',
 MC:'Which sovereign city-state borders France on the Mediterranean coast?',
 SM:'Which independent country entirely surrounded by Italy is inland, to the east of the Apennines?'
};

function withoutAmbiguous(row,others,variant){
 const excluded=new Set();
 if(variant==='Flags')for(const group of FLAG_CONFUSABLES)if(group.includes(row.code))for(const code of group)if(code!==row.code)excluded.add(code);
 if(['Capitals','Country clues','Map','Location markers'].includes(variant)&&RELATED_CAPITAL_CLAIMS.includes(row.code))for(const code of RELATED_CAPITAL_CLAIMS)if(code!==row.code)excluded.add(code);
 return others.filter(x=>!excluded.has(x.code));
}
export function worldPool(variant){return variant==='Map'?WORLD.filter(r=>r.mapType==='polygon'&&r.map&&r.mapFrame):variant==='Location markers'?WORLD.filter(r=>r.mapType==='point'&&Array.isArray(r.mapPoint)):WORLD}
export function worldQuestion(variant,rng,level='normal',excluded=new Set()){
 const n=level==='challenge'?6:4, distinct=(a,key)=>{const rest=a.filter(x=>!excluded.has(key(x)));return choose(rng,rest.length?rest:a)};
 if(variant==='Subdivisions'){
  const sub=distinct(SUBDIVISIONS,x=>x.id),row=countriesByCode.get(sub.code);
  const local=WORLD.filter(x=>x.region===row.region);
  const others=level==='challenge'&&local.length>=n?local:WORLD;
  return {id:sub.id,prompt:`Which sovereign state includes ${sub.name} (${sub.kind})?`,answer:row.name,options:choices(rng,row.name,others.map(x=>x.name),n),why:`${sub.name} is a ${sub.kind} in ${row.name}. ${sub.code==='IE'?'This refers to historic geographic counties, not current local authority areas.':sub.code==='GB'?'Constituent countries are not separate UN Member States.':''}`.trim(),source:sub.source}
 }
 if(variant==='Geographic knowledge'){const [prompt,answer,wrong,why]=distinct(GEOGRAPHY,x=>x[0]);return{id:prompt,prompt,answer,options:choices(rng,answer,wrong),why}}
 const pool=worldPool(variant),row=distinct(pool,x=>x.code);
 const local=withoutAmbiguous(row,pool.filter(x=>x.region===row.region),variant);
 const others=(level==='challenge'||variant==='Location markers')&&local.length>=n?local:withoutAmbiguous(row,pool,variant);
 const capitalWhy=row.note||`${row.capital} is the capital of ${row.name}.`;
 const areaWhy=`${row.name} is in ${row.region}.`;
 if(variant==='Capitals')return{id:row.code,prompt:row.capitalQuestion||`What is the capital of ${row.name}?`,answer:row.capital,options:choices(rng,row.capital,others.map(x=>x.capital),n),why:capitalWhy,source:row.source||WUP_CAPITAL_SOURCE,relatedSource:row.relatedSource};
 if(variant==='Capital recall')return{id:row.code,prompt:row.capitalQuestion||`What is the capital of ${row.name}?`,answer:row.capital,textAnswer:true,alternatives:capitalAlternatives(row),why:capitalWhy,source:row.source||WUP_CAPITAL_SOURCE,relatedSource:row.relatedSource};
 let prompt,visual,source,why=areaWhy+' '+capitalWhy,relatedSource=row.relatedSource;
 if(variant==='Flags'){
  prompt='Which of these entries uses this flag?';visual={type:'flag',code:row.code};source=FLAG_ROSTER_SOURCE;
  const group=FLAG_CONFUSABLES.find(g=>g.includes(row.code));
  if(group)why+=` The standardised 4:3 flag closely resembles ${group.filter(c=>c!==row.code).map(c=>countriesByCode.get(c).name).join(', ')}; those alternatives are deliberately excluded together.`;
 }else if(variant==='Map'){
  prompt='Which country or observer entry is highlighted?';visual={type:'map',path:row.map,frame:row.mapFrame};source='https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/';
 }else if(variant==='Location markers'){
  prompt=level==='challenge'?'Which country or observer entry is indicated by the marker?':`Which entry in ${row.region} is indicated by the marker?`;
  visual={type:'map-marker',point:row.mapPoint,region:row.region};source='https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/';
  why+=' The marker shows one representative mapped land location, not the capital or entire territory.';
 }else{
  prompt=GEOGRAPHIC_CLUES[row.code]||row.clueQuestion||`Which country has its capital at ${row.capital} and a location in ${row.region}?`;source=GEOGRAPHIC_CLUES[row.code]?GEOGRAPHIC_CLUE_SOURCE:row.source||WUP_CAPITAL_SOURCE;
 }
 return{id:row.code,prompt,answer:row.name,options:choices(rng,row.name,others.map(x=>x.name),n),visual,why,source,relatedSource};
}
export function mathsQuestion(variant,rng,level='normal'){
 if(variant==='Mixed')variant=choose(rng,['Arithmetic','Estimation','Algebra']);
 const hard=level==='challenge',int=(a,b)=>randint(rng,a,b);
 if(variant==='Calendar calculation'){
  const first=Date.UTC(hard?1900:2020,0,1)/86400000,last=Date.UTC(hard?2099:2030,11,31)/86400000;
  const dt=new Date(int(first,last)*86400000),year=dt.getUTCFullYear(),month=dt.getUTCMonth()+1,day=dt.getUTCDate();
  const y=year-(month<3?1:0),t=[0,3,2,5,0,3,5,1,4,6,2,4][month-1];
  const sum=y+Math.floor(y/4)-Math.floor(y/100)+Math.floor(y/400)+t+day;
  const answer=WEEKDAYS[dt.getUTCDay()];
  return {prompt:`What weekday is ${new Intl.DateTimeFormat('en-IE',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(dt)}?`,answer,options:[...WEEKDAYS],topic:'Calendar calculation',why:`Calendar-code method: y = ${y} (previous year for Jan/Feb), month code = ${t}. Calculate y + floor(y/4) − floor(y/100) + floor(y/400) + month code + day = ${sum}; remainder modulo 7 = ${sum%7}, where Sunday = 0. So ${answer}.`,source:'https://aa.usno.navy.mil/faq/leap_years'};
 }

 if(variant==='Proportions'){
  // Keep the existing Mixed pool and all earlier Daily seeds unchanged.
  // Choose integral results deliberately; exact arithmetic, not rounding.
  const source='https://openstax.org/books/prealgebra-2e/pages/6-key-concepts';
  const family=int(0,hard?4:3);
  const make=(prompt,value,why,model)=>({prompt,answer:String(value),numeric:true,topic:'Proportions',why,source,model});
  if(family===0){
   const d=choose(rng,hard?[4,5,6,8,9,12,15]:[2,3,4,5,10]),n=int(1,d-1),k=int(3,hard?30:15),total=d*k;
   return make(`A batch contains ${total} ml. How many ml is ${n}/${d} of the batch?`,n*k,`Divide ${total} by ${d} to get ${k} ml per part; multiply by ${n} to get ${n*k} ml.`,{family:'fraction',n,d,total});
  }
  if(family===1){
   const original=int(2,hard?9:5),target=original+int(1,hard?9:4),per=int(2,hard?35:12),amount=original*per;
   return make(`A recipe for ${original} portions uses ${amount} g of an ingredient. How many g for ${target} portions at the same ratio?`,target*per,`${amount} ÷ ${original} = ${per} g per portion; ${per} × ${target} = ${target*per} g.`,{family:'scale',original,target,amount});
  }
  if(family===2){
   const pct=choose(rng,hard?[5,12,15,18,24,35,45]:[10,20,25,50]),base=100*int(1,hard?9:3),down=int(0,1)===1,change=base*pct/100,value=base+(down?-change:change);
   return make(`A shop has ${base} items in stock. Its stock ${down?'decreases':'increases'} by ${pct}%. How many items are in stock now?`,value,`${pct}% of ${base} is ${change}; ${down?'subtract':'add'} that change to get ${value} items.`,{family:'percent',base,pct,down});
  }
  if(family===3){
   const minutes=int(2,hard?15:8),rate=int(3,hard?50:20),total=minutes*rate;
   return make(`A machine produces ${total} pieces uniformly in ${minutes} minutes. How many pieces per minute?`,rate,`Unit rate = total ÷ time = ${total} ÷ ${minutes} = ${rate} pieces/min.`,{family:'rate',total,minutes});
  }
  const pct=choose(rng,[10,20,25,40]),original=100*int(1,8),down=int(0,1)===1,remaining=100+(down?-pct:pct),after=original*remaining/100;
  return make(`After a ${pct}% ${down?'decrease':'increase'}, a shop has ${after} items in stock. How many items did it have before?`,original,`The new quantity is ${remaining}% of the original. Divide ${after} by ${remaining}/100 to recover ${original} items.`,{family:'reverse',after,remaining});
 }
 if(variant==='Multiplication'){
  const a=int(hard?100:10,hard?999:99),b=int(hard?10:2,hard?99:19),t=Math.floor(b/10)*10,u=b%10;
  return {prompt:`${a} × ${b} = ?`,answer:String(a*b),numeric:true,topic:'Multiplication',why:`Split ${b} into ${t} and ${u}. ${a}×${t} = ${a*t}; ${a}×${u} = ${a*u}; add to get ${a*b}.`};
 }
 if(variant==='Estimation'){
  const a=int(14,99),b=int(2,99)*10,actual=a*b;
  const power=Math.round(Math.log10(actual));
  const answer=10**power;
  const others=[power-2,power-1,power+1,power+2].map(x=>10**x);
  return{prompt:`${a} × ${b}: closest power of ten (log scale)?`,answer:String(answer),options:choices(rng,String(answer),others.map(String)),why:`Exact result: ${actual.toLocaleString('en-IE')}. On a logarithmic scale it is nearest 10^${power}.`};
 }
 if(variant==='Algebra'){
  const a=int(2,hard?20:9),x=int(hard?-15:1,hard?20:10),b=int(-20,20),c=a*x+b;
  return{prompt:`${a}x ${b<0?'−':'+'} ${Math.abs(b)} = ${c}. Find x.`,answer:String(x),numeric:true,why:`Subtract ${b} from both sides: ${a}x = ${a*x}. Divide by ${a}: x = ${x}.`};
 }
 const kind=int(0,3),a=int(hard?10:2,hard?99:30),b=int(hard?10:2,hard?99:15);
 if(kind===0)return{prompt:`${a} + ${b} = ?`,answer:String(a+b),numeric:true,why:`Add ${a} and ${b}: ${a+b}.`};
 if(kind===1)return{prompt:`${Math.max(a,b)} − ${Math.min(a,b)} = ?`,answer:String(Math.abs(a-b)),numeric:true,why:`Subtract the smaller number from the larger: ${Math.abs(a-b)}.`};
 if(kind===2)return{prompt:`${a} × ${b} = ?`,answer:String(a*b),numeric:true,why:`Split ${b} into ${Math.floor(b/10)*10} and ${b%10}: ${a*Math.floor(b/10)*10} + ${a*(b%10)} = ${a*b}.`};
 return{prompt:`${a*b} ÷ ${b} = ?`,answer:String(a),numeric:true,why:`${b} × ${a} = ${a*b}, so the quotient is ${a}.`};
}
export function knowledgeQuestion(variant,rng,level='normal',excluded=new Set(),extra=[]){
 if(variant==='Motion application'){
  // All authored scenarios use integer exact results; quantities and targets vary.
  // Stable identities are generated from the case and all its parameters.
  const pool=[];
  const add=(id,prompt,answer,why)=>pool.push({id:'motion-'+id,prompt,answer:String(answer),numeric:true,why,topic:'Motion application',source:'https://openstax.org/books/college-physics-2e/pages/2-introduction-to-one-dimensional-kinematics'});
  for(let t=3;t<=8;t++)for(let a=1;a<=5;a++){
   const u=2+a,v=u+a*t,d=u*t+a*t*t/2;
   add('velocity-'+t+'-'+a,`A train travels at ${u} m/s, then accelerates uniformly at ${a} m/s² for ${t} s. What is its final velocity in m/s?`,v,`v=u+at=${u}+${a}×${t}=${v} m/s.`);
   if(Number.isInteger(d))add('displacement-'+t+'-'+a,`A trolley moving at ${u} m/s accelerates uniformly at ${a} m/s² for ${t} s. How far does it travel in metres?`,d,`s=ut+½at²=${u}×${t}+½×${a}×${t}²=${d} m.`);
   add('deceleration-'+t+'-'+a,`A cyclist slows from ${v} m/s to ${u} m/s in ${t} s. Taking the initial direction as positive, what is the acceleration in m/s²?`,-a,`a=(v−u)/t=(${u}−${v})/${t}=−${a} m/s². Negative means acceleration opposite the initial direction.`);
   const distance=60*a*t;add('speed-'+t+'-'+a,`A walker covers ${distance} m in ${t} minutes. What is the average speed in m/s?`,a,`Time=${t}×60=${t*60} s. Speed=distance/time=${distance}/${t*60}=${a} m/s.`);
   const step=5*a*t;add('displacement-direction-'+t+'-'+a,`A runner goes ${step} m east then ${step+10*a} m west in ${t*10} s. Take east as positive. What is the net displacement in metres?`,-10*a,`Displacement is signed: ${step}−${step+10*a}=−${10*a} m. Distance travelled is different.`);
  }
  const unseen=pool.filter(x=>!excluded.has(x.id));
  const distinctAnswers=unseen.filter(x=>![...excluded].some(id=>pool.find(y=>y.id===id)?.answer===x.answer));
  return choose(rng,distinctAnswers.length?distinctAnswers:unseen.length?unseen:pool);
 }
 if(variant==='Periodic table'){
  const pool=level==='challenge'?ELEMENTS:ELEMENTS.slice(0,36);
  const remaining=pool.filter(x=>!excluded.has('element-'+x.number)),el=choose(rng,remaining.length?remaining:pool);
  const type=randint(rng,0,2);
  const key=type===0?'symbol':type===1?'name':'number';
  const prompt=type===0?`What is the symbol of ${el.name}?`:type===1?`Element ${el.number} is which element?`:`What is the atomic number of ${el.symbol} (${el.name})?`;
  const answer=String(el[key]);
  return{id:'element-'+el.number,prompt,answer,options:choices(rng,answer,pool.map(x=>String(x[key])),level==='challenge'?6:4),why:`${el.number} · ${el.symbol} · ${el.name}`,topic:'Periodic table',source:'https://iupac.org/what-we-do/periodic-table-of-elements/'};
 }
 if(variant==='Morse code'){
  const pool=Object.entries(MORSE).filter(([letter])=>level==='challenge'||/^[A-Z]$/.test(letter));
  const remaining=pool.filter(([letter])=>!excluded.has('morse-'+letter)),[letter,code]=choose(rng,remaining.length?remaining:pool);
  const encode=randint(rng,0,1)===1,display=c=>c.split('').join(' ');
  const answer=encode?display(code):letter;
  return{id:'morse-'+letter,prompt:encode?`Encode ${letter} in International Morse code.`:'Decode this Morse symbol.',visual:encode?undefined:{type:'morse',code:display(code)},answer,options:choices(rng,answer,pool.map(x=>encode?display(x[1]):x[0]),level==='challenge'?6:4),why:`${letter} = ${display(code)} (dot is short; dash is three dot units).`,topic:'International Morse',source:'https://www.itu.int/rec/R-REC-M.1677/en'};
 }
 const all=[...KNOWLEDGE,...extra].filter(q=>variant==='Mixed'||q.group===variant);
 const preferred=all.filter(q=>(level==='challenge'?q.level==='challenge':q.level!=='challenge')&&!excluded.has(q.question));
 const remaining=all.filter(q=>!excluded.has(q.question));
 const q=choose(rng,preferred.length?preferred:remaining.length?remaining:all);
 return {id:q.question,prompt:q.question,answer:q.answer,options:choices(rng,q.answer,q.wrong),why:q.why,source:q.source,topic:q.topic,article:q.article};
}
export function numericAnswer(value,answer){const s=String(value).trim();return /^[-+]?\d+(?:\.\d+)?$/.test(s)&&Number(s)===Number(answer)}
export function memoryChallenge(variant,rng,level='normal',config=null){
 const hard=level==='challenge';
 if(variant==='Digits')return{items:Array.from({length:config?.length|| (hard?15:7)},()=>String(randint(rng,0,9))),seconds:config?.seconds||(hard?25:12)};
 if(variant==='Playing cards')return{items:shuffle(rng,CARDS).slice(0,config?.length||(hard?12:5)).map(x=>x.code),seconds:config?.seconds||(hard?35:18)};
 if(variant==='Visual patterns')return{items:shuffle(rng,Array.from({length:25},(_,i)=>i)).slice(0,hard?10:6).sort((a,b)=>a-b),seconds:hard?12:8};
 if(variant==='Names & faces'){
  const portraits=shuffle(rng,Array.from({length:FACES.length},(_,i)=>i)).slice(0,hard?9:5),names=shuffle(rng,FACES).slice(0,portraits.length);
  return{items:names,portraits,seconds:hard?35:20};
 }
 return{items:Array.from({length:hard?12:6},()=>choose(rng,ARROWS)),seconds:hard?16:10};
}
export function memoryScore(expected,entered,unordered=false){
 const matched=unordered?expected.filter(x=>entered.includes(x)).length:expected.filter((x,i)=>entered[i]===x).length;
 const exact=matched===expected.length&&entered.length===expected.length;
 const denominator=Math.max(expected.length,entered.length);
 return{correct:matched,total:denominator,exact,value:Math.round(100*matched/Math.max(1,denominator))};
}
export function typingTarget(variant,rng,custom=''){
 if(variant==='Custom text')return String(custom).trim().slice(0,1200);
 if(variant==='Accuracy')return choose(rng,PRECISION_PASSAGES);
 if(variant==='Endurance')return Array.from({length:12},()=>choose(rng,PASSAGES)).join(' ');
 return choose(rng,PASSAGES);
}
export function typingScore(target,entered,seconds){
 const a=Array.from(target),b=Array.from(entered);
 const correct=b.reduce((s,c,i)=>s+(c===a[i]?1:0),0),total=b.length;
 return{correct,total,accuracy:total?Math.round(correct/total*1000)/10:0,wpm:seconds>0?Math.round((correct/5)/(seconds/60)*10)/10:0,complete:b.length===a.length,seconds};
}
export function median(values){if(!values.length)return null;const a=[...values].sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2}
export const PB_KEY='uc.master.games.pb.v1';
export function recordKey(result){const edition=result.id==='world'?(result.contentVersion||(result.schema?LEGACY_WORLD_DATASET_VERSION:worldEdition(result.variant))):'';return [result.id,result.variant,result.level,result.mode,edition,result.mode==='daily'?(result.dailyDate||result.date?.slice(0,10)||UTCday()):''].join('|')}
export function loadRecords(storage){
 try{
 const raw=JSON.parse(storage.getItem(RECORD_KEY)||'[]');
 return Array.isArray(raw)?raw.filter(validRecord).slice(-180):[];
 }catch{return[]}
}
export function validRecord(a){
 return !!a&&a.schema===SCORE_SCHEMA&&GAMES.some(g=>g.id===a.id&&(g.variants.some(v=>v[0]===a.variant)||(g.id==='knowledge'&&a.variant==='Article recall')))&&MODES.some(m=>m[0]===a.mode)&&['normal','challenge'].includes(a.level)&&Number.isFinite(a.value)&&a.value>=0&&typeof a.metric==='string'&&['score','ms','wpm','accuracy'].includes(a.metric)&&typeof a.date==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(a.date)&&typeof a.eligible==='boolean'&&(a.contentVersion===undefined||typeof a.contentVersion==='string'&&/^[a-z0-9.-]{1,64}$/.test(a.contentVersion));
}
export function loadBests(storage,records=[]){
 let raw=[];try{raw=JSON.parse(storage.getItem(PB_KEY)||'[]')}catch{}
 const best=new Map();
 for(const r of [...(Array.isArray(raw)?raw:[]),...records])if(validRecord(r)&&r.eligible){const key=recordKey(r),old=best.get(key);if(!old||(r.metric==='ms'?r.value<old.value:r.value>old.value))best.set(key,r)}
 return [...best.values()]
}
export function bestRecord(records,settings){
 const key=recordKey(settings);
 return records.filter(r=>r.eligible&&recordKey(r)===key).reduce((best,r)=>!best||(r.metric==='ms'?r.value<best.value:r.value>best.value)?r:best,null);
}
export function bestGame(records,id){return [...records].reverse().find(r=>r.id===id&&r.eligible)||null}
export function saveRecord(storage,records,r){
 if(!validRecord(r))throw Error('Invalid result');
 const next=[...records,r].slice(-180);
 try{storage.setItem(PB_KEY,JSON.stringify(loadBests(storage,[...records,r])));storage.setItem(RECORD_KEY,JSON.stringify(next));return{records:next,persisted:true}}catch{return{records:next,persisted:false}}
}
export function formatResult(r){if(!r)return 'Unplayed';return r.metric==='ms'?`${r.value} ms`:r.metric==='wpm'?`${r.value} WPM`:r.metric==='accuracy'?`${r.value}%`:`${r.value} pts`}
