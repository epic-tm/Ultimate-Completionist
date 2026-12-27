-- Candidate only, intentionally outside supabase/migrations. Execute as owner on disposable/staging DB.
-- The old dispatch and all account/progress rows are retained. The final transaction rolls back.
BEGIN;

CREATE TABLE uc_social.profile_privacy(
 member uuid PRIMARY KEY REFERENCES uc_social.members(id) ON DELETE CASCADE,
 profile_public boolean NOT NULL DEFAULT true,
 share_daily boolean NOT NULL DEFAULT false,
 share_records boolean NOT NULL DEFAULT false,
 ranking boolean NOT NULL DEFAULT true
);
CREATE TABLE uc_social.friendships(
 member_a uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 member_b uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 requested_by uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted')),
 created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(member_a,member_b),
 CHECK(member_a<member_b AND requested_by IN(member_a,member_b))
);
CREATE INDEX uc_master_friends_b ON uc_social.friendships(member_b);
CREATE TABLE uc_social.member_blocks(
 owner uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 blocked uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(owner,blocked),CHECK(owner<>blocked)
);
CREATE INDEX uc_master_blocks_target ON uc_social.member_blocks(blocked);
CREATE TABLE uc_social.content_reviews(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 author uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('achievements','encyclopedia','handbook','recall','minigames','academics')),
 content_id text NOT NULL CHECK(content_id ~ '^[A-Za-z0-9][A-Za-z0-9./:_-]{0,120}$' AND position('..' in content_id)=0),
 revision_ref text NOT NULL CHECK(revision_ref ~ '^([0-9a-f]{40}|[0-9a-f]{64})$'),
 change_summary text NOT NULL CHECK(length(btrim(change_summary)) BETWEEN 1 AND 500),
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','approved','rejected')),
 reviewer uuid REFERENCES uc_social.members(id) ON DELETE SET NULL,
 notes text NOT NULL DEFAULT '' CHECK(length(notes)<=500),
 created timestamptz NOT NULL DEFAULT now(),
 reviewed timestamptz,
 CHECK(reviewer IS NULL OR reviewer<>author),
 UNIQUE(kind,content_id,revision_ref)
);
CREATE INDEX uc_master_content_pending ON uc_social.content_reviews(state,created DESC);
CREATE TABLE uc_social.practice_challenges(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 sender uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 recipient uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 activity text NOT NULL CHECK(activity IN ('world','memory','maths','reflex','typing','knowledge','personal')),
 goal text NOT NULL CHECK(length(btrim(goal)) BETWEEN 1 AND 120),
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','declined','cancelled','completed')),
 sender_done boolean NOT NULL DEFAULT false,
 recipient_done boolean NOT NULL DEFAULT false,
 created timestamptz NOT NULL DEFAULT now(),
 updated timestamptz NOT NULL DEFAULT now(),
 CHECK(sender<>recipient),
 CHECK(state<>'completed' OR sender_done AND recipient_done)
);
CREATE INDEX uc_master_challenge_sender ON uc_social.practice_challenges(sender,created DESC);
CREATE INDEX uc_master_challenge_recipient ON uc_social.practice_challenges(recipient,created DESC);
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['profile_privacy','friendships','practice_challenges','member_blocks','content_reviews'] LOOP
  EXECUTE format('ALTER TABLE uc_social.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON TABLE uc_social.%I FROM PUBLIC,anon,authenticated',t);
 END LOOP;
END $$;

-- New accounts explicitly opt into public profiles and rankings. Existing
-- accounts retain their public identity until they choose otherwise; no backfill.
CREATE FUNCTION uc_social.master_new_member_privacy() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 INSERT INTO uc_social.profile_privacy(member,profile_public,share_daily,share_records,ranking)
 VALUES(new.id,false,false,false,false) ON CONFLICT(member) DO NOTHING;
 RETURN new;
END $$;
REVOKE ALL ON FUNCTION uc_social.master_new_member_privacy() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER uc_master_new_member_privacy AFTER INSERT ON uc_social.members FOR EACH ROW EXECUTE FUNCTION uc_social.master_new_member_privacy();

