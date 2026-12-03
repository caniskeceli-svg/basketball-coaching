begin;

create schema if not exists platform_private;
revoke all on schema platform_private from public, anon, authenticated, service_role;

create table if not exists platform_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists platform_private.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);
create unique index if not exists platform_school_name on platform_private.schools (lower(name));

create table if not exists platform_private.staff (
  school_id uuid not null references platform_private.schools(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'school_admin' check (role in ('school_admin','coach','assistant_coach')),
  revoked_at timestamptz,
  primary key (school_id, user_id)
);
alter table platform_private.staff add column if not exists role text not null default 'school_admin'
  check (role in ('school_admin','coach','assistant_coach'));

create table if not exists platform_private.players (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 24),
  created_at timestamptz not null default now(),
  activated_at timestamptz,
  disabled_at timestamptz
);

create table if not exists platform_private.enrollments (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references platform_private.players(id),
  school_id uuid not null references platform_private.schools(id),
  started_at timestamptz not null default now(),
  ended_at timestamptz
);
create unique index if not exists platform_current_enrollment
  on platform_private.enrollments (player_id) where ended_at is null;
create index if not exists platform_school_roster
  on platform_private.enrollments (school_id, player_id) where ended_at is null;

create table if not exists platform_private.parents (
  player_id uuid not null references platform_private.players(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  revoked_at timestamptz,
  primary key (player_id, user_id)
);
create index if not exists platform_parent_players on platform_private.parents (user_id) where revoked_at is null;

create table if not exists platform_private.devices (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references platform_private.players(id),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists platform_player_devices on platform_private.devices (player_id) where revoked_at is null;

create table if not exists platform_private.invites (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('player', 'parent', 'device', 'school_admin')),
  code_hash bytea not null unique,
  player_id uuid references platform_private.players(id),
  school_id uuid references platform_private.schools(id),
  recipient_hash bytea,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz,
  check ((kind in ('parent','school_admin')) = (recipient_hash is not null)),
  check (kind not in ('parent','device') or player_id is not null),
  check (kind <> 'school_admin' or (school_id is not null and player_id is null)),
  check (kind <> 'player' or player_id is not null or school_id is not null)
);
create index if not exists platform_invites_school on platform_private.invites (school_id, created_at desc);
create index if not exists platform_invites_player on platform_private.invites (player_id, created_at desc);

alter table platform_private.admins enable row level security;
alter table platform_private.schools enable row level security;
alter table platform_private.staff enable row level security;
alter table platform_private.players enable row level security;
alter table platform_private.enrollments enable row level security;
alter table platform_private.parents enable row level security;
alter table platform_private.devices enable row level security;
alter table platform_private.invites enable row level security;
revoke all on all tables in schema platform_private from public, anon, authenticated, service_role;

create or replace function platform_private.actor()
returns uuid language plpgsql set search_path = '' as $$
begin
  perform family_private.session_id();
  return auth.uid();
end;
$$;

create or replace function platform_private.adult(p_user uuid)
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from auth.users u where u.id = p_user
    and u.is_anonymous is false and u.email_confirmed_at is not null);
$$;

create or replace function platform_private.is_admin(p_user uuid)
returns boolean language sql stable set search_path = '' as $$
  select platform_private.adult(p_user) and exists
    (select 1 from platform_private.admins a where a.user_id = p_user);
$$;

create or replace function platform_private.school_staff(p_user uuid, p_school uuid)
returns boolean language sql stable set search_path = '' as $$
  select platform_private.adult(p_user) and exists (select 1 from platform_private.staff s
    where s.school_id = p_school and s.user_id = p_user and s.role='school_admin' and s.revoked_at is null);
$$;

create or replace function platform_private.school_of(p_player uuid)
returns uuid language sql stable set search_path = '' as $$
  select e.school_id from platform_private.enrollments e where e.player_id = p_player and e.ended_at is null;
$$;

create or replace function platform_private.can_manage(p_user uuid, p_player uuid)
returns boolean language sql stable set search_path = '' as $$
  select platform_private.is_admin(p_user) or platform_private.school_staff(p_user, platform_private.school_of(p_player));
$$;

