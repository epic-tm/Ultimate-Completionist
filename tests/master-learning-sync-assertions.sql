-- Appended inside candidate rollback transaction.
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ BEGIN
 BEGIN PERFORM public.uc_learning_state_read('knowledge');RAISE EXCEPTION 'Guest read allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',0,1,'{}','10000000-0000-0000-0000-000000000001');RAISE EXCEPTION 'Guest write allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
RESET ROLE;
SET LOCAL ROLE service_role;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ BEGIN
 BEGIN PERFORM public.uc_learning_state_read('knowledge');RAISE EXCEPTION 'Service role read allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',0,1,'{}','10000000-0000-0000-0000-000000000001');RAISE EXCEPTION 'Service role write allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN PERFORM count(*) FROM uc_learning.states;RAISE EXCEPTION 'Service role direct table access allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000099',true);
DO $$ BEGIN
 BEGIN PERFORM public.uc_learning_state_read('knowledge');RAISE EXCEPTION 'Unconfirmed member read allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',0,1,'{}','10000000-0000-0000-0000-000000000001');RAISE EXCEPTION 'Unconfirmed member write allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $test$ DECLARE
 original jsonb:='{"bookmarks":["knowledge.physics.motion"],"milestones":{"skill.running":[0,1]},"last":"skill.running"}';
 updated jsonb:='{"bookmarks":["knowledge.physics.motion","knowledge.math.algebra"],"milestones":{"skill.running":[0,1,2]},"last":"knowledge.math.algebra"}';
 absent jsonb:='{"bookmarks":[],"milestones":{},"last":null}';
 academics jsonb:='{"version":1,"selected":"lc2028:physics:motion","topics":{"lc2028:physics:motion":{"learnedAt":1798326526000,"attempts":[{"kind":"diagnose","at":1798326526000,"score":0,"assisted":false,"delayed":false,"grading":"numeric"},{"kind":"guided","at":1798326527000,"score":0.5,"assisted":true,"delayed":false,"grading":"self"}]}}}';
 games jsonb:='[{"schema":1,"id":"world","variant":"Flags","mode":"practice","level":"normal","metric":"accuracy","value":92.4,"eligible":true,"date":"2026-12-27T23:00:00.000Z"}]';
 recall jsonb:='{"format":"uc-recall-backup-v1","model":"FSRS-6","settings":{"newLimit":20},"decks":[{"id":"deck:fixture","title":"Fixture private deck","description":"Private study","kind":"personal","archived":false}],"cards":[{"id":"card:fixture","deckId":"deck:fixture","front":"Fixture question","back":"Fixture answer","mediaFront":null,"mediaBack":null,"altFront":"","altBack":"","mask":null,"links":{"article":"knowledge.physics.motion","topic":"lc2028:physics:motion"},"tags":["physics"],"createdAt":"2026-12-27T10:00:00.000Z","archived":false,"schedule":{"state":2,"scheduleStatus":"review","cardId":"card:fixture","dueAt":"2026-12-28T10:00:00.000Z","lastReviewAt":"2026-12-27T10:00:00.000Z","stability":1,"difficulty":5,"reps":1,"lapses":0,"scheduledDays":1,"learningStep":0}}],"logs":[{"id":"review:fixture","cardId":"card:fixture","rating":3,"reviewTime":"2026-12-27T10:00:00.000Z","previousState":0,"previousReview":null,"dueAt":"2026-12-28T10:00:00.000Z"}]}';
 ear jsonb:='[{"variant":"intervals","level":"foundation","mode":"practice","date":"2026-12-27","count":10,"correct":8}]';
 strategy jsonb:='[{"dataset":"strategy-v1","variant":"coordinates","level":"foundation","mode":"practice","date":"2026-12-27","count":10,"correct":8},{"dataset":"strategy-v1","variant":"square-colours","level":"challenge","mode":"daily","date":"2026-12-28","count":10,"correct":10},{"dataset":"strategy-v1","variant":"attack-map","level":"foundation","mode":"unlimited","date":"2026-12-28","count":2,"correct":1},{"dataset":"strategy-v1","variant":"mate-in-one","level":"foundation","mode":"practice","date":"2026-12-28","count":10,"correct":9},{"dataset":"strategy-v1","variant":"mate-in-two","level":"challenge","mode":"daily","date":"2026-12-28","count":10,"correct":4}]';
 result jsonb; x record; recall_null jsonb; current_games jsonb; envelope jsonb;
