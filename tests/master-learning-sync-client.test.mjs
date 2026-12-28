import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateLearningSync,LEARNING_STORAGE_PREFIX,LEARNING_SYNC_FORMAT} from '../review/private-learning-client.mjs';
const a='00000000-0000-0000-0000-000000000001',b='00000000-0000-0000-0000-000000000002';
const time='2026-12-28T10:00:00.000Z';
const value=(n)=>({geography:[n]});
const copy=v=>JSON.parse(JSON.stringify(v));
let i=0;const nonce=()=>('10000000-0000-0000-0000-'+String(++i).padStart(12,'0'));
function store(){
 const data=new Map(),reads=[],writes=[];let refuse=false,throwCAS=false,failCount=0;
 return {data,reads,writes,get(k){reads.push(k);return data.get(k)??null},
  cas(k,old,next){writes.push(k);if(throwCAS)throw Error('private storage diagnostic must not leak');if(refuse||failCount-->0)return false;if((data.get(k)??null)!==old)return false;data.set(k,next);return true},
  setRefuse(v){refuse=v},setThrow(v){throwCAS=v},setFailCount(n){failCount=n}};
}
function mock(){
 let session={uid:a,confirmed:true},writeHook=null,readHook=null;
 const calls=[],records=new Map(),key=(uid,ns)=>uid+':'+ns;
 const api={
  identity:async()=>session?{...session}:null,
  async read({ownerId,namespace,signal}){const owner=session?.uid;if(owner!==ownerId)throw Error('owner-bound transport session changed');calls.push({kind:'read',owner,namespace});const r=records.get(key(owner,namespace));
   const response=r?{status:'ok',namespace,schemaVersion:1,revision:r.revision,payload:copy(r.payload),updatedAt:time}:{status:'empty',namespace,schemaVersion:1,revision:0,payload:null,updatedAt:null};
   return readHook?readHook(response,{owner,signal}):response;
  },
  async write(req){const owner=session?.uid;if(owner!==req.ownerId)throw Error('owner-bound transport session changed');calls.push({kind:'write',owner,...req,payload:copy(req.payload)});const k=key(owner,req.namespace),old=records.get(k);
   let response;
   if(old?.mutationId===req.mutationId){
    response=old.revision===req.expectedRevision+1&&JSON.stringify(old.payload)===JSON.stringify(req.payload)?{status:'ok',namespace:req.namespace,schemaVersion:1,revision:old.revision,updatedAt:time,replayed:true}:{status:'conflict',code:'mutation_reuse',namespace:req.namespace,revision:old.revision,updatedAt:time};
   }else if((old?.revision||0)!==req.expectedRevision)response={status:'conflict',code:'stale_revision',namespace:req.namespace,revision:old?.revision||0,updatedAt:old?time:null};
   else{const revision=req.expectedRevision+1;records.set(k,{revision,payload:copy(req.payload),mutationId:req.mutationId});response={status:'ok',namespace:req.namespace,schemaVersion:1,revision,updatedAt:time,replayed:false}}
   return writeHook?writeHook(response,{owner,req}):response;
  }
 };
 return{api,calls,records,setIdentity(uid,confirmed=true){session=uid?{uid,confirmed}:null},onWrite(fn){writeHook=fn},onRead(fn){readHook=fn}};
}
const validators={
 paths:v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(x=>Array.isArray(x)&&x.every(i=>Number.isInteger(i)&&i>=0&&i<6)&&new Set(x).size===x.length),
 recall:v=>v&&Array.isArray(v.cards),
 knowledge:v=>v&&Array.isArray(v.bookmarks)&&v.milestones&&Object.hasOwn(v,'last'),
 academics:v=>v?.version===1&&v.topics&&Object.hasOwn(v,'selected'),
 minigames:v=>Array.isArray(v)||v&&Array.isArray(v.records)&&(v.earHistory===undefined||Array.isArray(v.earHistory))
};
const build=(s,t,releaseEnabled=true)=>createPrivateLearningSync({releaseEnabled,storage:s,transport:t.api,validators,nonce});
const enable=(sync,ownerId=a)=>sync.enable({ownerId,consent:true});
const push=(sync,ns='paths')=>sync.push(ns,{confirmUpload:true});
function defer(){let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return {promise,resolve,reject}}
async function localReady(sync,payload=value(0)){assert.equal((await enable(sync)).status,'enabled');assert.equal((await sync.setLocal('paths',payload)).status,'ok');assert.equal((await sync.pull('paths')).status,'ready')}
function backupOwner(owner,ns,payload){return JSON.stringify({format:LEARNING_SYNC_FORMAT,owner,namespace:ns,schemaVersion:1,payload})}

