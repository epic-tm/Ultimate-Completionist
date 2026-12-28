/* Private device-local learning backup. This module has no browser/network API.
   The only storage access is the seven exact module keys below, never discovery. */
import {allEntries,guides} from '../knowledge/content.js';
import {paths} from '../trails-data.mjs';
import {validRecord as gameRecord} from '../games/engine.js';
import {variants as earVariants,levels as earLevels,modes as earModes} from '../games/ear-lab/engine.mjs';
import {variants as strategyVariants,LEVELS as strategyLevels,MODES as strategyModes,STORAGE_KEY as STRATEGY_KEY,DATASET as STRATEGY_DATASET} from '../games/strategy/catalog.mjs';
import {validateState as validateRecall,mergeBackup as mergeRecall,MAX_BACKUP as RECALL_MAX,STORAGE_KEY as RECALL_KEY} from '../recall/core.mjs';

export const FORMAT='uc-learning-records-v1';
export const MAX_FILE_BYTES=20*1024*1024;
export const MODULES=Object.freeze([
 {id:'knowledge',key:'uc.master.knowledge.v1',schema:'knowledge-local-v1',name:'Knowledge & Handbook',icon:'../shared/icons/encyclopedia.png',href:'../knowledge/index.html',cap:1048576},
 {id:'paths',key:'uc.master.trails.v1',schema:'paths-local-v1',name:'Learning Paths',icon:'../shared/icons/atlas.png',href:'../trails.html',cap:262144},
 {id:'academics',key:'uc-master-academics-v1',schema:'academics-local-v1',name:'Academics',icon:'../shared/icons/academics.png',href:'../academics/index.html',cap:8388608},
 {id:'games',key:'uc.master.games.v1',schema:'games-local-v1',name:'Minigames',icon:'../shared/icons/games.png',href:'../games/index.html',cap:262144},
 {id:'ear',key:'uc.master.ear.v1',schema:'ear-lab-local-v1',name:'Ear Lab',icon:'../games/ear-lab/ear.png',href:'../games/ear-lab/index.html',cap:131072},
 {id:'strategy',key:STRATEGY_KEY,schema:'strategy-local-v1',name:'Strategy Arena',icon:'../games/strategy/strategy.png',href:'../games/strategy/index.html',cap:131072},
 {id:'recall',key:RECALL_KEY,schema:'uc-recall-backup-v1',name:'Recall',icon:'../shared/icons/recall.png',href:'../recall/index.html',cap:16777216}
].map(Object.freeze));
const byId=new Map(MODULES.map(m=>[m.id,m]));
const ids=new Set(allEntries.map(e=>e.id)),guideMap=new Map(guides.map(g=>[g.id,g.milestones.length]));
const pathMap=new Map(paths.map(p=>[p.id,p.steps.length]));
const kinds=new Set(['diagnose','guided','independent','transfer','retention']);
const bytes=s=>new TextEncoder().encode(s).length;
const own=(o,k)=>Object.hasOwn(o,k);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const exact=(v,want)=>plain(v)&&Object.keys(v).length===want.length&&want.every(k=>own(v,k));
const ok=(b,code='invalid_module')=>{if(!b)throw new BackupError(code)};
export class BackupError extends Error{constructor(code){super(code);this.code=code}}
const stable=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,139}$/.test(v)&&!v.includes('..')&&!v.includes('://')&&!/(^|[.:/])(__proto__|constructor|prototype)($|[.:/])/.test(v);
const integer=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const bool=v=>typeof v==='boolean';
const iso=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const day=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&iso(v+'T00:00:00.000Z');
const copy=v=>JSON.parse(JSON.stringify(v));
function canonical(v){
 if(Array.isArray(v))return v.map(canonical);
 if(plain(v))return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));
 return v;
}
const equal=(a,b)=>a===b||JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const unique=a=>new Set(a).size===a.length;
const prefix=(a,b)=>a.length<=b.length&&a.every((v,i)=>equal(v,b[i]));
const suffix=(a,b)=>a.length<=b.length&&a.every((v,i)=>equal(v,b[b.length-a.length+i]));

