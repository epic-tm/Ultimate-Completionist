/*
 * UNWIRED REFERENCE ADAPTER. No browser storage, endpoint, credentials, timers,
 * guest import or automatic uploads. Feature gate defaults false.
 * storage.get(key) -> raw string/null, storage.cas(key, expectedRaw, nextRaw)
 * MUST be atomic (e.g. IndexedDB transaction); plain localStorage is not CAS.
 * transport.identity/read/write are injected, bound to the existing auth session.
 */
export const LEARNING_SYNC_FORMAT='uc-learning-client-export-v1';
export const LEARNING_NAMESPACES=Object.freeze({knowledge:262144,paths:131072,academics:2097152,recall:4194304,minigames:131072});
export const LEARNING_STORAGE_PREFIX='uc-learning-sync-client-v1:';
const MAX=Number.MAX_SAFE_INTEGER;
const uidOK=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const revOK=v=>Number.isSafeInteger(v)&&v>=0;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const exact=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const stampOK=v=>typeof v==='string'&&v.length<=80&&Number.isFinite(Date.parse(v));
const bytes=v=>new TextEncoder().encode(v).length;
// Fail closed before transport for the exact v1 minigame wire surface.
// The injected content validator is still mandatory. The SQL validator repeats
// these checks independently; this helper does not establish trusted scores.
const baseVariants=Object.freeze({
 world:['Flags','Capitals','Map','Location markers','Country clues','Subdivisions','Geographic knowledge','Capital recall'],
 memory:['Digits','Playing cards','Visual patterns','Names & faces','Sequence recall'],
 maths:['Arithmetic','Estimation','Algebra','Mixed','Calendar calculation','Proportions'],
 reflex:['Reaction time','Accuracy','Visual tracking','Coordination'],
 typing:['Speed','Accuracy','Endurance','Custom text'],
 knowledge:['Mixed','Science','Humanities','Computing & mathematics','Language & arts','Periodic table','Morse code','Article recall']
});
const gameModes=['practice','daily','unlimited'];
const gameKeys=['schema','id','variant','mode','level','metric','value','eligible','date'];
const historyKeys=['variant','level','mode','date','count','correct'];
const isoOK=v=>typeof v==='string'&&/^(19[7-9][0-9]|[2-9][0-9]{3})-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const dayOK=v=>typeof v==='string'&&v.length===10&&isoOK(v+'T00:00:00.000Z');
function validGameRecords(v){
 return Array.isArray(v)&&v.length<=180&&v.every(r=>{
  if(!plain(r)||typeof r.id!=='string'||typeof r.variant!=='string'||!Object.hasOwn(baseVariants,r.id)||!baseVariants[r.id].includes(r.variant))return false;
  const versioned=Object.hasOwn(r,'contentVersion');
  if(!exact(r,versioned?[...gameKeys,'contentVersion']:gameKeys)||r.schema!==1||!gameModes.includes(r.mode)||!['normal','challenge'].includes(r.level)
   ||!['score','ms','wpm','accuracy'].includes(r.metric)||!Number.isFinite(r.value)||r.value<0||r.value>1e9||(r.metric==='accuracy'&&r.value>100)||typeof r.eligible!=='boolean'||!isoOK(r.date))return false;
  if(r.id!=='world')return !versioned;
  if(r.variant==='Capital recall')return r.contentVersion==='world-195-capital-recall-v1';
  if(r.variant==='Location markers')return r.contentVersion==='world-195-v2';
  return !versioned||['world-87-v1','world-195-v2'].includes(r.contentVersion);
 });
}
function validTrainingHistory(v,strategy){
 const variants=strategy?['coordinates','square-colours','attack-map','mate-in-one','mate-in-two']:['pitch-direction','intervals','triads','pulse-groups'];
 return Array.isArray(v)&&v.length<=100&&v.every(r=>exact(r,strategy?[...historyKeys,'dataset']:historyKeys)&&(!strategy||r.dataset==='strategy-v1')
  &&variants.includes(r.variant)&&gameModes.includes(r.mode)&&['foundation','challenge'].includes(r.level)&&dayOK(r.date)
  &&Number.isInteger(r.count)&&r.count>=1&&r.count<=1000&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.count);
}
function validMinigames(v){
 if(Array.isArray(v))return validGameRecords(v);
 return plain(v)&&Object.hasOwn(v,'records')&&Object.keys(v).every(k=>['records','earHistory','strategyHistory'].includes(k))
  &&validGameRecords(v.records)&&(!Object.hasOwn(v,'earHistory')||validTrainingHistory(v.earHistory,false))
  &&(!Object.hasOwn(v,'strategyHistory')||validTrainingHistory(v.strategyHistory,true));
}
const result=(status,extra={})=>({status,...extra});
class Problem extends Error{constructor(code){super(code);this.code=code;}}
const fail=code=>{throw new Problem(code)};

