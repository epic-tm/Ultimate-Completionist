DO $$ DECLARE b public.learning_sync_before%ROWTYPE; BEGIN
 SELECT * INTO b FROM public.learning_sync_before;
 IF b.members IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m)
 OR b.saves IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q)
 OR b.claims IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c)
 OR b.awards IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a)
 OR b.catalogue IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY domain)) FROM public.achievement_core a)
 OR b.posts IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY id)) FROM uc_social.posts a)
 OR b.audit IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY actor,action,subject,created)) FROM uc_social.audit a)
 OR b.dispatch IS DISTINCT FROM (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure)))
 OR b.visible_function IS DISTINCT FROM (SELECT md5(pg_get_functiondef('uc_social.visible_progress(uuid,jsonb)'::regprocedure)))
 THEN RAISE EXCEPTION 'Historical account data or existing functions changed';END IF;
END $$;
