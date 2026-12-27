/* Native PostgreSQL disposable fixture runner, never a production connection. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createPrivateLearningSync} from '../review/private-learning-client.mjs';
const {PGHOST,PGDATABASE,UC_DISPOSABLE_LEARNING_FIXTURE}=process.env;
if(PGHOST!=='127.0.0.1'||PGDATABASE!=='uc_review_fixture'||UC_DISPOSABLE_LEARNING_FIXTURE!=='1')throw Error('Refusing non-disposable learning-state database');
const pg=(await import(process.env.UC_PG_PACKAGE||'pg')).default;
const {Client}=pg;
const root=path.dirname(fileURLToPath(import.meta.url))+'/../';
const read=f=>readFile(root+f,'utf8');
const candidate=await read('review/private-learning-sync.sql');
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
 const ref=(client,actor)=>{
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
  const adapter=createPrivateLearningSync({releaseEnabled:true,nonce:refNonce,validators:{knowledge:v=>Array.isArray(v?.bookmarks)&&v.milestones!==null&&typeof v.last==='string'},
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
 await step('no historical mutation from actual parallel writes',await read('tests/master-learning-sync-preservation.sql'));
 console.log('PASS: native PostgreSQL two-session first-insert and update races, independent-account writes, and all owner/RLS/payload/security/rollback checks');
}finally{await Promise.allSettled([c1.end(),c2.end(),c3.end(),main.end()]);}