function structural(v,cap){
 let nodes=0,total=0;const ancestors=new Set();
 function visit(x,depth){
  ok(++nodes<=650000&&depth<=20,'structure_limit');
  if(typeof x==='string'){total+=bytes(x);ok(total<=cap,'module_too_large');return}
  if(x===null||typeof x==='boolean')return;
  if(typeof x==='number'){ok(Number.isFinite(x));return}
  ok(Array.isArray(x)||plain(x));ok(!ancestors.has(x)&&!Object.getOwnPropertySymbols(x).length);ancestors.add(x);
  if(Array.isArray(x)){ok(Object.keys(x).length===x.length&&Object.getOwnPropertyNames(x).length===x.length+1&&x.length<=650000);
   for(let i=0;i<x.length;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok(d&&own(d,'value'));visit(d.value,depth+1)}
  }else{
   ok(Object.keys(x).length===Object.getOwnPropertyNames(x).length);
   for(const k of Object.keys(x)){ok(!['__proto__','constructor','prototype'].includes(k),'unknown_key');total+=bytes(k);ok(total<=cap,'module_too_large');const d=Object.getOwnPropertyDescriptor(x,k);ok(d&&own(d,'value'));visit(d.value,depth+1)}
  }
  ancestors.delete(x);
 }
 visit(v,0);const raw=JSON.stringify(v);ok(typeof raw==='string'&&bytes(raw)<=cap,'module_too_large');return JSON.parse(raw);
}
const stepSet=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(n=>integer(n,0,max-1))&&unique(a);
function knowledge(v){
 ok(exact(v,['bookmarks','milestones','last']),'unknown_key');
 ok(Array.isArray(v.bookmarks)&&v.bookmarks.length<=ids.size&&v.bookmarks.every(stable)&&unique(v.bookmarks)&&plain(v.milestones));
 ok(v.bookmarks.every(id=>ids.has(id))&&(v.last===null||stable(v.last)&&ids.has(v.last)),'content_mismatch');
 for(const [id,a] of Object.entries(v.milestones)){ok(stable(id)&&guideMap.has(id),'content_mismatch');ok(stepSet(a,guideMap.get(id)))}
}
function pathState(v){
 ok(plain(v));
 for(const [id,a] of Object.entries(v)){ok(stable(id)&&pathMap.has(id),'content_mismatch');ok(stepSet(a,pathMap.get(id)))}
}
function academics(v,academicIds){
 ok(academicIds instanceof Set&&academicIds.size>0,'validator_unavailable');
 ok(exact(v,['version','selected','topics']),'unknown_key');ok(v.version===1&&plain(v.topics),'schema_mismatch');
 ok(v.selected===null||stable(v.selected)&&academicIds.has(v.selected),'content_mismatch');
 for(const [id,r] of Object.entries(v.topics)){
  ok(stable(id)&&academicIds.has(id),'content_mismatch');ok(exact(r,['learnedAt','attempts']),'unknown_key');
  ok(integer(r.learnedAt,0,253402300799999)&&Array.isArray(r.attempts)&&r.attempts.length<=100000);
  for(const a of r.attempts){ok(exact(a,['kind','at','score','assisted','delayed','grading']),'unknown_key');
   ok(kinds.has(a.kind)&&integer(a.at,0,253402300799999)&&[0,.5,1].includes(a.score)&&bool(a.assisted)&&bool(a.delayed)&&['numeric','self'].includes(a.grading))}
 }
}
function games(v){
 ok(Array.isArray(v)&&v.length<=180);
 const keys=['schema','id','variant','mode','level','metric','value','eligible','date'];
 for(const r of v){
  // World Explorer saves a bounded edition label to distinguish historical
  // 87/195-country and typed-recall records. Preserve it exactly; legacy and
  // non-world rows omit it. No arbitrary additional fields or raw responses.
  const versioned=plain(r)&&r.id==='world'&&own(r,'contentVersion');
  ok(exact(r,versioned?[...keys,'contentVersion']:keys),'unknown_key');
  ok(gameRecord(r)&&(!versioned||typeof r.contentVersion==='string')&&iso(r.date)&&r.value<=1e9&&(r.metric!=='accuracy'||r.value<=100))
 }
}
function ear(v){
 ok(Array.isArray(v)&&v.length<=100);
 for(const r of v){ok(exact(r,['variant','level','mode','date','count','correct']),'unknown_key');
  ok(earVariants.some(x=>x.id===r.variant)&&earLevels.includes(r.level)&&earModes.includes(r.mode)&&day(r.date)&&integer(r.count,1,1000)&&integer(r.correct,0,r.count))}
}
function strategy(v){
 ok(Array.isArray(v)&&v.length<=100);
 for(const r of v){ok(exact(r,['dataset','variant','mode','level','date','count','correct']),'unknown_key');
  ok(r.dataset===STRATEGY_DATASET&&strategyVariants.some(x=>x.id===r.variant)&&strategyModes.includes(r.mode)&&strategyLevels.includes(r.level)&&day(r.date)&&integer(r.count,1,1000)&&integer(r.correct,0,r.count))}
}
function recall(v,scheduler){
 ok(scheduler,'validator_unavailable');
 ok(JSON.stringify(v).length<=RECALL_MAX,'module_too_large');
 ok(exact(v,['format','model','settings','decks','cards','logs'])&&exact(v.settings,['newLimit']),'unknown_key');
 ok(v.format==='uc-recall-backup-v1'&&v.model==='FSRS-6'&&Array.isArray(v.decks)&&Array.isArray(v.cards)&&Array.isArray(v.logs),'schema_mismatch');
 for(const d of v.decks)ok(exact(d,['id','title','description','kind','archived']),'unknown_key');
 const cardFields=['id','deckId','front','back','mediaFront','mediaBack','altFront','altBack','mask','links','tags','createdAt','archived','schedule'];
 const rectangle=r=>exact(r,['x','y','w','h']);
 for(const c of v.cards){
  const legacy=plain(c)&&!own(c,'occlusionGroup');
  ok(exact(c,legacy?cardFields:[...cardFields,'occlusionGroup']),'unknown_key');
  ok(c.mask===null||rectangle(c.mask),'unknown_key');
  // Explicit backward-compatibility default: v1 cards before grouped occlusion
  // had no field. Nothing else is added/removed or normalized.
  if(legacy)c.occlusionGroup=null;
  if(c.occlusionGroup!==null){
   const g=c.occlusionGroup;
   ok(exact(g,['id','count','index','mode','context']),'unknown_key');
   ok(Array.isArray(g.context)&&g.context.every(rectangle),'unknown_key');
  }
  ok(plain(c.links)&&Object.keys(c.links).every(k=>['article','guide','topic'].includes(k)),'unknown_key');
  ok(exact(c.schedule,['state','scheduleStatus','cardId','dueAt','lastReviewAt','stability','difficulty','reps','lapses','scheduledDays','learningStep']),'unknown_key');
 }
 for(const l of v.logs)ok(exact(l,['id','cardId','rating','reviewTime','previousState','previousReview','dueAt']),'unknown_key');
 let validated;try{validated=validateRecall(copy(v),scheduler)}catch{throw new BackupError('recall_invalid')}
 // Beyond the explicit legacy null-group default, do not normalize, drop fields, truncate tags or change card text.
 ok(equal(validated,v),'recall_normalization_required');
 ok(JSON.stringify(validated).length<=RECALL_MAX,'module_too_large');return validated;
}
export function createRegistry({academicIds=[],scheduler=null}={}){
 const list=academicIds instanceof Set?new Set(academicIds):new Set(academicIds);
 return Object.freeze({validate(id,input){
  const m=byId.get(id);ok(m,'unknown_module');const v=structural(input,m.cap);
  if(id==='knowledge')knowledge(v);else if(id==='paths')pathState(v);else if(id==='academics')academics(v,list);
  else if(id==='games')games(v);else if(id==='ear')ear(v);else if(id==='strategy')strategy(v);else if(id==='recall')return recall(v,scheduler);
  return v;
 },scheduler});
}
const countText=(n,noun,plural=noun+'s')=>n+' '+(n===1?noun:plural);
export function summary(id,v){
 if(v===null)return {count:0,text:'No saved record'};
 if(id==='knowledge'){const n=Object.values(v.milestones).reduce((a,r)=>a+r.length,0);return {count:v.bookmarks.length+n,text:countText(v.bookmarks.length,'bookmark')+' · '+countText(n,'milestone')}}
 if(id==='paths'){const n=Object.values(v).reduce((a,r)=>a+r.length,0);return {count:n,text:countText(Object.keys(v).length,'path')+' · '+countText(n,'logged step')}}
 if(id==='academics'){const n=Object.values(v.topics).reduce((a,r)=>a+r.attempts.length,0);return {count:n,text:countText(Object.keys(v.topics).length,'topic')+' · '+countText(n,'attempt')}}
 if(id==='games')return {count:v.length,text:countText(v.length,'practice result')};
 if(id==='ear')return {count:v.length,text:countText(v.length,'ear-training session')};
 if(id==='strategy')return {count:v.length,text:countText(v.length,'strategy session')};
 if(id==='recall'){const media=v.cards.reduce((n,c)=>n+Number(!!c.mediaFront)+Number(!!c.mediaBack),0);return {count:v.cards.length,text:countText(v.decks.length,'deck')+' · '+countText(v.cards.length,'card')+' · '+countText(v.logs.length,'review')+(media?' · '+countText(media,'attachment'):'')}}
 throw new BackupError('unknown_module');
}
export function readLocal(registry,storage,id){
 const m=byId.get(id);ok(m,'unknown_module');let raw;
 try{raw=storage.getItem(m.key)}catch{return {id,status:'unavailable',raw:null,data:null,code:'storage_unavailable'}}
 if(raw===null)return {id,status:'missing',raw:null,data:null,summary:summary(id,null)};
 try{
  ok(typeof raw==='string'&&bytes(raw)<=m.cap,'module_too_large');
  const data=registry.validate(id,JSON.parse(raw));
  return {id,status:'ready',raw,data,summary:summary(id,data)};
 }catch(e){return {id,status:'invalid',raw,data:null,code:e instanceof BackupError?e.code:'invalid_json'}}
}
export function scanLocal(registry,storage){return MODULES.map(m=>readLocal(registry,storage,m.id))}

