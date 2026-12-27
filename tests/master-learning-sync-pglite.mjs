import { fileURLToPath } from 'node:url';
import path from 'node:path';
const {PGlite}=await import(process.env.UC_PGLITE_PATH||'@electric-sql/pglite');
import fs from 'node:fs/promises';
const root=path.dirname(fileURLToPath(import.meta.url))+'/../';
const db=new PGlite();
const read=f=>fs.readFile(root+f,'utf8');
const steps=[];
const prior=await read('tests/staging-sql.test.sh');
const chunks=[...prior.matchAll(/psqlq <<'SQL'\n([\s\S]*?)\nSQL/g)].map(m=>m[1]);
steps.push(['fixture schema and members',chunks[0].replace('CREATE EXTENSION pgcrypto WITH SCHEMA extensions;',()=> '-- pgcrypto is not packaged with PGlite; signup trigger never invoked in this fixture.\nCREATE FUNCTION extensions.digest(text,text) RETURNS bytea LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION \'fixture-only: pgcrypto unavailable\'; END $$;')]);
for(const f of ['20261221215620_create_core_achievement_catalog','20261226142000_uc_accounts_and_socials','20261226164105_uc_open_invites_and_founder_profile_edit','20261226165115_uc_temporary_founder_achievement_gate'])steps.push([f,await read('supabase/migrations/'+f+'.sql')]);
steps.push(['compatibility fixture columns',chunks[1]]);
for(const f of ['20261226194500_uc_public_profile_progress','20261226214342_achievement_constellation_v2'])steps.push([f,await read('supabase/migrations/'+f+'.sql')]);
steps.push(['fixture data',chunks[2]]);
steps.push(['approved migration',await read('supabase/migrations/20261227161501_achievement_catalogue_263_additions.sql')]);
steps.push(['historical synthetic data hashes',await read('tests/master-learning-sync-fixture.sql')]);
const candidate=await read('review/private-learning-sync.sql');
if(!candidate.trimEnd().endsWith('ROLLBACK;'))throw Error('Candidate must roll back');
steps.push(['candidate and owner/RLS/CAS/payload/replay checks',candidate.slice(0,candidate.lastIndexOf('ROLLBACK;'))+await read('tests/master-learning-sync-assertions.sql')+'\nROLLBACK;']);
steps.push(['historical data integrity',await read('tests/master-learning-sync-preservation.sql')]);
steps.push(['candidate schema/role/ACL rollback',await read('tests/master-learning-sync-rollback.sql')]);
for(const [label,sql] of steps){
 try { await db.exec(sql); console.log('PASS',label); }
 catch(e) {console.error('FAIL',label,e.message,'position',e.position,'detail',e.detail,'where',e.where);process.exitCode=1;break}
}
await db.close();
