-- Only synthetic fixture records; run after pre-existing staging fixture setup.
CREATE TABLE public.learning_sync_before AS SELECT
 (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m) members,
 (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q) saves,
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c) claims,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a) awards,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY domain)) FROM public.achievement_core a) catalogue,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY id)) FROM uc_social.posts a) posts,
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY actor,action,subject,created)) FROM uc_social.audit a) audit,
 (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) dispatch,
 (SELECT md5(pg_get_functiondef('uc_social.visible_progress(uuid,jsonb)'::regprocedure))) visible_function,
 (SELECT proacl::text FROM pg_proc WHERE oid='auth.uid()'::regprocedure) auth_uid_acl;

-- Fixture-only platform-default simulation: new objects would receive service
-- grants unless the candidate explicitly revokes them. No service credential.
CREATE ROLE service_role NOLOGIN BYPASSRLS;
ALTER DEFAULT PRIVILEGES GRANT SELECT,INSERT,UPDATE,DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES GRANT EXECUTE ON FUNCTIONS TO service_role;