BEGIN
 result:=public.uc_learning_state_read('knowledge');
 IF result->>'status'<>'empty' OR result->>'revision'<>'0' OR result->'payload'<>'null'::jsonb THEN RAISE EXCEPTION 'Initial empty snapshot invalid';END IF;
 result:=public.uc_learning_state_write('knowledge',0,1,original,'10000000-0000-0000-0000-000000000001');
 IF result->>'status'<>'ok' OR result->>'revision'<>'1' OR result->>'replayed'<>'false' THEN RAISE EXCEPTION 'Create failed';END IF;
 result:=public.uc_learning_state_write('knowledge',0,1,original,'10000000-0000-0000-0000-000000000001');
 IF result->>'replayed'<>'true' OR result->>'revision'<>'1' THEN RAISE EXCEPTION 'Idempotent creation replay failed';END IF;
 result:=public.uc_learning_state_write('knowledge',1,1,updated,'10000000-0000-0000-0000-000000000001');
 IF result->>'code'<>'mutation_reuse' OR result->>'revision'<>'1' THEN RAISE EXCEPTION 'Mutation ID reuse allowed';END IF;
 result:=public.uc_learning_state_write('knowledge',0,1,absent,'10000000-0000-0000-0000-000000000002');
 IF result->>'code'<>'stale_revision' OR result->>'revision'<>'1' THEN RAISE EXCEPTION 'Stale create did not conflict';END IF;
 result:=public.uc_learning_state_write('knowledge',1,1,updated,'10000000-0000-0000-0000-000000000003');
 IF result->>'status'<>'ok' OR result->>'revision'<>'2' THEN RAISE EXCEPTION 'CAS update failed';END IF;
 result:=public.uc_learning_state_write('knowledge',1,1,updated,'10000000-0000-0000-0000-000000000003');
 IF result->>'replayed'<>'true' OR result->>'revision'<>'2' THEN RAISE EXCEPTION 'Idempotent update replay failed';END IF;
 result:=public.uc_learning_state_write('knowledge',1,1,original,'10000000-0000-0000-0000-000000000004');
 IF result->>'status'<>'conflict' OR result->>'revision'<>'2' OR public.uc_learning_state_read('knowledge')->'payload'<>updated THEN RAISE EXCEPTION 'Stale client overwrote new data';END IF;
 result:=public.uc_learning_state_write('paths',9,1,'{}','10000000-0000-0000-0000-000000000005');
 IF result->>'code'<>'stale_revision' OR result->>'revision'<>'0' THEN RAISE EXCEPTION 'Stale revision on absent namespace created data';END IF;
 FOR x IN SELECT * FROM (VALUES
  ('paths','{"geography":[0,2,5]}'::jsonb,'10000000-0000-0000-0000-000000000006'::uuid),
  ('academics',academics,'10000000-0000-0000-0000-000000000007'::uuid),
  ('minigames',games,'10000000-0000-0000-0000-000000000008'::uuid),
  ('recall',recall,'10000000-0000-0000-0000-000000000009'::uuid)
 ) v(ns,payload,mutation) LOOP
  result:=public.uc_learning_state_write(x.ns,0,1,x.payload,x.mutation);
  IF result->>'status'<>'ok' OR result->>'revision'<>'1' OR public.uc_learning_state_read(x.ns)->'payload'<>x.payload
   THEN RAISE EXCEPTION 'Valid namespace could not round-trip: %',x.ns;END IF;
 END LOOP;
 result:=public.uc_learning_state_write('minigames',1,1,jsonb_build_object('records',games,'earHistory',ear),'10000000-0000-0000-0000-000000000020');
 IF result->>'revision'<>'2' OR public.uc_learning_state_read('minigames')->'payload'->'earHistory'<>ear THEN RAISE EXCEPTION 'Ear Lab optional history round-trip failed';END IF;
 -- Exact real historical absence, explicitly labelled 87/195 editions and
 -- new-only Location markers / typed Capital recall, plus Proportions.
 current_games:=games||jsonb_build_array(
  games->0||'{"variant":"Capitals","contentVersion":"world-87-v1"}'::jsonb,
  games->0||'{"variant":"Capitals","contentVersion":"world-195-v2"}'::jsonb,
  games->0||'{"variant":"Location markers","contentVersion":"world-195-v2"}'::jsonb,
  games->0||'{"variant":"Capital recall","contentVersion":"world-195-capital-recall-v1","value":83.3}'::jsonb,
  games->0||'{"id":"maths","variant":"Proportions","value":91.7}'::jsonb);
 envelope:=jsonb_build_object('records',current_games,'earHistory',ear,'strategyHistory',strategy);
 result:=public.uc_learning_state_write('minigames',2,1,envelope,'10000000-0000-0000-0000-000000000024');
 IF result->>'status'<>'ok' OR result->>'revision'<>'3' OR public.uc_learning_state_read('minigames')->'payload'<>envelope THEN RAISE EXCEPTION 'Current versioned minigame envelope failed exact round trip';END IF;
 result:=public.uc_learning_state_write('minigames',2,1,envelope,'10000000-0000-0000-0000-000000000024');
 IF result->>'replayed'<>'true' OR result->>'revision'<>'3' THEN RAISE EXCEPTION 'Current versioned minigame exact replay failed';END IF;
 result:=public.uc_learning_state_write('minigames',3,1,games,'10000000-0000-0000-0000-000000000024');
 IF result->>'code'<>'mutation_reuse' OR result->>'revision'<>'3' THEN RAISE EXCEPTION 'Minigame mutation reuse allowed';END IF;
 result:=public.uc_learning_state_write('minigames',2,1,games,'10000000-0000-0000-0000-000000000025');
 IF result->>'code'<>'stale_revision' OR result->>'revision'<>'3' OR public.uc_learning_state_read('minigames')->'payload'<>envelope THEN RAISE EXCEPTION 'Old minigame array stale write changed current payload';END IF;
 -- Current text-only Recall cards emit occlusionGroup:null; legacy cards omit it.
 recall_null:=jsonb_set(recall,'{cards,0,occlusionGroup}','null'::jsonb);
 result:=public.uc_learning_state_write('recall',1,1,recall_null,'10000000-0000-0000-0000-000000000021');
 IF result->>'status'<>'ok' OR result->>'revision'<>'2' OR public.uc_learning_state_read('recall')->'payload'<>recall_null OR public.uc_learning_state_read('recall')->>'schemaVersion'<>'1' THEN RAISE EXCEPTION 'Recall null occlusion group did not round-trip';END IF;
 result:=public.uc_learning_state_write('recall',1,1,recall_null,'10000000-0000-0000-0000-000000000021');
 IF result->>'replayed'<>'true' OR result->>'revision'<>'2' THEN RAISE EXCEPTION 'Recall null-group exact replay failed';END IF;
 result:=public.uc_learning_state_write('recall',1,1,recall,'10000000-0000-0000-0000-000000000022');
 IF result->>'code'<>'stale_revision' OR result->>'revision'<>'2' OR public.uc_learning_state_read('recall')->'payload'<>recall_null THEN RAISE EXCEPTION 'Legacy Recall stale CAS changed current data';END IF;
 -- All invalid inputs must fail atomically with the same bounded input error.
 FOR x IN SELECT * FROM (VALUES
  ('achievements',0::bigint,1,'{}'::jsonb),('profile',0,1,'{}'),('dailies',0,1,'{}'),('resume',0,1,'{}'),
  ('knowledge',2,2,updated),('knowledge',-1,1,updated),('knowledge',9007199254740991,1,updated),
  ('knowledge',2,1,'{"bookmarks":["knowledge.math.algebra","knowledge.math.algebra"],"milestones":{},"last":null}'),
  ('knowledge',2,1,'{"bookmarks":[],"milestones":{},"last":null,"member_id":"00000000-0000-0000-0000-000000000003"}'),
  ('knowledge',2,1,jsonb_build_object('bookmarks',jsonb_build_array(repeat('a',300000)),'milestones','{}'::jsonb,'last','null'::jsonb)),
  ('knowledge',2,1,'{"bookmarks":[],"milestones":{"__proto__":[1]},"last":null}'),
  ('paths',1,1,'{"geography":[-1,6]}'),('paths',1,1,'{"constructor":[1]}'),('paths',1,1,'{"geography":[0,0]}'),
  ('academics',1,1,jsonb_set(academics,'{topics,lc2028:physics:motion,attempts,0,score}','99')),
  ('academics',1,1,jsonb_set(academics,'{topics,lc2028:physics:motion,attempts,0,assisted}','"false"')),
  ('minigames',3,1,jsonb_set(games,'{0,value}','100.1')),
  ('minigames',3,1,jsonb_set(games,'{0,date}','"2026-02-31T10:00:00.000Z"')),
  ('minigames',3,1,jsonb_set(games,'{0,mode}','"ranked"')),
  ('minigames',3,1,jsonb_set(games,'{0,achievement}','"physical/p-run5"')),
  ('minigames',3,1,jsonb_build_object('records',games,'earHistory',jsonb_set(ear,'{0,correct}','11'))),
  ('minigames',3,1,jsonb_build_object('records',games,'earHistory',jsonb_set(ear,'{0,date}','"2026-02-31"'))),
  ('minigames',3,1,jsonb_build_object('records',games,'earHistory',jsonb_set(ear,'{0,mode}','"ranked"'))),
  ('minigames',3,1,jsonb_set(envelope,'{records,4,answer}','"raw private answer"')),
  ('minigames',3,1,jsonb_set(envelope,'{records,4,contentVersion}','"world-195-v2"')),
  ('minigames',3,1,jsonb_set(envelope,'{records,4,contentVersion}','"world-87-v1"')),
  ('minigames',3,1,envelope#-'{records,4,contentVersion}'),
  ('minigames',3,1,jsonb_set(envelope,'{records,4,contentVersion}','null')),
  ('minigames',3,1,jsonb_set(envelope,'{records,4,contentVersion}','123')),
  ('minigames',3,1,jsonb_set(envelope,'{records,4,contentVersion}','{}')),
  ('minigames',3,1,jsonb_set(envelope,'{records,3,contentVersion}','"world-87-v1"')),
  ('minigames',3,1,envelope#-'{records,3,contentVersion}'),
  ('minigames',3,1,jsonb_set(envelope,'{records,2,contentVersion}','"world-195-capital-recall-v1"')),
  ('minigames',3,1,jsonb_set(envelope,'{records,2,contentVersion}','"world-999-future"')),
  ('minigames',3,1,jsonb_set(envelope,'{records,2,contentVersion}',to_jsonb(repeat('x',65)))),
  ('minigames',3,1,jsonb_set(envelope,'{records,2,contentVersion}','"<script>"')),
  ('minigames',3,1,jsonb_set(envelope,'{records,5,contentVersion}','"world-195-v2"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,rawAnswer}','"private answer"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,moves}','["e2e4"]')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,rank}','100')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,dataset}','"strategy-v2"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,variant}','"unknown"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,count}','0')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,correct}','11')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,date}','"2026-02-31"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,mode}','"ranked"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory,0,level}','"normal"')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory}','null')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory}','{}')),
  ('minigames',3,1,jsonb_set(envelope,'{strategyHistory}',(SELECT jsonb_agg(strategy->0) FROM generate_series(1,101)))),
  ('minigames',3,1,jsonb_set(envelope,'{unknownField}','true')),
  ('recall',2,1,jsonb_set(recall,'{cards,0,mediaFront}','"data:image/png;base64,abc"')),
  ('recall',2,1,jsonb_set(recall,'{cards,0,mediaBack}','"https://fixture.invalid/media"')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,occlusionGroup}','{}')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,occlusionGroup}','{"id":"occlusion:test","count":2,"index":1,"mode":"all","context":[{"x":1,"y":1,"w":10,"h":10}]}')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,occlusionGroup}','[]')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,occlusionGroup}','"null"')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,occlusionGroup}','false')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,occlusionGroup}','0')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,mask}','{"x":1,"y":1,"w":10,"h":10}')),
  ('recall',2,1,jsonb_set(recall_null,'{cards,0,unexpected}','null')),
  ('recall',2,1,jsonb_set(recall,'{cards,0,links,article}','"https://fixture.invalid/"')),
  ('recall',2,1,jsonb_set(recall,'{cards,0,deckId}','"deck:unknown"')),
  ('recall',2,1,jsonb_set(recall,'{cards,0,schedule,cardId}','"card:wrong"')),
  ('recall',2,1,jsonb_set(recall,'{logs}','[]')),
  ('recall',2,1,jsonb_set(recall,'{logs,0,previousReview}','"2026-12-26T10:00:00.000Z"')),
  ('recall',2,1,jsonb_set(recall,'{logs,0,dueAt}','"2026-12-29T10:00:00.000Z"'))
 ) t(ns,expected,version,payload) LOOP
  BEGIN
   PERFORM public.uc_learning_state_write(x.ns,x.expected,x.version,x.payload,'10000000-0000-0000-0000-000000000010');
   RAISE EXCEPTION 'Invalid write allowed for namespace %',x.ns;
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 END LOOP;
 IF public.uc_learning_state_read('knowledge')->'payload'<>updated OR public.uc_learning_state_read('recall')->'payload'<>recall_null OR public.uc_learning_state_read('recall')->>'revision'<>'2'
  OR public.uc_learning_state_read('minigames')->'payload'<>envelope OR public.uc_learning_state_read('minigames')->>'revision'<>'3'
 THEN RAISE EXCEPTION 'Invalid writes changed accepted state';END IF;
 -- Old array and old envelope remain wire-compatible after a current write.
 result:=public.uc_learning_state_write('minigames',3,1,games,'10000000-0000-0000-0000-000000000026');
 IF result->>'status'<>'ok' OR result->>'revision'<>'4' OR public.uc_learning_state_read('minigames')->'payload'<>games THEN RAISE EXCEPTION 'Legacy minigame array no longer accepted';END IF;
 result:=public.uc_learning_state_write('minigames',4,1,jsonb_build_object('records',games,'earHistory',ear),'10000000-0000-0000-0000-000000000027');
 IF result->>'status'<>'ok' OR result->>'revision'<>'5' OR public.uc_learning_state_read('minigames')->'payload'<>jsonb_build_object('records',games,'earHistory',ear) THEN RAISE EXCEPTION 'Legacy Ear envelope no longer accepted';END IF;
 result:=public.uc_learning_state_write('recall',2,1,recall,'10000000-0000-0000-0000-000000000023');
 IF result->>'status'<>'ok' OR result->>'revision'<>'3' OR public.uc_learning_state_read('recall')->'payload'<>recall THEN RAISE EXCEPTION 'Legacy absent group no longer accepted after current null snapshot';END IF;
 BEGIN PERFORM public.uc_learning_state_read('achievements');RAISE EXCEPTION 'Invalid namespace read';EXCEPTION WHEN invalid_parameter_value THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',1,1,'{}',NULL);RAISE EXCEPTION 'Null mutation ID allowed';EXCEPTION WHEN invalid_parameter_value THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',NULL,1,'{}','10000000-0000-0000-0000-000000000010');RAISE EXCEPTION 'Null revision allowed';EXCEPTION WHEN invalid_parameter_value THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',1,NULL,'{}','10000000-0000-0000-0000-000000000010');RAISE EXCEPTION 'Null version allowed';EXCEPTION WHEN invalid_parameter_value THEN NULL;END;
 BEGIN PERFORM public.uc_learning_state_write('paths',1,1,NULL,'10000000-0000-0000-0000-000000000010');RAISE EXCEPTION 'Null payload allowed';EXCEPTION WHEN invalid_parameter_value THEN NULL;END;
 BEGIN PERFORM count(*) FROM uc_learning.states;RAISE EXCEPTION 'Direct authenticated read allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN DELETE FROM uc_learning.states;RAISE EXCEPTION 'Direct authenticated mutation allowed';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $test$;

SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
DO $$ DECLARE b jsonb; BEGIN
 IF public.uc_learning_state_read('knowledge')->>'status'<>'empty' THEN RAISE EXCEPTION 'Second account reads first account data';END IF;
 b:=public.uc_learning_state_write('knowledge',0,1,'{"bookmarks":["knowledge.history.industrial"],"milestones":{},"last":null}','10000000-0000-0000-0000-000000000011');
 IF b->>'status'<>'ok' OR b->>'revision'<>'1' THEN RAISE EXCEPTION 'Second account namespace collides';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ BEGIN
 IF public.uc_learning_state_read('knowledge')->>'revision'<>'2' THEN RAISE EXCEPTION 'Cross-account write altered revision';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$ BEGIN
 IF public.uc_learning_state_read('knowledge')->>'status'<>'empty' THEN RAISE EXCEPTION 'Founder can read member study state';END IF;
END $$;
RESET ROLE;

-- Direct RLS defense test with the NOLOGIN function-owner role (fixture superuser
-- can SET ROLE; authenticated and anon cannot become this role).
SET LOCAL ROLE uc_learning_rpc;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
DO $$ DECLARE changed integer; BEGIN
 IF (SELECT count(*) FROM uc_learning.states)<>5 OR EXISTS(SELECT 1 FROM uc_learning.states WHERE member_id<>'00000000-0000-0000-0000-000000000002') THEN RAISE EXCEPTION 'Owner RLS read isolation failed';END IF;
 BEGIN
  INSERT INTO uc_learning.states VALUES('00000000-0000-0000-0000-000000000003','paths',1,1,'{}','10000000-0000-0000-0000-000000000012',now());RAISE EXCEPTION 'Cross-owner insert allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 UPDATE uc_learning.states SET payload='{}' WHERE member_id='00000000-0000-0000-0000-000000000003' AND namespace='knowledge';
 GET DIAGNOSTICS changed=ROW_COUNT;IF changed<>0 THEN RAISE EXCEPTION 'Cross-owner update allowed';END IF;
 BEGIN
  UPDATE uc_learning.states SET member_id='00000000-0000-0000-0000-000000000003' WHERE namespace='paths';RAISE EXCEPTION 'Owner reassignment allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN DELETE FROM uc_learning.states;RAISE EXCEPTION 'Executor DELETE grant exists';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
 BEGIN PERFORM count(*) FROM uc_social.members;RAISE EXCEPTION 'Executor reads member table directly';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
RESET ROLE;

DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='uc_learning_rpc' AND (rolcanlogin OR rolbypassrls OR rolsuper)) THEN RAISE EXCEPTION 'Privilege boundary failed';END IF;
 IF (SELECT count(*) FROM uc_learning.states)<>6 THEN RAISE EXCEPTION 'Unexpected private state row count';END IF;
 IF EXISTS(SELECT 1 FROM uc_learning.states WHERE NOT uc_learning.valid_payload(namespace,payload)) THEN RAISE EXCEPTION 'Malformed row persisted';END IF;
 IF NOT uc_learning.is_iso('"2126-12-27T10:00:00.000Z"') OR uc_learning.is_iso('"2026-02-31T10:00:00.000Z"') THEN RAISE EXCEPTION 'Long FSRS interval or invalid date handling failed';END IF;
END $$;
