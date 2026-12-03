# Faz 2B.2 · Güvenli aile erişimi ve yayın hazırlığı

2 Aralık 2026 · Codex · `claude/basket-taktik-app-kme8nv` · Başlangıç `b3ddb2f`

## 1. Seçilen aile erişim mimarisi ve gerekçesi

Veli, e-postasına gelen tek seferlik kodla doğrulanır. Hesap aynı aileyi yeni bir veli oturumundan açabilir. Çocuk, e-posta girmeden Supabase Auth cihaz oturumu ve velisinin davetiyle bağlanır. Oyuncu profili yerel kullanımda oturumsuz açılabilir. Aile eşitlemesi isteğe bağlıdır. Ortak Auth kimliği ve DB üyelik örüntüsü ileride Faz 6’da kullanılabilir. Oyuncu, takım ve kurum rolleri o fazın kapsamındadır. [E-posta doğrulaması](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Anonim Auth oturumu](https://supabase.com/docs/guides/auth/auth-anonymous)

## 2. Eski sistemle yeni sistemin karşılaştırılması

| Özellik | Faz 2B.1 sunucu uçları | Faz 2B.2 adayı |
|---|---|---|
| Aile kaydının kimliği | 12 karakterli kalıcı kod | UUID |
| Veriye erişim | Kodu taşıyan istek | Doğrulanmış oturum ve etkin aile üyeliği |
| Cihaz ekleme | Kod veya bağlantının yeniden kullanımı | 10 dakikalık tek kullanımlık davet |
| Erişimi kaldırma | İstemcide bağlantıyı durdurma | Veritabanında cihaz oturumunu iptal etme |
| Sunucu yedeği | Aile koduyla erişim | Aile velisinin etkin oturumu |

## 3. Kod yenileme ve iptal mekanizması

Sunucu 80 bit rastgelelikten 20 onaltılık karakter üretir. Satırda SHA-256 özeti, kullanım, iptal ve bitiş anı bulunur. Veli kodu bir kez görür. Yeni kod önceki açık daveti iptal eder, veli açık daveti ayrıca kapatabilir. Aile kilidi altında kodun tüketilmesi ile cihaz bağlanması tek işlemdir. Kullanılmış, süresi dolmuş, bilinmeyen ve iptal edilmiş kod aynı sonucu verir. İstemci kodu URL’ye yazmadan istek gövdesiyle gönderir.

## 4. Cihaz yetkilendirme ve erişim iptali

Her istek oturum ve aileyi eşler. Veli, aynı ailedeki diğer cihazları kapatabilir. İptal ve eşitleme aynı aile satırını kilitler. İptal önce tamamlanırsa, bekleyen ve sonraki istekler reddedilir. Önce tamamlanan işlem o andaki yetkiyle sonuçlanır. İptal, cihazın önceden indirdiği yerel verileri cihazda bırakır. Çevrimdışı ayrılmada uygulama yerel bağlantıyı kapatır ve sunucu iptali doğrulanamadığında bunu gösterir. [Supabase oturumları](https://supabase.com/docs/guides/auth/sessions)

## 5. Sunucu tarafı istek sınırlandırması

| İşlem | Veritabanı sınırı |
|---|---|
| Davet denemesi | Anonim Auth kullanıcı kimliği başına 5 / 5 dk |
| Tüm davet denemeleri | Proje genelinde 120 / dk |
| Davet oluşturma | Veli hesabı başına 12 / dk |
| Aile verisi okuma ve yazma | Aynı cihaz oturumu için toplam 48 / dk |
| Eşitleme verisi | Kanonik JSON metni için 2.000.000 bayt |

Atomik sayaçlar UTC sabit zaman dilimlerini kullanır. Başarısız kod denemesi de sayılır. Paylaşılan davet kotası dolduğunda bütün yeni eşleştirmeler geçici olarak bekler. Auth sağlayıcısının IP, OTP ve e-posta kotaları ayrı çalışır. [Supabase Auth oran sınırları](https://supabase.com/docs/guides/auth/rate-limits)

## 6. Kimlik doğrulama ve RLS güvenliği

Data API yalnız `family_v2_*` çağrılarını ilgili rol için çalıştırır. RPC’de imzalı JWT’nin `sub` ve `session_id` değerleri Auth oturumu ve etkin üyelikle doğrulanır. Veli açılışında e-posta teyidi ve anonimlik kontrol edilir. Aile özel şemasında RLS varsayılan erişim reddiyle açıktır. Uygulama rollerinin tablo ve bakım işlevi yetkileri kaldırılmıştır. RPC’ler dar bir yetki yüzeyi ve sabit arama yolu kullanır. [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 7. Yerel Supabase test ortamı

Windows üzerindeki Ubuntu 26.04 / WSL2 ile resmi Supabase CLI 3.5.0 native çalıştırıcısı kullanıldı. Auth, PostgREST, PostgreSQL 17 ve Mailpit yerel çalıştı. Boş veritabanı ve sentetik oyuncu ve e-posta kayıtları kullanıldı. Son koşuda yerel dinleyiciler `127.0.0.1` ile doğrulandı. İlk iki Docker denemesinde CLI, loopback ağ ayarına rağmen ana makinede tüm arayüzlerde dinleyen portlar açtı. Kontrolün ardından her iki yığın durduruldu. İlk Docker koşusunda boş ve ikinci Docker koşusunda yalnız sentetik kayıtlar vardı. Depodaki tekrar adımları native çalıştırıcıyı kullanır. [Yerel Supabase](https://supabase.com/docs/guides/local-development) · [Native çalıştırıcı](https://supabase.com/docs/guides/local-development/docker-and-native-runtimes) · [Tekrar adımları](TEST_STRATEGY.md#izole-aile-güvenlik-testi)

## 8. Gerçek güvenlik testlerinin sonuçları

Yerel gerçek Supabase ve Chrome koşusu **10 geçti**. Tarayıcıda Türkçe veli OTP akışı, İngilizce cihaz eşleşmesi, önceki yerel kopyanın saklanması, iki sekmenin eşitleme sırasında sıralanması, çevrimdışı kayıt ve cihaz iptali çalıştı.

- İki doğrulanmış veli, iki ayrı aile ve anonim cihazlar gerçek Auth oturumlarıyla çalıştırıldı. A → B okuma/yazma, oturumsuz istekler, çocuğun veli işlemleri ve yetkisiz yedekler reddedildi.
- Yenilenmiş, iptal edilmiş, süresi dolmuş ve tüketilmiş davetler eşleşmedi. Veritabanında iki istek eşzamanlı bekletildi ve tek cihaz bağlandı. Başarısız isteklere uygulanan davet kotaları ile okuma/yazmanın ortak kotası doğrulandı.
- İptalden önce başlayan ve iptali bekleyen ayrı işlemler sınandı. Önceki oturum ve yeni aileye geçmiş cihaz, eski ailede işlem yapamadı. Auth oturumu kapatılan JWT’nin aile çağrısı reddedildi. Veli yeni OTP ile kendi ailesini açtı.
- Aynı uzak sürüme iki yazımdan biri kabul edildi. Birleştirilmiş takip yazımı kaydı korudu. Eski dört RPC, doğrudan özel tablo çağrıları ve yönetim işlevi uygulama rollerine kapalıydı.
- Gerçek PostgreSQL’de yarım kalan işlem geri alındı, uygulanan migration tekrar çalıştı. Eski kayıt/yedekler birebir korundu, tek doğrulama vakasıyla aktarım ve pasif yedek temizliği sınandı. [Test kodu](../scripts/test-family-server.mjs) · [Supabase veritabanı testi](https://supabase.com/docs/guides/database/testing)

## 9. Eski ailelerin güvenli geçiş planı

Canlı geçiş onaylandığında öncelikle yedek ve salt okunur envanter hazırlanır. Eski kod API’leri arşivleme işlemiyle birlikte kapanır. Eski tablolar, sürümleri ve yedekleriyle özel şemaya taşınır. Eski kodu bilmek, doğrulanmış bir e-posta hesabı açmak veya kimlik UUID’sini bilmek arşiv sahipliği vermez.

Veli ilişkisi mevcut ve bağımsız bir kayıtla doğrulanabildiğinde yetkili operatör, doğrulama vaka kimliği ve arşiv parmak iziyle kaydı yeni açılmış boş aileye taşır. Yeni ailenin çocuk cihazı kabul etmemiş olması gerekir. Tekrar aynı vakayı tamamlar. Yanlış aileye, dolu aileye veya ikinci kez farklı vakaya kopya çıkmaz. Tutarsız/taşınamaz arşiv ve geçmiş yedekleri yetkili saklamada kalır. Doğrulanamayan kayıtlar bekler. Veli isterse kendi cihazından onaylı kişisel dosyayı yeni ailesine aktarır. [Operasyon akışı](SECURITY_AND_PRIVACY.md#eski-ailelerin-aktarımı)

Çevrimdışı veya eski sürümdeki cihaz yerel kayıtlarını kullanır. Yeni sürümde eski bağlantı gönderilmez. Doğru ailenin yeni daveti gerekir. Başka bir aileye bağlanınca önceki kopya Ayarlar’da ayrı yedekte kalır. Bir cihazda yalnız bulunan değişiklikler kişisel yedek ve açık içe aktarma ile aktarılır.

## 10. Kullanıcı arayüzü değişiklikleri

Ayarlar → Aile erişimi, aile oluşturma, kurtarma ve davetle bağlanma ayrı eylemlerdir. Veli cihaz adını ve bağlantısını görür, erişimi iptal eder, davet ve günlük sunucu yedeklerini yönetir. Çocuk için davet ve isteğe bağlı cihaz adı yeterlidir. Eski bağlantı açıldığında URL’deki parça temizlenir. Başarısız veya yarım kalan bağlantı, saklanan yerel veriyi korur. Ekranlar Türkçe ve İngilizce çalışır.

## 11. Regresyon testlerinin sonuçları

315 akademi dersi, 80 taktik animasyonu, 52 senaryo ve 19 IQ modu doğrulandı.

| Kontrol | Sonuç |
|---|---|
| Vitest | 30 dosyada 753 geçti. Faz 2B.1 tabanı 746. |
| Playwright | 33 geçti, mevcut beş cihaza özel atlama. |
| Tip, lint, derleme, akademi raporu | Başarılı. Derlemede önceki Zod kaynak yorumu uyarıları var. |
| Bağımlılık taraması | Tam ve yalnız üretim taraması 0 bulgu. |
| Yerel v1 tarayıcı geçişi | Profil, ayar ve özel taktik korundu. İkinci açılışta veri aynı kaldı. |
| PWA ve geri dönüş | Faz 2B.1 paketi → Faz 2B.2, onaylı güncelleme, çevrimdışı akademi/ders/taktik/senaryo/maç ve Faz 2B.1 paketine yerel geri dönüş geçti. Profil, ilerleme, cevap, taktik ve skor verisi korundu. |

Ana sayfa JS aktarımı aynı Chrome ölçümünde gzip 141,92 kB’den 147,25 kB’ye çıktı. Supabase SDK’sı ayrı gzip 60,81 kB’lik pakettir ve aile işlemi gerektiğinde yüklenir. Workbox önbelleği SDK hariç yaklaşık 1.689 KiB. [Test stratejisi](TEST_STRATEGY.md)

## 12. Bilinen güvenlik riskleri

- Veli e-postasına erişim, hesabın kurtarma gücüdür. Aynı OS/tarayıcı profili paylaşılıyorsa o profildeki aile oturumu ve yerel verileri de paylaşılır. Statik Pages istemcisinde Auth oturumu tarayıcıda saklanır. Yerel yedekler kişisel veri içerir ve şifrelenmemiştir.
- Cihaz iptali sonraki sunucu isteklerini durdurur ve önceden kaydedilmiş yerel kopyayı tutar. Aile cihazları ortak kayıtları yazabilir. Çocuğun erişimi aile kapsamındadır.
- Web Locks aynı tarayıcıdaki aile bağlama ve eşitleme akışlarını sıralar. Tüm oyun, form ve cevap yazımlarında tarayıcı depolaması tek bir işlem sağlamaz. Aynı milisaniyeli eşitleme kayıtları deterministik çözümlenir. Yedekten geri dönüş önceki veriyi yerel kopyalar ve sürümlü birleştirmeden geçer. Çevrimdışı daha yeni düzenlemeler sonraki eşitlemede kalabilir.
- Davet kotası proje genelinde dolabilir. Staging’de anonim kayıt oranı ve e-posta teslimi doğrulanmalı. Paylaşılan cihazdaki yerel saklama, Auth kayıtlarının saklama süresi, pasif sunucu yedeklerinin zamanlanması ve fiziksel cihaz denemeleri yayın kapılarıdır.

## 13. Canlı yayın için benim yapmam gereken işlemler

1. Claude Code’un bağımsız incelemesindeki takip maddeleri için ayrı, sentetik staging ve yayın provasını onayla.
2. Staging Supabase Dashboard’da Authentication sayfasındaki e-posta ve anonim oturum ayarlarını, OTP şablonunu ve SMTP sağlayıcısını onayla. RLS ve açık şemalar Database/Data API bölümünden incelenir. Yerel ortam için Windows Başlat menüsünde Ubuntu açılır, test scripti ve Studio/Mailpit tarayıcıda kullanılır. Gerekiyorsa WSL2 Windows Özellikleri ve Microsoft Store üzerinden hazırlanır. [Windows WSL](https://learn.microsoft.com/windows/wsl/install) · [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
3. Yayın öncesi yedek/geri dönüş, eski aile doğrulama prosedürü, sessiz kayıtlar için saklama takvimi ve pilot kapsamını ayrı onayla. Gerçek ailelere ait veritabanı değişikliği, ana dala birleştirme ve Pages yayını bu kararların sonrasındadır.

Ayrı uygulama sunucusu gerekmez. Yerel test ücretsiz çalıştırılır. Barındırılan staging, SMTP sağlayıcısı, yedek planı veya trafik kotalarının maliyeti seçilen hizmet planına bağlıdır. Yönetici anahtarları sunucu ayarlarında kalır.

## 14. Yayın ve geri dönüş planı

Staging’de üretim şema düzenini sentetik verilerle prova et. Bilinen eski sürüm, yeni sürüm ve çevrimdışı cihaz akışlarını test et. Yedek geri dönüşünü ayrı yalıtılmış kopyada doğrula. Onaylı bakım aralığında backend geçişi önce uygulanır. Dört eski RPC’nin kapalı olduğunu ve arşiv sayımlarıyla sonuçları denetle. Aile eşitlemeli Pages paketi bu kontrollerden sonra gelir. Yayımdan sonra cihaz iptali, hesap kurtarma, kota ve aile kapsamı sentetik test hesaplarıyla kontrol edilir.

Sorunda aile eşitlemesi boş ayarlarla derlenmiş Pages paketiyle durdurulur ve cihazlar yerel çalışır. Politika sorunu güvenli ileri düzeltme veya doğrulanmış özel arşivden geri yükleme ile çözülür. Eski kodlu RPC’ler kapalı kalır. Önceki DB yedeği yalıtılmış ortamda alınır, yayın öncesi yeni erişim kapıları yeniden uygulanır. Yeni ve eski veri silme işlemleri ayrı inceleme ve onaya tabidir. [Yayın ve geri dönüş ayrıntıları](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 15. Commit ve GitHub durumu

Faz 2B.1’in `b3ddb2f` commit’i feature dalında ve başarılı CI koşusuyla doğrulandı. Faz 2B.2 kaynak, migration, test ve dokümanları aynı feature dalındaki teslim commit’inde izlenir. [2B.1 Actions](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46886464608) · [Feature dalı](https://github.com/caniskeceli-svg/basketball-coaching/tree/claude/basket-taktik-app-kme8nv) · [Dalın Actions koşuları](https://github.com/caniskeceli-svg/basketball-coaching/actions?query=branch%3Aclaude%2Fbasket-taktik-app-kme8nv)

## 16. GO / NO-GO değerlendirmesi

**Canlı yayın NO-GO.** Üretim yetkileri ve SMTP, doğrulanmış aile verisi aktarımı, staging geri dönüş tatbikatı, fiziksel cihazlar ve staging güvenlik kontrolleri ayrı kabul gerektirir.

### 3 Aralık 2026 bağımsız denetim ve takip

Claude Code `8fc1647` için açık P0 bulmadığını bildirdi. Kararı **NO-GO** idi. Yerel gerçek Supabase’de aile izolasyonu, cihaz iptali, davetler ve eski RPC kapanışı doğrulandı. Açık P1-1, sunucunun kabul ettiği bozuk bir iç kaydın normal eşitlemeyi ve veli yedeğini birlikte engellemesiydi. Denetim bu zincirin sunucu ve istemci parçalarını ayrı çalıştırmıştı.

| Bulgu | Takip ve kanıt |
|---|---|
| P1-1 · Veri erişilebilirliği | Yeni migration geçersiz profil, taktik, cevap ve harita öğelerini sunucuda reddeder. Geçerli yedeğin uygulanması bozuk güncel kaydın tam ayrıştırılmasına bağlı değildir. Sürüm çakışırsa yerel aile kaydı korunur. Sentetik gerçek Chrome senaryosu velinin yedeği yüklediğini, eski yerel kopyanın kaldığını ve ikinci cihazın eşitlendiğini gösterdi. |
| P2-1, P2-2 ve P2-4 · Üretim kontrolleri | Anonim Auth koruması, SMTP/OTP, bağımsız sahiplik vaka defteri ve pasif aile saklama işinin zamanlaması staging’de doğrulanacak. |
| P2-3 · Geri dönüşte API kapanışı | `supabase/operations/disable_family_api.sql` eski ve yeni aile uçlarını kapatır. Eski ve güncel sentetik şemada tekrar uygulanabilirliği ve verinin korunması doğrulandı. Üretim benzeri staging tatbikatı açık. |
| P3-1 ve P3-2 · Önceki yayımlanmış PWA | `7d6f69a` paketi kendi kilitli bağımlılıklarıyla ve eşitleme kapalı biçimde derlendi. Yeni worker eski sekme kapanınca etkinleşti. Adaydan eski pakete dönüş ve geri dönülen paketin çevrimdışı açılışı profil, ilerleme, cevap, taktik ve skorları korudu. |

Takip koşusunda 12 gerçek Supabase/PostgreSQL ve Chrome sonucu, 757 Vitest ve 33 Playwright testi geçti. Beş cihaza özel Playwright testi atlandı. Üretim derlemesi, tip ve lint kontrolleri geçti. Yerel Supabase yalnız `127.0.0.1` üzerinde sentetik verilerle çalıştı ve test bitince durduruldu.

**Canlı yayın NO-GO.** P1-1 düzeltmesi yerelde kanıtlandı. Kalan kanıt üretim benzeri migration ve geri dönüş provası, gerçek SMTP ve fiziksel cihaz akışı ile yetkili sahiplik doğrulaması. Faz 2B.2 kapsamında kalınır. [Güvenli yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

### 3 Aralık 2026 ayrı Supabase yayın provası

Aday `0d7b300e2233c9ba0ade2ffbf687199e34b52d0e`. Ücretsiz `basket-taktik-2b2-test` projesi ayrı veritabanı, Auth ve anahtarlarla kuruldu. Önizleme paketi sadece test projesinin adresini ve yayınlanabilir anahtarını içeriyor. Önizleme ayrı ve geçici bir HTTPS adresinde. [Aday CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47054031625)

| Prova | Sonuç |
|---|---|
| Migration ve arşiv | Eski API’de sentetik ailenin 2. sürümü ve 1. sürüm yedeği okundu. İlk migration yapay hata ile kesilince eski tablo, API ve veri yerinde kaldı. İki migration tamamlandı ve tekrar uygulandı. Arşivde iki veri parmak izi eşleşti. `pg_jsonschema` 0.3.3 ve özel şema izinleri doğrulandı. Dört eski RPC ve doğrudan tablolara erişim gerçek Data API’de kapalı. |
| Sahiplik ve aktarım | Ham eski kod, bilinmeyen kaynak ve dolu hedef reddedildi. Operatörün sentetik doğrulama vakası doğru boş hedefe 2. sürümü ve yedeği aktardı. Aynı vaka tekrarlanabildi. Yeni vaka ve ikinci hedef için tekrar reddedildi. Veli veriyi ve yedeği okudu. Diğer aile ile uygulama rollerinin operatör işlevine erişimi reddedildi. İlk hedefin doğru veliye ait olduğuna ilişkin bağımsız kanıt operatör sürecine bağlı. |
| Auth ve teslim | Supabase gerçek SMTP bağlantısıyla kodu Ethereal test kutusuna teslim etti. Yanlış kod reddedildi. Kayıt ve tekrar giriş şablonları ile aynı ailenin kurtarılması geçti. Bulut projesi 8 haneli kodla başladı. Adayın formu 6 hane kabul ediyor. Yalnız test projesinin OTP uzunluğu 6 olarak ayarlandı. Yayın sağlayıcısından pilot posta kutusuna teslim ayrıca doğrulanacak. |
| Cihaz ve veri sınırları | Oturumsuz, anonim ve farklı aile üyesi çağrıları sınandı. Yenilenen ve iptal edilen davet reddedildi. İki eşzamanlı denemede bir cihaz bağlandı. İptalden sonra eski oturum aileye erişemedi. Altıncı geçersiz davet isteği uygulama kotasına takıldı. Supabase Auth bağımsız olarak yeni anonim oturum verdi. Eşzamanlı yazıda tek sürüm ilerledi. Geçersiz iç veri reddedildi ve veli yedeği sürüm kontrolüyle geri yüklendi. |
| Saklama ve geri dönüş | Zamanlanmış test işi çalıştı. 31 günlük sentetik yedek silindi. Güncel yedek ve eski arşiv yedeği korundu. Testte günlük takvim `15 2 * * *`. Kapatma betiği iki kez uygulandı. Yetkili eski oturumun aile API’sine erişimi de reddedildi. Yeniden etkinleştirmede yeni erişim açıldı ve eski API kapalı kaldı. Aile sürümü ile yedek kaldı. |
| Ayrı yedekten geri yükleme | Yerel PostgreSQL’de uygulama ve Auth şemalarının mantıksal yedeği ayrı boş veritabanına yüklendi. Yönetilen sahiplik ve varsayılan yetki kayıtları geri yükleme kullanıcısına izin vermediği için sahiplik ve ACL’ler içe aktarılmadan aday migration’larıyla uygulama yetkileri yeniden kuruldu. 3 aile, 3 yedek ve 8 cihaz korundu. Veri parmak izleri, özel şema ve RPC izinleri eşleşti. Ücretsiz bulut planında yönetilen otomatik yedek ve zaman noktasına dönüş denenmedi. [Supabase yedekleri](https://supabase.com/docs/guides/platform/backups) |
| PWA ve regresyon | `7d6f69a` ve `b3ddb2f` paketlerinin her biri güncel adayla yerelde karşılaştırıldı. Onaylı güncelleme, çevrimdışı açılış ve eski pakete dönüş yerel verileri korudu. 12 gerçek yerel Supabase ve Chrome testi, 757 Vitest ve 33 Playwright geçti. Dokunma veya klavyeye özel beş Playwright koşulu karşı platformda atlandı. TypeScript, lint ve derleme başarılı. Vitest, Windows geçici klasör izni nedeniyle ilk seferde başlayamadı ve çalışma alanındaki test klasörüyle tekrar geçti. |
| Telefon önizlemesi | Mobil boyutta Chrome, ayrı HTTPS adresinden sentetik aileye bağlandı. Aile verisi, ağ çevrimdışıyken uygulamanın yerel önbelleğinden açıldı. Sonraki cihaz iptali sunucu erişimini kapattı ve yerel kopyayı korudu. Tarayıcıda test e-postasıyla veli geri girişi geçti. Fiziksel cihaz denemesi açık. |

**Test ortamı kullanıma hazır. Canlı yayın NO-GO.** Fiziksel iOS/Android, canlıda kullanılacak e-posta sağlayıcısı ve OTP ayarı, anonim Auth koruması, gerçek sahiplik vaka süreci ve onaylı canlı yedek geri dönüşü yayın öncesinde tamamlanacak. Canlı Supabase değişikliği, `main` birleştirmesi ve canlı yayın ayrı kullanıcı onayı gerektirir.

## 3 Aralık 2026 · Ana yayın adayı

Aday, mevcut basketbol eğitimine Platform Admin, münferit oyuncu, basketbol okulu, cihaz ve veli davetleri ile gelişim raporlarını ekler. Akademi raporu 315 dersi ve 52 oynanabilir senaryoyu, taktik dosyaları 80 animasyonu doğruladı. Tarayıcı regresyonu IQ Merkezi, Taktik Laboratuvarı, maç ve çevrimdışı ders akışlarını çalıştırdı.

| Kontrol | Sonuç |
|---|---|
| Yerel regresyon | 763 Vitest ve 33 Playwright geçti. Beş koşul karşı cihaz profilinde atlandı. Tip denetimi, lint ve derleme başarılı. Uygulama bağımlılıklarında kayıtlı güvenlik bulgusu çıkmadı. |
| Gerçek servis ve tarayıcı | 12 aile ve 7 platform kontrolü geçti. Yetkisiz alan erişimi, cihaz iptali, davet, çevrimdışı oyuncu ilerlemesi ve arşiv aktarımı sentetik verilerle denendi. Platform kapatması eski oturumları reddetti. Yeniden etkinleştirmede erişim ve önceki ilerleme korundu. |
| Ayrı HTTPS test projesi | Yönetici, okul ve veli altı haneli SMTP koduyla açıldı. Okul kendi oyuncusunu, veli çocuğunun ilerlemesini gördü. Veli yönetici paneline giremedi. Üretim paketi yalnız üretim projesine göre derlendi ve sentetik kimlik bilgilerini içermedi. |
| Geri dönüş | `7d6f69a` paketinden onaylı PWA güncellemesi ve geri dönüş sentetik cihaz verisini korudu. `local_only` paketi sunucu bağlantı ayarlarını içermiyor. Canlı bakımda iki kapatma betiği ile eski RPC erişimi de kapalı tutulur. |
| Üretim ön incelemesi | 366 eski aile ve 167 yedek sayıldı. Dört eski RPC erişilebilir. Anonim giriş kapalı, e-posta onayı açık, OTP 8 haneli. Özel SMTP ve ücretsiz planda yönetilen yedek yok. Aday şemaları mevcut değil. |

Özel üretim onayından sonra yedeğin geri yüklemesi, dört migration, arşiv karşılaştırması, gerçek posta teslimi ve ilk doğrulanmış yönetici kontrolü tamamlanır. Arşiv aktarımı yalnız kanıtlı sahiplik vakasıyla yapılır. Fiziksel telefon denemesi açık. `main` ve Pages için koşullu yayın onayı verilmiştir. [Güvenli yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)