-- Privacy defaults are computed without backfilling existing accounts. Private
-- learning and health records stay out of public responses even when records are shared.
CREATE FUNCTION uc_social.master_visibility(uid uuid) RETURNS jsonb
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT jsonb_build_object('profilePublic',coalesce(v.profile_public,true),
  'shareDaily',coalesce(v.share_daily,false),'shareRecords',coalesce(v.share_records,false),
  'ranking',coalesce(v.ranking,true))
 FROM uc_social.members m LEFT JOIN uc_social.profile_privacy v ON v.member=m.id WHERE m.id=uid
$$;
REVOKE ALL ON FUNCTION uc_social.master_visibility(uuid) FROM PUBLIC,anon,authenticated;

-- Counts only distinct, current catalogue achievements approved by another person,
-- never client-written progress, manual records, streaks, challenges or minigame scores.
-- Archived criteria remain in history but do not inflate the active catalogue rank.
CREATE FUNCTION uc_social.master_rankings(region_filter text DEFAULT '') RETURNS jsonb
LANGUAGE sql STABLE SET search_path='' AS $$
 WITH eligible AS (
  SELECT m.id,m.player_id,m.name,m.reason,CASE WHEN m.appearance->>'region' ~ '^[A-Z]{2}$' THEN m.appearance->>'region' ELSE '' END AS region,
  (SELECT count(*) FROM (
   SELECT DISTINCT c.domain,c.item FROM uc_social.claims c WHERE c.member=m.id AND c.state='Approved'
    AND c.reviewer IS NOT NULL AND c.reviewer<>c.member AND c.item<>'r-research'
    AND EXISTS (SELECT 1 FROM public.achievement_core a CROSS JOIN LATERAL jsonb_array_elements(a.entries) n
     WHERE a.domain=c.domain AND n->>'id'=c.item AND n->>'catalogue_version' IN ('v2','review-v3') AND n->>'kind' IS DISTINCT FROM 'final')
  ) q) AS score
  FROM uc_social.members m LEFT JOIN uc_social.profile_privacy p ON p.member=m.id
  WHERE coalesce(p.profile_public,true)
 ), ranked AS (
  SELECT e.*,CASE WHEN coalesce(v.ranking,true) AND e.score>0 THEN e.score ELSE 0 END AS rank_score,
  coalesce(v.ranking,true) AS participates FROM eligible e LEFT JOIN uc_social.profile_privacy v ON v.member=e.id
  WHERE coalesce(region_filter,'')='' OR e.region=region_filter
 ), positions AS (
  SELECT id,rank() OVER(ORDER BY rank_score DESC) AS place FROM ranked WHERE participates AND rank_score>0
 )
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'player_id',r.player_id,'name',r.name,'reason',r.reason,'region',r.region,
  'score',CASE WHEN r.participates THEN r.rank_score END,'ranking',r.participates,'place',p.place) ORDER BY r.rank_score DESC,r.name,r.id),'[]'::jsonb)
 FROM ranked r LEFT JOIN positions p ON p.id=r.id
$$;
REVOKE ALL ON FUNCTION uc_social.master_rankings(text) FROM PUBLIC,anon,authenticated;

-- Fail if the expected profile RPC isn't present; do not silently replace a divergent schema.
DO $$ DECLARE definition text; BEGIN
 SELECT pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure) INTO definition;
 IF definition NOT LIKE '%uc_social.visible_progress%' OR definition NOT LIKE '%Achievements are temporarily locked%' THEN
  RAISE EXCEPTION 'Unexpected baseline dispatch; review deployed function before release';
 END IF;