test('disabled by default, explicit confirmed owner/consent, no guest reads and no automatic upload',async()=>{
 const s=store(),t=mock();s.data.set('uc.master.trails.v1',JSON.stringify({guest:[5]}));
 const disabled=build(s,t,false);
 assert.equal((await enable(disabled)).status,'disabled');assert.equal((await push(disabled)).status,'disabled');assert.equal((await disabled.pull('paths')).status,'disabled');assert.deepEqual(s.reads,[]);assert.deepEqual(t.calls,[]);
 const sync=build(s,t);
 assert.equal((await sync.enable({ownerId:a,consent:false})).status,'explicit_owner_consent_required');
 assert.equal((await enable(sync,b)).status,'confirmed_owner_required');t.setIdentity(a,false);
 assert.equal((await enable(sync)).status,'confirmed_owner_required');t.setIdentity(a,true);
 assert.equal((await enable(sync)).status,'enabled');assert.deepEqual(s.reads,[]);assert.deepEqual(t.calls,[]);
 assert.equal((await sync.setLocal('paths',value(0))).status,'ok');assert.equal(t.calls.length,0);
 assert.equal((await sync.push('paths')).status,'explicit_upload_consent_required');
 assert.equal((await push(sync)).status,'needs_pull');assert.equal(t.calls.length,0);
 assert.equal((await sync.pull('paths')).status,'ready');assert.equal(t.calls.filter(c=>c.kind==='write').length,0);
 const saved=await push(sync);assert.equal(saved.status,'ok');assert.equal(saved.baseRevision,1);assert.equal(saved.dirty,false);
 assert.equal((await push(sync)).status,'no_changes');assert.deepEqual(JSON.parse(s.data.get('uc.master.trails.v1')),{guest:[5]});
 assert.ok(s.reads.every(k=>k===LEARNING_STORAGE_PREFIX+a+':paths'));assert.equal(t.calls.filter(c=>c.kind==='write').length,1);
});

test('two devices stale revision preserves local and remote until explicit reviewed resolution',async()=>{
 const t=mock(),s1=store(),s2=store(),x=build(s1,t),y=build(s2,t);
 await localReady(x,value(0));assert.equal((await push(x)).baseRevision,1);
 await enable(y);assert.equal((await y.pull('paths')).status,'ok');assert.deepEqual((await y.inspect('paths')).local,value(0));
 await y.setLocal('paths',value(1));await x.setLocal('paths',value(2));assert.equal((await push(x)).baseRevision,2);
 const stale=await push(y);assert.equal(stale.status,'conflict');assert.equal(stale.code,'stale_revision');assert.equal(stale.remoteRevision,2);assert.equal(stale.baseRevision,1);
 assert.deepEqual(stale.local,value(1));assert.equal(stale.pending.blocked,true);
 assert.equal((await push(y)).status,'conflict');assert.deepEqual(t.records.get(a+':paths').payload,value(2));
 const preview=await y.pull('paths');assert.equal(preview.status,'conflict');assert.deepEqual(preview.local,value(1));assert.deepEqual(preview.remote.payload,value(2));assert.ok(preview.localBackup&&preview.remoteBackup);
 assert.equal((await y.resolveConflict('paths',{previewToken:preview.previewToken,strategy:'keepLocal',confirmResolution:true})).status,'backup_confirmation_required');
 const rebased=await y.resolveConflict('paths',{previewToken:preview.previewToken,strategy:'keepLocal',confirmResolution:true,backupConfirmed:true});
 assert.equal(rebased.status,'ok');assert.equal(rebased.uploaded,false);assert.equal(rebased.baseRevision,2);assert.deepEqual(rebased.local,value(1));
 assert.deepEqual(t.records.get(a+':paths').payload,value(2));
 assert.equal((await push(y)).baseRevision,3);assert.deepEqual(t.records.get(a+':paths').payload,value(1));
});

