begin;

-- Yetenek Kartı değerlendirmeleri yalnız yetkili yetişkin hesaplarından yazılır:
--   platform yöneticisi (3), oyuncunun etkin okulundaki okul personeli (2),
--   okula kayıtlı olmayan (münferit) oyuncunun bağlı velisi (1).
-- Kayıtlar mevcut olay akışında `progress` olayı olarak tutulur; oyuncu cihazı bunları
-- platform_history ile alır. Ek oyuncu tablosu yoktur.

create or replace function platform_private.skill_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['layup','midRange','longShot','freeThrow','dribbleStrong','dribbleWeak','passing',
    'onBallD','rebound','stealBlock','speed','agility','endurance','jump','balance',
    'iq','focus','teamwork','confidence','discipline'];
$$;

create or replace function platform_private.skill_rater(p_user uuid, p_player uuid)
returns integer language sql stable set search_path = '' as $$
  select case
    when not platform_private.adult(p_user)
      or not exists (select 1 from platform_private.players p where p.id = p_player and p.disabled_at is null) then 0
    when platform_private.is_admin(p_user) then 3
    when exists (select 1 from platform_private.enrollments e
      join platform_private.staff s on s.school_id = e.school_id and s.user_id = p_user and s.revoked_at is null
      where e.player_id = p_player and e.ended_at is null) then 2
    when platform_private.school_of(p_player) is null and exists (select 1 from platform_private.parents a
      where a.player_id = p_player and a.user_id = p_user and a.revoked_at is null) then 1
    else 0 end;
$$;

-- Oyuncu cihazları değerlendirme anahtarlarını yazamaz. Eski sürümden gelen böyle bir olay
-- hata vermeden atlanır (gönderim kuyruğu takılmaz).
create or replace function platform_private.skill_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.ref ~ '^sk:(v|r|x|g|ug):' and current_setting('platform.skill_write', true) is distinct from 'on' then
    return null;
  end if;
  return new;
end;
$$;
drop trigger if exists platform_skill_guard on platform_private.events;
create trigger platform_skill_guard before insert on platform_private.events
  for each row execute function platform_private.skill_guard();

create or replace function public.platform_skill_read(p_player uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_rater integer := 0;
  v_device boolean := false;
begin
  if exists (select 1 from platform_private.devices d where d.user_id = v_user and d.revoked_at is null and d.player_id = p_player) then
    v_device := true;
  else
    v_rater := platform_private.skill_rater(v_user, p_player);
    if v_rater = 0 and not platform_private.can_view(v_user, p_player) then
      raise exception using errcode = '42501', message = 'platform_access';
    end if;
  end if;
  return jsonb_build_object(
    'rater', v_rater,
    'progress', coalesce((select jsonb_object_agg(ref, value) from (
      select e.ref, max(e.value) as value from platform_private.events e
      where e.player_id = p_player and e.kind = 'progress' and e.ref like 'sk:%'
      group by e.ref) s), '{}'::jsonb));
end;
$$;

create or replace function public.platform_skill_save(p_player uuid, p_values jsonb, p_goals jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_rater integer := platform_private.skill_rater(v_user, p_player);
  v_ids text[] := platform_private.skill_ids();
  v_at bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_key text;
  v_value jsonb;
  v_goals text[];
  v_count integer := 0;
  v_on boolean;
  v_i integer := 0;
begin
  if v_rater = 0 then raise exception using errcode = '42501', message = 'platform_access'; end if;
  if jsonb_typeof(p_values) is distinct from 'object' or jsonb_typeof(p_goals) is distinct from 'array'
    or jsonb_array_length(p_goals) > 3 then
    raise exception using errcode = '22023', message = 'platform_skill';
  end if;
  for v_key, v_value in select * from jsonb_each(p_values) loop
    if not (v_key = any(v_ids)) or jsonb_typeof(v_value) <> 'number' or (v_value #>> '{}')::numeric not between 1 and 99
      or (v_value #>> '{}')::numeric <> floor((v_value #>> '{}')::numeric) then
      raise exception using errcode = '22023', message = 'platform_skill';
    end if;
    v_count := v_count + 1;
  end loop;
  select coalesce(array_agg(distinct g), '{}') into v_goals from jsonb_array_elements_text(p_goals) g;
  if v_count = 0 or not (v_goals <@ v_ids) then
    raise exception using errcode = '22023', message = 'platform_skill';
  end if;

  perform 1 from platform_private.players where id = p_player for update;
  while exists (select 1 from platform_private.events where player_id = p_player and ref = 'sk:r:' || v_at) loop
    v_at := v_at + 1;
  end loop;

  perform set_config('platform.skill_write', 'on', true);
  insert into platform_private.events(player_id, id, kind, ref, at_ms, value, details)
    values (p_player, 'sk-' || v_at || '-r', 'progress', 'sk:r:' || v_at, v_at, v_rater, jsonb_build_object('by', v_user));
  for v_key, v_value in select * from jsonb_each(p_values) loop
    v_i := v_i + 1;
    insert into platform_private.events(player_id, id, kind, ref, at_ms, value)
      values (p_player, 'sk-' || v_at || '-v' || v_i, 'progress', 'sk:v:' || v_at || ':' || v_key, v_at, (v_value #>> '{}')::numeric::bigint);
  end loop;
  v_i := 0;
  foreach v_key in array v_ids loop
    v_i := v_i + 1;
    select coalesce(max(value) filter (where ref = 'sk:g:' || v_key), 0) > coalesce(max(value) filter (where ref = 'sk:ug:' || v_key), 0)
      into v_on from platform_private.events where player_id = p_player and ref in ('sk:g:' || v_key, 'sk:ug:' || v_key);
    if (v_key = any(v_goals)) <> coalesce(v_on, false) then
      insert into platform_private.events(player_id, id, kind, ref, at_ms, value)
        values (p_player, 'sk-' || v_at || '-g' || v_i, 'progress',
          case when v_key = any(v_goals) then 'sk:g:' else 'sk:ug:' end || v_key, v_at, v_at);
    end if;
  end loop;
  perform set_config('platform.skill_write', 'off', true);
  return jsonb_build_object('at', v_at, 'rater', v_rater);
end;
$$;

create or replace function public.platform_skill_delete(p_player uuid, p_at bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := platform_private.actor();
begin
  if platform_private.skill_rater(v_user, p_player) = 0 then
    raise exception using errcode = '42501', message = 'platform_access';
  end if;
  if not exists (select 1 from platform_private.events where player_id = p_player and ref = 'sk:r:' || p_at) then
    raise exception using errcode = '22023', message = 'platform_skill';
  end if;
  perform set_config('platform.skill_write', 'on', true);
  insert into platform_private.events(player_id, id, kind, ref, at_ms, value, details)
    values (p_player, 'sk-' || p_at || '-x', 'progress', 'sk:x:' || p_at, floor(extract(epoch from clock_timestamp()) * 1000)::bigint, 1,
      jsonb_build_object('by', v_user))
    on conflict (player_id, id) do nothing;
  perform set_config('platform.skill_write', 'off', true);
  return true;
end;
$$;

revoke all on function public.platform_skill_read(uuid), public.platform_skill_save(uuid, jsonb, jsonb),
  public.platform_skill_delete(uuid, bigint) from public, anon, authenticated, service_role;
grant execute on function public.platform_skill_read(uuid), public.platform_skill_save(uuid, jsonb, jsonb),
  public.platform_skill_delete(uuid, bigint) to authenticated;
revoke all on function platform_private.skill_ids(), platform_private.skill_rater(uuid, uuid), platform_private.skill_guard()
  from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
