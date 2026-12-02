-- Faz 2B.1 geçmiş yedek şeması. Yalnızca yalıtılmış geçiş testinde kullanılır.
--
-- Nasıl çalışır: aile verisi her güncellendiğinde, o gün için henüz yedek yoksa
-- güncellemeden ÖNCEKİ hâl yedeklenir (yani her gün, günün ilk değişikliğinden önceki hâl).
-- 30 günden eski yedekler kendiliğinden silinir.

begin;
select pg_advisory_xact_lock(827511);
do $$
begin
  if to_regclass('family_private.families') is not null then
    raise exception 'Legacy family backups are disabled';
  end if;
end;
$$;

create table if not exists public.family_backups (
  code text not null references public.families(code) on delete cascade,
  day date not null,
  data jsonb not null,
  version bigint not null,
  created_at timestamptz not null default now(),
  primary key (code, day)
);

alter table public.family_backups enable row level security;
revoke all on public.family_backups from anon, authenticated;

create or replace function public.families_backup_trg()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into family_backups(code, day, data, version)
  values (old.code, current_date, old.data, old.version)
  on conflict (code, day) do nothing;
  delete from family_backups where code = old.code and day < current_date - 30;
  return new;
end;
$$;

drop trigger if exists families_backup on public.families;
create trigger families_backup
  before update on public.families
  for each row execute function public.families_backup_trg();

-- Yedek listesi (sadece tarih ve özet; veri değil)
create or replace function public.list_family_backups(p_code text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'day', day,
           'profiles', coalesce(jsonb_array_length(data->'profiles'), 0),
           'plays', coalesce(jsonb_array_length(data->'myPlays'), 0)
         ) order by day desc), '[]'::jsonb)
  from family_backups
  where code = p_code;
$$;

-- Tek bir günün yedeği (geri yükleme cihazda yapılır, sonra normal eşitlemeyle her yere yayılır)
create or replace function public.get_family_backup(p_code text, p_day date)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select data from family_backups where code = p_code and day = p_day;
$$;

revoke all on function public.list_family_backups(text) from public;
revoke all on function public.get_family_backup(text, date) from public;
grant execute on function public.list_family_backups(text) to anon;
grant execute on function public.get_family_backup(text, date) to anon;
commit;