test('ambiguous commit retry uses exact same mutation/payload, preserves edits made during uncertainty',async()=>{
 const t=mock(),s=store(),sync=build(s,t);
 await localReady(sync,value(0));let first=true;t.onWrite(()=>{if(first){first=false;throw Error('sensitive network error');}return undefined});
 // Server accepted write before simulated response error.
 const uncertain=await push(sync);assert.equal(uncertain.status,'transport_error');assert.ok(uncertain.pending.mutationId);
 await sync.setLocal('paths',value(5));
 t.onWrite(null);
 const replay=await push(sync);assert.equal(replay.status,'ok');assert.equal(replay.replayed,true);assert.equal(replay.mutationId,uncertain.pending.mutationId);assert.deepEqual(replay.local,value(5));assert.equal(replay.dirty,true);assert.equal(replay.baseRevision,1);
 const firstWrites=t.calls.filter(c=>c.kind==='write');assert.equal(firstWrites.length,2);assert.equal(firstWrites[0].mutationId,firstWrites[1].mutationId);assert.deepEqual(firstWrites[0].payload,firstWrites[1].payload);assert.deepEqual(firstWrites[1].payload,value(0));
 const next=await push(sync);assert.equal(next.baseRevision,2);assert.equal(next.dirty,false);assert.notEqual(next.mutationId,uncertain.pending.mutationId);assert.deepEqual(t.records.get(a+':paths').payload,value(5));
});

test('in-flight local edit survives ack, duplicate same-adapter push is busy, CAS failures do not upload',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await localReady(sync);
 s.setThrow(true);assert.equal((await push(sync)).status,'storage_error');assert.equal(t.calls.filter(c=>c.kind==='write').length,0);
 s.setThrow(false);s.setRefuse(true);assert.equal((await push(sync)).status,'local_cas_conflict');assert.equal(t.calls.filter(c=>c.kind==='write').length,0);
 s.setRefuse(false);s.setFailCount(1);const started=defer(),release=defer();t.onWrite(async r=>{started.resolve();await release.promise;return r});
 const request=push(sync);await started.promise;assert.equal((await push(sync)).status,'busy');await sync.setLocal('paths',value(3));release.resolve();
 const ack=await request;assert.equal(ack.status,'ok');assert.equal(ack.baseRevision,1);assert.equal(ack.dirty,true);assert.deepEqual(ack.local,value(3));assert.deepEqual(t.records.get(a+':paths').payload,value(0));
});

test('sign-out/account switch aborts old request and never surfaces or copies old account data',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await localReady(sync,value(2));
 const started=defer(),release=defer();let aborted=false;t.onWrite(async(r,{req})=>{req.signal.addEventListener('abort',()=>{aborted=true});started.resolve();await release.promise;return r});
 const pending=push(sync);await started.promise;sync.logout();assert.equal(aborted,true);t.setIdentity(b);await enable(sync,b);
 assert.equal((await sync.inspect('paths')).local,null);await sync.setLocal('paths',value(4));release.resolve();
 const old=await pending;assert.equal(old.status,'scope_changed');assert.equal(Object.hasOwn(old,'local'),false);assert.equal(Object.hasOwn(old,'mutationId'),false);
 assert.deepEqual((await sync.inspect('paths')).local,value(4));assert.equal(t.records.has(b+':paths'),false);
 sync.logout();t.setIdentity(a);t.onWrite(null);await enable(sync,a);const oldState=await sync.inspect('paths');assert.ok(oldState.pending);assert.deepEqual(oldState.local,value(2));assert.equal((await push(sync)).replayed,true);
 assert.ok(s.data.has(LEARNING_STORAGE_PREFIX+a+':paths'));assert.ok(s.data.has(LEARNING_STORAGE_PREFIX+b+':paths'));
});

test('external identity change or stale pull does not return previous owner snapshot',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await localReady(sync);await push(sync);
 const start=defer(),release=defer();t.onRead(async r=>{start.resolve();await release.promise;return r});
 const old=sync.pull('paths');await start.promise;t.setIdentity(b);release.resolve();
 assert.deepEqual(await old,{status:'scope_changed'});assert.equal((await sync.inspect('paths')).status,'disabled');
 await enable(sync,b);assert.equal((await sync.inspect('paths')).local,null);
});

