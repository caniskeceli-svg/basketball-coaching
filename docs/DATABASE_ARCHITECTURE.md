# Veritabanı Mimarisi

## Platform yönetimi ve kalıcı oyuncu hesabı

| Alan | Sorumluluk |
|---|---|
| `platform_private.players`, `enrollments` | Kalıcı oyuncu UUID’si ve tarihli okul üyelikleri. Etkin okul ilişkisi tekil. Okul değişiminde oyuncu ve geçmiş korunur. |
| `platform_private.admins`, `staff` | Doğrulanmış Auth kimliğiyle platform yöneticisi ve okul yetkisi. Koç ve yardımcı koç rol değerleri ayrıdır. |
| `platform_private.parents`, `devices` | Bir oyuncuya birden çok salt okunur veli ve anonim Auth kimliğiyle birden çok oyuncu cihazı. Erişim ayrı iptal edilir. |
| `platform_private.invites` | Oyuncu kaydı, veli takibi, okul yöneticisi ve cihaz eşleştirme türleri. Kodun özeti, alıcı özeti, süre, tüketim ve iptal zamanı. |
| `platform_private.events`, `minutes` | Oyuncuya bağlı ders, cevap, oyun, maç ve taktik olayları. Etkin saniyeler dakika başına bit maskesiyle birleşir. |

Dışarıya sadece `platform_*` RPC işlevleri açılır. Auth oturumu her çağrıda doğrulanır. Cihaz yazımı kalıcı oyuncu ve cihaz kimliğini birlikte denetler. Olay anahtarı oyuncu ve olay kimliğine bağlıdır. Tekrar gönderim sayıları artırmaz. Veli ve okul yöneticisi gelişim verisini okur. Okul raporu yalnız o okulun etkin kayıt dönemini kapsar. Oyuncu, veli ve platform yöneticisi kapsam dahilindeki tam geçmişi görür.

Başlangıç platform yöneticisi, doğrulanmış Auth hesabına veritabanı operatörünce atanır. Uygulama içinden yönetici rolü talep edilemez. İki yeni migration, mevcut aile şeması ve sınırlandırma yardımcılarını kullanır. [İzinler](SECURITY_AND_PRIVACY.md)

## Aydınlatma, rıza ve kullanım istatistikleri

`20261207000100_platform_privacy.sql` Platform tablolarına eklenir. Özel tablolar RLS ile kapalıdır. Dış erişim yalnız yetki denetimli `platform_*` işlevlerindendir.

| Veri | İşlev |
|---|---|
| `account_notices`, `device_notices`, `school_declarations` | Okuma/deklarasyon sürümü, aktör ve zaman. Cihaz beyanı davet tüketimiyle aynı işlemde kaydolur. Aktif eski cihazın aydınlatması sonra alınabilir. Okul beyanı olmayan eski bekleyen okul oyuncusu daveti yeni kodla değiştirilir. |
| `usage_consents` | Oyuncu başına veren/geri alan doğrulanmış hesap, rol, okul, sürüm, tarih ve karar. Son geçerli kayıt kullanımın rıza numarasıdır. Yetkisi kaybolan aktörün izin kaydı yazımı açmaz. |
| `usage_events`, `usage_erasures` | `screen` ve `feature` ayrı tabloda. Girdi yalnız kayıtlı rota ve katalog kimliklerinden oluşur. Kimlikler oyuncu kapsamında tekildir. Silme, kullanım rızasını kapatır ve sayımı denetim kaydına yazar. |
| `anonymous_usage` | İstanbul gününe göre rota/özellik, açılış sayısı, aktif saniye. Kimliksiz yazım tek genel kota ve istek/boyut sınırı kullanır. Okuma yalnız Platform Admin. |
| `erasure_requests` | Doğrulanmış bağlı veli talebi, Platform Admin onayı. Silmeden sonra kişi bağlantısı kopar, tarih ve sonuç kalır. |

Davet ve kayıt işlevleri mevcut yetki, kota ve birleştirme mantığını özel şemadan çağırır. `platform_record` bağlı cihaz ve aydınlatma sürümünü denetler. `devices.legacy_sync_until` yalnız migration anında zaten etkin bağlı cihazlara en çok 24 saat temel olay ve dakika maskesi sağlayan özel bir iç alandır. Güncel istemcinin ilk `platform_privacy_device` sorgusu bu pencereyi cihaz için kapatır. Rıza, silme, aydınlatma ve yeni kayıt oyuncu başına aynı işlem kilidini kullanır. İsteğe bağlı olaylarda güncel rıza numarası ve olay sınırları her istekte doğrulanır. Ham kullanım satırları 180 günü geçtiğinde rapor veya dışa aktarma okunurken temizlenir. Temel `events` ve `minutes` bu temizlikten etkilenmez.

