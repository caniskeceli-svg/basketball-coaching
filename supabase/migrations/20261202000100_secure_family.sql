begin;
select pg_advisory_xact_lock(827511);

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists family_private;
revoke all on schema family_private from public, anon, authenticated, service_role;

-- Preserve the old tables intact in a schema unavailable to the Data API.
drop function if exists public.get_family(text);
drop function if exists public.put_family(text, jsonb, bigint);
drop function if exists public.list_family_backups(text);
drop function if exists public.get_family_backup(text, date);
do $$
begin
  if to_regclass('public.families') is not null then
    drop trigger if exists families_backup on public.families;
    alter table public.families enable row level security;
    alter table public.families set schema family_private;
    alter table family_private.families rename to legacy_families;
  end if;
  if to_regclass('public.family_backups') is not null then
    alter table public.family_backups enable row level security;
    alter table public.family_backups set schema family_private;
    alter table family_private.family_backups rename to legacy_backups;
  end if;
end;
$$;
drop function if exists public.families_backup_trg();

create table if not exists family_private.families (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique,
  data jsonb not null default '{"profiles":[],"myPlays":[],"games":{},"progress":{},"answers":{},"stamps":{},"deleted":{}}',
  version bigint not null default 1
);
create table if not exists family_private.devices (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references family_private.families(id),
  user_id uuid not null,
  session_id uuid not null unique,
  role text not null check (role in ('owner', 'device')),
  label text not null check (char_length(label) <= 48),
  created_at timestamptz not null default clock_timestamp(),
  revoked_at timestamptz
);
create index if not exists family_devices_family on family_private.devices(family_id);
create table if not exists family_private.invites (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references family_private.families(id),
  code_hash bytea not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz
);
create unique index if not exists family_one_invite on family_private.invites(family_id)
  where used_at is null and revoked_at is null;
create table if not exists family_private.limits (
  scope text not null,
  subject text not null,
  bucket timestamptz not null,
  hits integer not null,
  primary key (scope, subject)
);
create table if not exists family_private.backups (
  family_id uuid not null references family_private.families(id),
  day date not null,
  data jsonb not null,
  version bigint not null,
  created_at timestamptz not null default clock_timestamp(),
  primary key (family_id, day)
);
create table if not exists family_private.legacy_imports (
  source_hash text primary key,
  family_id uuid not null unique references family_private.families(id),
  verification_case uuid not null unique,
  imported_at timestamptz not null default clock_timestamp()
);

alter table family_private.families enable row level security;
alter table family_private.devices enable row level security;
alter table family_private.invites enable row level security;
alter table family_private.limits enable row level security;
alter table family_private.backups enable row level security;
alter table family_private.legacy_imports enable row level security;
revoke all on all tables in schema family_private from public, anon, authenticated, service_role;

create or replace function family_private.session_id()
returns uuid language plpgsql set search_path = '' as $$
declare v_session uuid;
begin
  v_session := nullif(auth.jwt()->>'session_id', '')::uuid;
  if v_session is null or auth.uid() is null or not exists (
    select 1 from auth.sessions where id = v_session and user_id = auth.uid()
  ) then
    raise exception using errcode = '42501', message = 'family_access';
  end if;
  return v_session;
exception when invalid_text_representation then
  raise exception using errcode = '42501', message = 'family_access';
end;
$$;

-- Lock the family before rechecking the membership. Revocation uses the same lock.
create or replace function family_private.member(p_family uuid, p_owner boolean, p_write boolean)
returns family_private.devices language plpgsql set search_path = '' as $$
declare
  v_session uuid := family_private.session_id();
  v_device family_private.devices;
begin
  select * into v_device from family_private.devices
    where session_id = v_session and user_id = auth.uid() and family_id = p_family and revoked_at is null;
  if not found or (p_owner and v_device.role <> 'owner') then
    raise exception using errcode = '42501', message = 'family_access';
  end if;

  if p_write then
    perform 1 from family_private.families where id = p_family for update;
  else
    perform 1 from family_private.families where id = p_family for share;
  end if;
  select * into v_device from family_private.devices
    where id = v_device.id and revoked_at is null for share;
  if not found then
    raise exception using errcode = '42501', message = 'family_access';
  end if;
  return v_device;
end;
$$;