test('explicit foreign/guest import dry-run, backup and confirmation; no cloud writes until push',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await localReady(sync,value(0));await push(sync);
 const raw=backupOwner('guest','paths',value(4)),before=s.data.get(LEARNING_STORAGE_PREFIX+a+':paths'),count=t.calls.length;
 assert.equal((await sync.dryRunImport('paths',raw)).status,'foreign_owner_confirmation_required');
 const preview=await sync.dryRunImport('paths',raw,{allowForeignOwner:true});assert.equal(preview.status,'preview');assert.equal(preview.foreign,true);assert.equal(preview.willReplace,true);assert.ok(preview.localBackup);
 assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':paths'),before);assert.equal(t.calls.length,count);
 assert.equal((await sync.commitImport('paths',{previewToken:preview.previewToken,confirmReplace:true,backupConfirmed:true})).status,'foreign_owner_confirmation_required');
 assert.equal((await sync.commitImport('paths',{previewToken:preview.previewToken,confirmReplace:true,confirmForeignOwner:true})).status,'backup_confirmation_required');
 const imported=await sync.commitImport('paths',{previewToken:preview.previewToken,confirmReplace:true,confirmForeignOwner:true,backupConfirmed:true});
 assert.equal(imported.status,'ok');assert.equal(imported.uploaded,false);assert.deepEqual(imported.local,value(4));assert.equal(imported.dirty,true);assert.equal(t.calls.length,count);
 const exported=await sync.exportLocal('paths');assert.equal(exported.status,'ok');assert.deepEqual(JSON.parse(exported.backup).payload,value(4));
 assert.ok(s.reads.every(k=>k===LEARNING_STORAGE_PREFIX+a+':paths'));assert.deepEqual(t.records.get(a+':paths').payload,value(0));
 const sameAccount=await sync.dryRunImport('paths',backupOwner(a,'paths',value(5)));await sync.setLocal('paths',value(2));
 assert.equal((await sync.commitImport('paths',{previewToken:sameAccount.previewToken,confirmReplace:true,backupConfirmed:true})).status,'local_changed');
});

test('remote resolution can explicitly accept cloud snapshot or manually supplied merged payload, never auto-pushes',async()=>{
 const t=mock(),s1=store(),s2=store(),x=build(s1,t),y=build(s2,t);
 await localReady(x,value(0));await push(x);await enable(y);await y.pull('paths');await y.setLocal('paths',value(1));
 await x.setLocal('paths',value(2));await push(x);const preview=await y.pull('paths');
 const count=t.calls.length;
 assert.equal((await y.resolveConflict('paths',{previewToken:preview.previewToken,strategy:'useRemote',confirmResolution:true})).status,'backup_confirmation_required');
 const chosen=await y.resolveConflict('paths',{previewToken:preview.previewToken,strategy:'useRemote',confirmResolution:true,backupConfirmed:true});
 assert.equal(chosen.uploaded,false);assert.equal(chosen.dirty,false);assert.deepEqual(chosen.local,value(2));assert.equal(t.calls.length,count);
 await y.setLocal('paths',value(3));await x.setLocal('paths',value(4));await push(x);const second=await y.pull('paths');
 const merged={geography:[3,4]};const manual=await y.resolveConflict('paths',{previewToken:second.previewToken,strategy:'manualMerged',manualPayload:merged,confirmResolution:true,backupConfirmed:true});assert.deepEqual(manual.local,merged);assert.equal(manual.dirty,true);
 assert.deepEqual(t.records.get(a+':paths').payload,value(4));
});

test('invalid remote, corrupt storage, oversized/prototype input and Recall media never overwrite or upload',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await localReady(sync);await push(sync);const before=s.data.get(LEARNING_STORAGE_PREFIX+a+':paths');
 t.onRead(r=>({...r,schemaVersion:2,payload:value(4)}));assert.equal((await sync.pull('paths')).status,'invalid_remote_response');assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':paths'),before);
 t.onRead(r=>({...r,payload:{geography:[99]}}));assert.equal((await sync.pull('paths')).status,'invalid_remote_payload');assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':paths'),before);
 t.onRead(null);
 assert.equal((await sync.setLocal('paths',JSON.parse('{"__proto__":[1]}'))).status,'invalid_payload');assert.equal((await sync.setLocal('paths',{x:'a'.repeat(150000)})).status,'payload_too_large');
 assert.equal((await sync.setLocal('recall',{cards:[{mediaFront:'data:image/png;base64,abc',mediaBack:null,mask:null}]})).status,'recall_media_local_only');
 assert.equal((await sync.dryRunImport('paths','not JSON')).status,'invalid_backup');
 assert.equal((await sync.setLocal('achievements',{anything:1})).status,'unknown_or_unsupported_namespace');
 s.data.set(LEARNING_STORAGE_PREFIX+a+':paths','bad JSON');const corrupted=s.data.get(LEARNING_STORAGE_PREFIX+a+':paths');
 assert.equal((await sync.setLocal('paths',value(3))).status,'storage_corrupt');assert.equal((await push(sync)).status,'storage_corrupt');assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':paths'),corrupted);
 assert.equal(t.calls.filter(c=>c.kind==='write').length,1);assert.equal(Object.prototype.polluted,undefined);
});