function entry(id,present,data){return {id,schema:byId.get(id).schema,present,data:present?data:null}}
function validateManifest(registry,v){
 ok(exact(v,['format','version','kind','createdAt','modules']),'unknown_manifest_key');
 ok(v.format===FORMAT&&v.version===1&&['backup','rollback'].includes(v.kind)&&iso(v.createdAt),'manifest_version');
 ok(Array.isArray(v.modules)&&v.modules.length>0&&v.modules.length<=MODULES.length,'manifest_modules');
 const seen=new Set(),entries=[];
 for(const item of v.modules){
  ok(exact(item,['id','schema','present','data']),'unknown_manifest_key');
  const m=byId.get(item.id);ok(m,'unknown_module');ok(!seen.has(item.id),'duplicate_module');seen.add(item.id);
  ok(item.schema===m.schema&&bool(item.present),'schema_mismatch');
  if(!item.present){ok(v.kind==='rollback'&&item.data===null,'unexpected_absence');entries.push(entry(item.id,false,null));continue}
  try{entries.push(entry(item.id,true,registry.validate(item.id,item.data)))}catch(e){const err=new BackupError(e instanceof BackupError?e.code:'invalid_module');err.moduleId=item.id;throw err;}
 }
 return {format:FORMAT,version:1,kind:v.kind,createdAt:v.createdAt,modules:entries};
}
export function parseBackup(registry,raw){
 ok(typeof raw==='string'&&bytes(raw)<=MAX_FILE_BYTES,'file_too_large');let v;
 try{v=JSON.parse(raw)}catch{throw new BackupError('invalid_json')}
 return validateManifest(registry,v);
}
function stringifyManifest(registry,v){
 const normalized=validateManifest(registry,v),text=JSON.stringify(normalized);ok(bytes(text)<=MAX_FILE_BYTES,'file_too_large');return text;
}
export function buildBackup(registry,states,selectedIds,{now=new Date()}={}){
 ok(Array.isArray(selectedIds)&&selectedIds.length>0&&unique(selectedIds),'select_modules');
 const map=new Map(states.map(s=>[s.id,s]));
 const entries=selectedIds.map(id=>{ok(byId.has(id),'unknown_module');const s=map.get(id);ok(s?.status==='ready','module_not_ready');return entry(id,true,s.data)});
 return stringifyManifest(registry,{format:FORMAT,version:1,kind:'backup',createdAt:now.toISOString(),modules:entries});
}