create or replace function family_private.charge(p_scope text, p_subject text, p_span interval, p_max integer)
returns boolean language plpgsql set search_path = '' as $$
declare
  v_bucket timestamptz := date_bin(p_span, clock_timestamp(), '2000-01-01 UTC'::timestamptz);
  v_charged boolean;
begin
  insert into family_private.limits as l (scope, subject, bucket, hits) values (p_scope, p_subject, v_bucket, 1)
    on conflict (scope, subject) do update set bucket = excluded.bucket,
      hits = case when excluded.bucket > l.bucket then 1 else l.hits + 1 end
    where excluded.bucket > l.bucket or l.hits < p_max
    returning true into v_charged;
  return coalesce(v_charged, false);
end;
$$;

create or replace function family_private.valid_data(p_data jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(jsonb_typeof(p_data) = 'object' and octet_length(p_data::text) <= 2000000
    and p_data - array['profiles','myPlays','games','progress','answers','stamps','deleted'] = '{}'::jsonb
    and jsonb_typeof(p_data->'profiles') = 'array'
    and jsonb_typeof(p_data->'myPlays') = 'array'
    and jsonb_typeof(p_data->'games') = 'object'
    and jsonb_typeof(p_data->'stamps') = 'object'
    and jsonb_typeof(p_data->'deleted') = 'object'
    and (not p_data ? 'progress' or jsonb_typeof(p_data->'progress') = 'object')
    and (not p_data ? 'answers' or jsonb_typeof(p_data->'answers') = 'object'), false);
$$;

create or replace function family_private.binding(p_device family_private.devices)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('familyId', p_device.family_id, 'deviceId', p_device.id, 'role', p_device.role);
$$;

create or replace function public.family_v2_context()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_session uuid := family_private.session_id();
  v_family uuid;
begin
  select family_id into v_family from family_private.devices where session_id = v_session and user_id = auth.uid();
  if not found then return null; end if;
  return family_private.binding(family_private.member(v_family, false, false));
end;
$$;

create or replace function public.family_v2_open(p_label text, p_create boolean, p_data jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_session uuid := family_private.session_id();
  v_family uuid;
  v_device family_private.devices;
  v_created boolean := false;
begin
  if auth.jwt()->>'is_anonymous' is distinct from 'false' or not exists (
    select 1 from auth.users where id = v_user and is_anonymous is false and email_confirmed_at is not null
  ) then
    raise exception using errcode = '42501', message = 'family_access';
  end if;
  -- One family and an idempotent open per verified owner and session.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 827512));
  select * into v_device from family_private.devices where session_id = v_session;
  if found then
    return family_private.binding(family_private.member(v_device.family_id, true, false)) || '{"created":false}'::jsonb;
  end if;
  select id into v_family from family_private.families where owner_id = v_user for update;
  if not found then
    if p_create is distinct from true then return '{"state":"missing"}'::jsonb; end if;
    if p_data is not null and not family_private.valid_data(p_data) then
      raise exception using errcode = '22023', message = 'family_data';
    end if;
    insert into family_private.families(owner_id) values (v_user) returning id into v_family;
    if p_data is not null then
      update family_private.families set data = p_data where id = v_family;
    end if;
    v_created := true;
  end if;
  insert into family_private.devices(family_id, user_id, session_id, role, label)
    values (v_family, v_user, v_session, 'owner', left(btrim(coalesce(p_label, '')), 48)) returning * into v_device;
  return family_private.binding(v_device) || jsonb_build_object('created', v_created);
end;
$$;

