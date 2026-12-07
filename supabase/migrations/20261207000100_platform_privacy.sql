begin;
set local search_path = pg_catalog;
select pg_advisory_xact_lock(827512);

do $privacy_migration$
begin
if to_regprocedure('public.platform_privacy_available()') is not null then
  return;
end if;

-- Yalnız geçişten önce etkin olan cihazlar kısa süre temel eşitlemeyi sürdürebilir.
alter table platform_private.devices add column legacy_sync_until timestamptz;
update platform_private.devices d set legacy_sync_until=statement_timestamp()+interval '24 hours'
  where d.revoked_at is null and exists (select 1 from platform_private.players p
    where p.id=d.player_id and p.activated_at is not null and p.disabled_at is null);

create table platform_private.account_notices (
  user_id uuid not null references auth.users(id) on delete cascade,
  version text not null,
  read_at timestamptz not null default clock_timestamp(),
  primary key (user_id,version)
);

create table platform_private.device_notices (
  device_id uuid not null references platform_private.devices(id) on delete cascade,
  version text not null,
  declared_by uuid not null,
  declaration text not null check (declaration in ('read','guardian','school')),
  read_at timestamptz not null default clock_timestamp(),
  primary key (device_id,version)
);

create table platform_private.school_declarations (
  invite_id uuid primary key references platform_private.invites(id) on delete cascade,
  version text not null,
  declared_by uuid not null,
  declared_at timestamptz not null default clock_timestamp()
);

create table platform_private.usage_consents (
  id bigint generated always as identity primary key,
  player_id uuid not null references platform_private.players(id) on delete cascade,
  actor uuid not null,
  actor_role text not null check (actor_role in ('parent','school','admin')),
  school_id uuid references platform_private.schools(id),
  version text not null,
  allowed boolean not null,
  at timestamptz not null default clock_timestamp()
);
create index usage_consent_latest on platform_private.usage_consents(player_id,id desc);

create table platform_private.usage_events (
  player_id uuid not null references platform_private.players(id) on delete cascade,
  device_id uuid not null references platform_private.devices(id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9-]{1,40}$'),
  kind text not null check (kind in ('screen','feature')),
  ref text not null,
  at_ms bigint not null,
  value int not null,
  primary key (player_id,id)
);
create index usage_event_range on platform_private.usage_events(at_ms,player_id);

create table platform_private.usage_erasures (
  player_id uuid not null references platform_private.players(id) on delete cascade,
  actor uuid not null,
  removed integer not null,
  at timestamptz not null default clock_timestamp()
);

create table platform_private.anonymous_usage (
  day date not null,
  kind text not null check (kind in ('screen','feature')),
  ref text not null,
  opens bigint not null,
  seconds bigint not null,
  primary key (day,kind,ref)
);

create table platform_private.erasure_requests (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references platform_private.players(id) on delete set null,
  requested_at timestamptz not null default clock_timestamp(),
  status text not null default 'pending' check (status in ('pending','completed'))
);
create unique index erasure_request_pending on platform_private.erasure_requests(player_id) where status='pending';

do $$
declare n text;
begin
  foreach n in array array['account_notices','device_notices','school_declarations','usage_consents',
    'usage_events','usage_erasures','anonymous_usage','erasure_requests'] loop
    execute format('alter table platform_private.%I enable row level security',n);
    execute format('revoke all on table platform_private.%I from public,anon,authenticated,service_role',n);
  end loop;
end;
$$;
revoke all on sequence platform_private.usage_consents_id_seq from public,anon,authenticated,service_role;

-- Bu sürümleri src/legal/privacy.ts ile birlikte değiştir.
create function platform_private.privacy_notice_version()
returns text language sql immutable set search_path='' as $$ select '2026-12-07.1'::text $$;
create function platform_private.privacy_consent_version()
returns text language sql immutable set search_path='' as $$ select '2026-12-07.1'::text $$;

create function platform_private.privacy_read(p_actor uuid)
returns boolean language sql stable set search_path='' as $$
  select platform_private.adult(p_actor) and exists (
    select 1 from platform_private.account_notices
      where user_id=p_actor and version=platform_private.privacy_notice_version()
  );
$$;

create function platform_private.privacy_parent(p_actor uuid,p_player uuid)
returns boolean language sql stable set search_path='' as $$
  select platform_private.adult(p_actor) and exists (
    select 1 from platform_private.parents r join platform_private.players p on p.id=r.player_id
    where r.user_id=p_actor and r.player_id=p_player and r.revoked_at is null and p.disabled_at is null
  );
$$;

