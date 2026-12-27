/* Native PostgreSQL disposable fixture runner, never a production connection. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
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
 await step('no historical mutation from actual parallel writes',await read('tests/master-learning-sync-preservation.sql'));
 console.log('PASS: native PostgreSQL two-session first-insert and update races, independent-account writes, and all owner/RLS/payload/security/rollback checks');
}finally{await Promise.allSettled([c1.end(),c2.end(),c3.end(),main.end()]);}
