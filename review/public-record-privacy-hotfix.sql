-- INDEPENDENT REVIEW CANDIDATE. Not in automatic migrations; rollback by default.
-- Scope: redact health/study measurement rows only when another person (or anon)
-- requests a public profile. No record updates, no schema/data deletion, no role changes.
BEGIN;
DO $hotfix$
DECLARE
 original text;
 replacement text;
 expected constant text := 'and r->>''date'' ~ ''^20[0-9]{2}-[0-9]{2}-[0-9]{2}$''';
 guard constant text := 'and (coalesce(auth.uid()=member_id,false) or r->>''metric'' not in (''1'',''14'',''30'',''31'',''34''))';
 old_acl aclitem[];
 old_owner oid;
 old_security boolean;
 old_volatility "char";
 old_config text[];
 actual_oid oid;
BEGIN
 actual_oid:='uc_social.visible_progress(uuid,jsonb)'::regprocedure::oid;
 SELECT pg_get_functiondef(oid),proacl,proowner,prosecdef,provolatile,proconfig
 INTO original,old_acl,old_owner,old_security,old_volatility,old_config
 FROM pg_catalog.pg_proc WHERE oid=actual_oid;
 IF original IS NULL OR position(guard IN original)>0
    OR position('from public.quest_saves where user_id=member_id' IN original)=0
    OR position('''metric'',(r->>''metric'')::int' IN original)=0
    OR (length(original)-length(replace(original,expected,'')))<>length(expected)
 THEN RAISE EXCEPTION 'Unexpected or already changed visible_progress definition; review deployed function and stop'; END IF;
 IF pg_catalog.has_function_privilege('anon',actual_oid,'EXECUTE')
    OR pg_catalog.has_function_privilege('authenticated',actual_oid,'EXECUTE')
 THEN RAISE EXCEPTION 'Unexpected direct access to private aggregate function; review ACLs and stop'; END IF;
 -- Use the authenticated JWT identity, not the SECURITY DEFINER's current_user.
 -- Existing public results remain unchanged except the five identified record IDs.
 -- Compare as text to avoid introducing an unsafe cast on malformed stored rows.
 replacement:=replace(original,expected,expected||E'\n     '||guard);
 EXECUTE replacement;
 IF NOT EXISTS(SELECT 1 FROM pg_catalog.pg_proc p WHERE p.oid=actual_oid
  AND p.proacl IS NOT DISTINCT FROM old_acl AND p.proowner=old_owner
  AND p.prosecdef=old_security AND p.provolatile=old_volatility
  AND p.proconfig IS NOT DISTINCT FROM old_config)
 THEN RAISE EXCEPTION 'Function metadata/ACL changed; stop';END IF;
 IF pg_catalog.has_function_privilege('anon',actual_oid,'EXECUTE')
    OR pg_catalog.has_function_privilege('authenticated',actual_oid,'EXECUTE')
 THEN RAISE EXCEPTION 'Direct access must remain denied'; END IF;
END $hotfix$;
-- Staging assertions are added by the disposable test harness before rollback.
ROLLBACK;
