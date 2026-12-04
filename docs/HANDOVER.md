# Devir Kaydı

## 4 Aralık 2026 · Codex · Faz 2C

- **Aday** `codex/faz-2c-akademi`. Canlı taban `4fda491`, önceki Claude dalı `85e968c`. 537 ders, 110 özgün taktik ve mevcut maç motorunda 74 senaryo. Önceki ders kimlikleri ve ilerleme biçimi korunuyor.
- **Yeni akışlar** Akademi ünite görünümü, Film Room, Maça Hazırlan, Kişisel Antrenman, Seviye Önerisi, ders içi sözlük, antrenör incelemesi ve Platform çalışma sayıları. [Teslim](RELEASE_PHASE_2C.md)
- **Kanıt** Yerelde 934 Vitest, 41 Playwright, 12 aile ve 9 Platform testi geçti. Beş Playwright koşulu karşı cihaz profilinde atlandı. Yerel Chrome’da güncelleme ve önceki PWA’ya dönüşle v1/v2 kayıtları korundu.
- **Sıradaki** Canlı yayın için adayın fiziksel telefon kontrolünü ve ayrı kullanıcı onayını kaydet. Üretim geçişi iki yeni migration gerektirir. İlk gerçek inceleyici yetkisi ve dersin antrenör onayı ayrı kayıtlardır. [Yayın işlemleri](RELEASE_PHASE_2C.md#main-yayını-için)

## 4 Aralık 2026 · Codex · Canlı yayın

- **Yayın** `4fda491` güvenli biçimde `7d6f69a` üzerinden `main` dalına ilerletildi. Pages dağıtımı ve canlı paketin açılışı doğrulandı. [Canlı uygulama](https://caniskeceli-svg.github.io/basketball-coaching/) · [Dağıtım](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47321613645)
- **Canlı veri** Dört migration tek işlemde uygulandı. Özel arşivde 366 eşitleme kaydı ve 168 günlük yedek, ayrı veritabanında geri yüklenen şifreli kopyayla içerik düzeyinde eşleşti. Eski dört RPC kaldırıldı. Canlı Data API eski okuma isteğini ve özel arşiv erişimini reddetti.
- **Kimlik ve panel** Onaylanan doğrulanmış hesap tek Platform Admin olarak etkinleştirildi. E-posta onayı açık ve davetli cihaz girişinde anonim oturum açık. Yetkisiz yönetici çağrısı reddedildi. Mevcut doğrulanmış oturumla canlı backend üzerinde genel bakış, münferit oyuncu ve okul oluşturma formları ve veli ekranı açıldı. Canlıya sentetik hesap veya kayıt eklenmedi. [Platform Admin](https://caniskeceli-svg.github.io/basketball-coaching/#/platform/admin)
- **Kanıt** Son adayın GitHub koşusunda 763 birim testi ve 35 tarayıcı testi geçti. Beş tarayıcı koşulu karşı cihaz profilinde atlandı. Önceki ayrı projede kayıt ve veli raporu uçtan uca geçti. Kullanıcı fiziksel telefonda internetsiz ders açılışını ve yenilemeyi doğruladı. Gerçek Pages adresinde eski sekme kapatılıp açıldığında yeni paket ve geçiş duyurusu yüklendi. [Aday kontrolleri](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47320558665)
- **Eski aileler** Geçiş duyurusu eski aile bağlantısında ve Ayarlar’da eski kaydı olan cihazlarda gösterilir. Yerel kayıtlar cihazda kullanılabilir. Yalnız bulut geçmişi bağımsız sahiplik doğrulanınca yeni aileye aktarılır. Açılmış aktarım vakası yok. [Güvenli aktarım ve geri dönüş](SECURITY_AND_PRIVACY.md#eski-ailelerin-aktarımı)
- **Sıradaki** Yalnız gerçek kayıt ve davetlerle ilk kullanımı izle. Kritik sorunda aile ve platform API’lerini kapat, Pages’i `local_only` girdisiyle yayınla ve özel arşivleri koru. Geçici telefon test bağlantıları artık erişilemiyor. Ücretsiz sentetik Supabase projesi ve test girişleri duraklatıldı.

## 4 Aralık 2026 · Codex · Telefonda ilk çevrimdışı açılış

- **Sorun** `a368387` adayında çevrimiçi ilk giriş çalıştı. Telefonda bağlantı kesilince ders açılmadı. Aynı HTTPS önizlemesinde etkin servis çalışanı ilk sekmeyi henüz denetlemiyordu. İlk çevrimdışı dokunuş başarısız oldu, yenilenen sekmede ders açıldı.
- **Düzeltme** Önbellek kurulumu bitince servis çalışanı ilk sekmenin isteklerini de karşılar. Hazır bildirimi denetim başladıktan sonra görünür. Bekleyen sürümün etkinleşmesi için güncelleme düğmesi korunur.
- **Doğrulama** Aynı HTTPS önizlemesinde temiz mobil Chrome profili, ilk sekmede internetsiz dersi açıp yeniledi. Önceki paketten güncellenen sentetik profil korundu ve internetsiz açıldı. `7d6f69a` ile yerel PWA güncellemesi, geri dönüş ve veri koruması geçti. Kullanıcı fiziksel telefonda uçak modunda ders açılışını ve sayfa yenilemeyi doğruladı. [Düzeltme CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47297852404)
- **Geçiş öncesi** Güncel şifreli kopya 366 eşitleme kaydı ve 168 günlük yedekle ayrı veritabanına geri yüklendi. İlk doğrulamadaki 167 yedeğin tamamı yeni kopyada aynı içerikle duruyor. Kullanıcı arşivi, eski eşitlemenin kapatılmasını, ilk yönetici yetkisini ve Pages yayınını onayladı. Eski bağlantı ve cihaz uyarıları, yedekleme ve kanıtlı bulut geçmişi aktarımını Türkçe ve İngilizce anlatır.

## 4 Aralık 2026 · Codex · Canlı giriş ve yedek doğrulaması

- **Aday** `a368387` ve geliştirme dalı `claude/basket-taktik-app-kme8nv`. Canlı Pages `7d6f69a`. [Adayın CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47125465828)
- **Yedek** Üretimden alınan şifreli kopya Windows'ta yalıtılmış veritabanına geri yüklendi. 366 aile, 167 yedek ve içerik özetleri kaynakla eşleşti. Geri yükleme kopyasında eski dört RPC'nin istemci izinleri kapalıydı. Geçici veritabanı durduruldu. Üretim bakımında son yazıları kapsayan yedek alınır.
- **Canlı e-posta girişi** İlk yönetici için onaylanan hesap yeni kodla giriş yaptı. Salt okunur sunucu kontrolü doğrulanmış e-postayı ve kod gönderiminden sonra açılan oturumu gösterdi. Panelin `platform_context` işlevi ve yönetici tablosu henüz kurulmadığı için giriş sonrasında genel kod uyarısı gösterildi.
- **Kalan** Kullanıcının fiziksel telefon denemesi bekleniyor. Ardından onay koşullarıyla canlı geçiş, doğrulanmış hesaba ilk yönetici yetkisi ve Pages yayını yapılacak. Eski aile koduyla eşitleme kapanır. Yalnız sunucudaki gelişim geçmişi, bağımsız sahiplik doğrulamasından sonra aktarılır. [Yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 3 Aralık 2026 · Codex · Canlı e-posta uyumu

- **Başlangıç** `c157ae7` ve geliştirme dalı `claude/basket-taktik-app-kme8nv`. Canlı Pages commit’i `7d6f69a`.
- **Canlı e-posta** Kullanıcı Brevo göndericisini doğruladı ve canlı SMTP’yi kaydetti. Kayıt ve tekrar giriş şablonları doğrulama kodu gönderiyor. İlk yöneticiye özel kodun e-posta sağlayıcısında teslimi görüldü. Yönetici oturumu ayrı doğrulanacak.
- **Düzeltme ve prova** Aile giriş ekranı mevcut sekiz haneli üretim kodunu ve altı haneli test kodunu kabul eder. Gerçek sekiz haneli Auth koduyla 12 sentetik aile sunucu ve Chrome testi geçti. Tip denetimi, lint ve 763 Vitest başarılı. Telefon önizlemesi ayrı test projesine bağlı güncel paketi sunuyor.
- **Kalan yayın koşulları** Canlı aile yedeğini ayrı yerel veritabanında doğrula. İlk yöneticinin doğrulanmış kimliğini ve fiziksel telefon sonucunu kaydet. Eski eşitleme kapanınca yalnız sunucuda kalan gelişim geçmişi bağımsız sahiplik kontrolünden sonra yeni aileye aktarılır. [Yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 3 Aralık 2026 · Codex · Ana yayın hazırlığı

- **Git** Başlangıç `0d7b300` ve geliştirme dalı `claude/basket-taktik-app-kme8nv`. Canlıda `7d6f69a` ve bu commit adayın atası. [Mevcut Pages yayını](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46509324004)
- **Aday doğrulaması** Tip denetimi, lint ve derleme başarılı. 763 Vitest, 33 Playwright, 12 aile servisi ve 7 platform servisi/tarayıcı testi geçti. Beş Playwright koşulu klavye ve dokunma ayrımı nedeniyle karşı profilde atlandı. 315 ders, 80 taktik ve 52 senaryo doğrulandı. Önceki PWA’dan güncelleme, çevrimdışı açılış ve geri dönüş sentetik yerel veriyi korudu.
- **Ayrı Supabase** Adayın HTTPS paketinde altı haneli test e-postasıyla yönetici, okul ve veli girişi geçti. Okul kapsamı, mobil veli gelişim raporu ve velinin yönetici ekranına erişiminin reddi doğrulandı. Üretim paketinde test hesabı, parolası ve test Supabase adresi bulunmadı.
- **Canlı ön inceleme** Salt okunur denetimde 366 eski aile kaydı, 167 yedek, açık dört eski RPC, sekiz haneli OTP ve kapalı anonim giriş bulundu. Özel SMTP ve yönetilen yedek yok. Aile ve platform şemaları henüz uygulanmamış.
- **Yayın kapısı** Canlı Supabase için özel onay, saklı yedek ve geri yükleme kontrolü, altı haneli canlı e-posta teslimi, ilk yönetici ve fiziksel telefon doğrulaması bekliyor. Kullanıcı bu oturumda koşullar sağlandığında `main` ve Pages yayınına onay verdi. Sorunda iki API kapatma betiği ve `local_only` Pages paketi hazır. [Yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 3 Aralık 2026 · Codex · Platform yönetimi test teslimi

- **Başlangıç** `0d7b300`, `claude/basket-taktik-app-kme8nv`. Platform uygulaması ve migration’lar çalışma ağacında. Uzak dalın bu başlangıçtaki [CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47054031625) başarılı.
- **Teslim** Platform Admin, münferit oyuncu, okul yöneticisi, kayıt ve cihaz daveti, çoklu veli, erişim iptali ve gelişim raporları. Ayrı sentetik Supabase projesine yalnız `platform` migration’ları uygulandı. Test parolası girişi sadece bu derlemenin `VITE_PLATFORM_TEST_LOGIN` ayarında etkin.
- **Doğrulama** Gerçek Auth ve PostgREST ile iki okul, okul değişimi, yedek cihaz, birden fazla veli, gerçek ders ilerlemesi ve salt okunur takip. Yerel Chrome testinde çevrimdışı ders daha sonra sunucuya ulaştı. HTTPS önizlemesinde yönetici, okul yöneticisi ve mobil boyutta veli raporu açıldı. [Test kapsamı](TEST_STRATEGY.md)
- **Sıradaki** Kullanıcının masaüstü ve fiziksel telefon denemesini kaydet. Eski bir yerel profili kalıcı hesaba bağlamak gerekirse sahipliği ve kapsamı doğrula. Koç ve yardımcı koç ekranları mevcut yol haritasında. Canlı yayın, veri geçişi ve `main` için ayrı onay gerekir.

## 3 Aralık 2026 · Codex · Yönetici paneli ve kayıt önceliği

- **Başlangıç** `0d7b300`, `claude/basket-taktik-app-kme8nv`.
- **Ürün kararı** Önce platform yöneticisi paneli, münferit oyuncu kaydı ve aile takibi. Aynı oyuncu hesabı modeliyle basketbol okulu kaydı, okulun tek kullanımlık oyuncu daveti, ayrı aile takibi ve yöneticiye okul bazında öğrenci sayısı. [Ürün önceliği](BACKLOG.md#ürün-önceliği--yönetici-paneli-ve-oyuncu-kaydı)
- **Doğrulanan mevcut kapsam** Faz 2B.2 daveti çocuğun cihazını veli tarafından açılmış aileye bağlar. Yerel ders, cevap ve oyun kayıtları var. Oyuncu ve okul hesabı, yönetici paneli, aileye özel takip ekranı ve aktif süre ölçümü açık. Ayrı test projesinin aile eşitlemesi provası tamamlandı. Canlı aile eşitlemesi için ayrı yayın onayı bekliyor.

## 3 Aralık 2026 · Codex · Faz 2B.2 yayın provası

- **Başlangıç** `0d7b300e2233c9ba0ade2ffbf687199e34b52d0e`, `claude/basket-taktik-app-kme8nv`. Yerel repo `C:/basket-taktik/basketball-coaching`. [Aday CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47054031625)
- **Kapsam** Kullanıcı ayrı test projesini ve telefon önizlemesini onayladı. Ücretsiz `basket-taktik-2b2-test` projesinde sentetik kayıtlar, Ethereal test e-postası ve günlük saklama işi kullanıldı. Ürün kodu aynı adayda. Güncel değişiklikler prova ve backlog belgelerinde yerel çalışma ağacında.
- **Doğrulama** Her iki migration ve tekrar, arşiv ve sahiplik vakası, etkin veli ve anonim cihaz, erişim iptali, sürümlü yedek, günlük temizlik ve güvenli geri dönüş kanıtlandı. Yerel PostgreSQL yedeği bağımsız veritabanına geri yüklendi. İki eski paketle PWA geçişi ve geri dönüş sınandı. HTTPS önizlemesi mobil boyutta Chrome ile eşleştirme, çevrimdışı açılış, cihaz iptali ve arayüzden veli OTP girişini geçti. [Prova sonuçları](RELEASE_PHASE_2B_2.md#3-aralık-2026-ayrı-supabase-yayın-provası)
- **Sıradaki** Fiziksel cihaz kontrolünü kaydet. Canlı yayın için sağlayıcı SMTP teslimi, altı haneli OTP ve anonim giriş korumasını onayla. Gerçek sahiplik vakası süreci, saklama politikası, canlı yedek ve açık yayın onayı bekliyor. **Canlı yayın NO-GO.**

## 3 Aralık 2026 · Codex · Faz 2B.2 denetim takibi

- **Repo** `basketball-coaching`. Yerel klasör `C:/basket-taktik/basketball-coaching`.
- **Dal** `claude/basket-taktik-app-kme8nv`. Başlangıç ve Claude Code denetim tabanı `8fc1647`. Uzak `main` `7d6f69a`. [Denetlenen adayın CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46896855217)
- **Değişiklikler** P1-1 aile içi veri doğrulaması ve sürümlü veli yedeği kurtarması. Önceki yayımlanmış PWA paketiyle geçiş ve çevrimdışı geri dönüş. Eski ve yeni aile API’leri için veri silmeyen kapatma betiği.
- **Doğrulama** 12 gerçek yerel Supabase/PostgreSQL ve Chrome sonucu, 757 Vitest, 33 Playwright geçti. Beş cihaza özel atlama. TypeScript, lint ve derleme başarılı. [Denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)
- **Kalan işler** Düzeltmenin bağımsız incelemesi, staging Auth/SMTP, eski sahiplik kayıt süreci, staging geri dönüşü, fiziksel cihaz ve onay. Canlı yayın **NO-GO**.

## Sıradaki doğrulama

1. Güncel feature dalını ve GitHub Actions koşusunu doğrula. Önce `PROJECT_RULES.md`, bu devir kaydı, [teslim raporu](RELEASE_PHASE_2B_2.md), [güvenlik belgesi](SECURITY_AND_PRIVACY.md) ve [test stratejisini](TEST_STRATEGY.md) incele.
2. Yeni yazım doğrulamasını, bozuk veriden veli yedeğiyle kurtarmayı ve sürüm çakışmasını bağımsız denetle. `8fc1647` denetimini bu düzeltmenin kanıtıyla karıştırma.
3. Kullanıcı staging’e izin verdiğinde migration, Auth/SMTP, sahiplik vaka kaydı ve kapatma betiğini üretim benzeri sentetik ortamda doğrula. Sıradaki bulguları şiddet ve dosya konumuyla yaz.
4. 315 ders, 80 taktik, 52 senaryo, 19 IQ modu ve yerel/çevrimdışı davranış kontrol listesidir. Faz 2C ayrı karar bekler. Canlı şema, gerçek aile verisi, `main` birleştirmesi ve Pages yayını ayrı onay ister.
