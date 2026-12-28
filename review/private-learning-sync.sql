-- REVIEW CANDIDATE ONLY. Additive private learning storage; NOT automatic migration.
-- Execute only against disposable or explicitly authorized staging databases.
-- Does not import any local data, enable any frontend, or modify existing saves.
BEGIN;

CREATE ROLE uc_learning_rpc NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE SCHEMA uc_learning;
REVOKE ALL ON SCHEMA uc_learning FROM PUBLIC,anon,authenticated;
GRANT USAGE ON SCHEMA uc_learning,auth TO uc_learning_rpc;
GRANT EXECUTE ON FUNCTION auth.uid() TO uc_learning_rpc;

-- Least privilege: only this tightly scoped helper may inspect confirmed member
-- existence. It never accepts a member ID or returns profile/progress data.
CREATE FUNCTION uc_learning.confirmed_member() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT m.id FROM uc_social.members m WHERE m.id=auth.uid()
$$;

CREATE FUNCTION uc_learning.max_bytes(ns text) RETURNS integer
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE ns WHEN 'knowledge' THEN 262144 WHEN 'paths' THEN 131072
 WHEN 'academics' THEN 2097152 WHEN 'recall' THEN 4194304 WHEN 'minigames' THEN 131072 END
$$;

-- Every permitted shape is explicit. No arbitrary nested objects, extensions,
-- URLs/media fields, account IDs, rank claims or achievement inputs are accepted.
CREATE FUNCTION uc_learning.keys_exact(v jsonb, allowed text[], required text[]) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE WHEN jsonb_typeof(v)='object' THEN v ?& required AND NOT EXISTS(
  SELECT 1 FROM jsonb_object_keys(v) k WHERE NOT(k=ANY(allowed))) ELSE false END