create or replace function public.family_v2_issue(p_family uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_device family_private.devices := family_private.member(p_family, true, true);
  v_code text := upper(encode(extensions.gen_random_bytes(10), 'hex'));
  v_expiry timestamptz := clock_timestamp() + interval '10 minutes';
begin
  if not family_private.charge('issue', v_device.user_id::text, interval '1 minute', 12) then
    return '{"state":"limited"}'::jsonb;
  end if;
  update family_private.invites set revoked_at = clock_timestamp()
    where family_id = p_family and used_at is null and revoked_at is null;
  insert into family_private.invites(family_id, code_hash, expires_at)
    values (p_family, extensions.digest(v_code, 'sha256'), v_expiry);
  return jsonb_build_object('code', v_code, 'expiresAt', v_expiry);
end;
$$;

create or replace function public.family_v2_cancel_invite(p_family uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform family_private.member(p_family, true, true);
  update family_private.invites set revoked_at = clock_timestamp()
    where family_id = p_family and used_at is null and revoked_at is null;
  return true;
end;
$$;

create or replace function public.family_v2_redeem(p_code text, p_label text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_session uuid := family_private.session_id();
  v_user uuid := auth.uid();
  v_invite uuid;
  v_family uuid;
  v_device family_private.devices;
begin
  if auth.jwt()->>'is_anonymous' is distinct from 'true' then
    raise exception using errcode = '42501', message = 'family_access';
  end if;
  -- Failed code checks return a value so the counters are committed.
  if not family_private.charge('redeem-user', v_user::text, interval '5 minutes', 5) then
    return '{"state":"limited"}'::jsonb;
  end if;
  if not family_private.charge('redeem-global', 'all', interval '1 minute', 120) then
    return '{"state":"limited"}'::jsonb;
  end if;
  if p_code is null or p_code !~ '^[A-F0-9]{20}$' or exists (
    select 1 from family_private.devices where session_id = v_session
  ) then
    return '{"state":"unavailable"}'::jsonb;
  end if;
  select id, family_id into v_invite, v_family from family_private.invites
    where code_hash = extensions.digest(p_code, 'sha256');
  if not found then return '{"state":"unavailable"}'::jsonb; end if;
  perform 1 from family_private.families where id = v_family for update;
  update family_private.invites set used_at = clock_timestamp()
    where id = v_invite and used_at is null and revoked_at is null and expires_at > clock_timestamp();
  if not found then return '{"state":"unavailable"}'::jsonb; end if;
  -- The shared rate row serializes redeems, including two requests by the same session.
  insert into family_private.devices(family_id, user_id, session_id, role, label)
    values (v_family, v_user, v_session, 'device', left(btrim(coalesce(p_label, '')), 48)) returning * into v_device;
  return family_private.binding(v_device);
end;
$$;

create or replace function public.family_v2_devices(p_family uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_self family_private.devices := family_private.member(p_family, true, false);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'role', role, 'label', label,
    'createdAt', created_at, 'current', id = v_self.id) order by created_at), '[]'::jsonb)
    from family_private.devices d where family_id = p_family and revoked_at is null
    and exists (select 1 from auth.sessions s where s.id = d.session_id and s.user_id = d.user_id));
end;
$$;

