begin;

create table if not exists platform_private.events (
  player_id uuid not null references platform_private.players(id),
  id text not null check (id ~ '^[A-Za-z0-9-]{1,40}$'),
  kind text not null check (kind in ('lesson_open','lesson_done','progress','answer','game','match','tactic')),
  ref text not null,
  at_ms bigint not null,
  value bigint not null default 0,
  details jsonb,
  primary key (player_id,id)
);
alter table platform_private.events drop constraint if exists events_ref_check;
alter table platform_private.events add constraint events_ref_check check (ref ~ '^[A-Za-z0-9][A-Za-z0-9:_.+-]{0,119}$');
create index if not exists platform_event_history on platform_private.events(player_id,at_ms desc);

create table if not exists platform_private.minutes (
  player_id uuid not null references platform_private.players(id),
  minute_ms bigint not null check (minute_ms % 60000 = 0),
  active_seconds bit(60) not null,
  primary key (player_id,minute_ms)
);

alter table platform_private.events enable row level security;
alter table platform_private.minutes enable row level security;
revoke all on platform_private.events,platform_private.minutes from public,anon,authenticated,service_role;

create or replace function platform_private.playing(p_user uuid)
returns platform_private.devices language plpgsql set search_path = '' as $$
declare v_device platform_private.devices;
begin
  select * into v_device from platform_private.devices where user_id=p_user and revoked_at is null;
  if not found then raise exception using errcode='42501', message='platform_access'; end if;
  perform 1 from platform_private.players where id=v_device.player_id and disabled_at is null for share;
  if not found or not exists (select 1 from platform_private.devices where id=v_device.id and revoked_at is null) then
    raise exception using errcode='42501', message='platform_access';
  end if;
  return v_device;
end;
$$;

create or replace function platform_private.report_start(p_user uuid,p_player uuid)
returns bigint language sql stable set search_path = '' as $$
  select case when platform_private.is_admin(p_user) or exists (
    select 1 from platform_private.parents p where p.user_id=p_user and p.player_id=p_player and p.revoked_at is null
    and platform_private.adult(p_user)
  ) then 0 else coalesce((select floor(extract(epoch from e.started_at)*1000)::bigint
    from platform_private.enrollments e where e.player_id=p_player and e.ended_at is null
      and platform_private.school_staff(p_user,e.school_id)),9223372036854775807) end;
$$;

create or replace function platform_private.reporting_day(p_ms bigint)
returns date language sql stable set search_path = '' as $$
  select (to_timestamp(p_ms/1000.0) at time zone 'Europe/Istanbul')::date;
$$;