function union(a,b){return [...new Set([...a,...b])]}
function mergeMaps(a,b){const out=copy(a);for(const [k,v] of Object.entries(b))out[k]=union(out[k]||[],v);return out}
function mergeLearning(id,local,incoming,registry){
 if(equal(local,incoming))return {data:local,note:'Already identical.'};
 if(id==='knowledge')return {data:{bookmarks:union(local.bookmarks,incoming.bookmarks),milestones:mergeMaps(local.milestones,incoming.milestones),last:local.last},note:'Add bookmarks and milestone check-ins; keep local last-opened entry.'};
 if(id==='paths')return {data:mergeMaps(local,incoming),note:'Add completed steps; keep every local step. Previously unchecked steps may be added from this backup.'};
 if(id==='academics'){
  const out=copy(local);let conflicts=0,added=0;
  for(const [id,r] of Object.entries(incoming.topics)){
   const existing=out.topics[id];
   if(!existing){out.topics[id]=copy(r);added++;continue}
   if(equal(existing,r))continue;
   if(existing.learnedAt===r.learnedAt&&prefix(existing.attempts,r.attempts)){out.topics[id]=copy(r);added++;continue}
   if(existing.learnedAt===r.learnedAt&&prefix(r.attempts,existing.attempts))continue;
   conflicts++;
  }
  return {data:out,note:countText(added,'topic history','topic histories')+' added/extended; '+countText(conflicts,'divergent history','divergent histories')+' kept local (do not combine uncertain attempts).',conflicts};
 }
 if(id==='games'||id==='ear'||id==='strategy'){
  const extendsFrom=id==='games'?prefix:suffix;
  if(extendsFrom(local,incoming))return {data:incoming,note:'Backup is an exact extension of local history.'};
  if(extendsFrom(incoming,local))return {data:local,note:'Local history already includes the backup.'};
  return {data:local,note:'Histories differ without immutable event IDs; preserve local history, choose explicit replacement only if intended.',conflicts:1};
 }
 if(id==='recall'){
  let r;try{r=mergeRecall(copy(local),copy(incoming),registry.scheduler)}catch{return {data:local,note:'Recall rejected the merge (conflicting card or review history); local library kept. Use Recall’s own validated import or explicit replacement.',conflicts:1}}
  return {data:r.state,note:countText(r.added,'card')+' added · '+countText(r.restored,'untouched schedule')+' restored · '+countText(r.skipped,'divergent reviewed card')+' kept local.',conflicts:r.skipped};
 }
 throw new BackupError('unknown_module');
}
export function inspectImport(registry,storage,manifest){
 const safe=validateManifest(registry,manifest);
 return safe.modules.map(m=>{
  const local=readLocal(registry,storage,m.id);
  const options=['keep'];let merge=null;
  if(local.status==='missing'&&m.present)options.push('restore');
  if(local.status==='ready'&&m.present){
   if(!equal(local.data,m.data)){
    merge=mergeLearning(m.id,local.data,m.data,registry);
    if(!equal(merge.data,local.data)){try{merge.data=registry.validate(m.id,merge.data);options.push('merge')}catch{merge={data:local.data,note:'Merged data exceeds the module limit; local history kept.',conflicts:1}}}
    options.push('replace');
   }
  }
  if(local.status==='ready'&&!m.present&&safe.kind==='rollback')options.push('clear');
  return {id:m.id,localStatus:local.status,localSummary:local.summary||null,localCode:local.code||null,incomingSummary:summary(m.id,m.present?m.data:null),incomingPresent:m.present,options,mergeNote:merge?.note||null};
 });
}
const privatePlans=new WeakMap();
export function prepareRestore(registry,storage,manifest,choices,{now=new Date()}={}){
 const safe=validateManifest(registry,manifest);
 ok(plain(choices)&&Object.keys(choices).every(k=>safe.modules.some(m=>m.id===k)),'unknown_module');
 const operations=[],rollbackEntries=[],changes=[];
 for(const incoming of safe.modules){
  const id=incoming.id,action=own(choices,id)?choices[id]:'keep';ok(['keep','restore','merge','replace','clear'].includes(action),'invalid_action');
  if(action==='keep')continue;
  const local=readLocal(registry,storage,id);
  ok(local.status==='ready'||local.status==='missing','module_not_ready');
  let next,note;
  if(action==='restore'){ok(local.status==='missing'&&incoming.present,'stale_local');next=incoming.data;note='Restore missing module.'}
  else if(action==='replace'){ok(local.status==='ready'&&incoming.present,'invalid_action');next=incoming.data;note='Replace current module with the backup snapshot.'}
  else if(action==='clear'){ok(safe.kind==='rollback'&&!incoming.present&&local.status==='ready','invalid_action');next=null;note='Restore original absence: remove this local module key.'}
  else{ok(local.status==='ready'&&incoming.present,'invalid_action');const merge=mergeLearning(id,local.data,incoming.data,registry);next=merge.data;note=merge.note;}
  if(next!==null)next=registry.validate(id,next);
  if(equal(local.data,next))continue;
  const afterRaw=next===null?null:JSON.stringify(next),beforeRaw=local.raw;
  operations.push({id,key:byId.get(id).key,beforeRaw,afterRaw});
  rollbackEntries.push(entry(id,beforeRaw!==null,local.data));
  changes.push({id,action,before:local.summary,after:summary(id,next),note});
 }
 ok(operations.length>0,'no_changes');
 const rollback=stringifyManifest(registry,{format:FORMAT,version:1,kind:'rollback',createdAt:now.toISOString(),modules:rollbackEntries});
 const plan=Object.freeze({changes:Object.freeze(changes.map(Object.freeze)),rollback});
 privatePlans.set(plan,{storage,operations,used:false});
 return plan;
}
function rawRead(storage,key){const raw=storage.getItem(key);ok(raw===null||typeof raw==='string','storage_unavailable');return raw}
function rawWrite(storage,key,value){if(value===null)storage.removeItem(key);else storage.setItem(key,value)}
export function applyRestore(storage,plan,{confirmation,rollbackSaved=false}={}){
 const p=privatePlans.get(plan);ok(p&&!p.used&&p.storage===storage,'preview_required');
 ok(confirmation==='RESTORE'&&rollbackSaved===true,'confirmation_required');
 p.used=true;
 try{for(const op of p.operations)if(rawRead(storage,op.key)!==op.beforeRaw)return {status:'aborted',code:'stale_local',changed:[],rolledBack:[],unresolved:[]}}
 catch{return {status:'aborted',code:'storage_unavailable',changed:[],rolledBack:[],unresolved:[]}}
 const written=[],unresolved=new Set();let failure=null;
 for(const op of p.operations){
  try{
   if(rawRead(storage,op.key)!==op.beforeRaw){failure='stale_local';break}
   try{rawWrite(storage,op.key,op.afterRaw)}catch{failure='storage_write_failed'}
   let current;try{current=rawRead(storage,op.key)}catch{unresolved.add(op.id);failure='storage_verify_failed';break}
   if(current===op.afterRaw)written.push(op);
   else if(current!==op.beforeRaw){unresolved.add(op.id);failure='storage_verify_failed'}
   else if(!failure)failure='storage_verify_failed';
   if(failure)break;
  }catch{failure='storage_write_failed';break}
 }
 if(!failure){
  for(const op of written){try{if(rawRead(storage,op.key)!==op.afterRaw){failure='stale_local_after_write';unresolved.add(op.id)}}catch{failure='storage_verify_failed';unresolved.add(op.id)}}
  if(!failure)return {status:'restored',changed:written.map(o=>o.id),rolledBack:[],unresolved:[]};
 }
 const rolledBack=[];
 for(const op of [...written].reverse()){
  try{
   const current=rawRead(storage,op.key);
   if(current===op.beforeRaw){rolledBack.push(op.id);continue}
   if(current!==op.afterRaw){unresolved.add(op.id);continue}
   rawWrite(storage,op.key,op.beforeRaw);
   if(rawRead(storage,op.key)===op.beforeRaw)rolledBack.push(op.id);else unresolved.add(op.id);
  }catch{unresolved.add(op.id)}
 }
 return {status:unresolved.size?'partial':written.length?'rolled_back':'aborted',code:failure,changed:written.map(o=>o.id),rolledBack,unresolved:[...unresolved]};
}
