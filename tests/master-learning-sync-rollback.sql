DO $$ DECLARE b public.learning_sync_before%ROWTYPE; BEGIN
 SELECT * INTO b FROM public.learning_sync_before;
 IF to_regnamespace('uc_learning') IS NOT NULL OR to_regrole('uc_learning_rpc') IS NOT NULL
 OR to_regprocedure('public.uc_learning_state_read(text)') IS NOT NULL
 OR to_regprocedure('public.uc_learning_state_write(text,bigint,integer,jsonb,uuid)') IS NOT NULL
 OR b.auth_uid_acl IS DISTINCT FROM (SELECT proacl::text FROM pg_proc WHERE oid='auth.uid()'::regprocedure)
 THEN RAISE EXCEPTION 'Candidate schema/role/functions/ACL did not fully roll back';END IF;
END $$;