create function platform_private.privacy_role(p_actor uuid,p_player uuid)
returns text language sql stable set search_path='' as $$
  select case when platform_private.is_admin(p_actor) then 'admin'
    when platform_private.school_staff(p_actor,platform_private.school_of(p_player)) then 'school'
    when platform_private.privacy_parent(p_actor,p_player) then 'parent'
  end;
$$;

create function platform_private.privacy_grant_role(p_actor uuid,p_player uuid)
returns text language sql stable set search_path='' as $$
  select case
    when platform_private.school_staff(p_actor,platform_private.school_of(p_player)) then 'school'
    when platform_private.school_of(p_player) is null and platform_private.privacy_parent(p_actor,p_player) then 'parent'
  end from platform_private.players where id=p_player and disabled_at is null;
$$;

create function platform_private.privacy_player_lock(p_player uuid)
returns void language sql volatile set search_path='' as $$
  select pg_advisory_xact_lock(hashtextextended(p_player::text,812907));
$$;

create function platform_private.privacy_playing(p_actor uuid,p_player uuid,p_device uuid)
returns platform_private.devices language plpgsql set search_path='' as $$
declare v_device platform_private.devices;
begin
  if not exists (select 1 from platform_private.devices where player_id=p_player and id=p_device
      and user_id=p_actor and revoked_at is null) then
    raise insufficient_privilege using message='platform_access';
  end if;
  perform platform_private.privacy_player_lock(p_player);
  v_device := platform_private.playing(p_actor);
  if v_device.id is distinct from p_device or v_device.player_id is distinct from p_player then
    raise insufficient_privilege using message='platform_access';
  end if;
  return v_device;
end;
$$;

create function platform_private.privacy_consent_valid(p_entry platform_private.usage_consents)
returns boolean language sql stable set search_path='' as $$
  select coalesce(p_entry.allowed and p_entry.version=platform_private.privacy_consent_version()
    and case p_entry.actor_role
      when 'parent' then platform_private.school_of(p_entry.player_id) is null
        and platform_private.privacy_parent(p_entry.actor,p_entry.player_id)
      when 'school' then p_entry.school_id=platform_private.school_of(p_entry.player_id)
        and platform_private.school_staff(p_entry.actor,p_entry.school_id)
      else false
    end,false);
$$;

create function platform_private.privacy_consent_state(p_entry platform_private.usage_consents)
returns text language sql stable set search_path='' as $$
  select case when platform_private.privacy_consent_valid(p_entry) then 'open'
    when p_entry.allowed and p_entry.version <> platform_private.privacy_consent_version() then 'renew'
    else 'closed' end;
$$;

create function public.platform_privacy_account()
returns boolean language sql stable security definer set search_path='' as $$
  select platform_private.privacy_read(platform_private.actor());
$$;

