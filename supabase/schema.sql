-- Faz 2B.1 geçmiş şema. Yalnızca yalıtılmış geçiş testinde kullanılır.
begin;
select pg_advisory_xact_lock(827511);
do $$
begin
  if to_regclass('family_private.families') is not null then
    raise exception 'Legacy family schema is disabled';
  end if;
end;
$$;

create table if not exists public.families (
  code text primary key check (code ~ '^[A-Z0-9]{12}$'),
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

-- Tabloya doğrudan erişim kapalı (RLS açık, hiç politika yok).
-- Uygulama sadece aşağıdaki iki fonksiyonu çağırabilir: kodu bilmeyen veri göremez, liste alamaz.
alter table public.families enable row level security;
revoke all on public.families from anon, authenticated;

create or replace function public.get_family(p_code text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object('data', data, 'version', version)
  from families
  where code = p_code;
$$;

-- İyimser kilit: istemci, okuduğu sürümü (p_version) gönderir. Bu arada başka bir cihaz
-- yazdıysa yazma reddedilir ({"ok": false}); istemci yeniden okuyup birleştirir.
create or replace function public.put_family(p_code text, p_data jsonb, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v bigint;
begin
  if p_code !~ '^[A-Z0-9]{12}$' then
    raise exception 'gecersiz kod';
  end if;
  if pg_column_size(p_data) > 2000000 then
    raise exception 'veri cok buyuk';
  end if;
  if p_version = 0 then
    insert into families(code, data, version) values (p_code, p_data, 1)
    on conflict (code) do nothing
    returning version into v;
  else
    update families
       set data = p_data, version = version + 1, updated_at = now()
     where code = p_code and version = p_version
    returning version into v;
  end if;
  if v is null then
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object('ok', true, 'version', v);
end;
$$;

revoke all on function public.get_family(text) from public;
revoke all on function public.put_family(text, jsonb, bigint) from public;
grant execute on function public.get_family(text) to anon;
grant execute on function public.put_family(text, jsonb, bigint) to anon;
commit;