test('remote revision regression preserves clean local and mutation misuse is not an implicit rebase',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await localReady(sync);await push(sync);
 t.onRead(r=>({status:'empty',namespace:r.namespace,schemaVersion:1,revision:0,payload:null,updatedAt:null}));
 const missing=await sync.pull('paths');assert.equal(missing.status,'conflict');assert.equal(missing.conflict.code,'remote_revision_regressed');assert.deepEqual(missing.local,value(0));
 t.onRead(null);const current=await sync.pull('paths');assert.equal(current.status,'ok');assert.equal(current.dirty,false);
 await sync.setLocal('paths',value(1));
 t.onWrite(()=>({status:'conflict',code:'mutation_reuse',namespace:'paths',revision:2,updatedAt:time}));
 const bad=await push(sync);assert.equal(bad.status,'conflict');assert.equal(bad.code,'mutation_reuse');assert.equal(bad.pending.blocked,true);assert.deepEqual(bad.local,value(1));
});

test('unbased dirty local snapshot never rebases onto existing cloud without explicit conflict resolution',async()=>{
 const t=mock(),x=build(store(),t),y=build(store(),t);await localReady(x,value(0));await push(x);
 await enable(y);await y.setLocal('paths',value(5));
 assert.equal((await push(y)).status,'needs_pull');const p=await y.pull('paths');
 assert.equal(p.status,'conflict');assert.equal(p.conflict.code,'unbased_local');assert.equal(p.baseRevision,null);assert.deepEqual(p.local,value(5));assert.deepEqual(p.remote.payload,value(0));
 assert.equal((await push(y)).status,'conflict'); // no revision silently adopted
 assert.deepEqual(t.records.get(a+':paths').payload,value(0));
});

test('pull after ambiguous commit does not infer a client mutation from equal remote payload',async()=>{
 const t=mock(),sync=build(store(),t);await localReady(sync,value(4));t.onWrite(()=>{throw Error('lost response')});
 const failed=await push(sync);t.onWrite(null);
 const preview=await sync.pull('paths');
 assert.equal(preview.status,'conflict');assert.equal(preview.conflict.code,'pending_uncertain');assert.equal(preview.pending.mutationId,failed.pending.mutationId);assert.deepEqual(preview.local,value(4));assert.deepEqual(preview.remote.payload,value(4));
 const recovered=await push(sync);assert.equal(recovered.replayed,true);assert.equal(recovered.mutationId,failed.pending.mutationId);assert.equal(recovered.dirty,false);
});

test('import/conflict previews are single-scope and cannot be reused after account switch',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await enable(sync);
 const p=await sync.dryRunImport('paths',backupOwner(a,'paths',value(3)));
 sync.logout();t.setIdentity(b);await enable(sync,b);
 assert.equal((await sync.commitImport('paths',{previewToken:p.previewToken,confirmReplace:true,backupConfirmed:true})).status,'preview_required');
 assert.equal((await sync.inspect('paths')).local,null);assert.equal(t.calls.length,0);
});

test('non-JSON hidden fields or accessors are rejected without executing getters',async()=>{
 const t=mock(),sync=build(store(),t);await enable(sync);let executed=false;
 const bad={};Object.defineProperty(bad,'geography',{get(){executed=true;return[1]},enumerable:true});
 assert.equal((await sync.setLocal('paths',bad)).status,'invalid_payload');assert.equal(executed,false);
 const hidden=value(1);Object.defineProperty(hidden,'notJSON',{value:'secret',enumerable:false});
 assert.equal((await sync.setLocal('paths',hidden)).status,'invalid_payload');assert.equal(t.calls.length,0);
});

