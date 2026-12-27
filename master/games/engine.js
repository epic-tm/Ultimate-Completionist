import {GAMES,MODES,WORLD,SUBDIVISIONS,GEOGRAPHY,KNOWLEDGE,PASSAGES,PRECISION_PASSAGES,FACES} from './game-data.js';
import {ELEMENTS,MORSE,WEEKDAYS} from './extra-data.js';
export const RECORD_KEY='uc.master.games.v1';
export const SCORE_SCHEMA=1;
export const UTCday=(date=new Date())=>date.toISOString().slice(0,10);
export function hashSeed(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function seeded(seed){let n=hashSeed(seed);return()=>{n=(n+0x6D2B79F5)|0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export const randint=(rng,min,max)=>Math.floor(rng()*(max-min+1))+min;
export const choose=(rng,a)=>a[randint(rng,0,a.length-1)];
export function shuffle(rng,a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=randint(rng,0,i);[b[i],b[j]]=[b[j],b[i]]}return b}
export function choices(rng,correct,others,count=4){return shuffle(rng,[correct,...shuffle(rng,[...new Set(others)].filter(x=>x!==correct)).slice(0,count-1)])}
export const randomSeed=()=>globalThis.crypto?.getRandomValues?Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-'):`${Date.now()}-${Math.random()}`;
export function makeRng({id,variant,level,mode,date}){return seeded(mode==='daily'?`uc-games-v1/${date||UTCday()}/${id}/${variant}/${level}`:randomSeed())}
export const countriesByCode=new Map(WORLD.map(r=>[r.code,r]));
export const CARDS=Array.from('♠♥♦♣').flatMap((s,si)=>Array.from({length:13},(_,i)=>({label:`${['A','2','3','4','5','6','7','8','9','10','J','Q','K'][i]}${s}`,code:`${i+1}${'SHDC'[si]}`,red:si===1||si===2})));
export const ARROWS=['↑','→','↓','←'];
export function worldQuestion(variant,rng,level='normal',excluded=new Set()){
 const n=level==='challenge'?6:4, distinct=(a,key)=>{const rest=a.filter(x=>!excluded.has(key(x)));return choose(rng,rest.length?rest:a)};
 if(variant==='Subdivisions'){const [sub,code]=distinct(SUBDIVISIONS,x=>x[0]);const row=countriesByCode.get(code);return {id:sub,prompt:`Which country contains ${sub}?`,answer:row.name,options:choices(rng,row.name,WORLD.map(x=>x.name),n),why:`${sub} is part of ${row.name}.`}}
 if(variant==='Geographic knowledge'){const [prompt,answer,wrong,why]=distinct(GEOGRAPHY,x=>x[0]);return{id:prompt,prompt,answer,options:choices(rng,answer,wrong),why}}
 const row=distinct(WORLD,x=>x.code),region=WORLD.filter(x=>x.region===row.region);
 const others=level==='challenge'&&region.length>=6?region:WORLD;
 if(variant==='Capitals')return{id:row.code,prompt:`What is the capital of ${row.name}?`,answer:row.capital,options:choices(rng,row.capital,others.map(x=>x.capital),n),why:`${row.capital} is the capital of ${row.name}.`};
 const prompt=variant==='Flags'?'Which country uses this flag?':variant==='Map'?'Which country is highlighted?':`Which country has its capital at ${row.capital} and a location in ${row.region}?`;
 return{id:row.code,prompt,answer:row.name,options:choices(rng,row.name,others.map(x=>x.name),n),visual:variant==='Flags'?{type:'flag',code:row.code}:variant==='Map'?{type:'map',path:row.map}:undefined,why:`${row.name} is in ${row.region}; its capital is ${row.capital}.`};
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
export function memoryChallenge(variant,rng,level='normal'){
 const hard=level==='challenge';
 if(variant==='Digits')return{items:Array.from({length:hard?15:7},()=>String(randint(rng,0,9))),seconds:hard?25:12};
 if(variant==='Playing cards')return{items:shuffle(rng,CARDS).slice(0,hard?12:5).map(x=>x.code),seconds:hard?35:18};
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
export function recordKey(result){return [result.id,result.variant,result.level,result.mode].join('|')}
export function loadRecords(storage){
 try{
 const raw=JSON.parse(storage.getItem(RECORD_KEY)||'[]');
 return Array.isArray(raw)?raw.filter(validRecord).slice(-180):[];
 }catch{return[]}
}
export function validRecord(a){
 return !!a&&a.schema===SCORE_SCHEMA&&GAMES.some(g=>g.id===a.id&&(g.variants.some(v=>v[0]===a.variant)||(g.id==='knowledge'&&a.variant==='Article recall')))&&MODES.some(m=>m[0]===a.mode)&&['normal','challenge'].includes(a.level)&&Number.isFinite(a.value)&&a.value>=0&&typeof a.metric==='string'&&['score','ms','wpm','accuracy'].includes(a.metric)&&typeof a.date==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(a.date)&&typeof a.eligible==='boolean';
}
export function bestRecord(records,settings){
 const key=recordKey(settings);
 return records.filter(r=>r.eligible&&recordKey(r)===key).reduce((best,r)=>!best||(r.metric==='ms'?r.value<best.value:r.value>best.value)?r:best,null);
}
export function bestGame(records,id){return [...records].reverse().find(r=>r.id===id&&r.eligible)||null}
export function saveRecord(storage,records,r){
 if(!validRecord(r))throw Error('Invalid result');
 const next=[...records,r].slice(-180);
 try{storage.setItem(RECORD_KEY,JSON.stringify(next));return{records:next,persisted:true}}catch{return{records:next,persisted:false}}
}
export function formatResult(r){if(!r)return 'Unplayed';return r.metric==='ms'?`${r.value} ms`:r.metric==='wpm'?`${r.value} WPM`:r.metric==='accuracy'?`${r.value}%`:`${r.value} pts`}
