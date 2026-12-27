#!/usr/bin/env bash
# Disposable database only. Never provide a production connection.
set -euo pipefail
: "${PGHOST:?Set localhost staging PGHOST}"; : "${PGDATABASE:?Set staging database}"
[[ "$PGHOST" == '127.0.0.1' && "$PGDATABASE" == 'uc_review_fixture' ]] || { echo 'Refusing non-fixture database'; exit 2; }
# The prior fixture sets up baseline users, role gates, claims, saves and catalogue.
bash tests/staging-sql.test.sh
psqlq(){ psql -X -v ON_ERROR_STOP=1 "$@"; }
# Reproduce the actual approved Dec 27 catalogue migration, then use fixture-only
# claims with reviewers so national ranking behavior can be tested.
psqlq -f supabase/migrations/20261227161501_achievement_catalogue_263_additions.sql
psqlq <<'SQL'
UPDATE uc_social.members SET appearance='{"region":"IE"}' WHERE player_id IN(1,2);
UPDATE uc_social.members SET appearance='{"region":"GB"}' WHERE player_id=3;
UPDATE uc_social.claims SET reviewer='00000000-0000-0000-0000-000000000003' WHERE id='00000000-0000-0000-0000-000000000010';
INSERT INTO uc_social.claims(member,domain,item,state,reviewer) VALUES
 ('00000000-0000-0000-0000-000000000001','physical','p-run1','Approved','00000000-0000-0000-0000-000000000003'),
 ('00000000-0000-0000-0000-000000000002','physical','p-run5','Approved','00000000-0000-0000-0000-000000000003');
UPDATE public.quest_saves SET progress='{"plans":{"2026-12-26":{"Dailies":["private school routine"]}},"history":{"2026-12-26":["private school routine"]},"records":{"s":{"metric":31,"value":6,"date":"2026-12-26"},"h":{"metric":1,"value":42,"date":"2026-12-26"},"r":{"metric":2,"value":1800,"date":"2026-12-26"}},"questPractice":{"2026-12-26":{"Schedule":{"study":{"target":{"unit":"questions","value":12},"value":7}}}}}' WHERE user_id='00000000-0000-0000-0000-000000000001';
CREATE TABLE public.master_before AS SELECT
 (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m) members,
 (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q) saves,
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c) claims,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a) awards,
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY domain)) FROM public.achievement_core c) catalogue,
 (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) dispatch;