test('each whitelisted module remains a distinct owner-scoped snapshot; only explicit namespace push saves',async()=>{
 const t=mock(),s=store(),sync=build(s,t);await enable(sync);
 const choices={knowledge:{bookmarks:['knowledge.physics.motion'],milestones:{},last:null},paths:value(1),academics:{version:1,selected:null,topics:{}},
  recall:{cards:[{mediaFront:null,mediaBack:null,mask:null}]},minigames:{records:[],earHistory:[{variant:'intervals',level:'foundation',mode:'practice',date:'2026-12-27',count:10,correct:8}]}};
 for(const [ns,v] of Object.entries(choices)){assert.equal((await sync.setLocal(ns,v)).status,'ok');assert.equal((await sync.pull(ns)).status,'ready')}
 assert.equal(t.calls.filter(c=>c.kind==='write').length,0);
 assert.equal((await push(sync,'knowledge')).status,'ok');assert.equal(t.records.size,1);assert.deepEqual(t.records.get(a+':knowledge').payload,choices.knowledge);
 for(const [ns,v] of Object.entries(choices))assert.deepEqual((await sync.inspect(ns)).local,v);
 assert.equal(s.data.size,5);
});

test('owner-bound transport rejects a session that changes between verification and dispatch',async()=>{
 const s=store(),t=mock(),sync=build(s,t);await localReady(sync,value(4));
 const originalWrite=t.api.write;
 t.api.write=async req=>{t.setIdentity(b);return originalWrite(req)};
 const response=await push(sync);
 assert.deepEqual(response,{status:'scope_changed'});assert.equal(t.records.size,0);
 assert.equal(t.calls.filter(c=>c.kind==='write').length,0);
 t.setIdentity(a);t.api.write=originalWrite;await enable(sync,a);
 const original=await sync.inspect('paths');assert.deepEqual(original.local,value(4));assert.ok(original.pending);
 assert.equal((await push(sync)).status,'ok');assert.equal(t.records.has(b+':paths'),false);
});

// The independent transport gate must reject non-null groups even when an
// injected development validator accepts broad text-like card objects.
test('Recall legacy absent and current null groups round-trip; all non-null groups stay local',async()=>{
 const t=mock(),s=store(),x=build(s,t);await enable(x);const legacy={cards:[{mediaFront:null,mediaBack:null,mask:null}]},current={cards:[{...legacy.cards[0],occlusionGroup:null}]};
 assert.equal((await x.setLocal('recall',legacy)).status,'ok');assert.equal((await x.pull('recall')).status,'ready');assert.equal((await push(x,'recall')).baseRevision,1);assert.deepEqual(t.records.get(a+':recall').payload,legacy);
 assert.equal((await x.setLocal('recall',current)).status,'ok');assert.equal((await push(x,'recall')).baseRevision,2);assert.deepEqual(t.records.get(a+':recall').payload,current);
 const before=s.data.get(LEARNING_STORAGE_PREFIX+a+':recall'),count=t.calls.filter(c=>c.kind==='write').length;for(const value of [{},{id:'occlusion:test',count:2,index:1,mode:'all',context:[{x:1,y:1,w:10,h:10}]},[],false,0,'null']){const bad={cards:[{...current.cards[0],occlusionGroup:value}]};assert.equal((await x.setLocal('recall',bad)).status,'recall_media_local_only');assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':recall'),before);}
 const badMask={cards:[{...current.cards[0],mask:{x:1,y:1,w:10,h:10}}]};assert.equal((await x.setLocal('recall',badMask)).status,'recall_media_local_only');assert.equal((await x.setLocal('recall',{cards:[{...current.cards[0],occlusionGroup:undefined}]})).status,'invalid_payload');
 t.onRead(r=>({...r,revision:3,payload:{cards:[{...current.cards[0],occlusionGroup:{}}]}}));assert.equal((await x.pull('recall')).status,'invalid_remote_payload');assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':recall'),before);assert.equal(t.calls.filter(c=>c.kind==='write').length,count);
 t.onRead(null);assert.equal((await x.setLocal('recall',legacy)).status,'ok');assert.equal((await push(x,'recall')).baseRevision,3);assert.deepEqual(t.records.get(a+':recall').payload,legacy);
});

