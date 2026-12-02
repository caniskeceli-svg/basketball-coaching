# Güvenlik ve Gizlilik

## Yayın kapısı

Canlı yayın kararı **NO-GO**. Aile erişimi ve eski kayıt göçü yerel sentetik Supabase’de doğrulanmıştır. Claude Code incelemesi, üretim benzeri staging, SMTP teslimi, doğrulanmış eski aile sahipliği, yedek geri dönüş tatbikatı ve fiziksel cihaz kontrolleri bekler. Güncel karar ve uygulanan testler [Faz 2B.2 teslim raporunda](RELEASE_PHASE_2B_2.md) yer alır.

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

- Sürüm karşılaştırması ile aynı sürüme gelen yazılardan biri ilerler. Diğer cihaz güncel aile verisini yeniden okuyup birleştirir. JSONB sıralaması ve aynı zaman damgalı kayıtlar kararlı biçimde birleştirilir. Uzak yedek geri dönüşü önceki yerel kopyayı saklar ve sürümlü eşitlemeyle çalışır. Sonraki çevrimdışı kayıtlar birleştirme kurallarıyla yeniden eklenebilir.
- Web Locks aynı tarayıcı kökenindeki aile eşitleme ve bağlantı işlemlerini sıralar. Yerel uygulama kaydının tamamı hâlâ senkron `localStorage` üzerinde tutulur. Birden çok sekmeden aynı anda yapılan genel uygulama yazıları için işlemli depolama takip işidir.
- Günlük sunucu yedeği UTC’de ilk değişiklikten önceki kopyadır. Uygulama son 30 günlük pencereyi gösterir. Eski yedekler yeni aile yazımıyla veya operatörce çalıştırılan `family_private.prune_expired()` işleviyle temizlenir. Üretimde pasif aileler için günlük iş zamanlaması ve silme politikası onaylanmalıdır. Eski arşiv için ayrı saklama kararı gerekir. [Supabase Cron](https://supabase.com/docs/guides/cron)

## Eski ailelerin aktarımı

1. Üretim izni alınırsa doğrulanmış yedek, salt okunur sayım ve eski aile başına yetkili görüşme süreci hazırlanır. Farklı cihazlardaki eşitlenmemiş kayıtlar için kullanıcı Ayarlar’dan kişisel yedek alabilir. Envanterde kod, e-posta ve çocuk verisi günlüklerden çıkarılır.
2. Veli ilişkisini mevcut, bağımsız bir kayıt veya yetkili insan incelemesiyle doğrula. Paylaşılan kalıcı kod ve yeni bir e-posta oturumu, arşiv sahipliği kanıtı vermez. Doğrulanamayan kayıtlar özel arşivde bekler.
3. Doğrulanan veli boş bir aile açar. Yeni çocuk oturumu eklenmeden operatör doğrulama vakasını ve yeni aile UUID’sini çift kontrol eder. Özel DB işlevi `family_private.import_legacy(source_hash, family_id, verification_case)` tutarlı kaydı ve yedekleri tek işlemde kopyalar. Önceden kullanılan kaynak, dolu hedef ve farklı vaka için yeniden kopya çıkmaz. Aynı vaka tekrar güvenle çalışır. İşlem izinde vaka kimliği ve sonuç tutulur.
4. Veli profilleri ve geçmişi doğrular ve cihazlarına yeni davet üretir. Önceki yerel kopyalar Ayarlar → Aile geçiş yedeği altında kalır. Aynı aileye ait eşitlenmemiş veriyi taşımak için kişisel yedek ve açık aktarım kullanılır. Başka bir kapsamın yerel arşivi, aile bağlantısı kesildikten sonra geri açılır.
5. Hedefe taşınamayan eski veya bozuk ham kayıtlar arşivde kalır. Kontrollü geri yükleme önce ayrı ve yalıtılmış kopyada denenir. Arşiv saklama süresi ve veri sahibi talepleri üretim öncesi karara bağlanır.

## Yayın sırası ve geri dönüş

1. Supabase Dashboard’da ayrı staging projesi doğrula. SQL Editor’da eski şemanın sentetik kopyasını ve faz migration’ını dene. Yedekleri ve Auth rollerini karşılaştır. Auth e-posta ve anonim oturumu, altı haneli OTP şablonu, SMTP ve süre/kotaları doğrula. Data API açık şemalarına `family_private` eklenmez. Üretim SQL çalıştırma rolünün `auth.sessions` ve `auth.users` okuma ve eski tabloları taşıma yetkisi ayrıca incelenir.
2. Staging yedek çözümünde önce geri yüklemeyi dene. `pgcrypto` uzantısının `extensions` şemasında olduğunu, eski tablolara bağlı başka görünümler ve RPC’ler bulunup bulunmadığını, eski istemcinin davranışını ve cihazların yerel kopyalarını denetle. Hazırlık örneğini sentetik kullanıcı ve cihazlarla tamamla.
3. Onaylı üretim bakımında bağımsız yedek, envanter ve geri dönüş noktası alınır. Önce `20261202000100_secure_family.sql` çalıştırılır. Önceki senkron RPC’ler kaldırılmış, arşiv özel, yeni oturum ve RLS denemeleri başarılı olmalıdır. Bekleyen eski PWA sürümü bu arada yerel kullanımda kalabilir.
4. Backend doğrulamaları tamamlanınca GitHub Pages üretim paketini onayla. Sadece yayınlanabilir Supabase anahtarı istemci yapılandırmasına girer. Yazılım ve şema sürümünü kaydet. Yeni paketi pilot cihazda aç, oturum, iptal, yeni davet, yedek, çevrimdışı açılış ve PWA güncellemesini kontrol et.
5. Geri dönüşte ilk hareket, eşitleme yapılandırması boş güvenli paketi yayınlamak ve yeni aile uçlarını gerekiyorsa yetkili rol üzerinden durdurmaktır. V2 cihaz verisi korunur. Eski `get_family`, `put_family`, `list_family_backups` ve `get_family_backup` kapalı kalır. Önceki DB görüntüsü ancak yalıtılmış ortamda açılır. Arşiv, yeni veri ve olay bilgileri korunur. Yeniden açık erişim kurulmadan, güvenli ileri düzeltme ve doğrulama tamamlanır. [Yayın raporu](RELEASE_PHASE_2B_2.md)
