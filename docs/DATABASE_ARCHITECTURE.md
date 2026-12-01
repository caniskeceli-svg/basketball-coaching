# Veritabanı Mimarisi

## Bugün (doğrulandı)
- **Cihaz**: localStorage `basket-taktik.data.v2` (tek JSON). Şema: `src/state/store.ts` (`profileSchema`, `AppData`). Bozuk veri karantinaya alınır, yedekten dönülür; günlük ve silme öncesi yedekler.
- **Sunucu (Supabase/PostgreSQL)**: `public.families(code PK, data jsonb, version, updated_at)` + `family_backups(code, day, data, version)`. RLS açık, tablolara doğrudan erişim kapalı. `anon` rolü sadece `get_family`, `put_family` (iyimser kilit), `list_family_backups`, `get_family_backup` çağırabilir (`security definer`). Dosyalar: `supabase/schema.sql`, `supabase/002_backups.sql` (kullanıcı SQL editöründe elle çalıştırır).
- Kimlik: yok. Erişim = aile kodunu bilmek.

## Hedef (Faz 6–7, taslak — uygulanmadı)
Mevcut veri modeli korunur; aile verisi yeni modele **göç ettirilir**, silinmez.

```
auth.users                       (Supabase Auth: e-posta/sihirli link; çocuk için ebeveyn yönetimli)
organizations(id, name, created_by)
teams(id, organization_id, name, season)
memberships(user_id, organization_id, team_id null, role)   role: player|parent|coach|assistant_coach|club_admin
players(id, owner_user_id null, display_name, birth_year, jersey, position, created_by)   -- çocuk hesabı olmadan oyuncu
guardianships(parent_user_id, player_id, status, consent_at)  -- veli-çocuk bağı, onay zamanı
player_data(player_id, kind, data jsonb, version, updated_at)  -- ilerleme, cevaplar, skorlar (bugünkü data.v2 parçaları)
assignments(id, team_id, created_by, target_player_id null, kind, ref, due_at)
assignment_results(assignment_id, player_id, status, evidence_kind, verified_by null)   evidence_kind: self|parent|coach
audit_log(id, actor_user_id, org_id, action, target, at)
feature_flags(key, scope, enabled)
```
- **RLS**: her tablo `organization_id`/`player_id` üzerinden; veli sadece `guardianships`'teki çocuklarını, koç sadece kendi takımındaki oyuncuları görür. Testler: tenant izolasyonu SQL testleri (pgTAP) ile.
- **Göç**: aile kodu verisi → tek "aile organizasyonu"; profiller → `players`; aile kodu oturum açınca bir kez bağlanır, sonra kapatılabilir.
- **Sürümleme**: `supabase/migrations/NNN_*.sql`, geri alınabilir; istemci `data.v2` okumaya devam eder (geriye uyumluluk).
- **Veri en aza indirme**: doğum yılı (tarih değil), soyadı yok, fotoğraf yok. Hesap silme ve veri dışa aktarma zorunlu.
