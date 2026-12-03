-- Onaylı geri dönüşte veya ayrı sentetik provada uygulanır. Aile verisini korur.
begin;
set local search_path = pg_catalog;
select pg_advisory_xact_lock(827511);

do $$
declare
  v_function regprocedure;
  v_table regclass;
begin
  for v_function in
    select p.oid::regprocedure from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f' and (
      starts_with(p.proname, 'family_v2_') or
      p.proname in ('get_family', 'put_family', 'list_family_backups', 'get_family_backup')
    )
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', v_function);
  end loop;

  foreach v_table in array array[to_regclass('public.families'), to_regclass('public.family_backups')] loop
    if v_table is not null then
      execute format('alter table %s enable row level security', v_table);
      execute format('revoke all on table %s from public, anon, authenticated, service_role', v_table);
    end if;
  end loop;
end;
$$;

notify pgrst, 'reload schema';
commit;