create or replace function platform_private.can_view(p_user uuid, p_player uuid)
returns boolean language sql stable set search_path = '' as $$
  select platform_private.can_manage(p_user, p_player) or (
    platform_private.adult(p_user) and exists (select 1 from platform_private.parents a
      join platform_private.players p on p.id = a.player_id and p.disabled_at is null
      where a.user_id = p_user and a.player_id = p_player and a.revoked_at is null)
  );
$$;

create or replace function platform_private.require_school(p_user uuid, p_school uuid)
returns void language plpgsql set search_path = '' as $$
begin
  if not platform_private.is_admin(p_user) and not platform_private.school_staff(p_user,p_school) then
    raise exception using errcode = '42501', message = 'platform_access';
  end if;
  if p_school is not null and not exists(select 1 from platform_private.schools where id=p_school) then
    raise exception using errcode = '22023', message = 'platform_school';
  end if;
end;
$$;

create or replace function platform_private.invite_status(p platform_private.invites)
returns text language sql stable set search_path = '' as $$
  select case when p.used_at is not null then 'used' when p.revoked_at is not null then 'revoked'
    when p.expires_at <= now() then 'expired' else 'pending' end;
$$;

create or replace function public.platform_context()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  return jsonb_build_object('admin',platform_private.is_admin(v_user), 'verified',platform_private.adult(v_user),
    'schools',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.name)
      from platform_private.schools s join platform_private.staff a on a.school_id=s.id
      where a.user_id=v_user and a.role='school_admin' and a.revoked_at is null and platform_private.adult(v_user)),'[]'::jsonb),
    'children',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name) order by p.name)
      from platform_private.players p join platform_private.parents a on a.player_id=p.id
      where a.user_id=v_user and a.revoked_at is null and p.disabled_at is null and platform_private.adult(v_user)),'[]'::jsonb),
    'player',(select jsonb_build_object('id',p.id,'name',p.name,'device',d.id)
      from platform_private.players p join platform_private.devices d on d.player_id=p.id
      where d.user_id=v_user and d.revoked_at is null and p.disabled_at is null));
end;
$$;

