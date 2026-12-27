// Recall state, scheduler adapter and input boundaries. No accounts or network.
export const STORAGE_KEY='uc-master-recall-v1';
export const FORMAT='uc-recall-backup-v1';
export const MAX_BACKUP=3_800_000; // JSON characters; leave headroom in browser storage.
export const MAX_MEDIA=450_000; // bytes per attachment before base64 encoding.
export const RATING_NAMES=['','Again','Hard','Good','Easy'];
const DAY=86400000, idPattern=/^[A-Za-z0-9._:-]{1,140}$/;
const ok=(b,msg)=>{if(!b)throw Error(msg)};
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max=4000,allowEmpty=false)=>{ok(typeof v==='string'&&v.length<=max&&(allowEmpty||v.trim().length),'Invalid or overly long text');return v.trim()};
const id=v=>{ok(typeof v==='string'&&idPattern.test(v)&&!['__proto__','constructor','prototype'].includes(v),'Invalid identifier');return v};
const int=(v,min,max)=>{ok(Number.isInteger(v)&&v>=min&&v<=max,'Invalid integer');return v};
const num=(v,min,max)=>{ok(typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max,'Invalid numeric value');return v};
const iso=v=>{ok(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v)),'Invalid timestamp');return new Date(v).toISOString()};
const isoNow=now=>new Date(now).toISOString();
const clone=v=>JSON.parse(JSON.stringify(v));
const uid=prefix=>`${prefix}:${globalThis.crypto.randomUUID()}`;
export const localDay=value=>{let d=new Date(value);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export async function makeScheduler(FSRS){return await FSRS.DefaultScheduler({version:'FSRS-6',desiredRetention:.9,enableShortTerm:true,learningSteps:['1m','10m'],relearningSteps:['10m'],enableFuzz:false,maximumInterval:36500});}
const newSchedule=(scheduler,cardId,now)=>clone(scheduler.newCard({now:new Date(now),cardId}));
export const hydrate=s=>({...s,dueAt:new Date(s.dueAt),lastReviewAt:s.lastReviewAt===null?null:new Date(s.lastReviewAt)});
// Check both a constrained data-URI MIME and file signature. No arbitrary URLs, HTML, SVG or remote requests.
export function mediaFromData(value){
  if(!value)return null;ok(typeof value==='string'&&value.length<=MAX_MEDIA*4/3+100,'Media exceeds 450 KB');
  const m=/^data:(image\/(?:png|jpeg|webp|gif)|audio\/(?:mpeg|ogg|wav|x-wav|mp4|webm|aac));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);ok(m,'Unsupported attachment type');
  let raw;try{raw=atob(m[2])}catch{throw Error('Invalid attachment data')};ok(raw.length<=MAX_MEDIA,'Media exceeds 450 KB');const mime=m[1],b=Array.from(raw.slice(0,12),x=>x.charCodeAt(0)),head=raw.slice(0,12);
  const typeOK=mime==='image/png'?b.slice(0,8).join(',')==='137,80,78,71,13,10,26,10':mime==='image/jpeg'?b[0]===255&&b[1]===216&&b[2]===255:mime==='image/gif'?/^GIF8[79]a/.test(head):mime==='image/webp'?head.startsWith('RIFF')&&head.slice(8)==='WEBP':mime==='audio/ogg'?head.startsWith('OggS'):['audio/wav','audio/x-wav'].includes(mime)?head.startsWith('RIFF')&&head.slice(8)==='WAVE':mime==='audio/mp4'?head.slice(4,8)==='ftyp':mime==='audio/webm'?b.slice(0,4).join(',')==='26,69,223,163':mime==='audio/aac'?b[0]===255&&(b[1]&246)===240:mime==='audio/mpeg'&&(head.startsWith('ID3')||b[0]===255&&(b[1]&224)===224);ok(typeOK,'Attachment does not match its format');return value;
}
function mask(v){if(v===null||v===undefined)return null;ok(obj(v),'Invalid occlusion rectangle');const r={x:num(v.x,0,99),y:num(v.y,0,99),w:num(v.w,1,100),h:num(v.h,1,100)};ok(r.x+r.w<=100&&r.y+r.h<=100,'Occlusion must be inside image');return r;}
function links(v){const l={};if(obj(v))for(const k of ['article','guide','topic'])if(v[k])l[k]=id(v[k]);return l;}
function cleanDeck(v){ok(obj(v),'Invalid deck');return {id:id(v.id),title:text(v.title,100),description:text(v.description??'',400,true),kind:v.kind==='universal'?'universal':'personal',archived:v.archived===true};}
function cleanSchedule(v, scheduler, cardId){
  ok(obj(v),'Invalid schedule');const state=int(v.state,0,3),status=['new','learning','review','learning'][state];ok(v.scheduleStatus===status,'Inconsistent schedule state');
  const out={state,scheduleStatus:status,cardId,dueAt:iso(v.dueAt),lastReviewAt:v.lastReviewAt===null?null:iso(v.lastReviewAt),stability:num(v.stability,0,3650000),difficulty:num(v.difficulty,0,10),reps:int(v.reps,0,1e7),lapses:int(v.lapses,0,1e7),scheduledDays:num(v.scheduledDays,0,3650000),learningStep:int(v.learningStep,0,10)};
  ok(v.cardId===cardId&&out.lapses<=out.reps,'Invalid schedule identity');
  if(state===0)ok(out.reps===0&&out.lastReviewAt===null&&out.stability===0&&out.difficulty===0,'New card has prior state');else ok(out.reps>0&&out.lastReviewAt!==null&&out.stability>0&&out.difficulty>=1&&Date.parse(out.dueAt)>=Date.parse(out.lastReviewAt),'Invalid reviewed card');
  scheduler.schema.card.parse(hydrate(out));return out;
}
function cleanCard(v,scheduler,deckIds){ok(obj(v),'Invalid card');const c={id:id(v.id),deckId:id(v.deckId),front:text(v.front,4000,true),back:text(v.back,4000,true),mediaFront:mediaFromData(v.mediaFront),mediaBack:mediaFromData(v.mediaBack),altFront:text(v.altFront??'',400,true),altBack:text(v.altBack??'',400,true),mask:mask(v.mask),links:links(v.links),tags:Array.isArray(v.tags)?v.tags.slice(0,20).map(t=>text(t,60)):[],createdAt:iso(v.createdAt),archived:v.archived===true};ok(deckIds.has(c.deckId),'Unknown deck');ok(c.front||c.mediaFront,'Card needs a prompt');ok(c.back||c.mediaBack||c.mask,'Card needs an answer');ok(!c.mask||c.mediaFront?.startsWith('data:image/'),'Occlusion requires a front image');c.schedule=cleanSchedule(v.schedule,scheduler,c.id);return c;}
function cleanLog(v,cardIds){ok(obj(v),'Invalid review');const row={id:id(v.id),cardId:id(v.cardId),rating:int(v.rating,1,4),reviewTime:iso(v.reviewTime),previousState:int(v.previousState,0,3),previousReview:v.previousReview===null?null:iso(v.previousReview),dueAt:iso(v.dueAt)};ok(cardIds.has(row.cardId)&&Date.parse(row.dueAt)>=Date.parse(row.reviewTime),'Invalid review identity/date');ok(!row.previousReview||Date.parse(row.previousReview)<=Date.parse(row.reviewTime),'Review precedes last review');return row;}
export function validateState(v,scheduler){
  ok(obj(v)&&v.format===FORMAT&&v.model==='FSRS-6','This is not a compatible Recall backup');ok(Array.isArray(v.decks)&&v.decks.length<=500&&Array.isArray(v.cards)&&v.cards.length<=15000&&Array.isArray(v.logs)&&v.logs.length<=50000,'Backup exceeds application limits');
  const decks=v.decks.map(cleanDeck),deckIds=new Set(decks.map(d=>d.id));ok(deckIds.size===decks.length,'Duplicate deck ID');const cards=v.cards.map(c=>cleanCard(c,scheduler,deckIds)),cardIds=new Set(cards.map(c=>c.id));ok(cardIds.size===cards.length,'Duplicate card ID');const logs=v.logs.map(l=>cleanLog(l,cardIds));ok(new Set(logs.map(l=>l.id)).size===logs.length,'Duplicate review ID');const byCard=new Map();for(const l of logs){if(!byCard.has(l.cardId))byCard.set(l.cardId,[]);byCard.get(l.cardId).push(l);}for(const c of cards){const rows=(byCard.get(c.id)||[]).sort((a,b)=>a.reviewTime.localeCompare(b.reviewTime));ok(rows.length===c.schedule.reps,'Review count does not match card history');if(rows.length){ok(rows[0].previousState===0&&rows[0].previousReview===null,'First review is invalid');for(let i=1;i<rows.length;i++)ok(rows[i].previousReview===rows[i-1].reviewTime&&rows[i].previousState!==0,'Review history is discontinuous');let last=rows.at(-1);ok(last.reviewTime===c.schedule.lastReviewAt&&last.dueAt===c.schedule.dueAt,'Latest review does not match schedule');}}
  return {format:FORMAT,model:'FSRS-6',settings:{newLimit:int(v.settings?.newLimit??20,0,200)},decks,cards,logs};
}
export function parseBackup(raw,scheduler){ok(typeof raw==='string'&&raw.length<=MAX_BACKUP,'Backup too large');return validateState(JSON.parse(raw),scheduler)};
export function blank(){return {format:FORMAT,model:'FSRS-6',settings:{newLimit:20},decks:[],cards:[],logs:[]};}
export function newDeck(state,title,description=''){const d=cleanDeck({id:uid('deck'),title,description,kind:'personal'});state.decks.push(d);return d;}
export function newCard(state,scheduler,input,now=new Date()){const cid=uid('card');const c=cleanCard({...input,id:cid,createdAt:isoNow(now),schedule:newSchedule(scheduler,cid,now)},scheduler,new Set(state.decks.map(d=>d.id)));ok(state.decks.find(d=>d.id===c.deckId)?.kind==='personal','Personal cards need a personal deck');state.cards.push(c);return c;}
export function editCard(state,scheduler,cardId,input){const idx=state.cards.findIndex(c=>c.id===cardId),old=state.cards[idx];ok(old&&state.decks.find(d=>d.id===old.deckId)?.kind==='personal','Universal cards are read-only');const next=cleanCard({...old,...input,id:old.id,createdAt:old.createdAt,schedule:old.schedule},scheduler,new Set(state.decks.map(d=>d.id)));ok(state.decks.find(d=>d.id===next.deckId)?.kind==='personal','Personal cards need a personal deck');state.cards[idx]=next;return next;}
// Content providers append deterministic, linked cards without resetting schedules.
export function seedDeck(state,scheduler,deck,cards,now=new Date()){
  const d=cleanDeck({...deck,kind:'universal'});if(!state.decks.some(x=>x.id===d.id))state.decks.push(d);else if(state.decks.find(x=>x.id===d.id).kind!=='universal')throw Error('Deck ID conflict');
  const seen=new Set(state.cards.map(c=>c.id));for(const item of cards){const cid=id(item.id);if(seen.has(cid))continue;const c=cleanCard({...item,id:cid,deckId:d.id,createdAt:isoNow(now),schedule:newSchedule(scheduler,cid,now)},scheduler,new Set([d.id]));state.cards.push(c);seen.add(cid);}
  return state;
}
export function matching(state,{deckId,article,guide,topic,search,includeArchived=false}={}){const available=new Set(state.decks.filter(d=>(includeArchived||!d.archived)&&(!deckId||d.id===deckId)).map(d=>d.id)),q=search?.trim().toLowerCase();return state.cards.filter(c=>(includeArchived||!c.archived)&&available.has(c.deckId)&&(!article||c.links.article===article)&&(!guide||c.links.guide===guide)&&(!topic||c.links.topic===topic)&&(!q||[c.front,c.back,...c.tags].some(t=>t.toLowerCase().includes(q))));}
export function dailyQueue(state,filter={},now=new Date()){
  const at=+new Date(now),today=localDay(now),introduced=new Set(state.logs.filter(l=>l.previousState===0&&localDay(l.reviewTime)===today).map(l=>l.cardId)).size,remaining=Math.max(0,state.settings.newLimit-introduced);
  const cards=matching(state,filter);const due=cards.filter(c=>c.schedule.state!==0&&Date.parse(c.schedule.dueAt)<=at).sort((a,b)=>Date.parse(a.schedule.dueAt)-Date.parse(b.schedule.dueAt));const fresh=cards.filter(c=>c.schedule.state===0&&Date.parse(c.schedule.dueAt)<=at).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));return {due,newCards:fresh,allowedNew:fresh.slice(0,remaining),queue:[...due,...fresh.slice(0,remaining)],remaining,introduced};
}
export function previews(scheduler,card,now=new Date()){return [...scheduler.preview({card:hydrate(card.schedule),now:new Date(now)})].map(x=>({rating:x.grade,dueAt:isoNow(x.card.dueAt)}));}
export function rate(state,scheduler,cardId,rating,now=new Date()){
  int(rating,1,4);const card=state.cards.find(c=>c.id===cardId),at=+new Date(now);ok(card&&!card.archived&&state.decks.some(d=>d.id===card.deckId&&!d.archived),'Card unavailable');ok(Date.parse(card.schedule.dueAt)<=at&&(card.schedule.state!==0||dailyQueue(state,{},now).remaining>0),'Card is not available for review yet');ok(!card.schedule.lastReviewAt||Date.parse(card.schedule.lastReviewAt)<=at,'Clock precedes last review');
  const old=card.schedule,result=scheduler.review({card:hydrate(old),grade:rating,now:new Date(now)});card.schedule=cleanSchedule(clone(result.card),scheduler,card.id);
  const log=cleanLog({id:uid('review'),cardId:card.id,rating,reviewTime:isoNow(now),previousState:result.revlog.state,previousReview:old.lastReviewAt,dueAt:card.schedule.dueAt},new Set([card.id]));state.logs.push(log);return log;
}
export function stats(state,filter={},now=new Date()){
  const cards=matching(state,filter),ids=new Set(matching(state,{...filter,includeArchived:true}).map(c=>c.id)),logs=state.logs.filter(l=>ids.has(l.cardId));const delayed=logs.filter(l=>l.previousState===2&&l.previousReview&&Date.parse(l.reviewTime)-Date.parse(l.previousReview)>=DAY),today=logs.filter(l=>localDay(l.reviewTime)===localDay(now));
  const recallCount=delayed.filter(l=>l.rating>1).length;let forecast=[];for(let i=0;i<7;i++){const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()+i);const end=new Date(start);end.setDate(end.getDate()+1);forecast.push({label:localDay(start),count:cards.filter(c=>c.schedule.state!==0&&Date.parse(c.schedule.dueAt)<+end&&(i===0||Date.parse(c.schedule.dueAt)>=+start)).length});}return {total:cards.length,today:today.length,reviews:logs.length,recallCount,delayed:delayed.length,retention:delayed.length?recallCount/delayed.length:null,forecast,history:[...logs].sort((a,b)=>b.reviewTime.localeCompare(a.reviewTime))};
}
// Backups are merged without overwriting existing reviewed cards. Matching universal cards
// adopt imported review state only on a fresh local copy; incompatible collisions fail atomically.
export function mergeBackup(current,imported,scheduler){const state=clone(current);let added=0,restored=0,skipped=0;const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const stableContent=c=>({front:c.front,back:c.back,mediaFront:c.mediaFront,mediaBack:c.mediaBack,altFront:c.altFront,altBack:c.altBack,mask:c.mask,links:c.links,deckId:c.deckId});
  const decksById=new Map(state.decks.map(d=>[d.id,d])),cardsById=new Map(state.cards.map(c=>[c.id,c]));for(const d of imported.decks){const old=decksById.get(d.id);if(!old){state.decks.push(d);decksById.set(d.id,d);}else ok(old.kind===d.kind&&(old.kind==='universal'||old.title===d.title),'Conflicting deck ID');}
  const accepted=new Set();for(const c of imported.cards){const old=cardsById.get(c.id);if(!old){state.cards.push(c);cardsById.set(c.id,c);accepted.add(c.id);added++;continue;}ok(same(stableContent(old),stableContent(c)),'Conflicting card ID or revised prompt');if(old.schedule.reps===0&&c.schedule.reps>0){old.schedule=c.schedule;accepted.add(c.id);restored++;}else if(same(old.schedule,c.schedule))accepted.add(c.id);else skipped++;}
  const seen=new Set(state.logs.map(l=>l.id));for(const l of imported.logs)if(accepted.has(l.cardId)&&!seen.has(l.id)){state.logs.push(l);seen.add(l.id);}
  return {state:validateState(state,scheduler),added,restored,skipped};
}
export function importTSV(state,scheduler,deckId,raw,now=new Date()){
  ok(typeof raw==='string'&&raw.length<=250000,'TSV too large');const rows=raw.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim());ok(rows.length>0&&rows.length<=1000,'TSV needs 1–1,000 nonempty rows');const next=clone(state);for(let n=0;n<rows.length;n++){const cells=rows[n].split('\t');ok(cells.length===2,`Row ${n+1}: expected two tab-separated fields`);newCard(next,scheduler,{deckId,front:cells[0],back:cells[1]},now);}return {state:next,count:rows.length};
}
export function storeState(storage,state){const value=JSON.stringify(state);ok(value.length<=MAX_BACKUP,'Local storage limit reached; export a backup before adding more');storage.setItem(STORAGE_KEY,value);}