create or replace function public.platform_record(p_player uuid,p_device uuid,p_events jsonb,p_minutes jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_device platform_private.devices := platform_private.playing(v_user);
  v_now bigint := floor(extract(epoch from clock_timestamp())*1000)::bigint;
  v_event record;
  v_minute record;
  v_details jsonb;
begin
  if v_device.player_id is distinct from p_player or v_device.id is distinct from p_device then
    raise exception using errcode='42501', message='platform_access';
  end if;
  if jsonb_typeof(p_events) is distinct from 'array' or jsonb_typeof(p_minutes) is distinct from 'array'
    or jsonb_array_length(p_events)>250 or jsonb_array_length(p_minutes)>250
    or pg_column_size(p_events)+pg_column_size(p_minutes)>420000 then
    raise exception using errcode='22023', message='platform_activity';
  end if;
  if not family_private.charge('platform-record',v_user::text,interval '1 minute',60) then
    return false;
  end if;
  for v_event in select * from jsonb_to_recordset(p_events) as e(
    id text,kind text,ref text,at bigint,value bigint,details jsonb
  ) order by id loop
    if v_event.at is null or v_event.at not between 946684800000 and v_now+120000
      or v_event.kind is null or v_event.kind not in ('lesson_open','lesson_done','progress','answer','game','match','tactic')
      or coalesce(v_event.value,0) not between 0 and 9000000000000
      or (v_event.kind in ('game','match') and coalesce(v_event.value,0)>1000000)
      or (v_event.kind='answer' and coalesce(v_event.value,-1) not in (0,1)) then
      raise exception using errcode='22023', message='platform_activity';
    end if;
    v_details := null;
    if v_event.kind='answer' then
      if jsonb_typeof(v_event.details) is distinct from 'object' or pg_column_size(v_event.details)>4096
        or coalesce(v_event.details->>'s','') not in ('ders','quiz')
        or coalesce(v_event.details->>'k','') not in ('off','def','karar')
        or coalesce(v_event.details->>'p','') !~ '^[0-5]$' then
        raise exception using errcode='22023', message='platform_answer';
      end if;
      v_details := jsonb_strip_nulls(jsonb_build_object(
        'i',v_event.id,'t',v_event.at,'s',v_event.details->>'s','k',v_event.details->>'k',
        'p',(v_event.details->>'p')::int,'q',v_event.ref,'ok',v_event.value,
        'g',case when coalesce(v_event.details->>'g','') ~ '^[A-Za-z0-9-]{1,40}$' then v_event.details->>'g' end,
        'm',case when coalesce(v_event.details->>'m','') ~ '^[0-9]{1,3}$' then least(400,(v_event.details->>'m')::int) end,
        'e',(select jsonb_agg(jsonb_build_object('kind',e->>'kind','key',e->>'key','ok',(e->>'ok')::integer))
          from (select value as e from jsonb_array_elements(case when jsonb_typeof(v_event.details->'e')='array'
            then v_event.details->'e' else '[]'::jsonb end) limit 8) items
          where e->>'kind' in ('perspective','scenario') and e->>'key' ~ '^[A-Za-z0-9:_-]{1,40}$' and e->>'ok' in ('0','1'))
      ));
    elsif v_event.kind='match' then
      if coalesce(v_event.details->>'against','') !~ '^[0-9]{1,4}$' then
        raise exception using errcode='22023', message='platform_match';
      end if;
      v_details := jsonb_build_object('against',(v_event.details->>'against')::integer);
    end if;
    insert into platform_private.events(player_id,id,kind,ref,at_ms,value,details)
      values(v_device.player_id,v_event.id,v_event.kind,v_event.ref,v_event.at,coalesce(v_event.value,0),v_details)
      on conflict (player_id,id) do nothing;
  end loop;
  for v_minute in select * from jsonb_to_recordset(p_minutes) as m(at bigint,mask text) order by at loop
    if v_minute.at is null or v_minute.at not between 946684800000 and v_now+120000
      or v_minute.at%60000<>0 or coalesce(v_minute.mask,'') !~ '^[01]{60}$' then
      raise exception using errcode='22023', message='platform_activity';
    end if;
    insert into platform_private.minutes as m(player_id,minute_ms,active_seconds)
      values(v_device.player_id,v_minute.at,v_minute.mask::bit(60))
      on conflict(player_id,minute_ms) do update set active_seconds=m.active_seconds|excluded.active_seconds;
  end loop;
  return true;
end;
$$;

create or replace function public.platform_history(p_player uuid,p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_device platform_private.devices := platform_private.playing(platform_private.actor());
begin
  if v_device.player_id is distinct from p_player or v_device.id is distinct from p_device then
    raise exception using errcode='42501', message='platform_access';
  end if;
  return (with history as (
    select * from platform_private.events where player_id=v_device.player_id
  ), progress as (
    select ref,max(case when kind='lesson_done' then at_ms else value end) as value
    from history where kind in ('lesson_done','progress') group by ref
  ), games as (
    select ref,max(value) best,count(*) played,max(at_ms) last from history where kind='game' group by ref
  ), answers as (
    select details,at_ms,id from history where kind='answer' order by at_ms desc,id desc limit 3000
  )
  select jsonb_build_object(
    'progress',coalesce((select jsonb_object_agg(ref,value) from progress),'{}'::jsonb),
    'games',coalesce((select jsonb_object_agg(ref,jsonb_build_object('best',best,'played',played,'last',last)) from games),'{}'::jsonb),
    'answers',coalesce((select jsonb_agg(details order by at_ms,id) from answers),'[]'::jsonb)));
end;
$$;

create or replace function public.platform_player_report(p_player uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_since bigint := platform_private.report_start(v_user,p_player);
  v_today date := platform_private.reporting_day(floor(extract(epoch from now())*1000)::bigint);
begin
  if not platform_private.can_view(v_user,p_player) then raise exception using errcode='42501', message='platform_access'; end if;
  return (with player as (
    select p.id,p.name,p.created_at as "createdAt",s.id as school,s.name as "schoolName",
      case when p.disabled_at is not null then 'disabled' when p.activated_at is not null then 'active' else 'pending' end as status
    from platform_private.players p left join platform_private.schools s on s.id=platform_private.school_of(p.id) where p.id=p_player
  ), history as (
    select * from platform_private.events where player_id=p_player and at_ms>=v_since
  ), time_by_day as (
    select platform_private.reporting_day(minute_ms) as day,sum(bit_count(active_seconds)) as seconds
    from platform_private.minutes where player_id=p_player and minute_ms>=v_since
      and platform_private.reporting_day(minute_ms)>=v_today-29 group by 1
  ), answer_days as (
    select platform_private.reporting_day(at_ms) as day,count(*) as answers,sum(value) as correct
    from history where kind='answer' and platform_private.reporting_day(at_ms)>=v_today-29 group by 1
  ), days as (
    select d.day,(select seconds from time_by_day t where t.day=d.day) seconds,
      (select answers from answer_days a where a.day=d.day) answers,
      (select correct from answer_days a where a.day=d.day) correct
    from (select day from time_by_day union select day from answer_days) d
  ), completed as (
    select ref,max(at_ms) as at from history where kind='lesson_done' group by ref
  ), stars as (
    select substr(ref,10) as ref,max(least(value,3)) as value
    from history where kind='progress' and ref like 'ak:stars:%' group by 1
  ), games as (
    select ref,count(*) as played,max(value) as best,max(at_ms) as last from history where kind='game' group by ref
  ), tactics as (
    select ref,max(at_ms) as last from history where kind='tactic' group by ref
  ), topics as (
    select details->>'k' as key,count(*) as total,sum(value) as correct,
      count(*) filter(where platform_private.reporting_day(at_ms)>=v_today-6) as recent,
      sum(value) filter(where platform_private.reporting_day(at_ms)>=v_today-6) as "recentCorrect",
      count(*) filter(where platform_private.reporting_day(at_ms) between v_today-13 and v_today-7) as previous,
      sum(value) filter(where platform_private.reporting_day(at_ms) between v_today-13 and v_today-7) as "previousCorrect"
    from history where kind='answer' group by details->>'k'
  ), recent as (
    select kind,ref,at_ms as at,value from history where kind in ('lesson_open','lesson_done','game','match','tactic','answer')
    order by at_ms desc,id desc limit 12
  )
  select jsonb_build_object(
    'player',(select to_jsonb(player) from player),'today',v_today,
    'stars',coalesce((select jsonb_object_agg(ref,value) from stars),'{}'::jsonb),
    'academyCorrect',(select count(*) from history where kind='answer' and value=1
      and ref ~ '^(ak|iq):[a-z0-9-]+:[0-9]+(:h)?$'),
    'lessons',coalesce((select jsonb_agg(to_jsonb(completed) order by at desc,ref) from completed),'[]'::jsonb),
    'games',coalesce((select jsonb_agg(to_jsonb(games) order by last desc,ref) from games),'[]'::jsonb),
    'tactics',coalesce((select jsonb_agg(to_jsonb(tactics) order by last desc,ref) from tactics),'[]'::jsonb),
    'topics',coalesce((select jsonb_agg(to_jsonb(topics) order by key) from topics),'[]'::jsonb),
    'days',coalesce((select jsonb_agg(to_jsonb(days) order by day) from days),'[]'::jsonb),
    'recent',coalesce((select jsonb_agg(to_jsonb(recent) order by at desc) from recent),'[]'::jsonb),
    'matches',(select jsonb_build_object('played',count(*),'wins',count(*) filter(where value>(details->>'against')::int),
      'scored',sum(value),'conceded',sum((details->>'against')::int)) from history where kind='match'),
    'quiz',(select jsonb_build_object('total',count(*),'correct',sum(value)) from history where kind='answer' and details->>'s'='quiz'),
    'iq',(select jsonb_build_object('total',count(*),'correct',sum(value)) from history where kind='answer' and ref like 'iq:%')));
end;
$$;

create or replace function public.platform_overview(p_school uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_today date := platform_private.reporting_day(floor(extract(epoch from now())*1000)::bigint);
begin
  perform platform_private.require_school(v_user,p_school);
  return (with roster as (
    select p.id,p.activated_at,e.school_id,case when p_school is null then 0 else floor(extract(epoch from e.started_at)*1000)::bigint end as since
    from platform_private.players p left join platform_private.enrollments e on e.player_id=p.id and e.ended_at is null
    where p_school is null or e.school_id=p_school
  ), event_scope as (
    select e.* from platform_private.events e join roster r on r.id=e.player_id and e.at_ms>=r.since
  ), minute_scope as (
    select m.* from platform_private.minutes m join roster r on r.id=m.player_id and m.minute_ms>=r.since
  ), days_active as (
    select player_id,platform_private.reporting_day(at_ms) as day from event_scope where kind<>'progress'
    union select player_id,platform_private.reporting_day(minute_ms) from minute_scope where bit_count(active_seconds)>0
  ), per_lesson as (
    select player_id,ref,min(at_ms) filter(where kind='lesson_open') as opened,bool_or(kind='lesson_done') as completed
    from event_scope where kind in ('lesson_open','lesson_done') group by player_id,ref
  ), lesson_counts as (
    select ref,count(opened) as opens,count(*) filter(where completed) as completions,
      count(*) filter(where opened is not null and not completed and opened < extract(epoch from now()-interval '30 minutes')*1000) as unfinished
    from per_lesson group by ref order by count(opened)+count(*) filter(where completed) desc,ref limit 30
  ), popular_games as (
    select ref,count(*) as count from event_scope where kind='game' group by ref order by count(*) desc,ref limit 15
  ), popular_tactics as (
    select ref,count(*) as count from event_scope where kind='tactic' group by ref order by count(*) desc,ref limit 15
  ), errors as (
    select ref,count(*) as attempts,count(*) filter(where value=0) as mistakes from event_scope where kind='answer'
    group by ref having count(*) filter(where value=0)>0 order by count(*) filter(where value=0) desc,ref limit 15
  ), invites as (
    select platform_private.invite_status(i) as status,count(*) as count from platform_private.invites i
    where p_school is null or i.school_id=p_school group by 1
  ), learning as (
    select count(*) as attempts,sum(value) as correct from event_scope where kind='answer'
  )
  select jsonb_build_object(
    'school',(select jsonb_build_object('id',id,'name',name) from platform_private.schools where id=p_school),
    'players',(select count(*) from roster),'registered',(select count(activated_at) from roster),
    'individual',(select count(*) from roster where school_id is null),'schoolPlayers',(select count(*) from roster where school_id is not null),
    'schools',case when p_school is null then (select count(*) from platform_private.schools) else 1 end,
    'parents',(select count(distinct p.user_id) from platform_private.parents p join roster r on r.id=p.player_id where p.revoked_at is null),
    'activeDay',case when exists(select 1 from days_active) then (select count(distinct player_id) from days_active where day=v_today) end,
    'activeWeek',case when exists(select 1 from days_active) then (select count(distinct player_id) from days_active where day between v_today-6 and v_today) end,
    'activeMonth',case when exists(select 1 from days_active) then (select count(distinct player_id) from days_active where day between v_today-29 and v_today) end,
    'activeSeconds',(select sum(bit_count(active_seconds)) from minute_scope where platform_private.reporting_day(minute_ms) between v_today-29 and v_today),
    'lessons',nullif((select count(*) from per_lesson where completed),0),
    'games',nullif((select count(*) from event_scope where kind='game'),0),
    'learning',(select to_jsonb(learning) from learning),
    'invites',coalesce((select jsonb_object_agg(status,count) from invites),'{}'::jsonb),
    'lessonUsage',coalesce((select jsonb_agg(to_jsonb(lesson_counts) order by opens+completions desc,ref) from lesson_counts),'[]'::jsonb),
    'popularGames',coalesce((select jsonb_agg(to_jsonb(popular_games) order by count desc,ref) from popular_games),'[]'::jsonb),
    'popularTactics',coalesce((select jsonb_agg(to_jsonb(popular_tactics) order by count desc,ref) from popular_tactics),'[]'::jsonb),
    'errors',coalesce((select jsonb_agg(to_jsonb(errors) order by mistakes desc,ref) from errors),'[]'::jsonb)));
end;
$$;

revoke all on all functions in schema platform_private from public,anon,authenticated,service_role;
revoke all on function public.platform_record(uuid,uuid,jsonb,jsonb),public.platform_history(uuid,uuid),
  public.platform_player_report(uuid),public.platform_overview(uuid) from public,anon,authenticated,service_role;
grant execute on function public.platform_record(uuid,uuid,jsonb,jsonb),public.platform_history(uuid,uuid),
  public.platform_player_report(uuid),public.platform_overview(uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
