begin;

-- The operator provisions reviewers after verifying their coaching role.
-- Platform administrators can request reviews. They do not grant the reviewer role through the app.
create table if not exists platform_private.academy_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(btrim(display_name)) between 2 and 80),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists platform_private.academy_review_events (
  id bigint generated always as identity primary key,
  lesson text not null check (lesson ~ '^[a-z0-9-]{2,80}$'),
  version integer not null check (version between 1 and 999999),
  status text not null check (status in ('pending','revision','approved')),
  actor uuid not null,
  reviewer_name text,
  notes text not null check (length(notes) <= 1200),
  reviewed_at timestamptz not null default clock_timestamp(),
  check ((status = 'pending' and reviewer_name is null)
    or (status in ('revision','approved') and reviewer_name is not null and length(btrim(notes)) > 0))
);

create index if not exists academy_review_events_latest
  on platform_private.academy_review_events (lesson, version desc, id desc);

alter table platform_private.academy_reviewers enable row level security;
alter table platform_private.academy_review_events enable row level security;
revoke all on platform_private.academy_reviewers, platform_private.academy_review_events
  from public, anon, authenticated, service_role;

create or replace function public.platform_academy_review_read(p_lesson text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_admin boolean := platform_private.is_admin(v_user);
  v_reviewer boolean;
  v_events jsonb;
begin
  v_reviewer := platform_private.adult(v_user) and exists (
    select 1 from platform_private.academy_reviewers r where r.user_id = v_user and r.revoked_at is null
  );
  if not (v_admin or v_reviewer) then
    raise insufficient_privilege using message = 'Academy review access required';
  end if;
  if p_lesson is not null and p_lesson !~ '^[a-z0-9-]{2,80}$' then
    raise invalid_parameter_value using message = 'Invalid lesson';
  end if;

  if p_lesson is null then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', e.id, 'lesson', e.lesson, 'version', e.version, 'status', e.status,
      'reviewedAt', e.reviewed_at
    ) order by e.lesson, e.version desc), '[]'::jsonb) into v_events
    from (select distinct on (lesson, version) id, lesson, version, status, reviewed_at
      from platform_private.academy_review_events order by lesson, version desc, id desc) e;
  else
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', e.id, 'lesson', e.lesson, 'version', e.version, 'status', e.status,
      'reviewedAt', e.reviewed_at, 'actor', e.actor, 'reviewerName', e.reviewer_name, 'notes', e.notes
    ) order by e.id desc), '[]'::jsonb) into v_events
    from (select * from platform_private.academy_review_events where lesson = p_lesson order by id desc limit 80) e;
  end if;
  return jsonb_build_object('canRequest', v_admin, 'canReview', v_reviewer, 'events', v_events);
end;
$$;

create or replace function public.platform_academy_review_write(
  p_lesson text, p_version integer, p_status text, p_notes text, p_expected bigint default null
)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := platform_private.actor();
  v_reviewer text;
  v_notes text := btrim(coalesce(p_notes, ''));
  v_current platform_private.academy_review_events%rowtype;
begin
  if p_status = 'pending' then
    if not platform_private.is_admin(v_user) then
      raise insufficient_privilege using message = 'Platform administrator required';
    end if;
  elsif p_status in ('approved','revision') then
    select display_name into v_reviewer from platform_private.academy_reviewers
      where user_id = v_user and revoked_at is null and platform_private.adult(v_user) for share;
    if v_reviewer is null then
      raise insufficient_privilege using message = 'Authorized coach reviewer required';
    end if;
  else
    raise invalid_parameter_value using message = 'Invalid review status';
  end if;
  if p_lesson is null or p_lesson !~ '^[a-z0-9-]{2,80}$'
      or p_version is null or p_version not between 1 and 999999
      or length(v_notes) > 1200 or (v_reviewer is not null and length(v_notes) = 0) then
    raise invalid_parameter_value using message = 'Invalid review details';
  end if;

  -- One lesson at a time, so an old version cannot be approved concurrently with a newer request.
  perform pg_advisory_xact_lock(hashtextextended('basket-taktik:academy-review:' || p_lesson, 0));
  select * into v_current from platform_private.academy_review_events
    where lesson = p_lesson order by version desc, id desc limit 1;
  if coalesce(v_current.version, 0) > p_version
      or (case when v_current.version = p_version then v_current.id end) is distinct from p_expected then
    raise unique_violation using message = 'Review changed; refresh before submitting';
  end if;
  if p_status in ('approved','revision')
      and (v_current.version is distinct from p_version or v_current.status is distinct from 'pending') then
    raise invalid_parameter_value using message = 'A request for this exact revision is required';
  end if;
  if p_status = 'pending' and v_current.version = p_version and v_current.status = 'pending' then
    raise unique_violation using message = 'Review already requested';
  end if;
  insert into platform_private.academy_review_events (lesson, version, status, actor, reviewer_name, notes)
    values (p_lesson, p_version, p_status, v_user, v_reviewer, v_notes);
  return true;
end;
$$;

-- Player-facing content checks disclose only an approval flag for the exact version.
create or replace function public.platform_academy_review_public(p_lesson text, p_version integer)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select e.version = p_version and e.status = 'approved'
    from platform_private.academy_review_events e where e.lesson = p_lesson
    order by e.version desc, e.id desc limit 1), false);
$$;

revoke all on function public.platform_academy_review_read(text),
  public.platform_academy_review_write(text,integer,text,text,bigint),
  public.platform_academy_review_public(text,integer) from public, anon, authenticated, service_role;
grant execute on function public.platform_academy_review_read(text),
  public.platform_academy_review_write(text,integer,text,text,bigint) to authenticated;
grant execute on function public.platform_academy_review_public(text,integer) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
