begin;

-- Yetenek Kartı beceri listesi: turnike sağ/sol ve yakın şut ayrıldı, adam geçme eklendi.
-- `layup` kimliği korunur (eski "Turnike ve yakın şut" kayıtları "Sağ turnike" olarak okunur).
create or replace function platform_private.skill_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['layup','layupLeft','closeShot','midRange','longShot','freeThrow','dribbleStrong','dribbleWeak','drive','passing',
    'onBallD','rebound','stealBlock','speed','agility','endurance','jump','balance',
    'iq','focus','teamwork','confidence','discipline'];
$$;
revoke all on function platform_private.skill_ids() from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