create or replace function public.platform_school_create(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not platform_private.is_admin(platform_private.actor()) then
    raise exception using errcode = '42501', message = 'platform_access';
  end if;
  insert into platform_private.schools(name) values(trim(p_name)) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.platform_player_create(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not platform_private.is_admin(platform_private.actor()) then
    raise exception using errcode = '42501', message = 'platform_access';
  end if;
  insert into platform_private.players(name) values(trim(p_name)) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.platform_player_update(p_player uuid, p_name text, p_school uuid, p_enabled boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_school uuid;
begin
  if not platform_private.is_admin(platform_private.actor()) then
    raise exception using errcode = '42501', message = 'platform_access';
  end if;
  update platform_private.players set name=trim(p_name),
    disabled_at=case when p_enabled then null else coalesce(disabled_at,clock_timestamp()) end
    where id=p_player;
  if not found then raise exception using errcode = '22023', message = 'platform_player'; end if;
  v_school := platform_private.school_of(p_player);
  if v_school is distinct from p_school then
    update platform_private.enrollments set ended_at=clock_timestamp() where player_id=p_player and ended_at is null;
    if p_school is not null then
      insert into platform_private.enrollments(player_id,school_id) values(p_player,p_school);
    end if;
  end if;
  return true;
end;
$$;

create or replace function public.platform_invite_issue(p_kind text, p_player uuid default null,
  p_school uuid default null, p_email text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_code text;
  v_email text := lower(trim(p_email));
  v_id uuid;
  v_school uuid;
  v_player platform_private.players;
  v_expires timestamptz;
begin
  if p_kind not in ('player','parent','device','school_admin') or p_kind is null then
    raise exception using errcode = '22023', message = 'platform_invite';
  end if;
  if p_player is not null then
    select * into v_player from platform_private.players where id=p_player for update;
    if not found then raise exception using errcode = '42501', message = 'platform_access'; end if;
    v_school := platform_private.school_of(p_player);
    if p_school is not null and p_school is distinct from v_school then
      raise exception using errcode = '42501', message = 'platform_access';
    end if;
  else
    v_school := p_school;
  end if;
  if p_kind = 'school_admin' then
    if not platform_private.is_admin(v_user) or v_school is null or p_player is not null then
      raise exception using errcode = '42501', message = 'platform_access';
    end if;
  elsif p_kind = 'device' then
    if p_player is null or v_player.activated_at is null or v_player.disabled_at is not null or not (
      platform_private.is_admin(v_user) or exists (select 1 from platform_private.devices d
        where d.player_id=p_player and d.user_id=v_user and d.revoked_at is null)
    ) then raise exception using errcode = '42501', message = 'platform_access'; end if;
  else
    perform platform_private.require_school(v_user,v_school);
    if (p_kind = 'parent' and p_player is null) or (p_kind = 'player' and p_player is null and v_school is null)
      or (p_kind = 'player' and v_player.activated_at is not null) or v_player.disabled_at is not null then
      raise exception using errcode = '22023', message = 'platform_invite';
    end if;
  end if;
  if p_kind in ('parent','school_admin') and (v_email is null or length(v_email)>254
    or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$') then
    raise exception using errcode = '22023', message = 'platform_email';
  end if;
  if not family_private.charge('platform-issue',v_user::text,interval '1 minute',20) then
    return '{"state":"limited"}'::jsonb;
  end if;
  v_expires := clock_timestamp() + case when p_kind='device' then interval '10 minutes' else interval '2 days' end;
  v_code := upper(encode(extensions.gen_random_bytes(12),'hex'));
  insert into platform_private.invites(kind,code_hash,player_id,school_id,recipient_hash,created_by,expires_at)
    values(p_kind,extensions.digest(v_code,'sha256'),p_player,v_school,
      case when p_kind in ('parent','school_admin') then extensions.digest(v_email,'sha256') end,v_user,v_expires)
    returning id into v_id;
  return jsonb_build_object('id',v_id,'code',v_code,'expiresAt',v_expires);
end;
$$;

create or replace function public.platform_invite_redeem(p_code text, p_kind text,
  p_name text default null, p_label text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_code text := upper(regexp_replace(coalesce(p_code,''),'[[:space:]-]','','g'));
  v_email text;
  v_invite platform_private.invites;
  v_player platform_private.players;
  v_id uuid;
  v_device uuid;
begin
  if not family_private.charge('platform-redeem',v_user::text,interval '5 minutes',8) or
    not family_private.charge('platform-redeem-global','all',interval '1 minute',120) then
    return '{"state":"limited"}'::jsonb;
  end if;
  if v_code !~ '^[0-9A-F]{24}$' then return '{"state":"unavailable"}'::jsonb; end if;
  select * into v_invite from platform_private.invites
    where code_hash=extensions.digest(v_code,'sha256') and kind=p_kind for update;
  if not found or platform_private.invite_status(v_invite)<>'pending' then
    return '{"state":"unavailable"}'::jsonb;
  end if;
  if not (
    platform_private.is_admin(v_invite.created_by)
    or (v_invite.kind in ('player','parent') and platform_private.school_staff(v_invite.created_by,v_invite.school_id))
    or (v_invite.kind='device' and exists(select 1 from platform_private.devices d
      where d.player_id=v_invite.player_id and d.user_id=v_invite.created_by and d.revoked_at is null))
  ) then return '{"state":"unavailable"}'::jsonb; end if;
  v_id := v_invite.player_id;
  if v_id is not null then
    select * into v_player from platform_private.players where id=v_id for update;
    if v_player.disabled_at is not null or (v_invite.kind in ('player','parent')
      and v_invite.school_id is distinct from platform_private.school_of(v_id)) then
      return '{"state":"unavailable"}'::jsonb;
    end if;
  end if;
  if v_invite.kind in ('parent','school_admin') then
    select lower(trim(email)) into v_email from auth.users where id=v_user
      and is_anonymous is false and email_confirmed_at is not null;
    if not found or v_invite.recipient_hash is distinct from extensions.digest(v_email,'sha256') then
      return '{"state":"unavailable"}'::jsonb;
    end if;
    if v_invite.kind='parent' then
      insert into platform_private.parents(player_id,user_id) values(v_id,v_user)
        on conflict(player_id,user_id) do update set revoked_at=null;
    else
      insert into platform_private.staff(school_id,user_id,role) values(v_invite.school_id,v_user,'school_admin')
        on conflict(school_id,user_id) do update set role='school_admin',revoked_at=null;
    end if;
  else
    if auth.jwt()->>'is_anonymous' is distinct from 'true' then return '{"state":"unavailable"}'::jsonb; end if;
    perform pg_advisory_xact_lock(hashtextextended(v_user::text, 932701));
    if exists (select 1 from platform_private.devices where user_id=v_user) then
      return '{"state":"linked"}'::jsonb;
    end if;
    if v_invite.kind='player' and v_id is null then
      if coalesce(char_length(trim(p_name)),0) not between 1 and 24 then return '{"state":"name"}'::jsonb; end if;
      insert into platform_private.players(name) values(trim(p_name)) returning id into v_id;
      insert into platform_private.enrollments(player_id,school_id) values(v_id,v_invite.school_id);
    elsif v_invite.kind='player' and v_player.activated_at is not null then
      return '{"state":"unavailable"}'::jsonb;
    end if;
    insert into platform_private.devices(player_id,user_id,label)
      values(v_id,v_user,left(coalesce(nullif(trim(p_label),''),'Cihaz'),40)) returning id into v_device;
    update platform_private.players set activated_at=coalesce(activated_at,clock_timestamp()) where id=v_id;
  end if;
  update platform_private.invites set used_at=clock_timestamp(),
    player_id=coalesce(player_id,v_id) where id=v_invite.id;
  return jsonb_build_object('state','accepted','kind',v_invite.kind,'player',v_id,'device',v_device);
end;
$$;

create or replace function public.platform_invite_cancel(p_invite uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor(); v_invite platform_private.invites;
begin
  select * into v_invite from platform_private.invites where id=p_invite for update;
  if not found or not (v_invite.created_by=v_user or platform_private.is_admin(v_user)
    or (v_invite.kind in ('player','parent') and platform_private.school_staff(v_user,v_invite.school_id))) then
    raise exception using errcode='42501', message='platform_access';
  end if;
  update platform_private.invites set revoked_at=clock_timestamp()
    where id=p_invite and platform_private.invite_status(v_invite)='pending';
  return found;
end;
$$;

create or replace function public.platform_access_revoke(p_kind text,p_player uuid,p_subject uuid, p_school uuid default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  if p_kind='school_admin' then
    if not platform_private.is_admin(v_user) then raise exception using errcode='42501', message='platform_access'; end if;
    update platform_private.staff set revoked_at=now() where school_id=p_school and user_id=p_subject
      and role='school_admin' and revoked_at is null;
    return found;
  end if;
  perform 1 from platform_private.players where id=p_player for update;
  if p_kind='parent' and platform_private.can_manage(v_user,p_player) then
    update platform_private.parents set revoked_at=now() where player_id=p_player and user_id=p_subject and revoked_at is null;
  elsif p_kind='device' and (platform_private.is_admin(v_user) or exists (select 1 from platform_private.devices d
    where d.player_id=p_player and d.user_id=v_user and d.revoked_at is null)) then
    update platform_private.devices set revoked_at=now() where player_id=p_player and id=p_subject and revoked_at is null;
  else
    raise exception using errcode='42501', message='platform_access';
  end if;
  return found;
end;
$$;

create or replace function public.platform_access_list(p_player uuid default null,p_school uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  if p_school is not null and p_player is null then
    if not platform_private.is_admin(v_user) then raise exception using errcode='42501', message='platform_access'; end if;
    return jsonb_build_object('staff',coalesce((select jsonb_agg(jsonb_build_object('id',s.user_id,'label',u.email) order by u.email)
      from platform_private.staff s join auth.users u on u.id=s.user_id where s.school_id=p_school and s.role='school_admin' and s.revoked_at is null),'[]'::jsonb));
  end if;
  if not platform_private.can_manage(v_user,p_player) then raise exception using errcode='42501', message='platform_access'; end if;
  return jsonb_build_object(
    'parents',coalesce((select jsonb_agg(jsonb_build_object('id',a.user_id,'label',u.email) order by u.email)
      from platform_private.parents a join auth.users u on a.user_id=u.id where a.player_id=p_player and a.revoked_at is null),'[]'::jsonb),
    'devices',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'label',d.label) order by d.created_at)
      from platform_private.devices d where d.player_id=p_player and d.revoked_at is null),'[]'::jsonb));
end;
$$;

create or replace function public.platform_my_devices()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor(); v_player uuid;
begin
  select d.player_id into v_player from platform_private.devices d
    join platform_private.players p on p.id=d.player_id and p.disabled_at is null
    where d.user_id=v_user and d.revoked_at is null;
  if not found then raise exception using errcode='42501', message='platform_access'; end if;
  return jsonb_build_object('devices',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'label',d.label)
    order by d.created_at) from platform_private.devices d where d.player_id=v_player and d.revoked_at is null),'[]'::jsonb));
end;
$$;

create or replace function public.platform_school_list(p_search text default '',p_limit integer default 20,p_offset integer default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  if not platform_private.is_admin(v_user) then raise exception using errcode='42501', message='platform_access'; end if;
  return (with filtered as (
    select s.id,s.name,(select count(*) from platform_private.enrollments e join platform_private.players p on p.id=e.player_id
      where e.school_id=s.id and e.ended_at is null and p.activated_at is not null) as registered
    from platform_private.schools s where strpos(lower(s.name), lower(left(coalesce(p_search,''),80)))>0
      or coalesce(p_search,'')=''
  ), rows as (
    select * from filtered order by name,id limit greatest(1,least(coalesce(p_limit,20),100)) offset greatest(coalesce(p_offset,0),0)
  )
  select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(rows) order by name,id) from rows),'[]'::jsonb),
    'total',(select count(*) from filtered)));
