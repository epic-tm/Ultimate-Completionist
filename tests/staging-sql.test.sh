#!/usr/bin/env bash
# Disposable PostgreSQL fixture only; never supply a production connection.
set -euo pipefail
: "${PGHOST:?Set localhost staging PGHOST}"
: "${PGDATABASE:?Set staging database}"
[[ "$PGHOST" == '127.0.0.1' && "$PGDATABASE" == 'uc_review_fixture' ]] || { echo 'Refusing non-fixture database'; exit 2; }
psqlq(){ psql -X -v ON_ERROR_STOP=1 "$@"; }
psqlq <<'SQL'
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE SCHEMA extensions;
CREATE EXTENSION pgcrypto WITH SCHEMA extensions;
CREATE TABLE auth.users(id uuid PRIMARY KEY,email text NOT NULL,email_confirmed_at timestamptz,raw_app_meta_data jsonb DEFAULT '{}',raw_user_meta_data jsonb DEFAULT '{}',encrypted_password text DEFAULT 'fixture');
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
GRANT USAGE ON SCHEMA auth TO anon,authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated;
CREATE TABLE public.quest_saves(user_id uuid PRIMARY KEY REFERENCES auth.users, progress jsonb NOT NULL DEFAULT '{}');
INSERT INTO auth.users(id,email,email_confirmed_at,raw_app_meta_data) VALUES
 ('00000000-0000-0000-0000-000000000001','founder@example.invalid',now(),'{"uc_founder":"true"}'),
 ('00000000-0000-0000-0000-000000000002','member@example.invalid',now(),'{}'),
 ('00000000-0000-0000-0000-000000000003','verifier@example.invalid',now(),'{}'),
 ('00000000-0000-0000-0000-000000000004','admin@example.invalid',now(),'{}');
SQL
for f in 20261221215620_create_core_achievement_catalog 20261226142000_uc_accounts_and_socials 20261226164105_uc_open_invites_and_founder_profile_edit 20261226165115_uc_temporary_founder_achievement_gate; do psqlq -f "supabase/migrations/$f.sql"; done
# These columns/tables are present in the published RPC's contract but the
# corresponding original setup is not included in the repository. Explicit
# fixture substitutes are not evidence of production schema equivalence.
psqlq <<'SQL'
ALTER TABLE uc_social.members ADD COLUMN player_id integer UNIQUE;
UPDATE uc_social.members SET player_id=1 WHERE role='Founder';
INSERT INTO uc_social.members(id,name,role,player_id) VALUES
 ('00000000-0000-0000-0000-000000000002','Fixture Member','Member',2),
 ('00000000-0000-0000-0000-000000000003','Fixture Verifier','Verifier',3),
 ('00000000-0000-0000-0000-000000000004','Fixture Admin','Admin',4);
INSERT INTO public.quest_saves VALUES ('00000000-0000-0000-0000-000000000001','{"history":{"2026-12-26":["test"]}}');
SQL
psqlq -f supabase/migrations/20261226194500_uc_public_profile_progress.sql
psqlq -f supabase/migrations/20261226214342_achievement_constellation_v2.sql
psqlq <<'SQL'
INSERT INTO uc_social.claims(id,member,domain,item,evidence,state) VALUES ('00000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000001','practical','r-research','https://example.invalid/fixture','Approved');
INSERT INTO uc_social.titles(id,name) VALUES ('00000000-0000-0000-0000-000000000011','Fixture historical title');
INSERT INTO uc_social.awards VALUES ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000011');
UPDATE uc_social.members SET public_progress='{"entries":{"practical/r-research":{"value":1,"date":"2026-12-26"}},"title":"The One Who Remained Human"}'::jsonb WHERE role='Founder';
CREATE TABLE public.fixture_integrity AS SELECT
 (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m) members,
 (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q) saves,
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c) claims,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a) awards,
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY domain)) FROM public.achievement_core c) catalogue,
 (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) dispatch;
SQL
psqlq -f review/catalogue-additions-dry-run.sql
# Check the actual dispatch code inside the reviewed transaction, before rollback.
python3 - <<'PY' > /tmp/uc-gate-fixture.sql
from pathlib import Path
s=Path('review/member-achievement-access.sql').read_text();assert s.rstrip().endswith('ROLLBACK;')
checks=r'''
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ BEGIN
 PERFORM public.uc_social_api('claims','{}');
 PERFORM public.uc_social_api('submit','{"domain":"physical","item":"p-run1","value":"https://example.invalid/member-proof"}');
 BEGIN
  PERFORM public.uc_social_api('review','{"id":"00000000-0000-0000-0000-000000000010","value":"Approved"}');
  RAISE EXCEPTION 'Member review should be denied';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'Action unavailable' THEN RAISE; END IF; END;
 BEGIN
  INSERT INTO public.achievement_core VALUES ('physical','[]');
  RAISE EXCEPTION 'Direct authenticated insert should be denied';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
DO $$ DECLARE pending jsonb; claim_id text; BEGIN
 pending:=public.uc_social_api('claims','{}');
 SELECT n->>'id' INTO claim_id FROM jsonb_array_elements(pending) n WHERE n->>'item'='p-run1' AND n->>'state'='Pending';
 IF claim_id IS NULL THEN RAISE EXCEPTION 'Verifier cannot see pending claim'; END IF;
 PERFORM public.uc_social_api('review',jsonb_build_object('id',claim_id,'value','Approved'));
 PERFORM public.uc_social_api('submit','{"domain":"physical","item":"p-run5","value":"https://example.invalid/verifier-proof"}');
 pending:=public.uc_social_api('claims','{}');
 SELECT n->>'id' INTO claim_id FROM jsonb_array_elements(pending) n WHERE n->>'item'='p-run5' AND n->>'state'='Pending';
 BEGIN
  PERFORM public.uc_social_api('review',jsonb_build_object('id',claim_id,'value','Approved'));
  RAISE EXCEPTION 'Self review should be denied';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'Another verifier must review pending evidence' THEN RAISE; END IF; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',true);
DO $$ BEGIN PERFORM public.uc_social_api('claims','{}'); PERFORM public.uc_social_api('manage','{}'); END $$;
RESET ROLE;
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ BEGIN
 BEGIN PERFORM public.uc_social_api('claims','{}'); RAISE EXCEPTION 'Anonymous claim access should be denied';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'Sign in with a confirmed invitation' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
ROLLBACK;
'''
print(s[:s.rfind('ROLLBACK;')]+checks)
PY
psqlq -f /tmp/uc-gate-fixture.sql
psqlq <<'SQL'
DO $$ DECLARE original public.fixture_integrity%ROWTYPE; BEGIN
 SELECT * INTO original FROM public.fixture_integrity;
 IF original.members IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m) OR
 original.saves IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q) OR
 original.claims IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c) OR
 original.awards IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a) OR
 original.catalogue IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY domain)) FROM public.achievement_core c) OR
 original.dispatch IS DISTINCT FROM (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) THEN
 RAISE EXCEPTION 'Fixture changed after rollback'; END IF;
END $$;
SQL
echo 'PASS: disposable PostgreSQL fixture — actual catalogue dry run and reviewed RPC gate/role cases, all rolled back; original members, claims, awards, saves, and catalogue unchanged.'
