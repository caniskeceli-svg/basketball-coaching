# KVKK yayın adayının öz denetimi ve yayın planı

## Denetlenen temel

Başlangıç adayı `b3ff8c0`, canlı taban `59ea174`. Başlangıçta uzak `main` ile yerel `main` aynı commit’teydi. Aday dal `main`den iki commit öndeydi. Çalışma ağacı temizdi. Bu denetimin veritabanı, Auth, e-posta ve tarayıcı testleri ayrı sentetik yığınlarda yapıldı. Canlı şema durumu ve gerçek cihaz sayıları önceki devrin bilgisi olarak kullanıldı. [Başlangıç CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47767888194) · [Canlı tabanın Pages koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47758185183)

## Bulgular ve düzeltmeler

| Önem | Başlangıç adayında gözlenen | Düzeltilen davranış ve kanıt |
|---|---|---|
| P1 | Dolu sentetik yığında migration sonrası `59ea174` temel eşitleme çağrısı `42501 platform_notice` aldı. Önceki kayıt yerinde kaldı fakat eski PWA yeni ilerlemeyi gönderemedi. | Önceden etkin ve bağlı cihazlar en çok 24 saat temel kayıt gönderebilir. Güncel istemci bu cihazın aydınlatma durumunu ilk okuduğunda süre kapanır. Bildirim okumadan isteğe bağlı hiçbir kayıt geçmez. [SQL:12](../supabase/migrations/20261207000100_platform_privacy.sql#L12) · [İki cihazlı geçiş testi:83](../scripts/test-platform-upgrade.mjs#L83) |
| P1 | Eski şemada `platform_privacy_account` sorgusu `PGRST202` aldı. Başlangıç adayı yetişkin panelini açamıyor, oyuncu eşitlemesini ve yeni imzayla davet kullanımını tamamlayamıyordu. | Açık `404/PGRST202` durumunda eski panel, davet imzası ve temel eşitleme kullanılır. İsteğe bağlı kayıt kuyruğu tutulur. Yetkisizlik ve ağ hataları izin olarak yorumlanmaz. [Portal:268](../src/platform/Portal.tsx#L268) · [Oyuncu eşitleme:64](../src/platform/PlayerSync.tsx#L64) · [Geçiş testi:121](../scripts/test-platform-upgrade.mjs#L121) |
| P1 | Aynı SQL tekrar çalıştığında `42P07` yinelenen tablo hatası oluştu. | İşlem kilidi ve tamamlanma işaretiyle aynı SQL güvenle yeniden çalışır. İkinci çalıştırma mevcut olayları ve eski cihaz süresinin bitişini korudu. [SQL:1](../supabase/migrations/20261207000100_platform_privacy.sql#L1) · [Tekrar testi:170](../scripts/test-platform-upgrade.mjs#L170) |
| P1 | Okul yöneticisinin kullanım silme sorgusu oyuncunun bütün isteğe bağlı satırlarını hedefliyordu. Okul, kendi kayıt tarihinden önceki satırları da silebilirdi. | Yalnız okul yetkisi olan hesap ilgili kayıt dönemini temizler. Yetkili veli ve Platform Admin kendi kapsamlarında tam isteğe bağlı geçmişi temizlemeye devam eder. [SQL:548](../supabase/migrations/20261207000100_platform_privacy.sql#L548) · [Okul silme testi:334](../scripts/test-platform-server.mjs#L334) |
| P2 | Bekleyen yetişkin aydınlatmasında her React render’ı yeni doğrulama şeması oluşturuyor ve RPC’yi tekrar başlatıyordu. | Şema sabit. Chrome testinde bekleyen aydınlatma tek durum sorgusu yaptı. [Portal:260](../src/platform/Portal.tsx#L260) · [Tarayıcı testi:160](../scripts/test-platform-upgrade.mjs#L160) |

## A–F kabul ölçütleri

| Ölçüt | Durum | Kaynak ve test |
|---|---|---|
| A1. Uygulama ve Platform’da TR/EN aydınlatma | Karşılandı, taslak | Kategoriler, amaçlar, saklama, alıcılar ve haklar gösteriliyor. Veri sorumlusu ve başvuru alanları taslakta yer tutucu. [Metin:4](../src/i18n/tr.json#L4) · [Gizlilik Playwright:4](../e2e/privacy.spec.ts#L4) |
| A2. Sürümler ve hukuki durum | Karşılandı | Aydınlatma ile rıza ayrı sürümlenir. SQL ve uygulama sürüm eşleşmesi test edilir. [Sürümler:2](../src/legal/privacy.ts#L2) · [Birim testleri](../src/platform/privacy.test.ts) |
| B3. Kayıt, eşleştirme ve yetişkin makbuzu | Karşılandı | Aydınlatma davette ve ilk yetişkin girişinde gösterilir. Tam sürüm, aktör ve zaman sunucuda tutulur. [SQL:179](../supabase/migrations/20261207000100_platform_privacy.sql#L179) · [Yetişkin makbuzu testi:100](../scripts/test-platform-server.mjs#L100) |
| B4. Çocuk veli ve okul beyanı | Karşılandı | Çocuk ve ek cihaz davetinde veli beyanı aranır. Okul oyuncusunda davet sahibi okul adına beyanını ayrıca kaydeder. Eski, beyansız okul oyuncusu davetinin yeni kodla düzenlenmesi gerekir. [SQL:231](../supabase/migrations/20261207000100_platform_privacy.sql#L231) · [Davet testleri:170](../scripts/test-platform-server.mjs#L170) |
| B5. Eski hesap ve bekleyen olaylar | Karşılandı | İki sentetik bağlı cihaz, eski/yeni sunucu ile yeni istemci aydınlatma akışından geçti. Güncelleme bekleyen kayıtları korudu. [Geçiş testi:83](../scripts/test-platform-upgrade.mjs#L83) |
| C6. Çocuk başına durum ve düğmeler | Karşılandı | Çocuk listesinde ayrı kartlar, izin ve geri alma denetimleri var. [Veli paneli:184](../src/platform/Portal.tsx#L184) · [Chrome rıza testi:750](../scripts/test-platform-server.mjs#L750) |
| C7. Metin penceresi ve açık onay | Karşılandı | Metin sonu, kutu, vazgeçme, klavye odağı ve Esc doğrulandı. Onay sürüm, aktör ve zamanla kaydolur. [Diyalog:34](../src/platform/PrivacyPanels.tsx#L34) · [Chrome rıza testi:750](../scripts/test-platform-server.mjs#L750) |
| C8. İzni geri alma | Karşılandı, istemci yenilemeli | Sunucu eski rıza numarasını anında reddeder. Bağlı istemci çevrimiçi durum yenilemesinde toplama yetkisini bırakır. Yerel izin en fazla 15 saniye geçerlidir. Daha önceki sunucu kayıtları ayrı silme işlemine kadar kalır. [İzin durumu:38](../src/platform/usage.ts#L38) · [Canlı SQL senaryosu:257](../scripts/test-platform-server.mjs#L257) |
| C9. Rıza geçmişi ve sürüm değişimi | Kısmen | Sürüm ve tarih kaydedilir. Platform Admin aktörü, veli kendi hesabının kimliğini görür. Diğer hesaplar rol adıyla gösterilir. Güncel olmayan rıza yeni olayları durdurur. [SQL:304](../supabase/migrations/20261207000100_platform_privacy.sql#L304) · [Sürüm testi:302](../scripts/test-platform-server.mjs#L302) |
| C10. Okul, veli ve Platform Admin rolleri | Karşılandı | Okul yöneticisi kendi öğrencisi için izin beyan eder. Okul oyuncusunun velisi durumu okur. Platform Admin durumlara erişir. [Yetki:130](../supabase/migrations/20261207000100_platform_privacy.sql#L130) · [Rol testi:257](../scripts/test-platform-server.mjs#L257) |
| D11. İzinli ekran ve özellik olayları | Karşılandı | Ekran süresi, katalogdaki özellikler, olay kimliği, tavan ve güncel rıza doğrulanır. Görünmeyen ve hareketsiz süre sayılmaz. [SQL:413](../supabase/migrations/20261207000100_platform_privacy.sql#L413) · [Sayaç testi:26](../src/platform/privacy.test.ts#L26) · [Sunucu testi:257](../scripts/test-platform-server.mjs#L257) |
| D12. Kullanım silme ve denetim | Karşılandı | Sınırlandırılmış isteğe bağlı satırlar silinir. Rıza kapanır, aktör, saat ve adet saklanır. Temel ilerleme ve yetenek kayıtları korunur. [SQL:548](../supabase/migrations/20261207000100_platform_privacy.sql#L548) · [Okul kapsam testi:334](../scripts/test-platform-server.mjs#L334) |
| D13. Varsayılan kapalı anonim toplam | Karşılandı | Cihaz, hesap, IP ve kullanıcı ajanı toplama satırına yazılmaz. Sunucu yokken anahtar devre dışı, eski şemada açma isteği reddedilir. Sağlayıcı bağlantı günlükleri ayrı konudur. [Sayaç:22](../src/platform/usage.ts#L22) · [Ayarlar:85](../src/screens/Settings.tsx#L85) · [İstek yok testi:31](../e2e/privacy.spec.ts#L31) |
| D14. 7/30 gün rapor ve kapsam | Karşılandı | İzinli aktif oyuncu ve cihaz, ekran süresi, popüler özellik ve günlük toplam gösterilir. Okul güncel okul dönemini, veli kendi oyuncusunu, yalnız Platform Admin anonim toplamı görür. [SQL:497](../supabase/migrations/20261207000100_platform_privacy.sql#L497) · [Rapor testi:257](../scripts/test-platform-server.mjs#L257) |
| D15. Saklama | Karşılandı | 180 günü geçen ham kullanım satırları yetkili rapor ve dışa aktarma sırasında temizlenir. Kimliksiz toplam süresiz. [SQL:491](../supabase/migrations/20261207000100_platform_privacy.sql#L491) · [181 gün testi:312](../scripts/test-platform-server.mjs#L312) |
| E16. JSON dışa aktarma | Karşılandı, hesap kapsamı | Veli ve Platform Admin doğrulanmış oyuncu, hesap, cihaz, yetenek olayları, dakikalar ve rıza geçmişini indirir. Başka velilerin e-postaları, davet ve kimlik doğrulama sırları sınırlıdır. [SQL:575](../supabase/migrations/20261207000100_platform_privacy.sql#L575) · [Dışa aktarma testi:315](../scripts/test-platform-server.mjs#L315) |
| E17. İki adımlı tam silme | Karşılandı, sunucuda | Bağlı veli talep eder, Platform Admin ayrı onay verir. Kişi bağı çıkar, tarih ve sonuç kalır. Yetişkin Auth hesabı, cihaz kopyaları ve mevcut yedekler kendi yaşam döngüsüne tabidir. [SQL:613](../supabase/migrations/20261207000100_platform_privacy.sql#L613) · [Silme testi:348](../scripts/test-platform-server.mjs#L348) |
| F18. Temel aktif dakika | Karşılandı, sentetik | Aynı eski şemada güvenilir Filmler etkileşimi `59ea174` ile sıfır, güncel istemciyle pozitif saniye verdi. İsteğe bağlı izin kapalıydı. Canlıdaki önceki sayaç değerlerinin bütün nedenleri bu provadan çıkarılamaz. [Sayaç:8](../src/platform/ActivityMeter.tsx#L8) · [İki paket karşılaştırması:140](../scripts/test-platform-upgrade.mjs#L140) |

## Yerel güvenlik ve migration denetimi

- Temiz Supabase yığını tüm migration’larla başladı. Ayrı yığın `20261206000100` dahil eski şemadan başladı. İki sentetik oyuncu, cihaz ve ilerleme kaydı üstünde aday SQL’i iki kez uygulandı. Eski istemci temel olayları gönderdi, yeni istemci iki ayrı aydınlatma sonrasında bekleyen temel olayları gönderdi. İsteğe bağlı geçmiş yeni şema yokken bekledi ve geçersiz izinle sunucuya yazılmadı.
- Sekiz özel tabloda etkin RLS ve üç API rolünün doğrudan tablo haklarının yokluğu katalogdan doğrulandı. Yeni ve güncellenen 16 RPC’de sabit `search_path`, etkin icra hakkı ve `service_role` erişimi tek tek kontrol edildi. `platform_privacy_available` yan etkisiz ve çağıran yetkisiyle çalışan şema denetimidir. Bunun yanında yalnızca sınırlı, kimliksiz sayaç için `anon` icra hakkı var. Oyuncu verisi işlevleri doğrulanmış oturumu ve ilgili yetkiyi içeride denetliyor. [Katalog testi:73](../scripts/test-platform-server.mjs#L73)
- `supabase db advisors --type security --level warn` yerel eski ve yeni yığında 0 bulgu döndürdü. Hosted Advisor yeniden kontrolü açık. Açık anonim sayaç ve yetkili Data API işlevleri, hosted kural 0028 veya 0029’da görünebilir. Yerel ACL ve rol testleri bu amaçlı izinleri ayrı doğruladı. [Supabase Advisors](https://supabase.com/docs/guides/observability/advisors)

## Çalıştırılan testler

| Kontrol | Sonuç |
|---|---|
| `npx tsc --noEmit` ve `npx eslint . --max-warnings 0` | İkisi de geçti. İlk lint, tarayıcı testinin global API kullanımlarını işaretledi. Kullanımlar düzeltilince sıfır uyarıyla geçti. |
| `npx vitest run` | 38 dosyada 1.031 test geçti. |
| `npm run build` | Üretim derlemesi geçti. Yalıtılmış test paketinde canlı Supabase proje adresi bulunmadı. |
| `npx playwright test --workers=3` | Mobil ve masaüstünde toplam 62 geçti, 6 koşul diğer cihaz profiline ait olduğu için atlandı. iPhone ve yatay iPad emülasyonu çalıştı. |
| `PLATFORM_BROWSER=1 node --test scripts/test-platform-server.mjs` | 17 Platform testi geçti. Auth, PostgREST, PostgreSQL, yerel e-posta ve Chrome kullanıldı. |
| `node --test scripts/test-platform-upgrade.mjs` | Gerçek eski ve güncel tarayıcı paketleriyle iki cihazlı geçiş testi geçti. |
| `FAMILY_BROWSER=1 node --test scripts/test-family-server.mjs` | 12 aile regresyonu geçti. Arşiv, eski RPC’lerin kapalı kalması ve yedek koruması sentetik verilerle doğrulandı. |
| `node scripts/verify-release.mjs … --pwa-only` | `59ea174` ile aday arasında kullanıcı onaylı güncelleme, çevrimdışı açılış ve yerel veri korunarak geri dönüş geçti. |

Geçiş testini tekrarlamak için `59ea174` kaynak arşivini ayrı bir klasöre aç, o klasörün migration’larıyla yeni bir native yığın başlat ve dinleyicilerin loopback olduğunu doğrula. `PLATFORM_BASELINE_DIR` ve `FAMILY_SUPABASE_WORKDIR` bu klasörü, `FAMILY_SUPABASE_STACK` yığın adını gösterir. [Yerel test ortamı](TEST_STRATEGY.md#izole-aile-güvenlik-testi)

Fiziksel telefon, canlı Auth veya hosted Advisor ve gerçek üretim yedeğinin ayrı ortamda geri yüklenmesi bu koşunun kapsamı dışındaydı. Mobil emülasyon fiziksel telefon kanıtı olarak sayılmadı.

## Canlıya geçiş sırası

1. **Onay ve geri yükleme.** Veri sorumlusu, başvuru kanalı, hukuki metin ile aktarım ve saklama kararları kesinleştirilir. Canlı Supabase geçişi ve GitHub Pages yayını için ayrı açık onay alınır. Güncel, şifreli ve depo dışı PostgreSQL yedeği alınır. Operatör yedeği erişimi kısıtlı ayrı bir veritabanına geri yükleyip Auth bağları, veri ve şema, eski özel arşiv ve yedekler ile RPC izinlerinin kurtarılabildiğini kontrol eder. Yalnız toplu sayılar ve özetler rapora alınır. Önceki Pages paketi `59ea174` ve [önceki dağıtım](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47758185183) geri dönüş noktasıdır. [Supabase yedekleri](https://supabase.com/docs/guides/platform/backups)
2. **Önce veritabanı.** Onaylanan canlı projenin önceki migration’ını ve aşağıdaki toplu envanteri doğrula. İşlem kilidiyle yalnız `20261207000100_platform_privacy.sql` dosyasını uygula. Migration hatasında PostgreSQL işlemi geri alınır. Dosya aşama başarıyla tamamlandıysa tekrar veri işlemez. Bağlı mevcut cihazlarda en çok 24 saat temel eşitleme penceresi başlar. Yeni istemcinin ilk aydınlatma sorgusu bu pencereyi o cihaz için kapatır. Eski uygulamadaki yeni davet işlemleri güncel aydınlatma akışını gerektirebilir.
3. **Salt okunur doğrulama.** Önce ve sonra canlıda yalnızca aşağıdaki gibi katalog ve toplu sayım sorgularını çalıştır. Önceki olaylar, dakika, üyelik ve arşiv sayıları korunmalı. Aktif kullanım anında artış olabilir. Yeni özellik işareti görünmeli, özel tabloların RLS’si açık olmalı ve eski dört aile RPC’si kapalı kalmalı. Kaynak kullanıcı kimliği, oyun olayı, e-posta veya davet kodunu test çıktısına ekleme.
4. **Sonra Git ve Pages.** Uzak `main` ucunu ve aday CI SHA’sını yeniden eşleştir. `main` adaya göre ata ise fast-forward uygula. Ayrışma varsa birleştirmeyi durdurup yeni adayı ve CI’ı yeniden doğrula. Pages koşusunda dağıtım commit’ini ve canlı dizin/varlık özeti eşleşmesini kontrol et.
5. **İki mevcut hesapta pilot.** Her cihaz PWA’nın güncelleme istemini kabul eder. Mevcut oyuncu ve ilerleme görünür kalmalı. Aydınlatma istemi bir kez görünmeli, yeni temel kayıt ayrı onaydan sonra senkronize olmalı. Kullanım istatistiği bağımsız ve başlangıçta kapalıdır. Ayrı rollerle yanlış oyuncuya erişimin reddini ve yerel/çevrimdışı açılışı doğrula. Varsa eski beyansız okul davetini geçerli beyanla yeniden düzenle.
6. **Geri dönüş.** Migration başarısızsa mevcut `main` yayında kalır. Yayın sonrası kritik sorun oluşursa mevcut proje kapatma işlemleriyle yeni dış erişimi kes, verileri yerinde koru ve onaylanan önceki paket/geri dönüş commit’i üzerinden Pages `local_only` çalıştır. Eski dört aile RPC’sinin kapalı kaldığını doğrula. Üretim tablosunu eski bir yedekle değiştirme işlemi ayrıca onay ve veri uzlaştırması gerektirir. Kapatılmış RPC izinlerini migration tekrarıyla açma. Üretim tekrarına yetkiler ve veri etkisi incelendikten sonra karar ver. [Platform kapatma SQL’i](../supabase/operations/disable_platform_api.sql) · [Pages iş akışı](../.github/workflows/deploy.yml)

Yetkili operatör için salt okunur örnek. İlk iki sorgu geçişten önce ve sonra çalıştırılır. Sonraki katalog sorguları yeni şemayla karşılaştırılır.

```sql
begin read only;

select
  (select count(*) from platform_private.players where disabled_at is null and activated_at is not null) as active_players,
  (select count(*) from platform_private.devices where revoked_at is null) as active_device_links,
  (select count(*) from platform_private.events) as player_events,
  (select count(*) from platform_private.minutes) as player_minutes,
  to_regclass('family_private.legacy_families') as old_family_archive,
  to_regclass('family_private.legacy_backups') as old_backup_archive;

select (select count(*) from family_private.legacy_families) as old_families,
       (select count(*) from family_private.legacy_backups) as old_backups;

select to_regprocedure('public.platform_privacy_available()') is not null as privacy_installed,
       to_regprocedure('public.get_family(text)') is null
       and to_regprocedure('public.put_family(text,jsonb,bigint)') is null
       and to_regprocedure('public.list_family_backups(text)') is null
       and to_regprocedure('public.get_family_backup(text,date)') is null as old_family_api_closed;

select c.relname, c.relrowsecurity,
       has_table_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,DELETE') as anonymous_direct_access,
       has_table_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,DELETE') as signed_in_direct_access
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'platform_private'
  and c.relname in ('account_notices','device_notices','school_declarations','usage_consents',
    'usage_events','usage_erasures','anonymous_usage','erasure_requests')
order by c.relname;

commit;
```

Aile arşiv nesnelerinin bulunmadığı bir ortamda doğrudan arşiv sayımı atlanır ve envanter farkı doğrulanır. Üretim yedeği, hukuk onayı, fiziksel cihaz pilotu ve hosted Advisor sonuçları bu yerel denetimde doğrulanmadı.
