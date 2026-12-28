/* Native PostgreSQL disposable fixture runner, never a production connection. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {createPrivateLearningSync} from '../review/private-learning-client.mjs';
import {makeIntegratedFixture} from './master-learning-sync-integrated-fixture.mjs';
const {PGHOST,PGDATABASE,UC_DISPOSABLE_LEARNING_FIXTURE}=process.env;
if(PGHOST!=='127.0.0.1'||PGDATABASE!=='uc_review_fixture'||UC_DISPOSABLE_LEARNING_FIXTURE!=='1')throw Error('Refusing non-disposable learning-state database');
const pg=(await import(process.env.UC_PG_PACKAGE||'pg')).default;
const {Client}=pg;
const root=path.dirname(fileURLToPath(import.meta.url))+'/../';
const read=f=>readFile(root+f,'utf8');
const candidate=await read('review/private-learning-sync.sql');
const recallFixture=JSON.parse(await read('tests/master-learning-sync-recall-v1.json'));
// The separately reviewed Recall module may be injected into this disposable test, never a production transport.
let recallValidator=v=>v?.format==='uc-recall-backup-v1'&&v.model==='FSRS-6'&&Array.isArray(v.cards)&&Array.isArray(v.logs)&&Array.isArray(v.decks);
if(process.env.UC_RECALL_MODULE_ROOT){const moduleRoot=path.resolve(process.env.UC_RECALL_MODULE_ROOT),core=await import(pathToFileURL(path.join(moduleRoot,'core.mjs')).href),vendor=(await import(pathToFileURL(path.join(moduleRoot,'vendor/ts-fsrs-6.0.1.js')).href)).default,scheduler=await core.makeScheduler(vendor);recallValidator=v=>{core.validateState(v,scheduler);return true};assert.ok(recallValidator(recallFixture));console.log('PASS actual Recall FSRS-6 module validator injected into fixture adapter');}
const integrated=process.env.UC_INTEGRATED_ROOT?await makeIntegratedFixture(process.env.UC_INTEGRATED_ROOT):null;
assert.ok(candidate.trimEnd().endsWith('ROLLBACK;'));
const options={statement_timeout:20000};const main=new Client(options),c1=new Client(options),c2=new Client(options),c3=new Client(options);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const id1='00000000-0000-0000-0000-000000000002',id2='00000000-0000-0000-0000-000000000003';
const mutation=n=>'20000000-0000-0000-0000-'+String(n).padStart(12,'0');
const step=async(label,sql)=>{await main.query(sql);console.log('PASS',label)};
async function begin(c,uid){await c.query('BEGIN');await c.query('SET LOCAL ROLE authenticated');await c.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[uid]);}
async function write(c,namespace,revision,data,nonce){const r=await c.query('SELECT public.uc_learning_state_write($1,$2,1,$3,$4) AS response',[namespace,revision,JSON.stringify(data),mutation(nonce)]);return r.rows[0].response;}
async function race(expected,first,second,nonce){
 await begin(c1,id1);await begin(c2,id1);
 const a=await write(c1,'paths',expected,first,nonce);assert.equal(a.status,'ok');assert.equal(a.revision,expected+1);
 let settled=false;const b=write(c2,'paths',expected,second,nonce+1).finally(()=>{settled=true});
 await wait(120);assert.equal(settled,false,'second transaction should be waiting on first account+namespace CAS lock');
 await c1.query('COMMIT');
 const response=await b;await c2.query('COMMIT');
 assert.equal(response.status,'conflict');assert.equal(response.code,'stale_revision');assert.equal(response.revision,expected+1);
 const saved=await main.query("SELECT revision,payload FROM uc_learning.states WHERE member_id=$1 AND namespace='paths'",[id1]);
 assert.equal(Number(saved.rows[0].revision),expected+1);assert.deepEqual(saved.rows[0].payload,first);
 console.log('PASS parallel','expected revision',expected,'one write accepted; competing session returned exact conflict');
}
try{
 await main.connect();
 const fresh=(await main.query("SELECT current_database() db,to_regnamespace('uc_social') schema,to_regrole('anon') role")).rows[0];
 assert.equal(fresh.db,'uc_review_fixture');assert.equal(fresh.schema,null);assert.equal(fresh.role,null);
 console.log('Disposable native PostgreSQL:',(await main.query('SHOW server_version')).rows[0].server_version);
 const baseline=await read('tests/staging-sql.test.sh');
 const chunks=[...baseline.matchAll(/psqlq <<'SQL'\n([\s\S]*?)\nSQL/g)].map(m=>m[1]);
 await step('fixture schema + synthetic users (real pgcrypto)',chunks[0]);
 for(const f of ['20261221215620_create_core_achievement_catalog','20261226142000_uc_accounts_and_socials','20261226164105_uc_open_invites_and_founder_profile_edit','20261226165115_uc_temporary_founder_achievement_gate'])await step(f,await read('supabase/migrations/'+f+'.sql'));
 await step('fixture-only missing historical setup substitutions',chunks[1]);
 for(const f of ['20261226194500_uc_public_profile_progress','20261226214342_achievement_constellation_v2'])await step(f,await read('supabase/migrations/'+f+'.sql'));
 await step('historical fixture claims/saves/awards',chunks[2]);
 await step('approved catalogue migration',await read('supabase/migrations/20261227161501_achievement_catalogue_263_additions.sql'));
 await step('historical data hashes',await read('tests/master-learning-sync-fixture.sql'));
 const body=candidate.slice(0,candidate.lastIndexOf('ROLLBACK;'));
 await step('candidate assertions (rollback by default)',body+await read('tests/master-learning-sync-assertions.sql')+'\nROLLBACK;');
 await step('historical data unchanged',await read('tests/master-learning-sync-preservation.sql'));
 await step('candidate schema/role/functions/ACL rolled back',await read('tests/master-learning-sync-rollback.sql'));
 // Only this disposable DB is committed temporarily to permit actual separate
 // connections to race. The review SQL itself always remains rollback-default.
 await step('activate only in disposable concurrency fixture',body+'\nCOMMIT;');
 await Promise.all([c1.connect(),c2.connect(),c3.connect()]);
 await race(0,{geography:[0]},{geography:[1]},1);
 await race(1,{geography:[0,2]},{geography:[0,3]},3);
 // A different member can save the same namespace without another member's lock.
 await begin(c1,id1);await begin(c3,id2);assert.equal((await write(c1,'paths',2,{geography:[0,2,4]},5)).status,'ok');
 const independent=await Promise.race([write(c3,'paths',0,{memory:[1]},6),wait(1000).then(()=>{throw Error('Independent account write blocked')})]);
 assert.equal(independent.status,'ok');assert.equal(independent.revision,1);await c3.query('COMMIT');await c1.query('COMMIT');
 // Actual reference + candidate protocol integration. This is intentionally
 // a fixture JWT SQL transport, not production Supabase/PostgREST or IndexedDB.
 let nextNonce=0;
 const refNonce=()=>('30000000-0000-0000-0000-'+String(++nextNonce).padStart(12,'0'));
 const payload=id=>({bookmarks:[id],milestones:{},last:id});
 const ref=(client,actor,extraValidators={})=>{
  const raw=new Map();let loseResponse=false;
  async function rpc(req,kind){
   assert.equal(req.ownerId,actor);if(req.signal.aborted)throw Error('aborted fixture');
   await begin(client,actor);
   let r;
   try{
    if(kind==='read')r=await client.query('SELECT public.uc_learning_state_read($1) response',[req.namespace]);
    else r=await client.query('SELECT public.uc_learning_state_write($1,$2,$3,$4,$5) response',[req.namespace,req.expectedRevision,req.schemaVersion,JSON.stringify(req.payload),req.mutationId]);
    await client.query('COMMIT');
   }catch(e){await client.query('ROLLBACK');throw e}
   if(kind==='write'&&loseResponse){loseResponse=false;throw Error('fixture simulated post-commit transport failure')}
   return r.rows[0].response;
  }
  const adapter=createPrivateLearningSync({releaseEnabled:true,nonce:refNonce,validators:{knowledge:v=>Array.isArray(v?.bookmarks)&&v.milestones!==null&&typeof v.last==='string',recall:recallValidator,...extraValidators},
   storage:{get:k=>raw.get(k)??null,cas:(k,expected,next)=>{if((raw.get(k)??null)!==expected)return false;raw.set(k,next);return true}},
   transport:{identity:async()=>({uid:actor,confirmed:true}),read:req=>rpc(req,'read'),write:req=>rpc(req,'write')}});
  return {adapter,lose:()=>{loseResponse=true}};
 };
 const left=ref(c1,id1),right=ref(c2,id1),different=ref(c3,id2);const ns='knowledge',up=x=>x.push(ns,{confirmUpload:true});
 for(const v of [left,right])assert.equal((await v.adapter.enable({ownerId:id1,consent:true})).status,'enabled');
 const x=left.adapter,y=right.adapter,z=different.adapter;
 await x.setLocal(ns,payload('knowledge.physics.motion'));assert.equal((await x.pull(ns)).status,'ready');assert.equal((await up(x)).baseRevision,1);
 assert.equal((await y.pull(ns)).baseRevision,1);await y.setLocal(ns,payload('knowledge.math.algebra'));await x.setLocal(ns,payload('knowledge.history.industrial'));assert.equal((await up(x)).baseRevision,2);
 const stale=await up(y);assert.equal(stale.code,'stale_revision');assert.equal(stale.remoteRevision,2);assert.deepEqual(stale.local,payload('knowledge.math.algebra'));
 const preview=await y.pull(ns);assert.equal(preview.status,'conflict');assert.equal((await y.resolveConflict(ns,{previewToken:preview.previewToken,strategy:'keepLocal',confirmResolution:true,backupConfirmed:true})).uploaded,false);
 assert.equal((await up(y)).baseRevision,3);assert.equal((await x.pull(ns)).baseRevision,3);
 await x.setLocal(ns,payload('knowledge.geography.coordinates'));left.lose();const timeout=await up(x);assert.equal(timeout.status,'transport_error');assert.ok(timeout.pending.mutationId);
 await x.setLocal(ns,payload('knowledge.psychology.memory'));const replay=await up(x);assert.equal(replay.replayed,true);assert.equal(replay.mutationId,timeout.pending.mutationId);assert.equal(replay.baseRevision,4);assert.deepEqual(replay.local,payload('knowledge.psychology.memory'));assert.equal(replay.dirty,true);assert.equal((await up(x)).baseRevision,5);
 assert.equal((await z.enable({ownerId:id2,consent:true})).status,'enabled');assert.equal((await z.pull(ns)).status,'empty');await z.setLocal(ns,payload('knowledge.art.colour'));assert.equal((await up(z)).baseRevision,1);
 const owners=await main.query("SELECT member_id,revision,payload FROM uc_learning.states WHERE namespace='knowledge' ORDER BY member_id");
 assert.deepEqual(owners.rows.map(r=>[r.member_id,Number(r.revision),r.payload]),[[id1,5,payload('knowledge.psychology.memory')],[id2,1,payload('knowledge.art.colour')]]);
 console.log('PASS reference adapter + actual PostgreSQL RPC response mapping, stale conflict, explicit rebase, post-commit loss replay and separate owner states');
 const legacyRecall=JSON.parse(JSON.stringify(recallFixture));for(const c of legacyRecall.cards)delete c.occlusionGroup;assert.ok(recallValidator(legacyRecall));assert.ok(recallFixture.cards.every(c=>c.occlusionGroup===null));
 assert.equal((await x.setLocal('recall',legacyRecall)).status,'ok');assert.equal((await x.pull('recall')).status,'ready');assert.equal((await x.push('recall',{confirmUpload:true})).baseRevision,1);
 assert.equal((await x.setLocal('recall',recallFixture)).status,'ok');left.lose();const recallTimeout=await x.push('recall',{confirmUpload:true});assert.equal(recallTimeout.status,'transport_error');const recallReplay=await x.push('recall',{confirmUpload:true});assert.equal(recallReplay.replayed,true);assert.equal(recallReplay.baseRevision,2);assert.equal(recallReplay.mutationId,recallTimeout.pending.mutationId);assert.deepEqual(recallReplay.local,recallFixture);
 const readCurrent=await y.pull('recall');assert.equal(readCurrent.baseRevision,2);assert.deepEqual(readCurrent.local,recallFixture);const forbidden=JSON.parse(JSON.stringify(recallFixture));forbidden.cards[0].occlusionGroup={id:'occlusion:test',count:2,index:1,mode:'all',context:[{x:1,y:1,w:10,h:10}]};assert.equal((await x.setLocal('recall',forbidden)).status,'recall_media_local_only');assert.deepEqual((await x.inspect('recall')).local,recallFixture);
 assert.equal((await z.pull('recall')).status,'empty');const dbRecall=(await main.query("SELECT revision,payload FROM uc_learning.states WHERE member_id=$1 AND namespace='recall'",[id1])).rows[0];assert.equal(Number(dbRecall.revision),2);assert.deepEqual(dbRecall.payload,recallFixture);console.log('PASS Recall legacy/explicit-null snapshots through adapter and actual RPC, exact retry, group rejected, owner isolation, IDs/schedules/logs preserved');
 if(integrated){
  // Optional actual content/provider integration on the same disposable fixture.
  // Never read a browser member state or production connection. Each snapshot
  // is freshly generated from public content and synthetic practice summaries.
  const fixtureActor='00000000-0000-0000-0000-000000000001';
  const baselineOwner=(await main.query('SELECT member_id,namespace,revision,payload FROM uc_learning.states WHERE member_id<>$1 ORDER BY member_id,namespace',[fixtureActor])).rows;
  const fixtureDevice=ref(c3,fixtureActor,integrated.validators),actual=fixtureDevice.adapter;
  assert.equal((await actual.enable({ownerId:fixtureActor,consent:true})).status,'enabled');
  for(const [namespace,payload] of Object.entries(integrated.snapshots)){
   const before=await actual.pull(namespace);assert.ok(['ok','empty'].includes(before.status),namespace+': '+before.status);
   const expected=before.baseRevision;assert.equal((await actual.setLocal(namespace,payload)).status,'ok',namespace);
   // Exact post-commit loss and retry for a versioned minigame snapshot.
   if(namespace==='minigames'){
    fixtureDevice.lose();const timeout=await actual.push(namespace,{confirmUpload:true});
    assert.equal(timeout.status,'transport_error');assert.ok(timeout.pending.mutationId);
    const replay=await actual.push(namespace,{confirmUpload:true});
    assert.equal(replay.status,'ok');assert.equal(replay.replayed,true);assert.equal(replay.mutationId,timeout.pending.mutationId);assert.equal(replay.baseRevision,expected+1);
   }else assert.equal((await actual.push(namespace,{confirmUpload:true})).baseRevision,expected+1,namespace);
   const persisted=(await main.query('SELECT revision,payload FROM uc_learning.states WHERE member_id=$1 AND namespace=$2',[fixtureActor,namespace])).rows[0];
   assert.equal(Number(persisted.revision),expected+1);assert.deepEqual(persisted.payload,payload);
   assert.deepEqual((await actual.pull(namespace)).local,payload);
   console.log('PASS actual integrated synthetic namespace',namespace,Buffer.byteLength(JSON.stringify(payload))+' bytes');
  }
  const textBefore=await actual.inspect('recall');
  assert.equal((await actual.setLocal('recall',integrated.defaultRecall)).status,'recall_media_local_only');
  assert.deepEqual((await actual.inspect('recall')).local,textBefore.local);
  await begin(c3,fixtureActor);
  try{await assert.rejects(write(c3,'recall',textBefore.baseRevision,integrated.defaultRecall,444),e=>e.code==='22023');}finally{await c3.query('ROLLBACK');}
  const textStill=(await main.query("SELECT revision,payload FROM uc_learning.states WHERE member_id=$1 AND namespace='recall'",[fixtureActor])).rows[0];
  assert.equal(Number(textStill.revision),textBefore.baseRevision);assert.deepEqual(textStill.payload,textBefore.local);
  assert.deepEqual((await main.query('SELECT member_id,namespace,revision,payload FROM uc_learning.states WHERE member_id<>$1 ORDER BY member_id,namespace',[fixtureActor])).rows,baselineOwner);
  console.log('PASS full actual integrated content IDs, text-only scheduler snapshot, default media refused at both boundaries, exact minigames replay and account isolation:',JSON.stringify(integrated.stats));
 }
 await step('no historical mutation from actual parallel writes',await read('tests/master-learning-sync-preservation.sql'));
 console.log('PASS: native PostgreSQL two-session first-insert and update races, independent-account writes, and all owner/RLS/payload/security/rollback checks');
}finally{await Promise.allSettled([c1.end(),c2.end(),c3.end(),main.end()]);}