// Copy only plain JSON, reject accessors/cycles/prototype keys/unbounded nesting,
// and avoid executing a custom toJSON. Module-specific validation is mandatory.
function safeJSON(value,cap){
 let nodes=0,roughBytes=0;const stack=new Set();
 function visit(v,depth){
  if(++nodes>350000||depth>20)fail('invalid_payload');
  if(typeof v==='string'){roughBytes+=bytes(v);if(roughBytes>cap)fail('payload_too_large');return v}
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='number'){if(!Number.isFinite(v))fail('invalid_payload');return v}
  if(!plain(v)&&!Array.isArray(v))fail('invalid_payload');
  if(stack.has(v)||Object.getOwnPropertySymbols(v).length)fail('invalid_payload');stack.add(v);
  let out;
  if(Array.isArray(v)){
   if(Object.keys(v).length!==v.length||Object.getOwnPropertyNames(v).length!==v.length+1||v.length>100000)fail('invalid_payload');
   out=[];for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));if(!d||!Object.hasOwn(d,'value'))fail('invalid_payload');out.push(visit(d.value,depth+1))}
  }else{
   if(Object.getOwnPropertyNames(v).length!==Object.keys(v).length)fail('invalid_payload');
   out={};for(const k of Object.keys(v).sort()){roughBytes+=bytes(k);if(roughBytes>cap)fail('payload_too_large');
    if(['__proto__','constructor','prototype'].includes(k))fail('invalid_payload');
    const d=Object.getOwnPropertyDescriptor(v,k);if(!d||!Object.hasOwn(d,'value'))fail('invalid_payload');
    Object.defineProperty(out,k,{value:visit(d.value,depth+1),enumerable:true,writable:true,configurable:true});
   }
  }
  stack.delete(v);return out;
 }
 const out=visit(value,0);if(!plain(out)&&!Array.isArray(out))fail('invalid_payload');
 if(bytes(JSON.stringify(out))>cap)fail('payload_too_large');
 return out;
}
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b); // validated keys are canonical sorted
const clone=v=>v===null?null:JSON.parse(JSON.stringify(v));
const conflictCodes=new Set(['pending_conflict','pending_uncertain','unbased_local','remote_changed','remote_revision_regressed','remote_diverged','stale_revision','mutation_reuse']);
const required=['format','owner','namespace','schemaVersion','generation','baseRevision','observedRevision','remoteUpdatedAt','local','dirty','pending','conflict'];
function empty(owner,namespace){return {format:1,owner,namespace,schemaVersion:1,generation:0,baseRevision:null,observedRevision:null,remoteUpdatedAt:null,local:null,dirty:false,pending:null,conflict:null}}
const pendingMeta=p=>p?{mutationId:p.mutationId,expectedRevision:p.expectedRevision,blocked:p.blocked}:null;
const snapshot=s=>({namespace:s.namespace,schemaVersion:1,generation:s.generation,baseRevision:s.baseRevision,observedRevision:s.observedRevision,remoteUpdatedAt:s.remoteUpdatedAt,local:clone(s.local),dirty:s.dirty,pending:pendingMeta(s.pending),conflict:clone(s.conflict)});

