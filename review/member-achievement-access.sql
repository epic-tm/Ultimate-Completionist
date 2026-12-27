-- REVIEW CANDIDATE ONLY: intentionally outside supabase/migrations.
-- Never apply to production until catalogue compatibility and staging tests pass,
-- and Epic explicitly approves this access change. Execute as migration owner.
-- The default web switches remain false; server authority is independent.
BEGIN;
DO $review$
DECLARE original text; revised text;
  gate constant text := 'if op in (''claims'',''submit'',''review'') and myrole<>''Founder'' then raise exception ''Achievements are temporarily locked'';end if;';
  member_gate constant text := 'if op = ''review'' and not can_review then raise exception ''Action unavailable'';end if;';
BEGIN
  SELECT pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure) INTO original;
  IF original IS NULL OR (length(original)-length(replace(original,gate,'')))<>length(gate) THEN
    RAISE EXCEPTION 'Expected one temporary gate; inspect actual function and abort';
  END IF;
  -- The existing precondition rejects accounts without confirmed membership.
  -- Existing review branch already requires can_review, pending and member<>me.
  -- Preserve all other RPC operations, rights, grants and security checks.
  revised:=replace(original,gate,member_gate);
  EXECUTE revised;
END $review$;
-- Run staging permission and integrity assertions before COMMIT.
-- Keep this candidate non-automatic: default to rollback even if run verbatim.
ROLLBACK;