create function public.platform_privacy_ack(p_version text,p_player uuid default null,p_device uuid default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_device platform_private.devices;
begin
  if p_version is distinct from platform_private.privacy_notice_version() then
    raise invalid_parameter_value using message='platform_notice_version';
  end if;
  if p_player is null and p_device is null and platform_private.adult(v_actor) then
    insert into platform_private.account_notices(user_id,version) values(v_actor,p_version) on conflict do nothing;
  else
    v_device := platform_private.privacy_playing(v_actor,p_player,p_device);
    update platform_private.devices set legacy_sync_until=null where id=v_device.id and legacy_sync_until is not null;
    insert into platform_private.device_notices(device_id,version,declared_by,declaration)
      values(v_device.id,p_version,v_actor,'read') on conflict do nothing;
  end if;
  return true;
end;
$$;

create function public.platform_privacy_device(p_player uuid,p_device uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_device platform_private.devices := platform_private.privacy_playing(platform_private.actor(),p_player,p_device);
  v_consent platform_private.usage_consents;
  v_read boolean;
begin
  -- Güncel istemcinin ilk denetimi, bağlı olduğu cihazın eski protokol penceresini kapatır.
  update platform_private.devices set legacy_sync_until=null where id=v_device.id and legacy_sync_until is not null;
  select exists (select 1 from platform_private.device_notices
    where device_id=p_device and version=platform_private.privacy_notice_version()) into v_read;
  select * into v_consent from platform_private.usage_consents where player_id=p_player order by id desc limit 1;
  return jsonb_build_object('acknowledged',v_read,'notice',platform_private.privacy_notice_version(),
    'version',platform_private.privacy_consent_version(),
    'consent',case when v_read and platform_private.privacy_consent_valid(v_consent) then v_consent.id end);
end;
$$;

-- Davet hakları ve hız sınırları önceki işlevlerin içinden uygulanır.
alter function public.platform_invite_issue(text,uuid,uuid,text) set schema platform_private;
alter function public.platform_invite_redeem(text,text,text,text) set schema platform_private;
alter function public.platform_record(uuid,uuid,jsonb,jsonb) set schema platform_private;
revoke all on function platform_private.platform_invite_issue(text,uuid,uuid,text),
  platform_private.platform_invite_redeem(text,text,text,text),platform_private.platform_record(uuid,uuid,jsonb,jsonb)
  from public,anon,authenticated,service_role;

create function public.platform_invite_issue(p_kind text,p_player uuid default null,p_school uuid default null,
  p_email text default null,p_notice text default null,p_school_declared boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_result jsonb;
  v_invite platform_private.invites;
begin
  if p_kind<>'device' and not platform_private.privacy_read(v_actor) then
    raise insufficient_privilege using message='platform_notice';
  end if;
  v_result := platform_private.platform_invite_issue(p_kind,p_player,p_school,p_email);
  if p_kind='player' and v_result ? 'id' then
    select * into v_invite from platform_private.invites where id=(v_result->>'id')::uuid;
    if v_invite.school_id is not null then
      if p_school_declared is not true or p_notice is distinct from platform_private.privacy_notice_version() then
        raise invalid_parameter_value using message='platform_school_notice';
      end if;
      insert into platform_private.school_declarations(invite_id,version,declared_by)
        values(v_invite.id,p_notice,v_actor);
    end if;
  end if;
  return v_result;
end;
$$;

create function public.platform_invite_redeem(p_code text,p_kind text,p_name text default null,
  p_label text default null,p_notice text default null,p_guardian boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_code text;
  v_invite platform_private.invites;
  v_result jsonb;
  v_device uuid;
  v_signer uuid;
begin
  if length(coalesce(p_code,''))>35 then return '{"state":"unavailable"}'::jsonb; end if;
  if p_kind in ('parent','school_admin') and not platform_private.privacy_read(v_actor) then
    return '{"state":"notice"}'::jsonb;
  end if;
  if p_kind in ('player','device') then
    if p_guardian is not true or p_notice is distinct from platform_private.privacy_notice_version() then
      return '{"state":"notice"}'::jsonb;
    end if;
    -- Eksik okul beyanı daveti tüketmez. Eski davet için okul yeni kod düzenleyebilir.
    if p_kind='player' and auth.jwt()->>'is_anonymous'='true' and length(coalesce(p_code,''))<=35 then
      v_code := upper(regexp_replace(coalesce(p_code,''),'[[:space:]-]','','g'));
      select * into v_invite from platform_private.invites
        where code_hash=extensions.digest(v_code,'sha256') and kind='player' and school_id is not null;
      if found and platform_private.invite_status(v_invite)='pending' then
        select declared_by into v_signer from platform_private.school_declarations
          where invite_id=v_invite.id and version=p_notice;
        if v_signer is null then
          if not family_private.charge('platform-redeem',v_actor::text,interval '5 minutes',8)
            or not family_private.charge('platform-redeem-global','all',interval '1 minute',120) then
            return '{"state":"limited"}'::jsonb;
          end if;
          return '{"state":"school_notice"}'::jsonb;
        end if;
      end if;
    end if;
  end if;
  v_result := platform_private.platform_invite_redeem(p_code,p_kind,p_name,p_label);
  if p_kind in ('player','device') and v_result->>'state'='accepted' then
    select id into strict v_device from platform_private.devices where user_id=v_actor and revoked_at is null;
    insert into platform_private.device_notices(device_id,version,declared_by,declaration) values(
      v_device,p_notice,coalesce(v_signer,v_actor),case when v_signer is null then 'guardian' else 'school' end);
  end if;
  return v_result;
end;
$$;

create function public.platform_privacy_state(p_player uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_role text := platform_private.privacy_role(v_actor,p_player);
  v_grant text := platform_private.privacy_grant_role(v_actor,p_player);
  v_entry platform_private.usage_consents;
  v_since timestamptz;
begin
  if v_role is null or not platform_private.privacy_read(v_actor)
      or not exists(select 1 from platform_private.players where id=p_player) then
    raise insufficient_privilege using message='platform_access';
  end if;
  select * into v_entry from platform_private.usage_consents where player_id=p_player order by id desc limit 1;
  v_since := to_timestamp(platform_private.report_start(v_actor,p_player)/1000.0);
  return jsonb_build_object(
    'status',platform_private.privacy_consent_state(v_entry),'version',platform_private.privacy_consent_version(),
    'canChange',v_grant is not null,'grantRole',v_grant,
    'canRequest',platform_private.privacy_parent(v_actor,p_player),
    'requested',exists(select 1 from platform_private.erasure_requests where player_id=p_player and status='pending'),
    'history',coalesce((select jsonb_agg(jsonb_build_object('id',h.id,'role',h.actor_role,'self',h.actor=v_actor,
      'version',h.version,'allowed',h.allowed,'at',h.at,'actor',case when v_role='admin' or h.actor=v_actor
        then (select email from auth.users where id=h.actor) end) order by h.id desc)
      from (select * from platform_private.usage_consents where player_id=p_player and at>=v_since order by id desc limit 50) h),'[]'::jsonb)
  );
end;
$$;

create function public.platform_privacy_consent(p_player uuid,p_version text,p_allow boolean,p_confirm boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_role text;
  v_school uuid;
  v_entry platform_private.usage_consents;
begin
  if not platform_private.privacy_read(v_actor) or platform_private.privacy_role(v_actor,p_player) is null then
    raise insufficient_privilege using message='platform_access';
  end if;
  perform platform_private.privacy_player_lock(p_player);
  v_role := platform_private.privacy_grant_role(v_actor,p_player);
  v_school := platform_private.school_of(p_player);
  if v_role is null then
    raise insufficient_privilege using message='platform_access';
  end if;
  if p_confirm is not true or p_allow is null or p_version is distinct from platform_private.privacy_consent_version() then
    raise invalid_parameter_value using message='platform_consent';
  end if;
  select * into v_entry from platform_private.usage_consents where player_id=p_player order by id desc limit 1;
  if (p_allow and platform_private.privacy_consent_valid(v_entry) and v_entry.actor=v_actor)
     or (not p_allow and v_entry.allowed is false) then return true; end if;
  insert into platform_private.usage_consents(player_id,actor,actor_role,school_id,version,allowed)
    values(p_player,v_actor,v_role,v_school,p_version,p_allow);
  return true;
end;
$$;

create function platform_private.privacy_usage_ref(p_kind text,p_ref text)
returns boolean language sql immutable set search_path='' as $$
  select coalesce(case p_kind when 'screen' then p_ref in
    ('home','ogren','iq','quiz','oyunlar','izle','mac','senaryo','pozisyonlar','ciz','sozluk','filmler','ozetler','gelisim',
      'yetenek','yildizim','like','funderstruck')
    -- Anahtarlar yalnız yayımlanmış içerik kataloğundan gelir.
    when 'feature' then length(p_ref)<=120 and case split_part(p_ref,':',1)
      when 'game' then split_part(p_ref,':',2) in (
          'jam-arena','street-battle','crazy-basket','retro-hoops','basket-pinball','basket-pong',
          'boss-battle','bos-alan','pas-sut-surus','sayisal-ustunluk','baskidan-kurtul','takimini-kurtar',
          'seti-hatirla','perde-ustasi','pas-arasi','horse','around-world','buzzer-beater',
          'serbest-atis','ribaund-savasi','refleks','sut-merdiveni','ucluk-yarismasi','smac',
          'top-surme','sut-ustasi','pas-yolu','slalom','iki-mi-uc-mu','hakem-ol',
          'canli-savun','like','funder-hikaye'
        ) and p_ref ~ '^game:[a-z0-9-]+:(start|finish)$'
      when 'tactic' then split_part(p_ref,':',2) in (
          'pozisyonlar','bosluk','pas-ver-bosluk-doldur','ver-kac','perdele-don','topsuz-perde',
          'arka-kapi','dip-cizgi-kutu','yan-cizgi-stack','uc-koridor','elite-peel','elite-xout',
          'elite-delay-split','elite-veer','elite-after-timeout','elite-zone-overload','elite-changing-press','elite-flare-counter',
          'elite-pass-fake-skip','elite-transition-cross','temel-durus','elite-post-split','top-tarafi-yardim-tarafi','yardim-ve-don',
          'perdeye-karsi','ribaund-kapatma','top-kaybettik','geri-donus','tam-saha-pres','pres-kirma',
          'top-getirme','kanada-giris','ters-taraf','sur-ve-ver','serbest-atis-biz','serbest-atis-rakip',
          'ikiye-bir','uce-iki','top-cikarma','uc-saniye','l-kat','ucgen',
          'pas-yer-degistir','surus-kose-kay','hucum-ribaund','dip-surus','adam-takibi','closeout',
          'yan-cizgi-basit','set-14','basket-cut','cut-fill-3out','relocate','drive-dish',
          'extra-pass','penetrate-kick','motion-basit','yan-pnr','perde-zamanlama','topsuz-savunma',
          'dip-yardim','takim-kutu','bire-sifir','trailer','tandem-savunma','blob-cizgi',
          'pres-kenar','sikisana-destek','vucut-yonu','erken-organize','pas-zamanlama','4out-1in',
          '5out','skip-pass','high-low','pick-pop','slip','down-screen',
          'back-screen','flare','screen-screener','double-screen','hedge','drop',
          'switch','rotasyon','zon-23','zon-32','ikinci-dalga','son-hucum',
          'perdeli-cikis','pro-dho-turn','pro-spain-late','pro-double-drag','pro-stagger-read','pro-hammer',
          'pro-floppy','pro-top-lock','pro-flex-counter','pro-princeton-chin','pro-triangle-post','pro-ice-baseline',
          'pro-blitz-pocket','pro-zone-gap','pro-press-middle','pro-horns-twist','elite-short-roll-lob','elite-second-side',
          'elite-ghost','elite-scram'
        ) and p_ref ~ '^tactic:[a-z0-9-]+:watch$'
      when 'film' then split_part(p_ref,':',2) in (
          'hoop-dreams-1994','hoosiers-1986','he-got-game-1998','white-men-can-t-jump-1992','love-basketball-2000','air-2023',
          'hustle-2022','coach-carter-2005','glory-road-2006','more-than-a-game-2008','finding-forrester-2000','high-flying-bird-2019',
          'the-way-back-2020','above-the-rim-1994','blue-chips-1994','space-jam-1996','shooting-stars-2023','champions-2023',
          'sweetwater-2023','the-heart-of-the-game-2005','teen-wolf-1985','uncut-gems-2019','sunset-park-1996','uncle-drew-2018',
          'the-mighty-macs-2011','like-mike-2002','semi-pro-2008','fast-break-1979','cornbread-earl-and-me-1975','one-on-one-1977',
          'heaven-is-a-playground-1991','the-air-up-there-1994','forget-paris-1995','the-fish-that-saved-pittsburgh-1979','amazing-grace-and-chuck-1987','celtic-pride-1996',
          'the-sixth-man-1997','eddie-1996','believe-in-me-2006','air-bud-1997','thunderstruck-2012','crossover-2006',
          'rebound-2005','inside-moves-1980','the-basketball-diaries-1995','space-jam-a-new-legacy-2021','juwanna-mann-2002','like-mike-2-streetball-2006',
          'slam-dunk-ernest-1995','kazaam-1996'
        ) and p_ref ~ '^film:[a-z0-9-]+:trailer$'
      when 'highlight' then p_ref in ('highlight:play:nba','highlight:play:euroleague','highlight:play:bsl')
      else false end
    else false end,false);
$$;

create function public.platform_record(p_player uuid,p_device uuid,p_events jsonb,p_minutes jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_device platform_private.devices;
  v_consent platform_private.usage_consents;
  v_learning jsonb;
  v_usage jsonb;
  v_now bigint := floor(extract(epoch from clock_timestamp())*1000)::bigint;
  v_granted bigint;
  v_item record;
begin
  v_device := platform_private.privacy_playing(v_actor,p_player,p_device);
  if jsonb_typeof(p_events) is distinct from 'array' or jsonb_typeof(p_minutes) is distinct from 'array'
    or jsonb_array_length(p_events)>250 or jsonb_array_length(p_minutes)>250
    or pg_column_size(p_events)+pg_column_size(p_minutes)>420000 then
    raise invalid_parameter_value using message='platform_activity';
  end if;
  select coalesce(jsonb_agg(e) filter(where coalesce(e->>'kind','') not in ('screen','feature')),'[]'::jsonb),
    coalesce(jsonb_agg(e) filter(where e->>'kind' in ('screen','feature')),'[]'::jsonb)
    into v_learning,v_usage from jsonb_array_elements(p_events) e;
  if not exists (select 1 from platform_private.device_notices
      where device_id=p_device and version=platform_private.privacy_notice_version())
    and (v_device.legacy_sync_until is null or v_device.legacy_sync_until<=clock_timestamp()
      or jsonb_array_length(v_usage)>0) then
    raise insufficient_privilege using message='platform_notice';
  end if;
  if jsonb_array_length(v_usage)>0 then
    select * into v_consent from platform_private.usage_consents where player_id=p_player order by id desc limit 1;
    if not platform_private.privacy_consent_valid(v_consent) then
      raise insufficient_privilege using message='platform_usage_consent';
    end if;
    v_granted := floor(extract(epoch from v_consent.at)*1000)::bigint;
  end if;
  if not platform_private.platform_record(p_player,p_device,v_learning,p_minutes) then return false; end if;
  for v_item in select * from jsonb_to_recordset(v_usage) as e(id text,kind text,ref text,at bigint,value int,consent bigint)
    order by id loop
    if v_item.consent is distinct from v_consent.id then
      raise insufficient_privilege using message='platform_usage_consent';
    end if;
    if v_item.at is null or v_item.at not between greatest(v_granted,v_now-15552000000) and v_now+120000
      or not platform_private.privacy_usage_ref(v_item.kind,v_item.ref) or v_item.value is null
      or (v_item.kind='screen' and v_item.value not between 0 and 60)
      or (v_item.kind='feature' and v_item.value<>1) then
      raise invalid_parameter_value using message='platform_activity';
    end if;
    insert into platform_private.usage_events(player_id,device_id,id,kind,ref,at_ms,value)
      values(p_player,p_device,v_item.id,v_item.kind,v_item.ref,v_item.at,v_item.value)
      on conflict(player_id,id) do nothing;
  end loop;
  return true;
end;
$$;

create function public.platform_usage_anonymous(p_rows jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  v_day date := platform_private.reporting_day(floor(extract(epoch from clock_timestamp())*1000)::bigint);
  v_row record;
begin
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows)>32 or pg_column_size(p_rows)>6000 then
    raise invalid_parameter_value using message='platform_activity';
  end if;
  if not family_private.charge('platform-anonymous-usage','all',interval '1 minute',600) then return false; end if;
  for v_row in select * from jsonb_to_recordset(p_rows) as r(kind text,ref text,opens int,seconds int) order by kind,ref loop
    if not platform_private.privacy_usage_ref(v_row.kind,v_row.ref)
      or coalesce(v_row.opens,-1) not between 0 and 30 or coalesce(v_row.seconds,-1) not between 0 and 300
      or v_row.opens+v_row.seconds=0 or (v_row.kind='feature' and v_row.seconds<>0) then
      raise invalid_parameter_value using message='platform_activity';
    end if;
    insert into platform_private.anonymous_usage as a(day,kind,ref,opens,seconds)
      values(v_day,v_row.kind,v_row.ref,v_row.opens,v_row.seconds)
      on conflict(day,kind,ref) do update set opens=a.opens+excluded.opens,seconds=a.seconds+excluded.seconds;
  end loop;
  return true;
end;
$$;

create function platform_private.privacy_prune_usage()
returns void language sql set search_path='' as $$
  delete from platform_private.usage_events
    where at_ms < floor(extract(epoch from clock_timestamp()-interval '180 days')*1000)::bigint;
$$;

create function public.platform_usage_report(p_days int default 7,p_school uuid default null,p_player uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_admin boolean := platform_private.is_admin(v_actor);
  v_since bigint := 0;
  v_day date := platform_private.reporting_day(floor(extract(epoch from clock_timestamp())*1000)::bigint);
begin
  if not platform_private.privacy_read(v_actor) or p_days is null or p_days not in (7,30) then
    raise insufficient_privilege using message='platform_access';
  end if;
  if p_player is not null then
    if p_school is not null or not platform_private.can_view(v_actor,p_player) then
      raise insufficient_privilege using message='platform_access';
    end if;
    v_since := platform_private.report_start(v_actor,p_player);
  else
    perform platform_private.require_school(v_actor,p_school);
  end if;
  perform platform_private.privacy_prune_usage();
  return (with valid as materialized (
    select e.*,platform_private.reporting_day(e.at_ms) as day from platform_private.usage_events e
    join platform_private.players p on p.id=e.player_id
    where e.at_ms>=greatest(v_since,extract(epoch from ((v_day-p_days+1)::timestamp at time zone 'Europe/Istanbul'))*1000)
      and (p_player is null or p.id=p_player)
      and (p_school is null or exists(select 1 from platform_private.enrollments n where n.player_id=p.id
        and n.school_id=p_school and n.ended_at is null and e.at_ms>=extract(epoch from n.started_at)*1000))
  ), breakdown as (
    select kind,ref,count(*) filter(where kind='feature' or value=0) as opens,
      sum(case when kind='screen' then value else 0 end) as seconds
    from valid group by kind,ref
  ), daily as (
    select day,sum(value)::bigint as seconds from valid where kind='screen' group by day
  ), anonymous as (
    select kind,ref,sum(opens) as opens,sum(seconds) as seconds from platform_private.anonymous_usage
      where v_admin and p_school is null and p_player is null and day>=v_day-p_days+1 group by kind,ref
  )
  select jsonb_build_object(
    'players',(select count(distinct player_id) from valid),'devices',(select count(distinct device_id) from valid),
    'screens',coalesce((select jsonb_agg(to_jsonb(b) - 'kind' order by b.seconds desc,b.opens desc,b.ref)
      from breakdown b where b.kind='screen'),'[]'::jsonb),
    'features',coalesce((select jsonb_agg(to_jsonb(b) - 'kind' order by b.opens desc,b.ref)
      from (select * from breakdown where kind='feature' order by opens desc,ref limit 60) b),'[]'::jsonb),
    'daily',coalesce((select jsonb_agg(to_jsonb(d) order by day desc) from daily d),'[]'::jsonb),
    'anonymous',case when v_admin and p_player is null and p_school is null then
      coalesce((select jsonb_agg(to_jsonb(a) order by a.kind,a.opens desc,a.ref)
       from (select * from anonymous order by opens desc,ref limit 100) a),'[]'::jsonb) end
  ));
end;
$$;

create function public.platform_privacy_purge_usage(p_player uuid,p_confirm boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_role text;
  v_removed int;
  v_since bigint := 0;
begin
  if not platform_private.privacy_read(v_actor) or platform_private.privacy_role(v_actor,p_player) is null then
    raise insufficient_privilege using message='platform_access';
  end if;
  if p_confirm is not true then raise invalid_parameter_value using message='platform_consent'; end if;
  perform platform_private.privacy_player_lock(p_player);
  v_role := platform_private.privacy_role(v_actor,p_player);
  if v_role is null or not exists(select 1 from platform_private.players where id=p_player) then
    raise insufficient_privilege using message='platform_access';
  end if;
  if v_role='school' then v_since := platform_private.report_start(v_actor,p_player); end if;
  delete from platform_private.usage_events where player_id=p_player and at_ms>=v_since;
  get diagnostics v_removed=row_count;
  insert into platform_private.usage_consents(player_id,actor,actor_role,school_id,version,allowed)
    values(p_player,v_actor,v_role,platform_private.school_of(p_player),platform_private.privacy_consent_version(),false);
  insert into platform_private.usage_erasures(player_id,actor,removed) values(p_player,v_actor,v_removed);
  return v_removed;
end;
$$;

create function public.platform_privacy_export(p_player uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_actor uuid := platform_private.actor();
  v_admin boolean := platform_private.is_admin(v_actor);
begin
  if not platform_private.privacy_read(v_actor) or not (v_admin or platform_private.privacy_parent(v_actor,p_player))
    or not exists(select 1 from platform_private.players where id=p_player) then
    raise insufficient_privilege using message='platform_access';
  end if;
  if not family_private.charge('platform-privacy-export',v_actor::text,interval '1 minute',6) then
    return '{"state":"limited"}'::jsonb;
  end if;
  perform platform_private.privacy_prune_usage();
  return jsonb_build_object('format',1,'exportedAt',clock_timestamp(),
    'player',(select to_jsonb(p) from platform_private.players p where p.id=p_player),
    'schools',coalesce((select jsonb_agg(jsonb_build_object('name',s.name,'from',n.started_at,'to',n.ended_at))
      from platform_private.enrollments n join platform_private.schools s on s.id=n.school_id where n.player_id=p_player),'[]'),
    'accounts',coalesce((select jsonb_agg(jsonb_build_object('email',u.email,'revokedAt',p.revoked_at))
      from platform_private.parents p join auth.users u on u.id=p.user_id where p.player_id=p_player and (v_admin or u.id=v_actor)),'[]'),
    'devices',coalesce((select jsonb_agg(to_jsonb(d)-'user_id'-'player_id'-'legacy_sync_until')
      from platform_private.devices d where player_id=p_player),'[]'),
    'notice',coalesce((select jsonb_agg(to_jsonb(n)-'declared_by') from platform_private.device_notices n
      join platform_private.devices d on d.id=n.device_id where d.player_id=p_player),'[]'),
    'accountNotice',coalesce((select jsonb_agg(to_jsonb(n)-'user_id') from platform_private.account_notices n
      where n.user_id=v_actor),'[]'),
    'events',coalesce((select jsonb_agg(to_jsonb(e)-'player_id' order by e.at_ms,e.id) from platform_private.events e where player_id=p_player),'[]'),
    'minutes',coalesce((select jsonb_agg(to_jsonb(m)-'player_id' order by m.minute_ms) from platform_private.minutes m where player_id=p_player),'[]'),
    'usage',coalesce((select jsonb_agg(to_jsonb(e)-'player_id' order by e.at_ms,e.id) from platform_private.usage_events e where player_id=p_player),'[]'),
    'consent',coalesce((select jsonb_agg((to_jsonb(c)-'player_id'-'actor') || jsonb_build_object('actor',
      case when v_admin or c.actor=v_actor then c.actor end) order by c.id) from platform_private.usage_consents c where player_id=p_player),'[]'),
    'usageErasures',coalesce((select jsonb_agg(to_jsonb(a)-'player_id'-'actor' order by a.at)
      from platform_private.usage_erasures a where player_id=p_player),'[]'),
    'requests',coalesce((select jsonb_agg(to_jsonb(r)-'player_id') from platform_private.erasure_requests r where player_id=p_player),'[]')
  );
end;
$$;

create function public.platform_privacy_request_erasure(p_player uuid,p_confirm boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_actor uuid := platform_private.actor();
begin
  if not platform_private.privacy_read(v_actor) or not platform_private.privacy_parent(v_actor,p_player) then
    raise insufficient_privilege using message='platform_access';
  end if;
  if p_confirm is not true then raise invalid_parameter_value using message='platform_confirmation'; end if;
  perform platform_private.privacy_player_lock(p_player);
  if not platform_private.privacy_parent(v_actor,p_player) then raise insufficient_privilege using message='platform_access'; end if;
  insert into platform_private.erasure_requests(player_id) values(p_player) on conflict do nothing;
  return true;
end;
$$;

create function public.platform_privacy_erasure_list()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_actor uuid := platform_private.actor();
begin
  if not platform_private.privacy_read(v_actor) or not platform_private.is_admin(v_actor) then
    raise insufficient_privilege using message='platform_access';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'at',r.requested_at,'status',r.status)
    order by r.requested_at desc) from (select r.*,p.name from platform_private.erasure_requests r
    left join platform_private.players p on p.id=r.player_id order by (r.status='pending') desc,r.requested_at desc limit 100) r),'[]');
end;
$$;

create function public.platform_privacy_erase(p_request uuid,p_confirm boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_actor uuid := platform_private.actor();
  v_player uuid;
begin
  if not platform_private.privacy_read(v_actor) or not platform_private.is_admin(v_actor) then
    raise insufficient_privilege using message='platform_access';
  end if;
  if p_confirm is not true then raise invalid_parameter_value using message='platform_confirmation'; end if;
  select player_id into v_player from platform_private.erasure_requests where id=p_request and status='pending';
  if v_player is null then return false; end if;
  perform platform_private.privacy_player_lock(v_player);
  perform 1 from platform_private.erasure_requests where id=p_request and status='pending' and player_id=v_player for update;
  if not found then return false; end if;
  perform 1 from platform_private.players where id=v_player for update;
  delete from platform_private.invites where player_id=v_player;
  delete from platform_private.parents where player_id=v_player;
  delete from platform_private.devices where player_id=v_player;
  delete from platform_private.enrollments where player_id=v_player;
  delete from platform_private.events where player_id=v_player;
  delete from platform_private.minutes where player_id=v_player;
  update platform_private.erasure_requests set status='completed',player_id=null where id=p_request;
  delete from platform_private.players where id=v_player;
  return true;
end;
$$;

-- Kimliksiz, yan etkisiz şema özelliği denetimi. Aynı SQL'in başarıyla uygulandığını da işaretler.
create function public.platform_privacy_available()
returns boolean language sql stable security invoker set search_path='' as $$ select true $$;

revoke all on function platform_private.privacy_notice_version(),platform_private.privacy_consent_version(),
  platform_private.privacy_read(uuid),platform_private.privacy_parent(uuid,uuid),platform_private.privacy_role(uuid,uuid),
  platform_private.privacy_grant_role(uuid,uuid),
  platform_private.privacy_player_lock(uuid),platform_private.privacy_playing(uuid,uuid,uuid),
  platform_private.privacy_consent_valid(platform_private.usage_consents),
  platform_private.privacy_consent_state(platform_private.usage_consents),platform_private.privacy_usage_ref(text,text),
  platform_private.privacy_prune_usage() from public,anon,authenticated,service_role;

do $$
declare endpoint record;
begin
  for endpoint in select p.oid::regprocedure as signature,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and (p.proname like 'platform_privacy_%'
      or p.proname in ('platform_record','platform_invite_issue','platform_invite_redeem','platform_usage_report','platform_usage_anonymous'))
  loop
    execute format('revoke all on function %s from public,anon,authenticated,service_role',endpoint.signature);
    if endpoint.proname in ('platform_usage_anonymous','platform_privacy_available') then
      execute format('grant execute on function %s to anon,authenticated',endpoint.signature);
    else
      execute format('grant execute on function %s to authenticated',endpoint.signature);
    end if;
  end loop;
end;
$$;
end;
$privacy_migration$;
notify pgrst, 'reload schema';
commit;
