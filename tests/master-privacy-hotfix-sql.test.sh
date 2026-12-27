#!/usr/bin/env bash
# Independent public-record hotfix; disposable PostgreSQL only.
set -euo pipefail
: "${PGHOST:?Set localhost staging PGHOST}"; : "${PGDATABASE:?Set staging database}"
[[ "$PGHOST" == '127.0.0.1' && "$PGDATABASE" == 'uc_review_fixture' ]] || { echo 'Refusing non-fixture database'; exit 2; }
bash tests/staging-sql.test.sh
psqlq(){ psql -X -v ON_ERROR_STOP=1 "$@"; }
psqlq -f supabase/migrations/20261227161501_achievement_catalogue_263_additions.sql
psqlq <<'SQL'
INSERT INTO public.quest_saves(user_id,progress) VALUES
 ('00000000-0000-0000-0000-000000000002',jsonb_build_object(
   'history',jsonb_build_object('2026-12-26',jsonb_build_array('private study task')),
   'plans',jsonb_build_object('2026-12-26',jsonb_build_object('Dailies',jsonb_build_array('private study task'))),
   'records',(SELECT jsonb_object_agg('fixture-'||i,jsonb_build_object('metric',i,'value',i+100,'date','2026-12-26')) FROM generate_series(0,36) i)
      || '{"malformed":{"metric":"1","value":9999,"date":"2026-12-26"},"invalidDat":{"metric":2,"value":9999,"date":"invalid"},"invalidValue":{"metric":0,"value":"9999","date":"2026-12-26"}}'::jsonb));
UPDATE uc_social.members SET appearance='{"region":"IE","frame":"None"}',
 public_progress='{"entries":{"physical/p-run5":{"value":1,"date":"2026-12-26"}},"title":"Ultimate Completionist","slots":["physical/p-run5"]}'
 WHERE id='00000000-0000-0000-0000-000000000002';
INSERT INTO uc_social.claims(id,member,domain,item,state,reviewer,evidence) VALUES
 ('00000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000002','physical','p-run5','Approved',
 '00000000-0000-0000-0000-000000000001','https://fixture.invalid/private-proof');
INSERT INTO uc_social.posts(author,body) VALUES('00000000-0000-0000-0000-000000000002','Fixture public accomplishment');
CREATE TABLE public.hotfix_before AS SELECT
 (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m) members,
 (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q) saves,
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c) claims,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a) awards,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY domain)) FROM public.achievement_core a) catalogue,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY id)) FROM uc_social.posts a) posts,
 (SELECT md5(pg_get_functiondef('uc_social.visible_progress(uuid,jsonb)'::regprocedure))) visible_function,
 (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) dispatch;
-- Prove the baseline behavior with synthetic data before testing the candidate.
SET ROLE anon;
SELECT set_config('request.jwt.claim.sub','',false);
DO $$ DECLARE p jsonb; BEGIN
 p:=public.uc_social_api('profile','{"player_id":"2"}');
 IF jsonb_array_length(p->'progress'->'records')<>37 THEN RAISE EXCEPTION 'Unexpected baseline record exposure'; END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(p->'progress'->'records') r WHERE r->>'metric'='31') THEN RAISE EXCEPTION 'Baseline study exposure not reproduced';END IF;