SQL
testfile=$(mktemp);trap 'rm -f "$testfile"' EXIT
python3 - <<'PY' > "$testfile"
from pathlib import Path
sql=Path('review/master-community.sql').read_text()
assert sql.rstrip().endswith('ROLLBACK;')
checks=r"""
-- Fixture-only account activation: skip the separate invitation protocol,
-- which has its own tests and is not changed by this candidate.
ALTER TABLE auth.users DISABLE TRIGGER uc_invite_gate;
INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data)
 VALUES ('00000000-0000-0000-0000-000000000005','new.fixture@example.invalid',now(),'{"display_name":"New fixture"}');
ALTER TABLE auth.users ENABLE TRIGGER uc_invite_gate;
DO $$ BEGIN
 IF (uc_social.master_visibility('00000000-0000-0000-0000-000000000005')->>'profilePublic')::boolean THEN
  RAISE EXCEPTION 'New account did not default private'; END IF;
END $$;
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ DECLARE p jsonb; ranking jsonb; BEGIN
 p:=public.uc_social_api('profile','{"player_id":"1"}');
 IF p IS NULL OR p->'progress'?'daily' OR p->'progress'?'records' OR p::text LIKE '%private school routine%' THEN RAISE EXCEPTION 'Default privacy failed'; END IF;
 ranking:=public.uc_social_api('directory','{"region":"IE"}');
 IF jsonb_array_length(ranking)<>2 OR (ranking->0->>'score')::int<>1 OR (ranking->1->>'score')::int<>1 OR ranking->0->>'place'<>'1' OR ranking->1->>'place'<>'1' THEN RAISE EXCEPTION 'National approved rank failed: %',ranking; END IF;
 BEGIN PERFORM public.uc_social_api('masterCommunity','{}'); RAISE EXCEPTION 'Anon private access should fail'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Sign in with a confirmed invitation' THEN RAISE;END IF; END;
 BEGIN PERFORM uc_social.dispatch_before_master_community('profile','{"player_id":"1"}'); RAISE EXCEPTION 'Old dispatch bypass'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE p jsonb; BEGIN
 p:=public.uc_social_api('self','{}');
 IF p->>'communityVersion'<>'1' OR NOT (p->'profile'->'progress'?'daily') OR NOT (p->'profile'->'progress'?'records') THEN RAISE EXCEPTION 'Private own profile should retain personal data';END IF;
 PERFORM public.uc_social_api('masterPrivacy','{"profilePublic":true,"shareDaily":true,"shareRecords":true,"ranking":true}');
 PERFORM public.uc_social_api('masterFriendRequest','{"id":"00000000-0000-0000-0000-000000000002"}');
 BEGIN PERFORM public.uc_social_api('masterFriendAccept','{"id":"00000000-0000-0000-0000-000000000002"}');RAISE EXCEPTION 'Sender self-accept'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Incoming friend request unavailable' THEN RAISE;END IF;END;
 BEGIN PERFORM public.uc_social_api('masterChallengeCreate','{"id":"00000000-0000-0000-0000-000000000002","activity":"world","goal":"Recall 20 flags"}');RAISE EXCEPTION 'Unaccepted challenge'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'An accepted friendship is required' THEN RAISE;END IF;END;
 BEGIN INSERT INTO uc_social.profile_privacy VALUES ('00000000-0000-0000-0000-000000000002',false,false,false,false);RAISE EXCEPTION 'Direct table write';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 PERFORM public.uc_social_api('masterHealth','{}');
 PERFORM public.uc_social_api('masterContentPropose','{"kind":"encyclopedia","contentId":"knowledge.physics.motion","revision":"0000000000000000000000000000000000000001","summary":"Correct units in worked example."}');
 BEGIN PERFORM public.uc_social_api('masterContentReview',jsonb_build_object('id',public.uc_social_api('masterContentQueue','{}')->0->>'id','state','approved'));RAISE EXCEPTION 'Content self-review';EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Another administrator must review pending content' THEN RAISE;END IF;END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ DECLARE p jsonb; BEGIN
 p:=public.uc_social_api('profile','{"player_id":"1"}');
 IF NOT (p->'progress'?'daily') OR jsonb_array_length(p->'progress'->'records')<>1 OR p->'progress'->'records'->0->>'metric'<>'2' OR p::text LIKE '%private school routine%' THEN RAISE EXCEPTION 'Opt-in sharing leaks protected fields: %',p;END IF;
 PERFORM public.uc_social_api('masterFriendAccept','{"id":"00000000-0000-0000-0000-000000000001"}');
 BEGIN PERFORM public.uc_social_api('masterContentQueue','{}');RAISE EXCEPTION 'Member content access';EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Action unavailable' THEN RAISE;END IF;END;
 BEGIN PERFORM public.uc_social_api('masterHealth','{}');RAISE EXCEPTION 'Member health access';EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Action unavailable' THEN RAISE;END IF;END;
 BEGIN PERFORM public.uc_social_api('claims','{}');RAISE EXCEPTION 'Evidence gate changed';EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Achievements are temporarily locked' THEN RAISE;END IF;END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
SELECT public.uc_social_api('masterChallengeCreate','{"id":"00000000-0000-0000-0000-000000000002","activity":"world","goal":"Recall 20 flags"}');
DO $$ DECLARE data jsonb; c text; BEGIN
 data:=public.uc_social_api('masterCommunity','{}');c:=data->'challenges'->0->>'id';
 BEGIN PERFORM public.uc_social_api('masterChallengeAccept',jsonb_build_object('id',c));RAISE EXCEPTION 'Sender self accepts';EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Incoming challenge unavailable' THEN RAISE;END IF;END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
DO $$ DECLARE d jsonb; BEGIN
 d:=public.uc_social_api('masterCommunity','{}');
 IF jsonb_array_length(d->'challenges')<>0 OR jsonb_array_length(d->'friends')<>0 THEN RAISE EXCEPTION 'Third-party relationship leak';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ DECLARE c text; BEGIN
 c:=public.uc_social_api('masterCommunity','{}')->'challenges'->0->>'id';
 PERFORM public.uc_social_api('masterChallengeAccept',jsonb_build_object('id',c));
 PERFORM public.uc_social_api('masterChallengeComplete',jsonb_build_object('id',c));
 IF public.uc_social_api('masterCommunity','{}')->'challenges'->0->>'state'<>'accepted' THEN RAISE EXCEPTION 'Single participant completed both';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE c text; BEGIN
 c:=public.uc_social_api('masterCommunity','{}')->'challenges'->0->>'id';
 PERFORM public.uc_social_api('masterChallengeComplete',jsonb_build_object('id',c));
 IF public.uc_social_api('masterCommunity','{}')->'challenges'->0->>'state'<>'completed' THEN RAISE EXCEPTION 'Two independent completions failed';END IF;
 PERFORM public.uc_social_api('masterChallengeCreate','{"id":"00000000-0000-0000-0000-000000000002","activity":"typing","goal":"Practice 95% accuracy"}');
 PERFORM public.uc_social_api('masterBlock','{"id":"00000000-0000-0000-0000-000000000002"}');
 IF jsonb_array_length(public.uc_social_api('masterCommunity','{}')->'blocked')<>1 OR jsonb_array_length(public.uc_social_api('masterCommunity','{}')->'friends')<>0 OR NOT EXISTS(
  SELECT 1 FROM jsonb_array_elements(public.uc_social_api('masterCommunity','{}')->'challenges') x WHERE x->>'activity'='typing' AND x->>'state'='cancelled') THEN RAISE EXCEPTION 'Block failed to cancel open challenge';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ BEGIN
 IF jsonb_array_length(public.uc_social_api('masterCommunity','{}')->'blocked')<>0 THEN RAISE EXCEPTION 'Another member block list leaked';END IF;
 BEGIN PERFORM public.uc_social_api('masterFriendRequest','{"id":"00000000-0000-0000-0000-000000000001"}');RAISE EXCEPTION 'Blocked request allowed';EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Member unavailable' THEN RAISE;END IF;END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
SELECT public.uc_social_api('masterPrivacy','{"profilePublic":false,"shareDaily":true,"shareRecords":true,"ranking":true}');
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',true);
DO $$ DECLARE q jsonb; BEGIN
 q:=public.uc_social_api('masterContentQueue','{}');
 PERFORM public.uc_social_api('masterContentReview',jsonb_build_object('id',q->0->>'id','state','approved','notes','Reviewed sample commit.'));
 IF public.uc_social_api('masterContentQueue','{}')->0->>'state'<>'approved' THEN RAISE EXCEPTION 'Independent content review failed';END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ DECLARE p jsonb; BEGIN
 p:=public.uc_social_api('profile','{"player_id":"1"}');IF p IS NOT NULL THEN RAISE EXCEPTION 'Private profile leaked by player ID';END IF;
 p:=public.uc_social_api('profile','{"id":"00000000-0000-0000-0000-000000000001","player_id":"2"}');IF p IS NOT NULL THEN RAISE EXCEPTION 'Private profile leaked by mixed lookup';END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(public.uc_social_api('directory','{}')) x WHERE x->>'player_id'='1') THEN RAISE EXCEPTION 'Private profile leaked in ranking';END IF;
END $$;
RESET ROLE;
ROLLBACK;
"""
print(sql[:sql.rfind('ROLLBACK;')]+checks)
PY
psqlq -f "$testfile"
psqlq <<'SQL'
DO $$ DECLARE original public.master_before%ROWTYPE; BEGIN
 SELECT * INTO original FROM public.master_before;
 IF original.members IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m) OR
 original.saves IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q) OR
 original.claims IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c) OR
 original.awards IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a) OR
 original.catalogue IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY domain)) FROM public.achievement_core c) OR
 original.dispatch IS DISTINCT FROM (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) THEN
 RAISE EXCEPTION 'Existing data or ACL function changed after rollback'; END IF;
 IF to_regclass('uc_social.profile_privacy') IS NOT NULL OR to_regprocedure('uc_social.dispatch_before_master_community(text,jsonb)') IS NOT NULL THEN RAISE EXCEPTION 'Candidate did not roll back';END IF;
END $$;
SQL
echo 'PASS: PostgreSQL fixture privacy, national ranks, consent and participant checks, direct-write resistance, unchanged legacy evidence gate and source data rollback.'
