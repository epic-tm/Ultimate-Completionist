-- Review only. Apply after the existing background migration.
-- Retain extra cosmetics when an older client saves the original fields.
-- Only this explicitly public, bounded JSON string is projected to visitors.
do $migration$
declare definition text; updated text;
begin
 select pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure) into definition;
 updated:=replace(definition,
 $old$'background',case when m.appearance->>'background' ~ '^(https://[^/[:space:]@]+(/[^[:space:]]*)?)?$' and length(m.appearance->>'background')<=2000 then m.appearance->'background' end))$old$,
 $new$'background',case when m.appearance->>'background' ~ '^(https://[^/[:space:]@]+(/[^[:space:]]*)?)?$' and length(m.appearance->>'background')<=2000 then m.appearance->'background' end,'profileExtras',case when jsonb_typeof(m.appearance->'profileExtras')='string' and length(m.appearance->>'profileExtras')<=24000 then m.appearance->'profileExtras' end))$new$);
 if updated=definition then raise exception 'Unexpected public appearance projection; review chassis migration';end if;
 definition:=updated;
 updated:=replace(definition,$old$length((p->'appearance')::text)>6000$old$,$new$length(((p->'appearance')-'profileExtras')::text)>6000$new$);
 if updated=definition then raise exception 'Unexpected appearance limit';end if;
 definition:=updated;
 updated:=replace(definition,
 $old$appearance=(case when p->'appearance' ? 'background' then p->'appearance' else jsonb_strip_nulls(jsonb_build_object('background',appearance->'background')) || p->'appearance' end) where id=me;$old$,
 $new$appearance=(case when p->'appearance' ? 'profileExtras' then '{}'::jsonb else jsonb_strip_nulls(jsonb_build_object('profileExtras',appearance->'profileExtras')) end) || (case when p->'appearance' ? 'background' then p->'appearance' else jsonb_strip_nulls(jsonb_build_object('background',appearance->'background')) || p->'appearance' end) where id=me;$new$);
 if updated=definition then raise exception 'Unexpected appearance save operation';end if;
 definition:=updated;
 updated:=replace(definition,
 $old$  update uc_social.members set name=val,status=p->>'status',bio=p->>'bio',appearance=$old$,
 $new$  if p->'appearance' ? 'profileExtras' then
    if jsonb_typeof(p->'appearance'->'profileExtras')<>'string' or length(p->'appearance'->>'profileExtras')>24000 or jsonb_typeof((p->'appearance'->>'profileExtras')::jsonb)<>'object' then raise exception 'Invalid profile cosmetics';end if;
    if exists(select 1 from jsonb_object_keys((p->'appearance'->>'profileExtras')::jsonb) as k(key) where k.key not in ('profilePresentation','profileMusic','profileSocials','profileGallery')) then raise exception 'Invalid profile cosmetics';end if;
  end if;
  update uc_social.members set name=val,status=p->>'status',bio=p->>'bio',appearance=$new$);
 if updated=definition then raise exception 'Unexpected save validation';end if;
 definition:=updated;
 updated:=replace(definition,'where i<=6;','where i<=7;');
 if updated=definition then raise exception 'Unexpected showcase slot limit';end if;
 execute updated;
end
$migration$;