create or replace function public.family_v2_revoke(p_family uuid, p_device uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_self family_private.devices := family_private.member(p_family, true, true);
begin
  update family_private.devices set revoked_at = clock_timestamp()
    where family_id = p_family and id = p_device and id <> v_self.id and revoked_at is null;
  return found;
end;
$$;

create or replace function public.family_v2_disconnect(p_family uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_self family_private.devices := family_private.member(p_family, false, true);
begin
  update family_private.devices set revoked_at = clock_timestamp() where id = v_self.id;
  return true;
end;
$$;

create or replace function public.family_v2_get(p_family uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_device family_private.devices := family_private.member(p_family, false, false);
begin
  if not family_private.charge('sync', v_device.id::text, interval '1 minute', 48) then
    return '{"state":"limited"}'::jsonb;
  end if;
  return (select jsonb_build_object('data', data, 'version', version) from family_private.families where id = p_family);
end;
$$;

create or replace function public.family_v2_put(p_family uuid, p_data jsonb, p_version bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_device family_private.devices := family_private.member(p_family, false, true);
  v_family family_private.families;
  v_day date := (clock_timestamp() at time zone 'UTC')::date;
begin
  if not family_private.charge('sync', v_device.id::text, interval '1 minute', 48) then
    return '{"state":"limited"}'::jsonb;
  end if;
  if not family_private.valid_data(p_data) then return '{"state":"invalid"}'::jsonb; end if;
  select * into v_family from family_private.families where id = p_family;
  if v_family.version is distinct from p_version then return '{"ok":false}'::jsonb; end if;
  if v_family.data = p_data then return jsonb_build_object('ok', true, 'version', v_family.version); end if;
  insert into family_private.backups(family_id, day, data, version)
    values (p_family, v_day, v_family.data, v_family.version) on conflict (family_id, day) do nothing;
  delete from family_private.backups where family_id = p_family and day < v_day - 30;
  update family_private.families set data = p_data, version = version + 1 where id = p_family returning version into p_version;
  return jsonb_build_object('ok', true, 'version', p_version);
end;
$$;

create or replace function public.family_v2_list_backups(p_family uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform family_private.member(p_family, true, false);
  return (select coalesce(jsonb_agg(jsonb_build_object('day', day,
    'profiles', case when jsonb_typeof(data->'profiles') = 'array' then jsonb_array_length(data->'profiles') else 0 end,
    'plays', case when jsonb_typeof(data->'myPlays') = 'array' then jsonb_array_length(data->'myPlays') else 0 end)
    order by day desc), '[]'::jsonb) from family_private.backups
    where family_id = p_family and day >= (clock_timestamp() at time zone 'UTC')::date - 30);
end;
$$;

create or replace function public.family_v2_get_backup(p_family uuid, p_day date)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform family_private.member(p_family, true, false);
  return (select data from family_private.backups where family_id = p_family and day = p_day
    and day >= (clock_timestamp() at time zone 'UTC')::date - 30);
end;
$$;

-- Run only as a database operator after external ownership verification. This is never an RPC.
create or replace function family_private.import_legacy(p_source_hash text, p_family uuid, p_case uuid)
returns boolean language plpgsql set search_path = '' as $$
declare
  v_source_code text;
  v_source_data jsonb;
  v_target family_private.families;
begin
  if p_source_hash is null or p_source_hash !~ '^[a-f0-9]{64}$' or p_case is null then
    raise exception using errcode = '22023', message = 'family_import';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_source_hash, 827513));
  if exists (select 1 from family_private.legacy_imports where source_hash = p_source_hash and family_id = p_family and verification_case = p_case) then
    return true;
  end if;
  if to_regclass('family_private.legacy_families') is null then return false; end if;
  select * into v_target from family_private.families where id = p_family for update;
  if not found or v_target.version <> 1 or v_target.data <> '{"profiles":[],"myPlays":[],"games":{},"progress":{},"answers":{},"stamps":{},"deleted":{}}'::jsonb
    or exists (select 1 from family_private.devices where family_id = p_family and role = 'device') then
    return false;
  end if;
  select code, data into v_source_code, v_source_data from family_private.legacy_families
    where encode(extensions.digest(code, 'sha256'), 'hex') = p_source_hash;
  if not found or not family_private.valid_data(v_source_data) then return false; end if;
  insert into family_private.legacy_imports(source_hash, family_id, verification_case)
    values (p_source_hash, p_family, p_case) on conflict do nothing;
  if not found then return false; end if;
  update family_private.families set data = v_source_data, version = version + 1 where id = p_family;
  if to_regclass('family_private.legacy_backups') is not null then
    insert into family_private.backups(family_id, day, data, version, created_at)
      select p_family, day, data, version, created_at from family_private.legacy_backups where code = v_source_code;
  end if;
  return true;
end;
$$;

-- An operator can schedule this for inactive families. The legacy archive is separate.
create or replace function family_private.prune_expired()
returns void language sql set search_path = '' as $$
  delete from family_private.backups where day < (clock_timestamp() at time zone 'UTC')::date - 30;
  delete from family_private.invites where expires_at < clock_timestamp() - interval '1 day';
  delete from family_private.limits where bucket < clock_timestamp() - interval '1 day';
$$;

revoke all on all functions in schema family_private from public, anon, authenticated, service_role;
do $$
declare v_function regprocedure;
begin
  foreach v_function in array array[
    'public.family_v2_context()'::regprocedure,
    'public.family_v2_open(text,boolean,jsonb)'::regprocedure,
    'public.family_v2_issue(uuid)'::regprocedure,
    'public.family_v2_cancel_invite(uuid)'::regprocedure,
    'public.family_v2_redeem(text,text)'::regprocedure,
    'public.family_v2_devices(uuid)'::regprocedure,
    'public.family_v2_revoke(uuid,uuid)'::regprocedure,
    'public.family_v2_disconnect(uuid)'::regprocedure,
    'public.family_v2_get(uuid)'::regprocedure,
    'public.family_v2_put(uuid,jsonb,bigint)'::regprocedure,
    'public.family_v2_list_backups(uuid)'::regprocedure,
    'public.family_v2_get_backup(uuid,date)'::regprocedure
  ] loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', v_function);
    execute format('grant execute on function %s to authenticated', v_function);
  end loop;
end;
$$;

notify pgrst, 'reload schema';
commit;