$$;
CREATE FUNCTION uc_learning.is_id(v jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT coalesce(jsonb_typeof(v)='string' AND (v#>>'{}') ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,139}$'
 AND position('..' IN (v#>>'{}'))=0 AND position('://' IN (v#>>'{}'))=0
 AND (v#>>'{}')!~*'^(https?|ftp|file|data|javascript|blob|mailto|about):' AND (v#>>'{}')!~'(^|[.:/])(__proto__|constructor|prototype)($|[.:/])',false)
$$;
CREATE FUNCTION uc_learning.is_string(v jsonb,lo integer,hi integer) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT coalesce(jsonb_typeof(v)='string' AND length(v#>>'{}') BETWEEN lo AND hi,false)
$$;
CREATE FUNCTION uc_learning.is_num(v jsonb,lo numeric,hi numeric) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE WHEN jsonb_typeof(v)='number' THEN (v#>>'{}')::numeric BETWEEN lo AND hi ELSE false END
$$;
CREATE FUNCTION uc_learning.is_int(v jsonb,lo numeric,hi numeric) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE WHEN jsonb_typeof(v)='number' THEN (v#>>'{}')::numeric BETWEEN lo AND hi
  AND trunc((v#>>'{}')::numeric)=(v#>>'{}')::numeric ELSE false END
$$;
CREATE FUNCTION uc_learning.is_bool(v jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT coalesce(jsonb_typeof(v)='boolean',false)
$$;
CREATE FUNCTION uc_learning.is_iso(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE s text; t timestamptz;
BEGIN
 IF jsonb_typeof(v) IS DISTINCT FROM 'string' THEN RETURN false;END IF;
 s:=v#>>'{}';
 IF s!~'^(19[7-9][0-9]|[2-9][0-9]{3})-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$' THEN RETURN false;END IF;
 BEGIN t:=s::timestamptz; EXCEPTION WHEN datetime_field_overflow OR invalid_datetime_format THEN RETURN false;END;
 RETURN to_char(t AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')=s;
END $$;
CREATE FUNCTION uc_learning.id_array(v jsonb,max_items integer) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE WHEN jsonb_typeof(v)='array' THEN jsonb_array_length(v)<=max_items
 AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(v) a WHERE NOT uc_learning.is_id(a))
 AND (SELECT count(DISTINCT a)=count(*) FROM jsonb_array_elements(v) a)
 ELSE false END
$$;
CREATE FUNCTION uc_learning.int_set(v jsonb,max_items integer,max_value integer) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT CASE WHEN jsonb_typeof(v)='array' THEN jsonb_array_length(v)<=max_items
 AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(v) a WHERE NOT uc_learning.is_int(a,0,max_value))
 AND (SELECT count(DISTINCT a)=count(*) FROM jsonb_array_elements(v) a)
 ELSE false END
$$;
CREATE FUNCTION uc_learning.completed_map(v jsonb,max_keys integer,max_items integer,max_value integer) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE k text; item jsonb;
BEGIN
 IF jsonb_typeof(v) IS DISTINCT FROM 'object' THEN RETURN false;END IF;
 IF (SELECT count(*) FROM jsonb_object_keys(v))>max_keys THEN RETURN false;END IF;
 FOR k,item IN SELECT key,value FROM jsonb_each(v) LOOP
  IF NOT uc_learning.is_id(to_jsonb(k)) OR NOT uc_learning.int_set(item,max_items,max_value) THEN RETURN false;END IF;
 END LOOP;
 RETURN true;
END $$;

CREATE FUNCTION uc_learning.valid_knowledge(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
BEGIN
 IF NOT uc_learning.keys_exact(v,ARRAY['bookmarks','milestones','last'],ARRAY['bookmarks','milestones','last']) THEN RETURN false;END IF;
 RETURN uc_learning.id_array(v->'bookmarks',5000)
  AND uc_learning.completed_map(v->'milestones',5000,256,255)
  AND (v->'last'='null'::jsonb OR uc_learning.is_id(v->'last'));
END $$;

CREATE FUNCTION uc_learning.valid_academics(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE k text; item jsonb; a jsonb;
BEGIN
 IF NOT uc_learning.keys_exact(v,ARRAY['version','selected','topics'],ARRAY['version','selected','topics']) THEN RETURN false;END IF;
 IF v->'version'<>'1'::jsonb OR NOT(v->'selected'='null'::jsonb OR (
  uc_learning.is_id(v->'selected') AND (v->>'selected')~'^lc2028:[a-z]+:[a-z0-9-]+$'))
  OR jsonb_typeof(v->'topics') IS DISTINCT FROM 'object' THEN RETURN false;END IF;
 IF (SELECT count(*) FROM jsonb_object_keys(v->'topics'))>2000 THEN RETURN false;END IF;
 FOR k,item IN SELECT key,value FROM jsonb_each(v->'topics') LOOP
  IF NOT uc_learning.is_id(to_jsonb(k)) OR k!~'^lc2028:[a-z]+:[a-z0-9-]+$'
    OR NOT uc_learning.keys_exact(item,ARRAY['learnedAt','attempts'],ARRAY['learnedAt','attempts'])
    OR NOT uc_learning.is_int(item->'learnedAt',0,253402300799999)
    OR jsonb_typeof(item->'attempts') IS DISTINCT FROM 'array' THEN RETURN false;END IF;
  IF jsonb_array_length(item->'attempts')>10000 THEN RETURN false;END IF;
  FOR a IN SELECT value FROM jsonb_array_elements(item->'attempts') LOOP
   IF NOT uc_learning.keys_exact(a,ARRAY['kind','at','score','assisted','delayed','grading'],ARRAY['kind','at','score','assisted','delayed','grading'])
    OR coalesce(a->>'kind','') NOT IN ('diagnose','guided','independent','transfer','retention')
    OR jsonb_typeof(a->'kind') IS DISTINCT FROM 'string'
    OR a->'score' NOT IN ('0'::jsonb,'0.5'::jsonb,'1'::jsonb)
    OR NOT uc_learning.is_int(a->'at',0,253402300799999)
    OR NOT uc_learning.is_bool(a->'assisted') OR NOT uc_learning.is_bool(a->'delayed')
    OR jsonb_typeof(a->'grading') IS DISTINCT FROM 'string' OR coalesce(a->>'grading','') NOT IN('numeric','self')
   THEN RETURN false;END IF;
  END LOOP;
 END LOOP;
 RETURN true;
END $$;

CREATE FUNCTION uc_learning.valid_game_records(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE item jsonb;
BEGIN
 IF jsonb_typeof(v) IS DISTINCT FROM 'array' THEN RETURN false;END IF;
 IF jsonb_array_length(v)>180 THEN RETURN false;END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(v) LOOP
  IF NOT uc_learning.keys_exact(item,ARRAY['schema','id','variant','mode','level','metric','value','eligible','date','contentVersion'],ARRAY['schema','id','variant','mode','level','metric','value','eligible','date'])
   OR item->'schema'<>'1'::jsonb OR NOT uc_learning.is_string(item->'id',1,20)
   OR NOT uc_learning.is_string(item->'variant',1,64)
   OR NOT uc_learning.is_string(item->'mode',1,20) OR item->>'mode' NOT IN('practice','daily','unlimited')
   OR NOT uc_learning.is_string(item->'level',1,20) OR item->>'level' NOT IN('normal','challenge')
   OR NOT uc_learning.is_string(item->'metric',1,20) OR item->>'metric' NOT IN('score','ms','wpm','accuracy')
   OR NOT uc_learning.is_num(item->'value',0,1000000000)
   OR (item->>'metric'='accuracy' AND NOT uc_learning.is_num(item->'value',0,100))
   OR NOT uc_learning.is_bool(item->'eligible') OR NOT uc_learning.is_iso(item->'date')
  THEN RETURN false;END IF;
  IF NOT (CASE item->>'id'
   WHEN 'world' THEN item->>'variant' IN('Flags','Capitals','Map','Location markers','Country clues','Subdivisions','Geographic knowledge','Capital recall')
   WHEN 'memory' THEN item->>'variant' IN('Digits','Playing cards','Visual patterns','Names & faces','Sequence recall')
   WHEN 'maths' THEN item->>'variant' IN('Arithmetic','Estimation','Algebra','Mixed','Calendar calculation','Proportions')
   WHEN 'reflex' THEN item->>'variant' IN('Reaction time','Accuracy','Visual tracking','Coordination')
   WHEN 'typing' THEN item->>'variant' IN('Speed','Accuracy','Endurance','Custom text')
   WHEN 'knowledge' THEN item->>'variant' IN('Mixed','Science','Humanities','Computing & mathematics','Language & arts','Periodic table','Morse code','Article recall')
   ELSE false END) THEN RETURN false;END IF;
  -- Before 195-entry expansion, World Explorer omitted the edition or used
  -- an explicit 87-entry label. Preserve those historical rows exactly, but
  -- do not reinterpret a new-only mode as an old edition. Other games never
  -- emit contentVersion. Unknown editions remain local until a reviewed schema
  -- update; no label, raw answer, free text or arbitrary extension is copied.
  IF item->>'id'='world' THEN
   IF item->>'variant'='Capital recall' THEN
    IF item->>'contentVersion' IS DISTINCT FROM 'world-195-capital-recall-v1' THEN RETURN false;END IF;
   ELSIF item->>'variant'='Location markers' THEN
    IF item->>'contentVersion' IS DISTINCT FROM 'world-195-v2' THEN RETURN false;END IF;
   ELSIF item?'contentVersion' AND (NOT uc_learning.is_string(item->'contentVersion',1,64)
       OR item->>'contentVersion' NOT IN('world-87-v1','world-195-v2')) THEN RETURN false;
   END IF;
  ELSIF item?'contentVersion' THEN RETURN false;END IF;
 END LOOP;
 RETURN true;
END $$;

-- Ear Lab keeps its own private local score history. Accept the old six-game
-- array for compatibility; the v1 adapter should emit the canonical envelope.
CREATE FUNCTION uc_learning.valid_ear_history(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE item jsonb;
BEGIN
 IF jsonb_typeof(v) IS DISTINCT FROM 'array' THEN RETURN false;END IF;
 IF jsonb_array_length(v)>100 THEN RETURN false;END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(v) LOOP
  IF NOT uc_learning.keys_exact(item,ARRAY['variant','level','mode','date','count','correct'],ARRAY['variant','level','mode','date','count','correct'])
    OR NOT uc_learning.is_string(item->'variant',1,32) OR item->>'variant' NOT IN('pitch-direction','intervals','triads','pulse-groups')
    OR NOT uc_learning.is_string(item->'level',1,20) OR item->>'level' NOT IN('foundation','challenge')
    OR NOT uc_learning.is_string(item->'mode',1,20) OR item->>'mode' NOT IN('practice','daily','unlimited')
    OR NOT uc_learning.is_string(item->'date',10,10) OR NOT uc_learning.is_iso(to_jsonb((item->>'date')||'T00:00:00.000Z'))
    OR NOT uc_learning.is_int(item->'count',1,1000) OR NOT uc_learning.is_int(item->'correct',0,1000)
  THEN RETURN false;END IF;
  IF (item->>'correct')::numeric>(item->>'count')::numeric THEN RETURN false;END IF;
 END LOOP;
 RETURN true;
END $$;
-- Strategy Arena likewise owns its local score history, with an explicit
-- dataset and independent UTC day. Only the recorded summary is admitted:
-- no chess moves, puzzle positions, raw answers, ranking or proof fields.
CREATE FUNCTION uc_learning.valid_strategy_history(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE item jsonb;
BEGIN
 IF jsonb_typeof(v) IS DISTINCT FROM 'array' THEN RETURN false;END IF;
 IF jsonb_array_length(v)>100 THEN RETURN false;END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(v) LOOP
  IF NOT uc_learning.keys_exact(item,ARRAY['dataset','variant','level','mode','date','count','correct'],ARRAY['dataset','variant','level','mode','date','count','correct'])
    OR NOT uc_learning.is_string(item->'dataset',1,32) OR item->>'dataset'<>'strategy-v1'
    OR NOT uc_learning.is_string(item->'variant',1,32) OR item->>'variant' NOT IN('coordinates','square-colours','attack-map','mate-in-one','mate-in-two')
    OR NOT uc_learning.is_string(item->'level',1,20) OR item->>'level' NOT IN('foundation','challenge')
    OR NOT uc_learning.is_string(item->'mode',1,20) OR item->>'mode' NOT IN('practice','daily','unlimited')
    OR NOT uc_learning.is_string(item->'date',10,10) OR NOT uc_learning.is_iso(to_jsonb((item->>'date')||'T00:00:00.000Z'))
    OR NOT uc_learning.is_int(item->'count',1,1000) OR NOT uc_learning.is_int(item->'correct',0,1000)
  THEN RETURN false;END IF;
  IF (item->>'correct')::numeric>(item->>'count')::numeric THEN RETURN false;END IF;
 END LOOP;
 RETURN true;
END $$;
CREATE FUNCTION uc_learning.valid_minigames(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
BEGIN
 IF jsonb_typeof(v)='array' THEN RETURN uc_learning.valid_game_records(v);END IF;
 IF NOT uc_learning.keys_exact(v,ARRAY['records','earHistory','strategyHistory'],ARRAY['records']) THEN RETURN false;END IF;
 RETURN uc_learning.valid_game_records(v->'records')
  AND (NOT(v?'earHistory') OR uc_learning.valid_ear_history(v->'earHistory'))
  AND (NOT(v?'strategyHistory') OR uc_learning.valid_strategy_history(v->'strategyHistory'));
END $$;

CREATE FUNCTION uc_learning.valid_schedule(v jsonb,card_id text) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE n integer;
BEGIN
 IF NOT uc_learning.keys_exact(v,
 ARRAY['state','scheduleStatus','cardId','dueAt','lastReviewAt','stability','difficulty','reps','lapses','scheduledDays','learningStep'],
 ARRAY['state','scheduleStatus','cardId','dueAt','lastReviewAt','stability','difficulty','reps','lapses','scheduledDays','learningStep'])
 OR NOT uc_learning.is_int(v->'state',0,3) OR NOT uc_learning.is_id(v->'cardId')
 OR v->>'cardId'<>card_id OR NOT uc_learning.is_iso(v->'dueAt')
 OR NOT(v->'lastReviewAt'='null'::jsonb OR uc_learning.is_iso(v->'lastReviewAt'))
 OR NOT uc_learning.is_num(v->'stability',0,3650000) OR NOT uc_learning.is_num(v->'difficulty',0,10)
 OR NOT uc_learning.is_int(v->'reps',0,10000000) OR NOT uc_learning.is_int(v->'lapses',0,10000000)
 OR NOT uc_learning.is_num(v->'scheduledDays',0,3650000) OR NOT uc_learning.is_int(v->'learningStep',0,10)
 OR NOT uc_learning.is_string(v->'scheduleStatus',1,10) THEN RETURN false;END IF;
 n:=(v->>'state')::numeric::integer;
 IF v->>'scheduleStatus'<>(CASE n WHEN 0 THEN 'new' WHEN 2 THEN 'review' ELSE 'learning' END)
   OR (v->>'lapses')::numeric>(v->>'reps')::numeric THEN RETURN false;END IF;
 IF n=0 THEN RETURN (v->'reps'='0'::jsonb AND v->'lastReviewAt'='null'::jsonb
  AND v->'stability'='0'::jsonb AND v->'difficulty'='0'::jsonb);END IF;
 RETURN (v->>'reps')::numeric>0 AND v->'lastReviewAt'<>'null'::jsonb
  AND (v->>'stability')::numeric>0 AND (v->>'difficulty')::numeric>=1
  AND v->>'dueAt'>=v->>'lastReviewAt';
END $$;

-- Snapshot v1 accepts only text cards; media and masks are NOT silently stripped.
-- The optional occlusionGroup key is accepted only as JSON null (old cards omit it).
-- Full FSRS mathematical/semantic validation remains in the client scheduler.
CREATE FUNCTION uc_learning.valid_recall(v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE item jsonb; link jsonb;
BEGIN
 IF NOT uc_learning.keys_exact(v,ARRAY['format','model','settings','decks','cards','logs'],ARRAY['format','model','settings','decks','cards','logs'])
 OR v->'format'<>'"uc-recall-backup-v1"'::jsonb OR v->'model'<>'"FSRS-6"'::jsonb
 OR NOT uc_learning.keys_exact(v->'settings',ARRAY['newLimit'],ARRAY['newLimit'])
 OR NOT uc_learning.is_int(v->'settings'->'newLimit',0,200)
 OR jsonb_typeof(v->'decks') IS DISTINCT FROM 'array'
 OR jsonb_typeof(v->'cards') IS DISTINCT FROM 'array'
 OR jsonb_typeof(v->'logs') IS DISTINCT FROM 'array' THEN RETURN false;END IF;
 IF jsonb_array_length(v->'decks')>500 OR jsonb_array_length(v->'cards')>15000 OR jsonb_array_length(v->'logs')>50000 THEN RETURN false;END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(v->'decks') LOOP
  IF NOT uc_learning.keys_exact(item,ARRAY['id','title','description','kind','archived'],ARRAY['id','title','description','kind','archived'])
   OR NOT uc_learning.is_id(item->'id') OR NOT uc_learning.is_string(item->'title',1,100) OR btrim(item->>'title')=''
   OR NOT uc_learning.is_string(item->'description',0,400)
   OR jsonb_typeof(item->'kind') IS DISTINCT FROM 'string' OR item->>'kind' NOT IN('universal','personal')
   OR NOT uc_learning.is_bool(item->'archived') THEN RETURN false;END IF;
 END LOOP;
 FOR item IN SELECT value FROM jsonb_array_elements(v->'cards') LOOP
  IF NOT uc_learning.keys_exact(item,
   ARRAY['id','deckId','front','back','mediaFront','mediaBack','altFront','altBack','mask','occlusionGroup','links','tags','createdAt','archived','schedule'],
   ARRAY['id','deckId','front','back','mediaFront','mediaBack','altFront','altBack','mask','links','tags','createdAt','archived','schedule'])
   OR NOT uc_learning.is_id(item->'id') OR NOT uc_learning.is_id(item->'deckId')
   OR NOT uc_learning.is_string(item->'front',1,4000) OR btrim(item->>'front')=''
   OR NOT uc_learning.is_string(item->'back',1,4000) OR btrim(item->>'back')=''
   OR item->'mediaFront'<>'null'::jsonb OR item->'mediaBack'<>'null'::jsonb OR item->'mask'<>'null'::jsonb
   OR (item ? 'occlusionGroup' AND item->'occlusionGroup' IS DISTINCT FROM 'null'::jsonb)
   OR NOT uc_learning.is_string(item->'altFront',0,400) OR NOT uc_learning.is_string(item->'altBack',0,400)
   OR NOT uc_learning.keys_exact(item->'links',ARRAY['article','guide','topic'],ARRAY[]::text[])
   OR jsonb_typeof(item->'tags') IS DISTINCT FROM 'array'
   OR NOT uc_learning.is_iso(item->'createdAt') OR NOT uc_learning.is_bool(item->'archived')
   OR NOT uc_learning.valid_schedule(item->'schedule',item->>'id') THEN RETURN false;END IF;
  IF jsonb_array_length(item->'tags')>20 OR EXISTS(SELECT 1 FROM jsonb_array_elements(item->'tags') t WHERE NOT uc_learning.is_string(t,1,60) OR btrim(t#>>'{}')='')
   THEN RETURN false;END IF;
  FOR link IN SELECT value FROM jsonb_each(item->'links') LOOP
   IF NOT uc_learning.is_id(link) THEN RETURN false;END IF;
  END LOOP;
 END LOOP;
 FOR item IN SELECT value FROM jsonb_array_elements(v->'logs') LOOP
  IF NOT uc_learning.keys_exact(item,ARRAY['id','cardId','rating','reviewTime','previousState','previousReview','dueAt'],ARRAY['id','cardId','rating','reviewTime','previousState','previousReview','dueAt'])
   OR NOT uc_learning.is_id(item->'id') OR NOT uc_learning.is_id(item->'cardId')
   OR NOT uc_learning.is_int(item->'rating',1,4) OR NOT uc_learning.is_int(item->'previousState',0,3)
   OR NOT uc_learning.is_iso(item->'reviewTime') OR NOT uc_learning.is_iso(item->'dueAt')
   OR NOT(item->'previousReview'='null'::jsonb OR uc_learning.is_iso(item->'previousReview'))
   OR item->>'dueAt'<item->>'reviewTime' OR (item->'previousReview'<>'null'::jsonb AND item->>'previousReview'>item->>'reviewTime')
   THEN RETURN false;END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(v->'decks') d GROUP BY d->>'id' HAVING count(*)>1)
  OR EXISTS(SELECT 1 FROM jsonb_array_elements(v->'cards') c GROUP BY c->>'id' HAVING count(*)>1)
  OR EXISTS(SELECT 1 FROM jsonb_array_elements(v->'logs') l GROUP BY l->>'id' HAVING count(*)>1)
  OR EXISTS(SELECT 1 FROM jsonb_array_elements(v->'cards') c WHERE c->>'deckId' NOT IN(SELECT d->>'id' FROM jsonb_array_elements(v->'decks') d))
  OR EXISTS(SELECT 1 FROM jsonb_array_elements(v->'logs') l WHERE l->>'cardId' NOT IN(SELECT c->>'id' FROM jsonb_array_elements(v->'cards') c))
 THEN RETURN false;END IF;
 -- Ordered review chain and final schedule accounting; set-based scans avoid
 -- quadratic per-card history lookups. Still requires client FSRS validation.
 IF EXISTS(
  WITH ordered AS (
   SELECT l, row_number() OVER(PARTITION BY l->>'cardId' ORDER BY l->>'reviewTime',l->>'id') idx,
    lag(l->>'reviewTime') OVER(PARTITION BY l->>'cardId' ORDER BY l->>'reviewTime',l->>'id') prior_time
   FROM jsonb_array_elements(v->'logs') l
  )
  SELECT 1 FROM ordered WHERE
   (idx=1 AND (l->'previousState'<>'0'::jsonb OR l->'previousReview'<>'null'::jsonb))
   OR (idx>1 AND (l->'previousState'='0'::jsonb OR l->>'previousReview' IS DISTINCT FROM prior_time))
 ) THEN RETURN false;END IF;
 IF EXISTS(
  WITH logs AS (SELECT l FROM jsonb_array_elements(v->'logs') l),
   counts AS (SELECT l->>'cardId' cid,count(*) n FROM logs GROUP BY l->>'cardId'),
   latest AS (SELECT DISTINCT ON (l->>'cardId') l->>'cardId' cid,l FROM logs ORDER BY l->>'cardId',l->>'reviewTime' DESC,l->>'id' DESC)
  SELECT 1 FROM jsonb_array_elements(v->'cards') c LEFT JOIN counts ON counts.cid=c->>'id'
   LEFT JOIN latest ON latest.cid=c->>'id'
   WHERE coalesce(counts.n,0)<>(c->'schedule'->>'reps')::numeric
    OR (counts.n>0 AND ((latest.l->>'reviewTime') IS DISTINCT FROM (c->'schedule'->>'lastReviewAt')
      OR (latest.l->>'dueAt') IS DISTINCT FROM (c->'schedule'->>'dueAt')))
 ) THEN RETURN false;END IF;
 RETURN true;
END $$;

CREATE FUNCTION uc_learning.valid_payload(ns text,v jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE cap integer:=uc_learning.max_bytes(ns);
BEGIN
 IF cap IS NULL OR v IS NULL OR jsonb_typeof(v) NOT IN('object','array') OR octet_length(v::text)>cap THEN RETURN false;END IF;
 RETURN CASE ns WHEN 'knowledge' THEN uc_learning.valid_knowledge(v)
 WHEN 'paths' THEN uc_learning.completed_map(v,2000,6,5)
 WHEN 'academics' THEN uc_learning.valid_academics(v)
 WHEN 'recall' THEN uc_learning.valid_recall(v)
 WHEN 'minigames' THEN uc_learning.valid_minigames(v)
 ELSE false END;
END $$;

CREATE TABLE uc_learning.states(
 member_id uuid NOT NULL REFERENCES uc_social.members(id) ON DELETE CASCADE,
 namespace text NOT NULL CHECK(namespace IN('knowledge','recall','academics','paths','minigames')),
 schema_version integer NOT NULL CHECK(schema_version=1),
 revision bigint NOT NULL CHECK(revision BETWEEN 1 AND 9007199254740991),
 payload jsonb NOT NULL,
 last_mutation_id uuid NOT NULL,
 updated_at timestamptz NOT NULL,
 PRIMARY KEY(member_id,namespace),
 CHECK(uc_learning.valid_payload(namespace,payload) IS TRUE)
);
ALTER TABLE uc_learning.states ENABLE ROW LEVEL SECURITY;
-- The API's NOLOGIN owner is not table owner and cannot bypass RLS.
CREATE POLICY learning_owner_select ON uc_learning.states FOR SELECT TO uc_learning_rpc
 USING(member_id=(SELECT auth.uid()));
CREATE POLICY learning_owner_insert ON uc_learning.states FOR INSERT TO uc_learning_rpc
 WITH CHECK(member_id=(SELECT auth.uid()));
CREATE POLICY learning_owner_update ON uc_learning.states FOR UPDATE TO uc_learning_rpc
 USING(member_id=(SELECT auth.uid())) WITH CHECK(member_id=(SELECT auth.uid()));
REVOKE ALL ON ALL TABLES IN SCHEMA uc_learning FROM PUBLIC,anon,authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA uc_learning FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON uc_learning.states TO uc_learning_rpc;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA uc_learning TO uc_learning_rpc;

CREATE FUNCTION public.uc_learning_state_read(p_namespace text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=uc_learning.confirmed_member(); s uc_learning.states%ROWTYPE;
BEGIN
 IF actor IS NULL THEN RAISE EXCEPTION 'Confirmed membership required' USING ERRCODE='42501';END IF;
 IF uc_learning.max_bytes(p_namespace) IS NULL THEN RAISE EXCEPTION 'Unknown private learning namespace' USING ERRCODE='22023';END IF;
 SELECT * INTO s FROM uc_learning.states WHERE member_id=actor AND namespace=p_namespace;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','empty','namespace',p_namespace,'schemaVersion',1,'revision',0,'payload',null,'updatedAt',null);END IF;
 RETURN jsonb_build_object('status','ok','namespace',s.namespace,'schemaVersion',s.schema_version,'revision',s.revision,'payload',s.payload,'updatedAt',s.updated_at);
END $$;

CREATE FUNCTION public.uc_learning_state_write(
 p_namespace text,p_expected_revision bigint,p_schema_version integer,p_payload jsonb,p_mutation_id uuid
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=uc_learning.confirmed_member(); s uc_learning.states%ROWTYPE;
BEGIN
 IF actor IS NULL THEN RAISE EXCEPTION 'Confirmed membership required' USING ERRCODE='42501';END IF;
 IF uc_learning.max_bytes(p_namespace) IS NULL OR p_expected_revision IS NULL
  OR p_expected_revision NOT BETWEEN 0 AND 9007199254740990
  OR p_schema_version IS DISTINCT FROM 1 OR p_mutation_id IS NULL
  OR uc_learning.valid_payload(p_namespace,p_payload) IS DISTINCT FROM TRUE
 THEN RAISE EXCEPTION 'Invalid private learning state, version or revision' USING ERRCODE='22023';END IF;
 -- The primary key + single conditional UPDATE/INSERT are atomic CAS operations.
 -- Do not implement as read current revision followed by unconditional writes.
 IF p_expected_revision=0 THEN
  INSERT INTO uc_learning.states(member_id,namespace,schema_version,revision,payload,last_mutation_id,updated_at)
  VALUES(actor,p_namespace,1,1,p_payload,p_mutation_id,clock_timestamp()) ON CONFLICT(member_id,namespace) DO NOTHING
  RETURNING * INTO s;
 ELSE
  UPDATE uc_learning.states SET payload=p_payload,revision=revision+1,last_mutation_id=p_mutation_id,updated_at=clock_timestamp()
  WHERE member_id=actor AND namespace=p_namespace AND revision=p_expected_revision AND last_mutation_id<>p_mutation_id
  RETURNING * INTO s;
 END IF;
 IF FOUND THEN RETURN jsonb_build_object('status','ok','namespace',s.namespace,'schemaVersion',s.schema_version,'revision',s.revision,'updatedAt',s.updated_at,'replayed',false);END IF;
 SELECT * INTO s FROM uc_learning.states WHERE member_id=actor AND namespace=p_namespace;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','conflict','code','stale_revision','namespace',p_namespace,'revision',0,'updatedAt',null);END IF;
 IF s.last_mutation_id=p_mutation_id THEN
  IF s.revision=p_expected_revision+1 AND s.payload=p_payload THEN
   RETURN jsonb_build_object('status','ok','namespace',s.namespace,'schemaVersion',s.schema_version,'revision',s.revision,'updatedAt',s.updated_at,'replayed',true);
  END IF;
  RETURN jsonb_build_object('status','conflict','code','mutation_reuse','namespace',s.namespace,'revision',s.revision,'updatedAt',s.updated_at);
 END IF;
 RETURN jsonb_build_object('status','conflict','code','stale_revision','namespace',s.namespace,'revision',s.revision,'updatedAt',s.updated_at);
END $$;

-- Explicitly clear any service-role grants inherited from platform DEFAULT
-- PRIVILEGES on these NEW objects (never modify existing service privileges).
-- The client protocol needs a confirmed member JWT, not a service credential.
REVOKE ALL ON FUNCTION public.uc_learning_state_read(text),public.uc_learning_state_write(text,bigint,integer,jsonb,uuid) FROM PUBLIC,anon,authenticated;
DO $$ BEGIN
 IF to_regrole('service_role') IS NOT NULL THEN
  REVOKE ALL ON SCHEMA uc_learning FROM service_role;
  REVOKE ALL ON ALL TABLES IN SCHEMA uc_learning FROM service_role;
  REVOKE ALL ON ALL FUNCTIONS IN SCHEMA uc_learning FROM service_role;
  REVOKE ALL ON FUNCTION public.uc_learning_state_read(text),public.uc_learning_state_write(text,bigint,integer,jsonb,uuid) FROM service_role;
 END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.uc_learning_state_read(text),public.uc_learning_state_write(text,bigint,integer,jsonb,uuid) TO authenticated;
-- Transfer only the two API functions to the least-privilege NOLOGIN owner.
-- CREATE privilege is temporary and immediately revoked (no ongoing schema writes).
GRANT USAGE,CREATE ON SCHEMA public TO uc_learning_rpc;
ALTER FUNCTION public.uc_learning_state_read(text) OWNER TO uc_learning_rpc;
ALTER FUNCTION public.uc_learning_state_write(text,bigint,integer,jsonb,uuid) OWNER TO uc_learning_rpc;
REVOKE CREATE ON SCHEMA public FROM uc_learning_rpc;
DO $gate$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='uc_learning_rpc'
  AND (rolcanlogin OR rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolreplication))
  OR pg_has_role('authenticated','uc_learning_rpc','MEMBER') OR pg_has_role('anon','uc_learning_rpc','MEMBER')
  OR has_schema_privilege('uc_learning_rpc','public','CREATE')
 THEN RAISE EXCEPTION 'Learning RPC role is not suitably restricted; stop';END IF;
 IF to_regrole('service_role') IS NOT NULL THEN
  IF has_schema_privilege('service_role','uc_learning','USAGE')
    OR has_function_privilege('service_role','public.uc_learning_state_read(text)','EXECUTE')
    OR has_function_privilege('service_role','public.uc_learning_state_write(text,bigint,integer,jsonb,uuid)','EXECUTE')
    OR has_table_privilege('service_role','uc_learning.states','SELECT')
   THEN RAISE EXCEPTION 'Unexpected service role access to private learning state; stop';END IF;
 END IF;
END $gate$;

-- New functions and tables are not available after running this file verbatim.
ROLLBACK;
