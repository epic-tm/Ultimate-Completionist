-- Extend only the existing appearance projection and save operation.
-- Keep later title allowlists, authorization, roles and progress rules intact.
do $migration$
declare definition text; updated text;
begin
 select pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure) into definition;
 updated:=replace(definition,
 $old$'frame',m.appearance->'frame'))$old$,
 $new$'frame',m.appearance->'frame','background',case when m.appearance->>'background' ~ '^(https://[^/[:space:]@]+(/[^[:space:]]*)?)?$' and length(m.appearance->>'background')<=2000 then m.appearance->'background' end))$new$);
 if updated=definition then raise exception 'Unexpected public appearance projection; review background migration';end if;
 definition:=updated;
 updated:=replace(definition,
 $old$  update uc_social.members set name=val,status=p->>'status',bio=p->>'bio',appearance=p->'appearance' where id=me;$old$,
 $new$  if p->'appearance' ? 'background' and (jsonb_typeof(p->'appearance'->'background')<>'string' or coalesce(p->'appearance'->>'background','') !~ '^(https://[^/[:space:]@]+(/[^[:space:]]*)?)?$' or length(p->'appearance'->>'background')>2000) then raise exception 'Invalid background image';end if;
  update uc_social.members set name=val,status=p->>'status',bio=p->>'bio',appearance=(case when p->'appearance' ? 'background' then p->'appearance' else jsonb_strip_nulls(jsonb_build_object('background',appearance->'background')) || p->'appearance' end) where id=me;$new$);
 if updated=definition then raise exception 'Unexpected appearance save operation; review background migration';end if;
 execute updated;
end
$migration$;
