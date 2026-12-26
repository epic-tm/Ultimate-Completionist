create schema uc_social;
revoke all on schema uc_social from public,anon,authenticated;
grant usage on schema uc_social to anon,authenticated;
create table uc_social.members(
 id uuid primary key references auth.users on delete cascade,
 name text not null check(length(btrim(name)) between 1 and 32),
 role text not null default 'Member' check(role in ('Founder','Admin','Verifier','Member')),
 reason text not null default '', status text not null default '',bio text not null default '',
 appearance jsonb not null default '{}', equipped uuid);
create table uc_social.invites(email text primary key, proof text unique not null,issued timestamptz default now());
create table uc_social.titles(id uuid primary key default gen_random_uuid(),name text unique not null,detail text,color text);
create table uc_social.awards(member uuid references uc_social.members on delete cascade,title uuid references uc_social.titles,primary key(member,title));
create table uc_social.posts(id uuid primary key default gen_random_uuid(),author uuid references uc_social.members on delete cascade,body text not null,created timestamptz default now(),pinned boolean default false);
create table uc_social.claims(id uuid primary key default gen_random_uuid(),member uuid references uc_social.members on delete cascade,domain text,item text,evidence text,state text default 'Pending',reviewer uuid references uc_social.members on delete set null,notes text default '',created timestamptz default now(),reviewed timestamptz);
create unique index uc_one_claim on uc_social.claims(member,domain,item) where state<>'Rejected';
create table uc_social.audit(actor uuid,action text,subject text,created timestamptz default now());
do $$ declare t text; begin
 foreach t in array array['members','invites','titles','awards','posts','claims','audit'] loop
 execute format('alter table uc_social.%I enable row level security',t);
 end loop; end $$;
revoke all on all tables in schema uc_social from public,anon,authenticated;
insert into uc_social.members(id,name,role,reason)
select id,'Epic','Founder','Founder of Ultimate Completionist' from auth.users
where raw_app_meta_data->>'uc_founder'='true' and email_confirmed_at is not null;
create function uc_social.admit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  delete from uc_social.invites where email=lower(btrim(new.email)) and proof=encode(extensions.digest(new.raw_user_meta_data->>'uc_proof','sha256'),'hex');
  if not found or coalesce(new.encrypted_password,'')='' then raise exception 'An invitation is required'; end if;
  new.raw_user_meta_data:=new.raw_user_meta_data-'uc_proof';
 end if;
 return new;
end $$;
create function uc_social.activate() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null then
 insert into uc_social.members(id,name) values(new.id,coalesce(nullif(left(btrim(new.raw_user_meta_data->>'display_name'),32),''),'Member')) on conflict do nothing;
 end if;
 return new;
end $$;
revoke all on function uc_social.admit(),uc_social.activate() from public,anon,authenticated;
create trigger uc_invite_gate before insert on auth.users for each row execute function uc_social.admit();
create trigger uc_activate after insert or update of email_confirmed_at on auth.users for each row execute function uc_social.activate();
create function uc_social.dispatch(op text,p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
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
  return (select jsonb_build_object('id',m.id,'name',m.name,'reason',m.reason,'bio',m.bio,'status',m.status,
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
  return jsonb_build_object('members',(select jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'role',m.role,'email',case when myrole='Founder' then u.email end)) from uc_social.members m join auth.users u on u.id=m.id),
  'invites',case when myrole='Founder' then (select jsonb_agg(email) from uc_social.invites) end,
  'titles',(select jsonb_agg(t) from uc_social.titles t),'awards',(select jsonb_agg(a) from uc_social.awards a),
  'audit',(select jsonb_agg(a) from (select * from uc_social.audit order by created desc limit 25) a));
 elsif op='moderate' and admin and who<>me then
  update uc_social.members set bio='',status='',appearance='{}',name='Member' where id=who and role<>'Founder';
 elsif myrole='Founder' then
  case op
  when 'invite' then
   if val is null or val not like '%@%.%' or length(val)>254 or coalesce(p->>'proof','')!~'^[0-9a-f]{64}$' or exists(select from auth.users where lower(email)=lower(val)) then raise exception 'Use a new email address';end if;
   insert into uc_social.invites(email,proof) values(lower(val),p->>'proof') on conflict(email) do update set proof=excluded.proof,issued=now();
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
end $$;
create function public.uc_social_api(op text,p jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$select uc_social.dispatch(op,p)$$;
revoke all on function uc_social.dispatch(text,jsonb), public.uc_social_api(text,jsonb) from public;
grant execute on function uc_social.dispatch(text,jsonb),public.uc_social_api(text,jsonb) to anon,authenticated;
