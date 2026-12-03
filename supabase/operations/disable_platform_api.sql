-- Onaylı geri dönüşte veya ayrı sentetik provada uygulanır. Platform kayıtlarını korur.
begin;
set local search_path = pg_catalog;
select pg_advisory_xact_lock(827511);

do $$
declare
  v_function regprocedure;
begin
  for v_function in
    select p.oid::regprocedure from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f' and starts_with(p.proname, 'platform_')
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', v_function);
  end loop;
end;
$$;

notify pgrst, 'reload schema';
commit;