end;
$$;

create or replace function public.platform_roster(p_school uuid default null,p_search text default '',p_status text default 'all',
  p_sort text default 'name',p_limit integer default 20,p_offset integer default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  perform platform_private.require_school(v_user,p_school);
  return (with filtered as (
    select p.id,p.name,p.created_at as "createdAt",s.id as school,s.name as "schoolName",
      case when p.disabled_at is not null then 'disabled' when p.activated_at is not null then 'active' else 'pending' end as status
    from platform_private.players p left join platform_private.enrollments e on e.player_id=p.id and e.ended_at is null
    left join platform_private.schools s on s.id=e.school_id
    where (p_school is null or e.school_id=p_school)
      and (coalesce(p_search,'')='' or strpos(lower(p.name),lower(left(p_search,80)))>0)
      and (coalesce(p_status,'all')='all' or (p_status='individual' and e.id is null)
        or (p_status='pending' and p.activated_at is null and p.disabled_at is null)
        or (p_status='active' and p.activated_at is not null and p.disabled_at is null)
        or (p_status='disabled' and p.disabled_at is not null))
  ), rows as (
    select * from filtered order by case when p_sort='new' then "createdAt" end desc, name,id
    limit greatest(1,least(coalesce(p_limit,20),100)) offset greatest(coalesce(p_offset,0),0)
  )
  select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(rows)
    order by case when p_sort='new' then "createdAt" end desc,name,id) from rows),'[]'::jsonb),
    'total',(select count(*) from filtered)));
