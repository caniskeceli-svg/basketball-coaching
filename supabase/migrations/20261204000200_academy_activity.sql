begin;

-- These are views over the existing event stream. No additional player record is stored.
create or replace function public.platform_academy_activity(p_player uuid default null, p_school uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_since bigint;
begin
  if p_player is not null then
    if p_school is not null or not platform_private.can_view(v_user,p_player) then
      raise insufficient_privilege using message = 'Platform player access required';
    end if;
    v_since := platform_private.report_start(v_user,p_player);
  else
    perform platform_private.require_school(v_user,p_school);
  end if;

  return (with scope as (
    select p_player as id, v_since as since where p_player is not null
    union all
    select p.id, case when p_school is null then 0 else floor(extract(epoch from enr.started_at)*1000)::bigint end
    from platform_private.players p
    left join platform_private.enrollments enr on enr.player_id=p.id and enr.ended_at is null
    where p_player is null and (p_school is null or enr.school_id=p_school)
  )
  select jsonb_build_object(
    'plans',count(*) filter (where e.ref like 'ak:training:completed:%'),
    'films',count(*) filter (where e.ref like 'ak:film:%'),
    'scenarios',count(*) filter (where e.ref like 'ak:scenario:%')
  )
  from platform_private.events e join scope s on s.id=e.player_id and e.at_ms>=s.since
  where e.kind='progress' and
    (e.ref like 'ak:training:completed:%' or e.ref like 'ak:film:%' or e.ref like 'ak:scenario:%'));
end;
$$;

revoke all on function public.platform_academy_activity(uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function public.platform_academy_activity(uuid,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