export function createPrivateLearningSync({releaseEnabled=false,storage,transport,validators={},nonce=()=>globalThis.crypto.randomUUID()}={}){
 let active=null,epoch=0;
 const inflight=new Map(),previews=new Map();
 function logout(){active=null;epoch++;for(const c of inflight.values())c.abort();inflight.clear();previews.clear();return result('disabled')}
 function current(scope){if(active!==scope||scope.epoch!==epoch)fail('scope_changed')}
 async function verify(scope){
  current(scope);let i;
  try{i=await transport.identity()}catch{fail('identity_unavailable')}
  current(scope);
  if(!i||i.confirmed!==true||!uidOK(i.uid)||i.uid.toLowerCase()!==scope.owner){logout();fail('scope_changed')}
 }
 function nsCheck(ns){if(typeof ns!=='string'||!Object.hasOwn(LEARNING_NAMESPACES,ns)||typeof validators[ns]!=='function')fail('unknown_or_unsupported_namespace')}
 function validated(ns,payload){
  nsCheck(ns);const v=safeJSON(payload,LEARNING_NAMESPACES[ns]);
  // Legacy text cards omit occlusionGroup; current text cards emit JSON null. No non-null group can cross this boundary, even with a permissive module validator.
  if(ns==='recall'&&Array.isArray(v.cards)&&v.cards.some(c=>c?.mediaFront!==null||c?.mediaBack!==null||c?.mask!==null||(Object.hasOwn(c,'occlusionGroup')&&c.occlusionGroup!==null)))fail('recall_media_local_only');
  if(ns==='minigames'&&!validMinigames(v))fail('invalid_payload');
  let ok;try{ok=validators[ns](clone(v))}catch{fail('invalid_payload')}
  if(ok!==true)fail('invalid_payload');return v;
 }
 function token(){const id=nonce();if(!uidOK(id))fail('nonce_unavailable');return id.toLowerCase()}
 const key=(scope,ns)=>LEARNING_STORAGE_PREFIX+scope.owner+':'+ns;
 function decode(raw,scope,ns){
  if(raw===null||raw===undefined)return empty(scope.owner,ns);
  if(typeof raw!=='string'||bytes(raw)>LEARNING_NAMESPACES[ns]*2+16384)fail('storage_corrupt');
  let s;try{s=JSON.parse(raw)}catch{fail('storage_corrupt')}
  if(!exact(s,required)||s.format!==1||s.owner!==scope.owner||s.namespace!==ns||s.schemaVersion!==1||!revOK(s.generation)
    ||!(s.baseRevision===null||revOK(s.baseRevision))||!(s.observedRevision===null||revOK(s.observedRevision))
    ||!(s.remoteUpdatedAt===null||stampOK(s.remoteUpdatedAt))||typeof s.dirty!=='boolean'||(s.local===null&&s.dirty)||(s.local!==null&&!s.dirty&&(s.baseRevision===null||s.baseRevision===0))||(s.local===null&&s.baseRevision>0))fail('storage_corrupt');
  try{if(s.local!==null)s.local=validated(ns,s.local);
   if(s.pending!==null){
    const p=s.pending;
    if(s.local===null||!exact(p,['mutationId','expectedRevision','payload','blocked'])||!uidOK(p.mutationId)||!revOK(p.expectedRevision)
      ||p.expectedRevision>=MAX||p.expectedRevision!==s.baseRevision||typeof p.blocked!=='boolean')fail('storage_corrupt');
    p.payload=validated(ns,p.payload);
   }
   if(s.conflict!==null){const c=s.conflict;if(!exact(c,['code','revision','updatedAt'])||!conflictCodes.has(c.code)||!revOK(c.revision)||!(c.updatedAt===null||stampOK(c.updatedAt)))fail('storage_corrupt')}
  }catch{fail('storage_corrupt')}
  return s;
 }
 async function load(scope,ns){
  current(scope);let raw;try{raw=await storage.get(key(scope,ns))}catch{fail('storage_error')}current(scope);
  return {raw:raw??null,state:decode(raw,scope,ns)};
 }
 // Each transform rechecks its preconditions against a fresh atomic read.
 async function mutate(scope,ns,transform){
  for(let i=0;i<5;i++){
   const {raw,state}=await load(scope,ns);
   const {next=state,value}=transform(state);
   if(next===state)return {state,value};
   current(scope);let success;try{success=await storage.cas(key(scope,ns),raw,JSON.stringify(next))}catch{fail('storage_error')}
   current(scope);if(success===true)return {state:next,value};
  }
  fail('local_cas_conflict');
 }
 function changed(s,payload){if(same(s.local,payload))return s;if(s.generation>=MAX)fail('local_generation_limit');return {...s,local:payload,generation:s.generation+1}}
 async function operate(ns,fn,network=false){
  if(!active)return result('disabled');
  const scope=active;let busyKey,controller;
  try{
   nsCheck(ns);await verify(scope);
   if(network){busyKey=scope.epoch+':'+ns;if(inflight.has(busyKey)){busyKey=null;fail('busy')}controller=new AbortController();inflight.set(busyKey,controller)}
   const out=await fn(scope,controller?.signal);await verify(scope);return out;
  }catch(e){return result(e instanceof Problem?e.code:'operation_failed')}
  finally{if(busyKey&&inflight.get(busyKey)===controller)inflight.delete(busyKey)}
 }
 async function enable({ownerId,consent=false}={}){
  logout();const ticket=epoch;
  if(releaseEnabled!==true)return result('disabled');
  if(consent!==true||!uidOK(ownerId))return result('explicit_owner_consent_required');
  if(!storage||typeof storage.get!=='function'||typeof storage.cas!=='function'||!transport||!['identity','read','write'].every(k=>typeof transport[k]==='function'))return result('adapter_unavailable');
  let i;try{i=await transport.identity()}catch{return result('identity_unavailable')}
  if(ticket!==epoch)return result('scope_changed');
  if(!i||i.confirmed!==true||!uidOK(i.uid)||i.uid.toLowerCase()!==ownerId.toLowerCase())return result('confirmed_owner_required');
  active=Object.freeze({owner:ownerId.toLowerCase(),epoch:ticket});return result('enabled');
 }
 const inspect=ns=>operate(ns,async scope=>result('ok',{...snapshot((await load(scope,ns)).state)}));
 const setLocal=(ns,payload)=>operate(ns,async scope=>{
  const v=validated(ns,payload);
  const {state}=await mutate(scope,ns,s=>same(s.local,v)?{}:{next:{...changed(s,v),dirty:true}});
  return result('ok',{...snapshot(state)});
 });
 function remoteResponse(ns,r){
  if(!plain(r)||r.namespace!==ns||r.schemaVersion!==1||!revOK(r.revision))fail('invalid_remote_response');
  if(r.status==='empty'&&r.revision===0&&r.payload===null&&r.updatedAt===null)return {revision:0,payload:null,updatedAt:null};
  if(r.status!=='ok'||r.revision===0||!stampOK(r.updatedAt))fail('invalid_remote_response');
  try{return {revision:r.revision,payload:validated(ns,r.payload),updatedAt:r.updatedAt}}catch{fail('invalid_remote_payload')}
 }
 const pack=(owner,namespace,payload)=>payload===null?null:JSON.stringify({format:LEARNING_SYNC_FORMAT,owner,namespace,schemaVersion:1,payload});
 const backup=s=>pack(s.owner,s.namespace,s.local);
 function remember(scope,ns,type,s,data){
  const id=token();
  previews.set(ns,{id,scope,type,generation:s.generation,baseRevision:s.baseRevision,observedRevision:s.observedRevision,remoteUpdatedAt:s.remoteUpdatedAt,pendingId:s.pending?.mutationId||null,pendingBlocked:s.pending?.blocked||false,...data});
  return id;
 }
 function previewCurrent(scope,ns,id,type,s){
  const p=previews.get(ns);
  if(!p||p.id!==id||p.scope!==scope||p.type!==type)fail('preview_required');
  if(p.generation!==s.generation||p.baseRevision!==s.baseRevision||p.observedRevision!==s.observedRevision||p.remoteUpdatedAt!==s.remoteUpdatedAt||p.pendingId!==(s.pending?.mutationId||null)||p.pendingBlocked!==(s.pending?.blocked||false))fail('local_changed');
  return p;
 }
 const pull=ns=>operate(ns,async(scope,signal)=>{
  let raw;try{raw=await transport.read({ownerId:scope.owner,namespace:ns,signal})}catch{current(scope);return result('transport_error')}
  await verify(scope);
  const remote=remoteResponse(ns,raw);
  const {state,value}=await mutate(scope,ns,s=>{
   const meta={observedRevision:remote.revision,remoteUpdatedAt:remote.updatedAt};let code=null;
   if(s.pending)code=s.pending.blocked?'pending_conflict':'pending_uncertain';
   else if(s.dirty){
    if(s.baseRevision===null&&remote.revision===0)return {next:{...s,...meta,baseRevision:0,conflict:null},value:'ready'};
    if(s.baseRevision===remote.revision&&!s.conflict)return {next:{...s,...meta},value:'ready'};
    code=s.baseRevision===null?'unbased_local':'remote_changed';
   }else if(s.baseRevision!==null&&remote.revision<s.baseRevision)code='remote_revision_regressed';
   else if(s.baseRevision===remote.revision&&!same(s.local,remote.payload))code='remote_diverged';
   if(code)return {next:{...s,...meta,conflict:{code,revision:remote.revision,updatedAt:remote.updatedAt}},value:'conflict'};
   return {next:{...changed(s,remote.payload),...meta,baseRevision:remote.revision,dirty:false,pending:null,conflict:null},value:remote.revision===0?'empty':'ok'};
  });
  if(value==='conflict'){
   const previewToken=remember(scope,ns,'remote',state,{remote});
   return result('conflict',{...snapshot(state),previewToken,remote:clone(remote),localBackup:backup(state),remoteBackup:pack(scope.owner,ns,remote.payload)});
  }
  previews.delete(ns);return result(value,{...snapshot(state)});
 },true);

 function checkedWrite(ns,p,r){
  if(!plain(r)||r.namespace!==ns||!revOK(r.revision)||!(r.updatedAt===null||stampOK(r.updatedAt))||(r.revision>0&&r.updatedAt===null)||(r.revision===0&&r.updatedAt!==null))fail('invalid_remote_response');
  if(r.status==='ok'&&r.schemaVersion===1&&r.revision===p.expectedRevision+1&&typeof r.replayed==='boolean')return {status:'ok',revision:r.revision,updatedAt:r.updatedAt,replayed:r.replayed};
  if(r.status==='conflict'&&['stale_revision','mutation_reuse'].includes(r.code))return {status:'conflict',code:r.code,revision:r.revision,updatedAt:r.updatedAt};
  fail('invalid_remote_response');
 }
 const push=(ns,{confirmUpload=false}={})=>{
  if(!active)return Promise.resolve(result('disabled'));
  if(confirmUpload!==true)return Promise.resolve(result('explicit_upload_consent_required'));
  return operate(ns,async(scope,signal)=>{
   const {state,value}=await mutate(scope,ns,s=>{
    if(s.pending)return {value:s.pending.blocked?'conflict':'pending'};
    if(s.local===null||!s.dirty)return {value:'no_changes'};
    if(s.conflict||s.observedRevision!==null&&s.observedRevision!==s.baseRevision)return {value:'conflict'};
    if(s.baseRevision===null)return {value:'needs_pull'};
    if(s.baseRevision>=MAX)return {value:'revision_limit'};
    const pending={mutationId:token(),expectedRevision:s.baseRevision,payload:clone(s.local),blocked:false};
    return {next:{...s,pending},value:'pending'};
   });
   if(value!=='pending')return result(value,{...snapshot(state)});
   const p=state.pending;
   // Pending ID/payload MUST be persisted before the first network call.
   await verify(scope);let raw;
   try{raw=await transport.write({ownerId:scope.owner,namespace:ns,expectedRevision:p.expectedRevision,schemaVersion:1,payload:clone(p.payload),mutationId:p.mutationId,signal})}
   catch{current(scope);return result('transport_error',{pending:pendingMeta(p)})}
   await verify(scope);
   let response;try{response=checkedWrite(ns,p,raw)}catch(e){return result(e instanceof Problem?e.code:'invalid_remote_response',{pending:pendingMeta(p)})}
   const saved=await mutate(scope,ns,s=>{
    // Another tab may already have acknowledged the exact mutation. Never
    // overwrite a different pending write or a more recent local edit.
    if(!s.pending||s.pending.mutationId!==p.mutationId||s.pending.expectedRevision!==p.expectedRevision||!same(s.pending.payload,p.payload))
     return {value:'local_state_changed'};
    if(response.status==='ok')return {next:{...s,baseRevision:response.revision,observedRevision:response.revision,remoteUpdatedAt:response.updatedAt,
      dirty:!same(s.local,p.payload),pending:null,conflict:null},value:'ok'};
    return {next:{...s,observedRevision:response.revision,remoteUpdatedAt:response.updatedAt,pending:{...s.pending,blocked:true},
     conflict:{code:response.code,revision:response.revision,updatedAt:response.updatedAt}},value:'conflict'};
   });
   previews.delete(ns);
   return result(saved.value,{...snapshot(saved.state),mutationId:p.mutationId,expectedRevision:p.expectedRevision,remoteRevision:response.revision,...(response.status==='ok'?{replayed:response.replayed}:{code:response.code})});
  },true);
 };

 const exportLocal=ns=>operate(ns,async scope=>{
  const {state}=await load(scope,ns);const text=backup(state);return text===null?result('no_local_snapshot'):result('ok',{backup:text});
 });
 const dryRunImport=(ns,raw,{allowForeignOwner=false}={})=>operate(ns,async scope=>{
  if(typeof raw!=='string'||bytes(raw)>LEARNING_NAMESPACES[ns]+4096)fail('invalid_backup');
  let parsed;try{parsed=JSON.parse(raw)}catch{fail('invalid_backup')}
  if(!exact(parsed,['format','owner','namespace','schemaVersion','payload'])||parsed.format!==LEARNING_SYNC_FORMAT||parsed.namespace!==ns||parsed.schemaVersion!==1
    ||!(parsed.owner==='guest'||uidOK(parsed.owner)))fail('invalid_backup');
  const foreign=parsed.owner.toLowerCase()!==scope.owner;
  if(foreign&&allowForeignOwner!==true)return result('foreign_owner_confirmation_required');
  const payload=validated(ns,parsed.payload);const {state}=await load(scope,ns);
  if(state.pending||state.conflict)return result('resolve_sync_conflict_first',{...snapshot(state)});
  const previewToken=remember(scope,ns,'import',state,{payload,foreign,sourceOwner:parsed.owner});
  return result('preview',{previewToken,sourceOwner:parsed.owner,foreign,willReplace:state.local!==null&&!same(state.local,payload),localBackup:backup(state),incoming:clone(payload)});
 });
 const commitImport=(ns,{previewToken,confirmReplace=false,confirmForeignOwner=false,backupConfirmed=false}={})=>operate(ns,async scope=>{
  if(confirmReplace!==true)fail('explicit_import_consent_required');
  const {state}=await mutate(scope,ns,s=>{
   const p=previewCurrent(scope,ns,previewToken,'import',s);
   if(p.foreign&&confirmForeignOwner!==true)fail('foreign_owner_confirmation_required');
   if(s.pending||s.conflict)fail('resolve_sync_conflict_first');
   if(s.local!==null&&!same(s.local,p.payload)&&backupConfirmed!==true)fail('backup_confirmation_required');
   return same(s.local,p.payload)?{}:{next:{...changed(s,p.payload),dirty:true}};
  });
  previews.delete(ns);return result('ok',{...snapshot(state),uploaded:false});
 });
 const resolveConflict=(ns,{previewToken,strategy,manualPayload,confirmResolution=false,backupConfirmed=false}={})=>operate(ns,async scope=>{
  if(confirmResolution!==true||!['useRemote','keepLocal','manualMerged'].includes(strategy))fail('explicit_resolution_required');
  const merged=strategy==='manualMerged'?validated(ns,manualPayload):null;
  const {state}=await mutate(scope,ns,s=>{
   const p=previewCurrent(scope,ns,previewToken,'remote',s);
   const chosen=strategy==='useRemote'?p.remote.payload:strategy==='keepLocal'?s.local:merged;
   if(strategy==='keepLocal'&&chosen===null)fail('no_local_snapshot');
   if(backupConfirmed!==true&&((s.local!==null&&!same(s.local,chosen))||(p.remote.payload!==null&&!same(p.remote.payload,chosen))))fail('backup_confirmation_required');
   return {next:{...changed(s,chosen),baseRevision:p.remote.revision,observedRevision:p.remote.revision,remoteUpdatedAt:p.remote.updatedAt,
    dirty:!same(chosen,p.remote.payload),pending:null,conflict:null}};
  });
  previews.delete(ns);return result('ok',{...snapshot(state),uploaded:false});
 });
 return Object.freeze({enable,logout,disable:logout,inspect,setLocal,pull,push,exportLocal,dryRunImport,commitImport,resolveConflict});
}