END $$;
ALTER FUNCTION uc_social.dispatch(text,jsonb) RENAME TO dispatch_before_master_community;
REVOKE ALL ON FUNCTION uc_social.dispatch_before_master_community(text,jsonb) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION uc_social.dispatch(op text,p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE me uuid:=auth.uid(); who uuid; target uuid; myrole text; result jsonb; pref jsonb; profile_id uuid; region text; is_public boolean;
BEGIN
 IF jsonb_typeof(p) IS DISTINCT FROM 'object' OR length(p::text)>100000 THEN RAISE EXCEPTION 'Invalid request'; END IF;
 SELECT role INTO myrole FROM uc_social.members WHERE id=me;
 -- Existing visitors use both immutable UUIDs and the public sequential ID.
 IF op='profile' THEN
  IF p->>'id' IS NOT NULL THEN profile_id:=(p->>'id')::uuid;
  ELSIF coalesce(p->>'player_id','') ~ '^[0-9]{1,6}$' THEN SELECT id INTO profile_id FROM uc_social.members WHERE player_id=(p->>'player_id')::integer;
  END IF;
  pref:=uc_social.master_visibility(profile_id);
  IF pref IS NULL OR (me IS DISTINCT FROM profile_id AND NOT (pref->>'profilePublic')::boolean) THEN RETURN NULL; END IF;
  result:=uc_social.dispatch_before_master_community(op,jsonb_build_object('id',profile_id));
  IF result IS NULL OR result->>'id' IS DISTINCT FROM profile_id::text THEN RETURN NULL; END IF;
  IF me IS DISTINCT FROM profile_id THEN
   IF NOT (pref->>'shareDaily')::boolean THEN result:=jsonb_set(result,'{progress}',(result->'progress')-'daily'-'today'); END IF;
   IF NOT (pref->>'shareRecords')::boolean THEN result:=jsonb_set(result,'{progress}',(result->'progress')-'records');
   ELSE result:=jsonb_set(result,'{progress,records}',coalesce((SELECT jsonb_agg(r) FROM jsonb_array_elements(result->'progress'->'records') r
      WHERE (r->>'metric')::int IN (0,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29)),'[]'::jsonb)); END IF;
  END IF;
  result:=jsonb_set(result,'{appearance,namecard}',to_jsonb(coalesce((SELECT CASE WHEN m.appearance->>'namecard' IN ('stone','obsidian','gold','frost') THEN m.appearance->>'namecard' ELSE '' END FROM uc_social.members m WHERE m.id=profile_id),'')),true);
  result:=jsonb_set(result,'{rank}',coalesce((SELECT n->'place' FROM jsonb_array_elements(uc_social.master_rankings('')) n WHERE n->>'id'=profile_id::text),'null'::jsonb));
  RETURN result||jsonb_build_object('privacy',pref);
 ELSIF op='directory' THEN
  region:=coalesce(p->>'region','');IF region!~'^([A-Z]{2})?$' THEN RAISE EXCEPTION 'Invalid region';END IF;
  RETURN uc_social.master_rankings(region);
 END IF;

 IF myrole IS NULL THEN RAISE EXCEPTION 'Sign in with a confirmed invitation'; END IF;
 IF op='self' THEN
  -- Use wrapped profile directly; do not assume cached function-body recursion takes the new path.
  result:=uc_social.dispatch_before_master_community(op,p);
  RETURN result||jsonb_build_object('communityVersion',1,'profile',uc_social.dispatch('profile',jsonb_build_object('id',me)));
 ELSIF op='masterPrivacy' THEN
  IF jsonb_typeof(p->'profilePublic') IS DISTINCT FROM 'boolean' OR jsonb_typeof(p->'shareDaily') IS DISTINCT FROM 'boolean'
    OR jsonb_typeof(p->'shareRecords') IS DISTINCT FROM 'boolean' OR jsonb_typeof(p->'ranking') IS DISTINCT FROM 'boolean' THEN
     RAISE EXCEPTION 'Invalid privacy preferences'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||me::text,0));
  INSERT INTO uc_social.profile_privacy VALUES(me,(p->>'profilePublic')::boolean,(p->>'shareDaily')::boolean,(p->>'shareRecords')::boolean,(p->>'ranking')::boolean)
   ON CONFLICT(member) DO UPDATE SET profile_public=excluded.profile_public,share_daily=excluded.share_daily,share_records=excluded.share_records,ranking=excluded.ranking;
  INSERT INTO uc_social.audit VALUES(me,op,me::text,now());
  RETURN uc_social.master_visibility(me);
 ELSIF op='masterCommunity' THEN
  -- Only requests, friends and challenges the caller personally participates in.
  RETURN jsonb_build_object('friends',coalesce((
   SELECT jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'player_id',m.player_id,'state',f.state,'incoming',f.requested_by<>me) ORDER BY m.name,m.id)
    FROM uc_social.friendships f JOIN uc_social.members m ON m.id=CASE WHEN f.member_a=me THEN f.member_b ELSE f.member_a END
    WHERE me IN(f.member_a,f.member_b)),'[]'::jsonb),
   'challenges',coalesce((SELECT jsonb_agg(to_jsonb(c) ORDER BY c.created DESC) FROM
    (SELECT pc.id,pc.activity,pc.goal,pc.state,pc.sender_done,pc.recipient_done,pc.created,pc.updated,pc.recipient=me AS incoming,
      m.name AS peer_name,CASE WHEN pc.sender=me THEN pc.sender_done ELSE pc.recipient_done END AS my_done
     FROM uc_social.practice_challenges pc JOIN uc_social.members m ON m.id=CASE WHEN pc.sender=me THEN pc.recipient ELSE pc.sender END
     WHERE me IN(pc.sender,pc.recipient) ORDER BY pc.created DESC LIMIT 100)c),'[]'::jsonb),
    'blocked',coalesce((SELECT jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'player_id',m.player_id) ORDER BY m.name,m.id)
     FROM uc_social.member_blocks b JOIN uc_social.members m ON m.id=b.blocked WHERE b.owner=me),'[]'::jsonb));
 ELSIF op='masterFriendRequest' THEN
  who:=(p->>'id')::uuid;
  IF who IS NULL OR who=me OR NOT coalesce((uc_social.master_visibility(who)->>'profilePublic')::boolean,false)
    OR NOT EXISTS(SELECT 1 FROM uc_social.members WHERE id=who) THEN RAISE EXCEPTION 'Member unavailable'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||least(me,who)::text,0));
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||greatest(me,who)::text,0));
  IF NOT coalesce((uc_social.master_visibility(who)->>'profilePublic')::boolean,false) THEN RAISE EXCEPTION 'Member unavailable'; END IF;
  IF EXISTS(SELECT 1 FROM uc_social.member_blocks WHERE (owner=me AND blocked=who) OR (owner=who AND blocked=me)) THEN RAISE EXCEPTION 'Member unavailable'; END IF;
  IF EXISTS(SELECT 1 FROM uc_social.friendships WHERE member_a=least(me,who) AND member_b=greatest(me,who)) THEN RAISE EXCEPTION 'Friend request already exists';END IF;
  IF (SELECT count(*) FROM uc_social.friendships WHERE state='pending' AND requested_by=me)>=50 OR
     (SELECT count(*) FROM uc_social.friendships WHERE state='pending' AND who IN(member_a,member_b))>=100 THEN RAISE EXCEPTION 'Pending request limit reached'; END IF;
  INSERT INTO uc_social.friendships(member_a,member_b,requested_by) VALUES(least(me,who),greatest(me,who),me);
 ELSIF op='masterFriendAccept' THEN
  who:=(p->>'id')::uuid;
  IF who IS NOT NULL AND who<>me THEN
   PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||least(me,who)::text,0));
   PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||greatest(me,who)::text,0));
  END IF;
  UPDATE uc_social.friendships SET state='accepted' WHERE member_a=least(me,who) AND member_b=greatest(me,who) AND state='pending' AND requested_by=who AND who<>me;
  IF NOT FOUND THEN RAISE EXCEPTION 'Incoming friend request unavailable';END IF;
 ELSIF op='masterFriendRemove' THEN
  who:=(p->>'id')::uuid;
  IF who IS NOT NULL AND who<>me THEN
   PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||least(me,who)::text,0));
   PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||greatest(me,who)::text,0));
  END IF;
  DELETE FROM uc_social.friendships WHERE member_a=least(me,who) AND member_b=greatest(me,who) AND who<>me;
  IF NOT FOUND THEN RAISE EXCEPTION 'Friend relationship unavailable';END IF;
  -- Preserve existing challenges but stop any unfinished collaboration on removal.
  UPDATE uc_social.practice_challenges SET state='cancelled',updated=now() WHERE
   ((sender=me AND recipient=who) OR (sender=who AND recipient=me)) AND state IN ('pending','accepted');
 ELSIF op IN ('masterBlock','masterUnblock') THEN
  who:=(p->>'id')::uuid;
  IF who IS NULL OR who=me OR NOT EXISTS(SELECT 1 FROM uc_social.members WHERE id=who) THEN RAISE EXCEPTION 'Member unavailable';END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||least(me,who)::text,0));
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||greatest(me,who)::text,0));
  IF op='masterBlock' THEN
   IF (SELECT count(*) FROM uc_social.member_blocks WHERE owner=me)>=500 THEN RAISE EXCEPTION 'Block list limit reached';END IF;
   INSERT INTO uc_social.member_blocks(owner,blocked) VALUES(me,who) ON CONFLICT DO NOTHING;
   DELETE FROM uc_social.friendships WHERE member_a=least(me,who) AND member_b=greatest(me,who);
   UPDATE uc_social.practice_challenges SET state='cancelled',updated=now() WHERE
    ((sender=me AND recipient=who) OR (sender=who AND recipient=me)) AND state IN('pending','accepted');
  ELSE DELETE FROM uc_social.member_blocks WHERE owner=me AND blocked=who;
  END IF;
 ELSIF op='masterChallengeCreate' THEN
  who:=(p->>'id')::uuid;
  IF who IS NOT NULL AND who<>me THEN
   PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||least(me,who)::text,0));
   PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:friend:'||greatest(me,who)::text,0));
  END IF;
  IF who IS NULL OR NOT EXISTS(SELECT 1 FROM uc_social.friendships WHERE member_a=least(me,who) AND member_b=greatest(me,who) AND state='accepted')
    THEN RAISE EXCEPTION 'An accepted friendship is required';END IF;
  IF jsonb_typeof(p->'goal') IS DISTINCT FROM 'string' OR length(btrim(p->>'goal')) NOT BETWEEN 1 AND 120
    OR coalesce(p->>'activity','') NOT IN ('world','memory','maths','reflex','typing','knowledge','personal') THEN RAISE EXCEPTION 'Invalid challenge'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('uc:challenge:'||me::text,0));
  IF (SELECT count(*) FROM uc_social.practice_challenges WHERE sender=me AND state IN ('pending','accepted'))>=20 THEN RAISE EXCEPTION 'Open challenge limit reached'; END IF;
  INSERT INTO uc_social.practice_challenges(sender,recipient,activity,goal) VALUES(me,who,p->>'activity',btrim(p->>'goal'));
 ELSIF op IN ('masterChallengeAccept','masterChallengeDecline') THEN
  who:=(p->>'id')::uuid;
  UPDATE uc_social.practice_challenges SET state=CASE WHEN op='masterChallengeAccept' THEN 'accepted' ELSE 'declined' END,updated=now()
   WHERE id=who AND recipient=me AND state='pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Incoming challenge unavailable'; END IF;
 ELSIF op='masterChallengeComplete' THEN
  who:=(p->>'id')::uuid;
  UPDATE uc_social.practice_challenges SET sender_done=sender_done OR sender=me,recipient_done=recipient_done OR recipient=me,
   state=CASE WHEN (sender_done OR sender=me) AND (recipient_done OR recipient=me) THEN 'completed' ELSE 'accepted' END,updated=now()
   WHERE id=who AND me IN(sender,recipient) AND state='accepted';
  IF NOT FOUND THEN RAISE EXCEPTION 'Accepted challenge unavailable';END IF;
 ELSIF op='masterChallengeCancel' THEN
  who:=(p->>'id')::uuid;
  UPDATE uc_social.practice_challenges SET state='cancelled',updated=now() WHERE id=who AND me IN(sender,recipient) AND state IN('pending','accepted');
  IF NOT FOUND THEN RAISE EXCEPTION 'Open challenge unavailable';END IF;
 ELSIF op='masterContentQueue' THEN
  IF myrole NOT IN('Founder','Admin') THEN RAISE EXCEPTION 'Action unavailable';END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(c) ORDER BY c.created DESC) FROM
   (SELECT id,kind,content_id,revision_ref,change_summary,state,notes,created,reviewed,author=me AS mine FROM uc_social.content_reviews ORDER BY created DESC LIMIT 100)c),'[]'::jsonb);
 ELSIF op='masterContentPropose' THEN
  IF myrole NOT IN('Founder','Admin') THEN RAISE EXCEPTION 'Action unavailable';END IF;
  IF length(coalesce(p->>'contentId','')) NOT BETWEEN 1 AND 121 OR coalesce(p->>'contentId','')!~'^[A-Za-z0-9][A-Za-z0-9./:_-]{0,120}$'
    OR position('..' in p->>'contentId')>0 OR coalesce(p->>'revision','')!~'^([0-9a-f]{40}|[0-9a-f]{64})$'
    OR coalesce(p->>'kind','') NOT IN ('achievements','encyclopedia','handbook','recall','minigames','academics')
    OR length(btrim(coalesce(p->>'summary',''))) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Invalid content review';END IF;
  INSERT INTO uc_social.content_reviews(author,kind,content_id,revision_ref,change_summary) VALUES(me,p->>'kind',p->>'contentId',p->>'revision',btrim(p->>'summary')) RETURNING id INTO who;
 ELSIF op='masterContentReview' THEN
  IF myrole NOT IN('Founder','Admin') THEN RAISE EXCEPTION 'Action unavailable';END IF;
  who:=(p->>'id')::uuid;
  IF coalesce(p->>'state','') NOT IN ('approved','rejected') OR length(coalesce(p->>'notes',''))>500 THEN RAISE EXCEPTION 'Invalid review';END IF;
  UPDATE uc_social.content_reviews SET state=p->>'state',reviewer=me,notes=coalesce(p->>'notes',''),reviewed=now()
   WHERE id=who AND author<>me AND state='pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Another administrator must review pending content';END IF;
 ELSIF op='masterHealth' THEN
  IF myrole NOT IN('Founder','Admin') THEN RAISE EXCEPTION 'Action unavailable';END IF;
  RETURN jsonb_build_object('catalogueRows',(SELECT count(*) FROM public.achievement_core),
    'members',(SELECT count(*) FROM uc_social.members),'pendingEvidence',(SELECT count(*) FROM uc_social.claims WHERE state='Pending'),
    'openChallenges',(SELECT count(*) FROM uc_social.practice_challenges WHERE state IN ('pending','accepted')),
    'pendingContent',(SELECT count(*) FROM uc_social.content_reviews WHERE state='pending'),
    'lastAudit',(SELECT max(created) FROM uc_social.audit),'databaseTime',now());
 ELSIF op='masterModerationProfile' THEN
  IF myrole<>'Founder' THEN RAISE EXCEPTION 'Action unavailable';END IF;
  who:=(p->>'id')::uuid;
  result:=uc_social.dispatch_before_master_community('profile',jsonb_build_object('id',who));
  IF result IS NULL THEN RETURN NULL; END IF;
  INSERT INTO uc_social.audit VALUES(me,op,who::text,now());
  RETURN result-'progress'-'verified'-'posts'-'rank';
 ELSIF op='save' AND p->'appearance'?'namecard' AND coalesce(p->'appearance'->>'namecard','') NOT IN ('','stone','obsidian','gold','frost') THEN
  RAISE EXCEPTION 'Invalid namecard';
 ELSE
  -- All baseline moderation, claim, title and invitation checks remain unchanged.
  RETURN uc_social.dispatch_before_master_community(op,p);
 END IF;
 INSERT INTO uc_social.audit VALUES(me,op,coalesce(who::text,''),now());
 RETURN 'true'::jsonb;
END $$;
REVOKE ALL ON FUNCTION uc_social.dispatch(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION uc_social.dispatch(text,jsonb) TO anon,authenticated;
-- Replace the public invoker to ensure it resolves the guarded entry point.
CREATE OR REPLACE FUNCTION public.uc_social_api(op text,p jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT uc_social.dispatch(op,p)$$;
REVOKE ALL ON FUNCTION public.uc_social_api(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.uc_social_api(text,jsonb) TO anon,authenticated;

-- Candidate is not a production migration. Keep the review transaction non-applying by default.
ROLLBACK;