END $$;
RESET ROLE;
SQL
testfile=$(mktemp);trap 'rm -f "$testfile"' EXIT
python3 - <<'PY' > "$testfile"
from pathlib import Path
sql=Path('review/public-record-privacy-hotfix.sql').read_text()
assert sql.rstrip().endswith('ROLLBACK;')
checks=r"""
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ DECLARE p jsonb; r jsonb; BEGIN
 p:=public.uc_social_api('profile','{"player_id":"2"}');
 r:=p->'progress'->'records';
 IF jsonb_array_length(r)<>32 OR EXISTS(SELECT 1 FROM jsonb_array_elements(r) x WHERE x->>'metric' IN('1','14','30','31','34')) THEN RAISE EXCEPTION 'Anonymous record redaction failed: %',r; END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(r) x WHERE x->>'metric'='2' AND x->>'value'='102' AND x->>'date'='2026-12-26') THEN RAISE EXCEPTION 'Public sport accomplishment removed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(r) x WHERE x->>'metric'='0' AND x->>'value'='100') THEN RAISE EXCEPTION 'Public skill accomplishment removed';END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(r) x WHERE x->>'metric'='35') THEN RAISE EXCEPTION 'Unrelated creative accomplishment removed';END IF;
 IF p->'progress'->'daily'->'2026-12-26'<> '[1,1]'::jsonb OR p->'progress'->'entries'->'physical/p-run5'->>'value'<>'1'
    OR p->'progress'->'presentation'->'slots'->>0<>'physical/p-run5' OR p->'progress'->'presentation'->>'title'<>'Ultimate Completionist'
    OR p->'verified'->0->>'item'<>'p-run5' OR p->'posts'->0->>'body'<>'Fixture public accomplishment'
    OR p::text LIKE '%private-proof%' OR p::text LIKE '%private study task%' THEN RAISE EXCEPTION 'Public profile unrelated field regression: %',p; END IF;
 -- Same enforcement through immutable-ID lookup; cannot call helper directly.
 IF jsonb_array_length(public.uc_social_api('profile','{"id":"00000000-0000-0000-0000-000000000002"}')->'progress'->'records')<>32 THEN RAISE EXCEPTION 'UUID redaction failed';END IF;
 BEGIN PERFORM uc_social.visible_progress('00000000-0000-0000-0000-000000000002','{}');RAISE EXCEPTION 'Anon directly accessed helper';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
DO $$ BEGIN
 IF jsonb_array_length(public.uc_social_api('profile','{"player_id":"2"}')->'progress'->'records')<>32 THEN RAISE EXCEPTION 'Other signed-in account redaction failed';END IF;
 BEGIN PERFORM uc_social.visible_progress('00000000-0000-0000-0000-000000000002','{}');RAISE EXCEPTION 'Member directly accessed helper';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ DECLARE p jsonb; BEGIN
 p:=public.uc_social_api('self','{}')->'profile';
 IF jsonb_array_length(p->'progress'->'records')<>37 OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(p->'progress'->'records') r WHERE r->>'metric'='31' AND r->>'value'='131') THEN RAISE EXCEPTION 'Owner self lost school record'; END IF;
 IF jsonb_array_length(public.uc_social_api('profile','{"player_id":"2"}')->'progress'->'records')<>37 THEN RAISE EXCEPTION 'Owner public link lost own records';END IF;
 IF jsonb_array_length(public.uc_social_api('profile','{"id":"00000000-0000-0000-0000-000000000002"}')->'progress'->'records')<>37 THEN RAISE EXCEPTION 'Owner UUID link lost own records';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',true);
DO $$ BEGIN
 IF jsonb_array_length(public.uc_social_api('profile','{"player_id":"2"}')->'progress'->'records')<>32 THEN RAISE EXCEPTION 'Admin public profile exposed protected metrics';END IF;
 IF public.uc_social_api('manage','{}')->'members' IS NULL THEN RAISE EXCEPTION 'Existing Admin management path changed';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$ BEGIN
 IF jsonb_array_length(public.uc_social_api('profile','{"player_id":"2"}')->'progress'->'records')<>32 THEN RAISE EXCEPTION 'Founder public profile exposed protected metrics';END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(public.uc_social_api('manage','{}')->'members') r WHERE r->>'role'='Founder' AND r->>'email'='founder@example.invalid') THEN RAISE EXCEPTION 'Existing private Founder admin read changed'; END IF;
 PERFORM public.uc_social_api('claims','{}');
END $$;
RESET ROLE;
ROLLBACK;
"""
print(sql[:sql.rfind('ROLLBACK;')]+checks)
PY
psqlq -f "$testfile"
psqlq <<'SQL'
DO $$ DECLARE b public.hotfix_before%ROWTYPE; BEGIN
 SELECT * INTO b FROM public.hotfix_before;
 IF b.members IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m)
 OR b.saves IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q)
 OR b.claims IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c)
 OR b.awards IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a)
 OR b.catalogue IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY domain)) FROM public.achievement_core a)
 OR b.posts IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY id)) FROM uc_social.posts a)
 OR b.visible_function IS DISTINCT FROM (SELECT md5(pg_get_functiondef('uc_social.visible_progress(uuid,jsonb)'::regprocedure)))
 OR b.dispatch IS DISTINCT FROM (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) THEN
 RAISE EXCEPTION 'Historical data or function rollback changed'; END IF;
END $$;
SQL
echo 'PASS: public health/study redaction only, own/private management paths intact, immutable ID lookup, direct helper denied, historical data/functions unchanged on rollback.'
