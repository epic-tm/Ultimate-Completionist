alter table uc_social.members add column if not exists public_progress jsonb not null default '{}'::jsonb;

-- Return only public-facing aggregates. No quest names, notes, settings, or evidence.
create or replace function uc_social.visible_progress(member_id uuid, presentation jsonb)
returns jsonb language sql stable set search_path = '' as $$
 with save as (
   select coalesce((select progress from public.quest_saves where user_id=member_id),'{}'::jsonb) d
 ), dates as (
   select e.key as day_key,e.value plan,d->'history'->e.key checked
   from save cross join lateral jsonb_each(case when jsonb_typeof(d->'plans')='object' then d->'plans' else '{}'::jsonb end) e
   where e.key ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$'
 ), counts as (
   select day_key,count(*) total,count(*) filter(where checked ? lower(task)) done
   from dates cross join lateral jsonb_array_elements_text(case when jsonb_typeof(plan->'Dailies')='array' then plan->'Dailies' else '[]'::jsonb end) t(task)
   group by day_key
 ), records as (
   select jsonb_build_object('metric',(r->>'metric')::int,'value',(r->>'value')::numeric,'date',r->>'date') as record_data
   from save cross join lateral jsonb_each(case when jsonb_typeof(d->'records')='object' then d->'records' else '{}'::jsonb end) j(k,r)
   where case when jsonb_typeof(r->'metric')='number' and (r->>'metric') ~ '^[0-9]{1,2}$' then (r->>'metric')::int between 0 and 36 else false end
     and case when jsonb_typeof(r->'value')='number' then (r->>'value')::numeric between 0.000001 and 1000000000000 else false end
     and r->>'date' ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$'
 )
 select jsonb_build_object(
   'daily',coalesce((select jsonb_object_agg(day_key,jsonb_build_array(done,total)) from counts),'{}'::jsonb),
   'records',coalesce((select jsonb_agg(record_data) from records),'[]'::jsonb),
   'today',to_char(now() at time zone coalesce((select name from pg_catalog.pg_timezone_names,save where name=d->'settings'->>'timezone' limit 1),'UTC'),'YYYY-MM-DD'),
   'entries',coalesce(presentation->'entries','{}'::jsonb),
   'presentation',jsonb_strip_nulls(jsonb_build_object('title',presentation->'title','slots',presentation->'slots'))
 );