end;
$$;

create or replace function public.platform_invites(p_school uuid default null,p_status text default 'all',
  p_limit integer default 20,p_offset integer default 0,p_player uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  if p_player is null then perform platform_private.require_school(v_user,p_school);
  elsif not platform_private.can_manage(v_user,p_player) then
    raise exception using errcode='42501', message='platform_access';
  end if;
  return (with filtered as (
    select i.id,i.kind,i.created_at as "createdAt",i.expires_at as "expiresAt",
      platform_private.invite_status(i) as status,
      case when platform_private.can_manage(v_user,i.player_id) then p.name end as player,
      s.name as school
    from platform_private.invites i left join platform_private.players p on p.id=i.player_id
    left join platform_private.schools s on s.id=i.school_id
    where (p_school is null or i.school_id=p_school) and (p_player is null or i.player_id=p_player)
      and (coalesce(p_status,'all')='all' or platform_private.invite_status(i)=p_status)
  ), rows as (
    select * from filtered order by "createdAt" desc,id
    limit greatest(1,least(coalesce(p_limit,20),100)) offset greatest(coalesce(p_offset,0),0)
  )
  select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(rows) order by "createdAt" desc,id) from rows),'[]'::jsonb),
    'total',(select count(*) from filtered)));
end;
$$;

revoke all on all functions in schema platform_private from public, anon, authenticated, service_role;
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and starts_with(p.proname,'platform_')
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role',f);
    execute format('grant execute on function %s to authenticated',f);
  end loop;
end $$;
notify pgrst, 'reload schema';
commit;