Yönetici bütün oyuncuların durumuna erişebilir. Okul raporu ve yalnız okul yetkisiyle yapılan kullanım silme geçerli üyeliği ve kayıt başlangıcını, veli kendi bağlı oyuncusunu kullanır. Tam JSON dışa aktarma bağlı veli ve Platform Admin ile sınırlıdır. Davet özeti ve kimlik doğrulama sırları dışa aktarılmaz. Tam silme onayı oyuncu, davet, okul ve veli bağları, cihazlar, olaylar, dakika, yetenek ve rıza geçmişini kaldırır. Başka rollerle kullanılan yetişkin Auth hesabı, yerel cihaz kopyaları ve sağlayıcı yedekleri ayrı yaşam döngüsündedir. [Veri ve aktarım kararları](DECISIONS.md#2026-12-07--aydınlatma-kullanım-rızası-ve-veri-hakları)

`platform_privacy_available()` çağıran yetkisiyle çalışan yan etkisiz özellik sorgusu ve migration tamamlanma işaretidir. Anonim sayaç dışında oyuncu ve hesap verisi erişimi, oturum ve kapsam denetimli RPC’lere bağlıdır. SQL tekrar çalıştığında önceki geçiş işareti temel ve isteğe bağlı verileri, cihaz pencerelerini ve izinleri olduğu gibi tutar. [Öz denetim ve yayın sırası](RELEASE_PRIVACY.md)

## Yetenek Kartı değerlendirmeleri

`20261205000100_skill_assessments.sql` yeni tablo eklemez. Değerlendirmeler `platform_private.events` içinde `progress` olayıdır (`sk:r:<zaman>` değerlendiren rolü, `sk:v:<zaman>:<beceri>` puan, `sk:x:<zaman>` silme izi, `sk:g/ug:<beceri>` odak hedefi).

| İşlev | Görev |
|---|---|
| `platform_private.skill_rater(user, player)` | 3 platform yöneticisi, 2 oyuncunun etkin okulundaki personel (her rol), 1 okulsuz oyuncunun bağlı velisi, 0 yetkisiz. |
| `platform_private.skill_guard` (tetikleyici) | Yetkili işlev dışında yazılan `sk:v/r/x/g/ug` olaylarını sessizce atlar; cihaz kuyruğu takılmaz. `sk:s` antrenman olayları geçer. |
| `public.platform_skill_read(player)` | Bağlı cihaz, değerlendiren ya da raporu görebilen hesap için `{rater, progress}`. |
| `public.platform_skill_save(player, values, goals)` | 1–99 tam sayı, bilinen beceri, en fazla 3 hedef; tekil zaman damgasıyla yeni değerlendirme. |
| `public.platform_skill_delete(player, at)` | Değerlendirmeye silme izi yazar. |

Uygulama sırası: `20261204000100_academy_review.sql`, `20261204000200_academy_activity.sql`, `20261205000100_skill_assessments.sql`. Geri dönüş: üç RPC'yi `revoke` etmek ve `platform_skill_guard` tetikleyicisini kaldırmak yeterlidir; olaylar kalır.

## Faz 2C ders incelemesi ve öğrenme olayları

`platform_private.academy_reviewers` doğrulanmış yetişkin antrenörün yetkisini, `academy_review_events` ders kimliği, sürümü, karar, not, inceleme zamanı ve yetkili aktörü tutar. Platform Admin review talebi açabilir. Uzman kararı için özel listede etkin yetki gerekir. İşlem aynı ders üzerindeki güncel kayıtla karşılaştırılır, gecikmiş veya eşzamanlı eski karar reddedilir. Dışarıya yalnız belirli ders sürümünün onay biti döner.

`platform_academy_activity` plan, film ve senaryo sayılarını mevcut oyuncu olaylarından okur. Oyuncu, okul ve veli kapsamı mevcut rapor izinleri ve başlangıç tarihleriyle aynı kuralları kullanır. Yeni taktiklerin kütüphane etiketi kişisel kayıtta bulunmadığı için aile verisi şeması canlı tabanla uyumludur. [Faz 2C geçişi](RELEASE_PHASE_2C.md#main-yayını-için)

## Faz 2B.2 aile erişimi

| Alan | Sahibi ve işlevi |
|---|---|
| `auth.users`, `auth.sessions` | Supabase e-posta OTP veli oturumu ve anonim çocuk cihazı |
| `family_private.families` | Aile UUID’si, tek doğrulanmış Auth sahibi, JSONB veri ve iyimser sürüm |
| `family_private.devices` | Aile, Auth kullanıcısı, imzalı oturum UUID’si, cihaz rolü ve iptal anı |
| `family_private.invites` | Bir açık davet, 80 bit kodun özeti, bitiş, iptal ve tüketim |
| `family_private.limits` | İşlem kapsamı ve kullanıcı/cihaz/proje başına sabit pencere sayacı |
| `family_private.backups` | Günün ilk değişikliği öncesi JSONB ve sürüm, UTC günlük anahtar |
| `family_private.legacy_families`, `legacy_backups`, `legacy_imports` | Geçmiş tablo ve yedekler, doğrulanmış taşıma kaydı |

Aile tabloları özel bir şemada RLS açık ve tablo yetkileri kapalı durur. Public Data API, yalnız açıkça izinli `family_v2_*` imzalarını `authenticated` rolünde çalıştırır. Oturumun Auth kaydı ve aktif üyelik zorunludur. Veliye özel işlevler aile sahibi oturumunu denetler. Security definer işlevleri sabit boş arama yolu ve nitelikli tablo adları kullanır.

Okuma aile satırında paylaşımlı kilit alır. Yazma, davet, iptal ve aktarım dışlayıcı kilit alır. Üyelik kilitten sonra tekrar denetlenir. Davet kullanımı, cihaz üyeliği ve istek sayacı işlem içindedir. Yedekleme ve sürüm güncellemesi birlikte uygulanır. [Migration](../supabase/migrations/20261202000100_secure_family.sql) · [RLS belgesi](https://supabase.com/docs/guides/database/postgres/row-level-security)

`20261203000100_validate_family_payload.sql`, aile yazımı ve arşiv aktarımında profil, taktik, skor, ilerleme ve cevapların iç alanlarını doğrular. JSON Schema, uygulamanın veri şemalarından üretilir. PostgreSQL, yinelenen kimlikleri ve taktik kurallarını ayrıca denetler. Mevcut aile verisine toplu yazım yapılmaz. Bozuk bir güncel kayıt için veli geçerli bir yedeği seçer ve sunucu mevcut sürüm eşleşirse kaydı günceller. [Doğrulama migration’ı](../supabase/migrations/20261203000100_validate_family_payload.sql) · [Supabase pg_jsonschema](https://supabase.com/docs/guides/database/extensions/pg_jsonschema)

## Yerel kayıtlar ve uyumluluk

`basket-taktik.data.v2` ve eski v1/yerel yedek anahtarları okunur. V2 kopyasında yerel `familyScope`, eşitleme kaynağını işaretler. `sync.v2` cihaz/aile kimliklerini ve son eşitlemeyi tutar. Supabase Auth bilgisi ayrı anahtarda tutulur. Kişisel yedek ve yayımlanan taktik biçimleri kendi izinli alanlarını içerir. Cihazın `activeId`, dil ve ses ayarı yerel kalır.

Eski `public.families` ve `public.family_backups` taşınırken satırlar korunur. Dört eski RPC aynı işlemde kaldırılır. `schema.sql` ve `002_backups.sql` sentetik geçiş testinin geçmiş girdileridir. Güncel sürümden sonra uygulanırlarsa güvenli biçimde durur. Operatör aktarımı boş yeni aileye, doğrulanmış vakaya ve tek seferlik alındıya bağlıdır. [Geçiş ve saklama](SECURITY_AND_PRIVACY.md)

## Faz 6–7 hedefi

Mevcut aile Auth kimliği ve kapsamlı üyelik denetimi sonraki kullanıcı yönetimi için bir başlangıçtır. Kurumlar, takım rolleri, veli–oyuncu ilişkisinin ayrıntıları, atamalar ve denetim olayları sonraki fazda modellenir. Korunan eşitlenmiş profiller, ilerleme, cevaplar, skor ve kişisel taktikler veri göçü girdisidir. Her yeni kurum, aile ve oyuncu sınırı ayrı yetki ve geri dönüş testi gerektirir. [Yol haritası](DEVELOPMENT_ROADMAP.md)

```text
auth.users
organizations(id, name, created_by)
teams(id, organization_id, name, season)
memberships(user_id, organization_id, team_id null, role)
players(id, owner_user_id null, display_name, birth_year, jersey, position, created_at)
guardianships(parent_user_id, player_id, status, consent_at)
player_data(player_id, kind, data jsonb, version, updated_at)
assignments(id, team_id, target_player_id null, kind, ref, due_at)
assignment_results(assignment_id, player_id, status, evidence_kind, verified_by null)
audit_log(id, actor_user_id, org_id, action, target, at)
feature_flags(key, scope, enabled)
```

Rol taslağı oyuncu, veli, koç, yardımcı koç ve kulüp yöneticisini içerir. İzinler kurum, takım ve yetkili oyuncu bağına göre daralır. Hesap silme, kişisel veri dışa aktarma ve korunan eski kayıtların aktarımı sonraki fazın kabul koşullarıdır.