test('versioned minigames and separate Strategy history round-trip exactly; forged or unknown fields fail before transport',async()=>{
 const t=mock(),s=store(),x=build(s,t);await enable(x);
 const base={schema:1,id:'world',variant:'Capitals',mode:'daily',level:'normal',metric:'accuracy',value:100,eligible:true,date:'2026-12-28T01:00:00.000Z'};
 const legacy=[base],ear=[{variant:'intervals',level:'foundation',mode:'practice',date:'2026-12-27',count:10,correct:8}];
 const historical={...base,contentVersion:'world-87-v1'},current={...base,contentVersion:'world-195-v2'},markers={...current,variant:'Location markers'},typed={...base,variant:'Capital recall',contentVersion:'world-195-capital-recall-v1',value:83.3};
 const proportions={...base,id:'maths',variant:'Proportions',value:91.7};
 const strategy=['coordinates','square-colours','attack-map','mate-in-one','mate-in-two'].map(variant=>({...ear[0],dataset:'strategy-v1',variant}));
 const envelope={records:[...legacy,historical,current,markers,typed,proportions],earHistory:ear,strategyHistory:strategy};
 await x.setLocal('minigames',legacy);assert.equal((await x.pull('minigames')).status,'ready');assert.equal((await push(x,'minigames')).baseRevision,1);assert.deepEqual(t.records.get(a+':minigames').payload,legacy);
 const oldEnvelope={records:legacy,earHistory:ear};assert.equal((await x.setLocal('minigames',oldEnvelope)).status,'ok');assert.equal((await push(x,'minigames')).baseRevision,2);assert.deepEqual(t.records.get(a+':minigames').payload,oldEnvelope);
 assert.equal((await x.setLocal('minigames',envelope)).status,'ok');assert.equal((await push(x,'minigames')).baseRevision,3);assert.deepEqual(t.records.get(a+':minigames').payload,envelope);
 const raw=s.data.get(LEARNING_STORAGE_PREFIX+a+':minigames'),writes=t.calls.filter(c=>c.kind==='write').length;
 const mutate=(v,k,value)=>({...v,[k]:value});
 for(const row of [
  {...typed,answer:'private response'},{...typed,contentVersion:'world-195-v2'},{...typed,contentVersion:null},
  {...base,id:['world']},{...base,variant:['Capitals']},{...base,variant:'Capital recall'},{...base,variant:'Location markers'},
  {...typed,contentVersion:123},{...typed,contentVersion:'world-999-future'},{...markers,contentVersion:'world-87-v1'},
  {...historical,contentVersion:'world-195-capital-recall-v1'},{...proportions,contentVersion:'world-195-v2'},
  {...base,date:'2026-02-31T01:00:00.000Z'},{...base,value:100.1},{...base,mode:'ranked'}]){
  assert.equal((await x.setLocal('minigames',{records:[row]})).status,'invalid_payload');
 }
 for(const row of [
  {...strategy[0],rawAnswer:'private'},{...strategy[0],moves:['e2e4']},{...strategy[0],rank:10},{...strategy[0],dataset:'strategy-v2'},
  {...strategy[0],date:'2026-02-31'},{...strategy[0],correct:11},{...strategy[0],count:0},
  {...strategy[0],mode:'ranked'},{...strategy[0],level:'normal'},{...strategy[0],variant:'unknown'}]){
  assert.equal((await x.setLocal('minigames',mutate(envelope,'strategyHistory',[row]))).status,'invalid_payload');
 }
 assert.equal((await x.setLocal('minigames',mutate(envelope,'strategyHistory',null))).status,'invalid_payload');
 assert.equal((await x.setLocal('minigames',mutate(envelope,'strategyHistory',Array(101).fill(strategy[0])))).status,'invalid_payload');
 assert.equal((await x.setLocal('minigames',mutate(envelope,'rawAnswers',[]))).status,'invalid_payload');
 assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':minigames'),raw);
 assert.equal(t.calls.filter(c=>c.kind==='write').length,writes);
 t.onRead(r=>({...r,revision:4,payload:{records:[{...typed,answer:'private'}]}}));
 assert.equal((await x.pull('minigames')).status,'invalid_remote_payload');assert.equal(s.data.get(LEARNING_STORAGE_PREFIX+a+':minigames'),raw);
});
