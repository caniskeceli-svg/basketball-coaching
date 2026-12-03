# Güvenlik ve Gizlilik

## Yayın kapısı

Canlı yayın kararı **NO-GO**. Claude Code, `8fc1647` üzerinde açık P0 bulmadı. Denetimin P1-1 bulgusu için yerel düzeltme ve regresyon eklendi. Üretim benzeri staging, SMTP teslimi, doğrulanmış eski aile sahipliği, staging geri dönüş tatbikatı ve fiziksel cihaz kontrolleri bekler. [Faz 2B.2 denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)

## Aile erişimi

- Veli hesabı, doğrulanmış e-posta ve Auth kullanıcı kimliğine bağlı tek aileyi açar. Çocuk cihazı Supabase anonim oturumu ve veliden alınan davetle bağlanır. Tek cihaz kullanımı, dersler, oyun ve yerel yedekler oturumsuz çalışır.
- Her RPC etkin Auth oturumu, bağlı cihaz ve aile kapsamını denetler. Sunucu yedekleri, cihaz listesi, davet üretimi ve iptali için veli rolü gerekir. Aile UUID’si kimliktir. Üyelik, sunucuda o kimliğe yetki verir. Özel tablo ve operatör işlevleri Data API kapsamı dışındadır. [Veritabanı mimarisi](DATABASE_ARCHITECTURE.md) · [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- Davet 80 bit rastgelelikle oluşur, 10 dakika sürer, bir kez tüketilir ve yenilenince önceki açık davet kapanır. Özet saklanır. Ham değer ilk anda velinin ekranına gelir. Kod ve OTP istek gövdesiyle TLS üzerinden gönderilir. URL ve uygulama yedek biçimi bu alanları taşımaz. Üretimde gateway, SMTP ve SQL hata izlerinde gövde/parametrelerin tutulmadığı staging’de denetlenmelidir.
- Davet denemesi kullanıcı başına 5 / 5 dakika ve proje genelinde 120 / dakika ile sınırlıdır. Veli davet üretimi 12 / dakika, eşitleme okuma ve yazımı cihaz başına toplam 48 / dakika. Auth sağlayıcısının OTP ve anonim kayıt sınırları ayrı çalışır. Genel davet kotası dolduğunda yeni eşleşmeler bekler. [Auth oran sınırları](https://supabase.com/docs/guides/auth/rate-limits)
- Aile kilidi iptal ile eşitlemeyi sıralar. Sunucuya kabul edilmiş veriler ve cihazda indirilmiş yerel kayıtlar işlem sonrasında kalır. Kullanıcı çevrimdışı bağlantıyı kapatırsa sunucu onayı alınıp alınmadığı ayrı gösterilir. Veli, çevrimiçi olduğunda o cihazın erişimini kaldırabilir.

## Yerel veri, yedek ve paylaşım

- Açılış, v2 ve geçerli yerel yedeği okur veya işaretçisiz v1’i koruyarak taşır. Bozuk kayıt ham biçimiyle karantinaya alınır. `2026-11-30` uyumluluk işaretçisi önceki sürümün açılış silmesini engeller. Kasıtlı sıfırlama kullanıcı onayı ister.
- Yeni aileye geçişte, yerel kayıt güvenli biçimde arşivlenebildiğinde seçili ailenin kopyası açılır. Aile arşivi, günlük ve emniyet kopyalarından bağımsızdır. Kapsam uyuşmazlığında otomatik yükleme durur. Yalnızca yeni aileyi açan velinin açık seçimi, kapsamı boş mevcut cihaz kaydını başlangıç verisi olarak gönderir. Yedekten bilinçli içe aktarma, bağlı ailenin cihazlarına eşitlenebilir.
- Kişisel dosya kaydedilmiş profilleri, taktikleri, ayarları, cevapları, ilerlemeyi ve skorları içerir. Şifrelenmemiş kişisel veridir. Auth bilgisi, aile üyeliği, davet, dil ve ses tercihleri ve kaydedilmemiş taslak cihaz kapsamındadır. Dosya okuma sınırı 20 MiB. Geri yükleme öncesi önizleme, onay ve emniyet kopyası alınır.
- Taktik paylaşımı geometri, forma düzeni ve genel başlık kullanır. Paylaşılmış linki alan kişi başkasına gönderebilir ve uygulama bu kopyayı geri çağıramaz. Eğitimde kullanılan harici kaynak bağlantıları açıldığında ilgili sağlayıcı devreye girer.
- Tarayıcı, Auth yenileme bilgisini aynı tarayıcı profiline ait yerel depoda tutar. Ortak tarayıcı profili ortak yerel erişim anlamına gelir. Veli kendi cihazını ve e-posta erişimini korumalıdır. Eski kişisel isim örnekleri dağıtılmış Git geçmişi ve dış klonlarda bulunabilir. Geçmişle ilgili işlem ayrıca onay gerektirir.

## Eşitleme ve veri saklama

- Sürüm karşılaştırması ile aynı sürüme gelen yazılardan biri ilerler. Diğer cihaz güncel aile verisini yeniden okuyup birleştirir. Sunucu yazımlarda iç veri sözleşmesini denetler. Bozuk bir eski kayıt görülürse normal eşitleme diskteki kopyayı korur. Veli yeni cihazdan da yedek yönetimine ulaşabilir. Geri yükleme geçerli yedeği seçer, yerel emniyet kopyası alır ve güncel sürüm hâlâ eşleştiğinde yazılır. Sürüm çakışmasında kayıtlar korunur. Sonraki çevrimdışı kayıtlar birleştirme kurallarıyla yeniden eklenebilir.
- Web Locks aynı tarayıcı kökenindeki aile eşitleme ve bağlantı işlemlerini sıralar. Yerel uygulama kaydının tamamı hâlâ senkron `localStorage` üzerinde tutulur. Birden çok sekmeden aynı anda yapılan genel uygulama yazıları için işlemli depolama takip işidir.
- Günlük sunucu yedeği UTC’de ilk değişiklikten önceki kopyadır. Uygulama son 30 günlük pencereyi gösterir. Eski yedekler yeni aile yazımıyla veya operatörce çalıştırılan `family_private.prune_expired()` işleviyle temizlenir. Üretimde pasif aileler için günlük iş zamanlaması ve silme politikası onaylanmalıdır. Eski arşiv için ayrı saklama kararı gerekir. [Supabase Cron](https://supabase.com/docs/guides/cron)

## Eski ailelerin aktarımı

1. Üretim izni alınırsa doğrulanmış yedek, salt okunur sayım ve eski aile başına yetkili görüşme süreci hazırlanır. Farklı cihazlardaki eşitlenmemiş kayıtlar için kullanıcı Ayarlar’dan kişisel yedek alabilir. Envanterde kod, e-posta ve çocuk verisi günlüklerden çıkarılır.
2. Veli ilişkisini mevcut, bağımsız bir kayıt veya yetkili insan incelemesiyle doğrula. Paylaşılan kalıcı kod ve yeni bir e-posta oturumu, arşiv sahipliği kanıtı vermez. Doğrulanamayan kayıtlar özel arşivde bekler.
3. Doğrulanan veli boş bir aile açar. Yeni çocuk oturumu eklenmeden operatör doğrulama vakasını ve yeni aile UUID’sini çift kontrol eder. Özel DB işlevi `family_private.import_legacy(source_hash, family_id, verification_case)` tutarlı kaydı ve yedekleri tek işlemde kopyalar. Önceden kullanılan kaynak, dolu hedef ve farklı vaka için yeniden kopya çıkmaz. Aynı vaka tekrar güvenle çalışır. İşlem izinde vaka kimliği ve sonuç tutulur.
4. Veli profilleri ve geçmişi doğrular ve cihazlarına yeni davet üretir. Önceki yerel kopyalar Ayarlar → Aile geçiş yedeği altında kalır. Aynı aileye ait eşitlenmemiş veriyi taşımak için kişisel yedek ve açık aktarım kullanılır. Başka bir kapsamın yerel arşivi, aile bağlantısı kesildikten sonra geri açılır.
5. Hedefe taşınamayan eski veya bozuk ham kayıtlar arşivde kalır. Kontrollü geri yükleme önce ayrı ve yalıtılmış kopyada denenir. Arşiv saklama süresi ve veri sahibi talepleri üretim öncesi karara bağlanır.

Yetkili vaka defteri, SQL aktarımı öncesinde vaka kimliği, inceleyenin yetkili kimliği, onay zamanı, erişimi sınırlı kanıt referansı, kaynak özeti, hedef aile ve işlem sonucu taşır. SQL vaka kimliğini tekillik ve tekrar denetimi için kullanır. Sahiplik kararı yetkili inceleyen ve bağımsız kanıta dayanır. Vaka defteri ile işlem kaydı staging’de sentetik vakayla eşleştirilir.

## Yayın sırası ve geri dönüş

1. Supabase Dashboard’da ayrı staging projesi doğrula. SQL Editor’da eski şemanın sentetik kopyasını ve iki migration’ı dene. Yedekleri ve Auth rollerini karşılaştır. Auth e-posta ve anonim oturumu, altı haneli OTP şablonu, SMTP ve süre/kotaları doğrula. Data API açık şemalarına `family_private` eklenmez. Üretim SQL çalıştırma rolünün `auth.sessions` ve `auth.users` okuma ve eski tabloları taşıma yetkisi ayrıca incelenir.
2. Staging yedek çözümünde önce geri yüklemeyi dene. `pgcrypto` ve `pg_jsonschema` uzantılarını `extensions` şemasında doğrula. Eski tablolara bağlı görünümleri, RPC’leri, eski istemcinin davranışını ve cihaz kopyalarını denetle. Hazırlık örneğini sentetik kullanıcı ve cihazlarla tamamla. [Supabase pg_jsonschema](https://supabase.com/docs/guides/database/extensions/pg_jsonschema)
3. Onaylı üretim bakımında bağımsız yedek, envanter ve geri dönüş noktası alınır. Sırasıyla `20261202000100_secure_family.sql` ve `20261203000100_validate_family_payload.sql` çalıştırılır. Eski RPC’lerin kapanışı, arşiv izinleri, yeni Auth/RLS kuralları ve bozuk yazım reddi doğrulanır. Bekleyen eski PWA sürümü bu arada yerel kullanımda kalabilir.
4. Backend doğrulamaları tamamlanınca GitHub Pages üretim paketini onayla. Sadece yayınlanabilir Supabase anahtarı istemci yapılandırmasına girer. Yazılım ve şema sürümünü kaydet. Yeni paketi pilot cihazda aç, oturum, iptal, yeni davet, yedek, çevrimdışı açılış ve PWA güncellemesini kontrol et.
5. Geri dönüşte eşitleme yapılandırması boş güvenli paket kullanılır. Yetkili operatör, gerekiyorsa `supabase/operations/disable_family_api.sql` ile eski ve yeni aile uçlarını ve eski tablo izinlerini kapatır. Önceki DB görüntüsü yalıtılmış bir ortamda açılır. Bu görüntünün herhangi bir uygulama ağına alınmasından önce kapatma betiği ve doğrudan API ret kontrolleri tamamlanır. Arşiv ve yeni veri ayrı korunur. [Kapatma betiği](../supabase/operations/disable_family_api.sql)

Staging’de anonim Auth isteği kotası, ortak davet kotası ve OTP teslimi ayrı gözlenir. CAPTCHA tercih edilirse istemci widget’ı ve Auth doğrulama token’ı çocuk akışıyla birlikte sınanır. Günlük saklama işi, ayrı onayla operatör rolü altında `family_private.prune_expired()` çağrısını çalıştıracak şekilde zamanlanır. İşin çıktısı, etkin aile yedekleri ve eski arşivin korunması birlikte kontrol edilir. [Auth oran sınırları](https://supabase.com/docs/guides/auth/rate-limits) · [Supabase Cron](https://supabase.com/docs/guides/cron)