$$;
revoke all on function uc_social.visible_progress(uuid,jsonb) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION uc_social.dispatch(op text, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 me uuid:=auth.uid(); who uuid:=(p->>'id')::uuid; myrole text; admin boolean; can_review boolean;
 val text:=btrim(p->>'value'); target uuid:=(p->>'target')::uuid; res jsonb;
begin
 select role into myrole from uc_social.members where id=me;
 admin:=coalesce(myrole in ('Founder','Admin'),false);
 can_review:=admin or coalesce(myrole='Verifier',false);
 if op='directory' then
  return coalesce((select jsonb_agg(q order by q.score desc,q.name,q.id) from (
   select m.id,m.player_id,m.name,m.reason,count(c.id) score,rank() over(order by count(c.id) desc) place
   from uc_social.members m left join uc_social.claims c on c.member=m.id and c.state='Approved' group by m.id
  )q),'[]');
 elsif op='profile' then
  return (select jsonb_build_object('id',m.id,'player_id',m.player_id,'name',m.name,'reason',m.reason,'founder',m.role='Founder','bio',m.bio,'status',m.status,
   'appearance',jsonb_strip_nulls(jsonb_build_object('region',m.appearance->'region','avatar',m.appearance->'avatar','banner',m.appearance->'banner','frame',m.appearance->'frame')),'progress',uc_social.visible_progress(m.id,m.public_progress),'rank', (select case when q.n>0 then q.place end from (select mm.id,count(c.id) n,rank() over(order by count(c.id) desc) place from uc_social.members mm left join uc_social.claims c on c.member=mm.id and c.state='Approved' group by mm.id) q where q.id=m.id),'title',(select to_jsonb(t) from uc_social.titles t join uc_social.awards a on a.title=t.id where a.member=m.id and a.title=m.equipped),
   'posts',coalesce((select jsonb_agg(z order by z.pinned desc,z.created desc) from (select * from uc_social.posts where author=m.id order by pinned desc,created desc limit 100) z),'[]'),
   'verified',coalesce((select jsonb_agg(jsonb_build_object('domain',domain,'item',item,'date',reviewed,'by',reviewer)) from uc_social.claims where member=m.id and state='Approved'),'[]'))
  from uc_social.members m where m.id=who or m.player_id=case when coalesce(p->>'player_id','') ~ '^[0-9]{1,6}$' then (p->>'player_id')::integer end);
 end if;
 if myrole is null then raise exception 'Sign in with a confirmed invitation';end if;
 -- Temporary release gate while the achievement catalogue is under development.
 if op in ('claims','submit','review') and myrole<>'Founder' then raise exception 'Achievements are temporarily locked';end if;
 if op='self' then return jsonb_build_object('role',myrole,'profile',uc_social.dispatch('profile',jsonb_build_object('id',me)),
 'titles',coalesce((select jsonb_agg(t) from uc_social.titles t join uc_social.awards a on t.id=a.title where a.member=me),'[]'));
 elsif op='save' then
  if length(p->>'status')>80 or length(p->>'bio')>2000 or length((p->'appearance')::text)>6000 or jsonb_typeof(p->'appearance')<>'object' then raise exception 'Profile too long';end if;
  update uc_social.members set name=val,status=p->>'status',bio=p->>'bio',appearance=p->'appearance' where id=me;
 elsif op='publishProgress' then
  if jsonb_typeof(p->'entries') is distinct from 'array' or length(p::text)>100000 then raise exception 'Invalid progress'; end if;
  select coalesce(jsonb_object_agg((e->>'domain')||'/'||(e->>'item'), jsonb_build_object('value',e->'value','date',case when e->>'date' ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then e->'date' end)),'{}'::jsonb)
   into res from jsonb_array_elements(p->'entries') e
   where exists(select from public.achievement_core a cross join lateral jsonb_array_elements(a.entries) n where a.domain=e->>'domain' and n->>'id'=e->>'item')
     and case when jsonb_typeof(e->'value')='number' then (e->>'value')::numeric between 0 and 1000000000000 else false end;
  update uc_social.members set public_progress=public_progress || jsonb_build_object('entries',coalesce(public_progress->'entries','{}'::jsonb)||res) where id=me;
  if p->>'title' in ('Ultimate Completionist','The One Who Remained Human','Physical Master','Mental Master','Intellectual Master','Creative Master','Practical Master','Strategic Master','Dexterity Master') then
   update uc_social.members set public_progress=public_progress||jsonb_build_object('title',p->>'title') where id=me;
  end if;
  if jsonb_typeof(p->'slots')='array' then
   select coalesce(jsonb_agg(case when exists(select from public.achievement_core a cross join lateral jsonb_array_elements(a.entries) n where a.domain||'/'||(n->>'id')=s) then to_jsonb(s) else 'null'::jsonb end order by i),'[]'::jsonb) into res
   from jsonb_array_elements_text(p->'slots') with ordinality t(s,i) where i<=6;
   update uc_social.members set public_progress=public_progress||jsonb_build_object('slots',res) where id=me;
  end if;
  return 'true'::jsonb;
 elsif op='equip' then
  if who is not null and not exists(select from uc_social.awards where member=me and title=who) then raise exception 'Title unavailable';end if;
  update uc_social.members set equipped=who where id=me;
 elsif op='post' and length(val) between 1 and 4000 then insert into uc_social.posts(author,body) values(me,val);
 elsif op='pin' then update uc_social.posts set pinned=not pinned where id=who and author=me;
 elsif op='remove' then delete from uc_social.posts where id=who and (author=me or admin);
 elsif op='claims' then return coalesce((select jsonb_agg(c order by created desc) from uc_social.claims c where member=me or can_review and state='Pending'),'[]');
 elsif op='submit' and val like 'https://%' and length(val)<=2000 then
  if not exists(select from public.achievement_core a cross join lateral jsonb_array_elements(a.entries) n where a.domain=p->>'domain' and n->>'id'=p->>'item') then raise exception 'Unknown achievement';end if;
  insert into uc_social.claims(member,domain,item,evidence) values(me,p->>'domain',p->>'item',val);
 elsif op='review' and can_review and val in ('Approved','Rejected') then
  update uc_social.claims set state=val,reviewer=me,reviewed=now(),notes=left(coalesce(p->>'notes',''),500)
  where id=who and member<>me and state='Pending';
  if not found then raise exception 'Another verifier must review pending evidence';end if;
 elsif op='manage' and admin then
  return jsonb_build_object('members',(select jsonb_agg(jsonb_build_object('id',m.id,'player_id',m.player_id,'name',m.name,'role',m.role,'reason',m.reason,'email',case when myrole='Founder' then u.email end)) from uc_social.members m join auth.users u on u.id=m.id),
  'invites',case when myrole='Founder' then (select jsonb_agg(email) from uc_social.invites) end,
  'openInvites',case when myrole='Founder' then (select jsonb_agg(jsonb_build_object('id',id,'issued',issued) order by issued desc) from uc_social.open_invites) end,
  'titles',(select jsonb_agg(t) from uc_social.titles t),'awards',(select jsonb_agg(a) from uc_social.awards a),
  'audit',(select jsonb_agg(a) from (select * from uc_social.audit order by created desc limit 25) a));
 elsif op='moderate' and admin and who<>me then
  update uc_social.members set bio='',status='',appearance='{}',name='Member' where id=who and role<>'Founder';
 elsif myrole='Founder' then
  case op
  when 'invite' then
   if val is null or val not like '%@%.%' or length(val)>254 or coalesce(p->>'proof','')!~'^[0-9a-f]{64}$' or exists(select from auth.users where lower(email)=lower(val)) then raise exception 'Use a new email address';end if;
   insert into uc_social.invites(email,proof) values(lower(val),p->>'proof') on conflict(email) do update set proof=excluded.proof,issued=now();
  when 'inviteOpen' then
   if coalesce(p->>'proof','')!~'^[0-9a-f]{64}$' then raise exception 'Invalid invitation';end if;
   insert into uc_social.open_invites(proof) values(p->>'proof');
  when 'cancelOpen' then delete from uc_social.open_invites where id=who;
  when 'editMember' then
   if who is null or who=me or not exists(select 1 from uc_social.members where id=who and role<>'Founder') then raise exception 'Member unavailable';end if;
   if coalesce(length(val),0) not between 1 and 32 or coalesce(length(p->>'status'),0)>80 or coalesce(length(p->>'bio'),0)>2000 or coalesce(jsonb_typeof(p->'appearance'),'')<>'object' or length((p->'appearance')::text)>6000 then raise exception 'Invalid profile';end if;
   if coalesce(p->'appearance'->>'region','')!~'^([A-Z]{2})?$' or coalesce(p->'appearance'->>'avatar','')!~'^(https://[^[:space:]]+)?$' or coalesce(p->'appearance'->>'banner','')!~'^(https://[^[:space:]]+)?$' then raise exception 'Invalid profile appearance';end if;
   if target is not null and not exists(select 1 from uc_social.awards where member=who and title=target) then raise exception 'Title unavailable';end if;
   update uc_social.members set name=val,status=coalesce(p->>'status',''),bio=coalesce(p->>'bio',''),appearance=appearance||jsonb_build_object('region',coalesce(p->'appearance'->>'region',''),'avatar',coalesce(p->'appearance'->>'avatar',''),'banner',coalesce(p->'appearance'->>'banner',''),'frame',left(coalesce(p->'appearance'->>'frame','None'),100)),equipped=target where id=who;
  when 'cancel' then delete from uc_social.invites where email=lower(val);
  when 'role' then update uc_social.members set role=val where id=who and role<>'Founder' and val in ('Admin','Member','Verifier');
  when 'verify' then update uc_social.members set reason=left(val,160) where id=who and role<>'Founder';
  when 'createTitle' then
   if length(val) not between 1 and 48 or coalesce(p->>'color','')!~'^#[0-9a-fA-F]{6}$' then raise exception 'Invalid title';end if;
   insert into uc_social.titles(name,detail,color) values(val,left(p->>'detail',160),p->>'color');
  when 'award' then insert into uc_social.awards values(who,target) on conflict do nothing;
  when 'revoke' then delete from uc_social.awards where member=who and title=target;
   update uc_social.members set equipped=null where id=who and equipped=target;
  else raise exception 'Action unavailable';end case;
 else raise exception 'Action unavailable';end if;
 if op not in ('save','equip','pin','post','submit') then insert into uc_social.audit values(me,op,coalesce(who::text,''),now());end if;
 return 'true';
end $function$
;
