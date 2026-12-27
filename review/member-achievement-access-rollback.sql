-- REVIEW CANDIDATE ONLY; no production writes authorized.
BEGIN;
DO $review$
DECLARE original text; revised text;
  restored_gate constant text := 'if op in (''claims'',''submit'',''review'') and myrole<>''Founder'' then raise exception ''Achievements are temporarily locked'';end if;';
  member_gate constant text := 'if op = ''review'' and not can_review then raise exception ''Action unavailable'';end if;';
BEGIN
  SELECT pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure) INTO original;
  IF original IS NULL OR (length(original)-length(replace(original,member_gate,'')))<>length(member_gate) THEN
    RAISE EXCEPTION 'Expected one staged review gate; inspect actual function and abort';
  END IF;
  revised:=replace(original,member_gate,restored_gate);
  EXECUTE revised;
END $review$;
ROLLBACK;
