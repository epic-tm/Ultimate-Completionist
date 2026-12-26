-- Private, single-use invitations without a preassigned email.
create table uc_social.open_invites (
 id uuid primary key default gen_random_uuid(),
 proof text not null unique check (proof ~ '^[0-9a-f]{64}$'),
 issued timestamptz not null default now()
);
alter table uc_social.open_invites enable row level security;
revoke all on uc_social.open_invites from public, anon, authenticated;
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
   select m.id,m.name,m.reason,count(c.id) score,rank() over(order by count(c.id) desc) place
   from uc_social.members m left join uc_social.claims c on c.member=m.id and c.state='Approved' group by m.id
  )q),'[]');
 elsif op='profile' then
  return (select jsonb_build_object('id',m.id,'name',m.name,'reason',m.reason,'founder',m.role='Founder','bio',m.bio,'status',m.status,
   'appearance',m.appearance,'title',(select to_jsonb(t) from uc_social.titles t join uc_social.awards a on a.title=t.id where a.member=m.id and a.title=m.equipped),
   'posts',coalesce((select jsonb_agg(z order by z.pinned desc,z.created desc) from (select * from uc_social.posts where author=m.id order by pinned desc,created desc limit 100) z),'[]'),
   'verified',coalesce((select jsonb_agg(jsonb_build_object('domain',domain,'item',item,'date',reviewed,'by',reviewer)) from uc_social.claims where member=m.id and state='Approved'),'[]'))
  from uc_social.members m where m.id=who);
 end if;
 if myrole is null then raise exception 'Sign in with a confirmed invitation';end if;
 if op='self' then return jsonb_build_object('role',myrole,'profile',uc_social.dispatch('profile',jsonb_build_object('id',me)),
 'titles',coalesce((select jsonb_agg(t) from uc_social.titles t join uc_social.awards a on t.id=a.title where a.member=me),'[]'));
 elsif op='save' then
  if length(p->>'status')>80 or length(p->>'bio')>2000 or length((p->'appearance')::text)>6000 or jsonb_typeof(p->'appearance')<>'object' then raise exception 'Profile too long';end if;
  update uc_social.members set name=val,status=p->>'status',bio=p->>'bio',appearance=p->'appearance' where id=me;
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
  return jsonb_build_object('members',(select jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'role',m.role,'reason',m.reason,'email',case when myrole='Founder' then u.email end)) from uc_social.members m join auth.users u on u.id=m.id),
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
end $function$;
CREATE OR REPLACE FUNCTION uc_social.admit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if tg_op='INSERT' then
  if coalesce(new.encrypted_password,'')='' or coalesce(btrim(new.email),'')='' then raise exception 'An invitation is required';end if;
  delete from uc_social.invites where email=lower(btrim(new.email)) and proof=encode(extensions.digest(new.raw_user_meta_data->>'uc_proof','sha256'),'hex');
  if not found then
   delete from uc_social.open_invites where proof=encode(extensions.digest(new.raw_user_meta_data->>'uc_proof','sha256'),'hex');
  end if;
  if not found then raise exception 'An invitation is required'; end if;
  new.raw_user_meta_data:=new.raw_user_meta_data-'uc_proof';
 end if;
 return new;
end $function$;
