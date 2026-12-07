# Sürüm Notları

Kullanıcıya yansıyan değişiklikler önce yayımlanmamış bölümde tutulur. Yayın doğrulanınca tarih ve Git referansıyla yeni sürüm bölümüne alınır. Teknik oturum ve test kayıtları [geliştirme durumu](docs/DEVELOPMENT_STATUS.md) belgesindedir.

## Yayımlanmamış

- Aydınlatma geçişinde eski bağlı cihaz güncellenene kadar en çok 24 saat temel ilerlemeyi eşitleyebilir. Yeni paket eski sunucuda temel hesap ve eşitleme akışını korur. Migration tekrar çalıştırıldığında geçiş süresi uzamaz.
- Okul yöneticisinin kullanım verisi silme işlemi erişimi olan kayıt dönemiyle sınırlı. Yetişkin aydınlatma ekranında aynı durum isteği tekrarlanmaz.
- Veli davetinin e-postaya yapıştırılabilen paylaşım metninde bağlantı üstte, tek başına kopyalanabilen kod bir alt satırda yer alıyor.
- Ayarlar ve Platform'da iki dilli kişisel veri aydınlatma taslağı. Kayıt sırasında sürümlü okuma ve veli/okul beyanı.
- Veli ve okul oyuncu sayfasında çocuk başına isteğe bağlı kullanım izni, geri alma ve kullanım verisini silme. Yöneticiye kapsamlı kullanım tablosu ve silme talepleri.
- Bağlı veli ve Platform Admin için kişisel veri JSON dosyası. Veli talepli, yönetici onaylı tam silme.
- Ana sayfa, film ve maç özetleri dahil etkin süre kaydı. İsteğe bağlı kullanım istatistiği ve kimliksiz toplam anahtarı başlangıçta kapalı.

- Film listesi sıkılaştı: her film tek satırlık kart, fragman ve "İzledim" düğmeleri sağda; ekranda aynı anda daha çok film görünür.
- Davet paylaşımında ve "Bağlantıyı ve kodu kopyala"da davet kodu da metne yazılır; ana ekran uygulamasında kodun nereye yapıştırılacağı anlatılır.
- Basketbol filmlerinde izlenen filmler işaretlenebilir; her profil kendi listesini tutar (ilerleme çubuğu, "İzlenecek" ve "İzlediklerim" süzgeçleri). İşaretler cihazlar arası eşitlemeye ve Platform oyuncusuna gider.
- Oyuncu hesabına girişte "Tür" yanlış seçilse de davet kodu çalışır; uygulama kodun türünü kendisi dener.
- Maça Hazırlan ve Kişisel Çalışma artık yalnız açılıp bakılan üst seviye derse göre zorlaşmaz: seviye, seviye testine ya da son bitirilen derse göre seçilir. Sorular yalnız bitirilen derslerden ya da o planda az önce anlatılan dersten gelir.
- Maç Özetleri sayfası canlandı: üstten NBA, EuroLeague ya da Süper Lig seçilir; o ligin son maç özetleri resmî kanallardan kendiliğinden gelir ve videoya dokununca sayfada oynar (YouTube gizlilik kipi). Liste yarım saatte bir yenilenir.
- Yetenek Kartında sağ turnike, sol turnike ve yakın şut ayrı beceriler oldu; adam geçme eklendi. Üçü için yeni animasyonlu antrenman var. Eski turnike puanları "Sağ turnike" olarak görünür.
- Cihaz Platform oyuncusuna bağlanırken o cihazda daha önce kullanılan profilin dersleri, quiz cevapları, oyun rekorları ve antrenmanları oyuncuya aktarılabilir. Yerel profil silinmez; yetenek puanları aktarılmaz.

## 5 Aralık 2026 — `876f79b` (canlı)

Canlı veritabanına üç migration uygulandı (`20261204000100`, `20261204000200`, `20261205000100`); Platform Akademi etkinliği, uzman inceleme ve Yetenek Kartı panelleri çalışır.

- Ana sayfaya "Maç Özetleri": NBA, EuroLeague ve Türkiye Sigorta Basketbol Süper Ligi özetlerini resmî sayfalarda yeni sekmede açar; izlerken taktik görevleri önerir.
- Yetenek puanlarını artık çocuk değil, yetkili yetişkin girer: platform yöneticisi, oyuncunun basketbol okulu (yönetici, koç) ya da okula kayıtlı olmayan oyuncunun velisi. Puanlama Platform'daki oyuncu sayfasındaki "Yetenek Kartı" panelinden yapılır; okul oyuncusunun velisi kartı görüntüler ve takip eder. Çocuk kartını ve antrenmanını uygulamada görür; yeni puanlar cihaza kendiliğinden gelir.
- Davetler kodla birlikte paylaşılabilir bağlantı olarak verilir; bağlantıyı açan kişinin kodu hazır gelir.

## 5 Aralık 2026 — `b4abcc1` (canlı)

Aşağıdaki değişiklikler canlıya çıktı. Platform'daki Akademi etkinliği ve uzman inceleme panelleri veritabanı güncellemesini bekliyor.

- Antrenman: her beceri için animasyonlu saha çalışması. Çocuk animasyonu izler, sahada tekrarlarını sayar; her 3 çalışmada becerisinin yanında ayrı ⚡+1 antrenman bonusu, kutlama animasyonu, haftalık hedef halkası ve rozetler kazanır. Gerçek puanı veli veya koç verir.

- Yetenek Kartı: veli kilidiyle açılan değerlendirmede 5 grupta 20 beceri 1–99 arası, yaşa göre puanlanır. Kart genel puanı, grup puanlarını, önceki değerlendirmeye göre değişimi ve geçmişi gösterir. Seçilen ya da en düşük becerilerden saha çalışmaları, Oyun Salonu oyunları, akademi dersleri ve IQ Merkezi bağlantılarıyla gelişim planı çıkar.

- Oyunlar bölümü Oyun Salonu oldu: Taktik, Beceri, Arcade, Sokak ve İki kişilik kategorileri, arama, favoriler, son oynananlar, öneriler ve rekorlar. 21 yeni oyun eklendi; eski mini oyunlar ve rekorları korunuyor. Oyunlar duraklatılabilir, klavye ve dokunmayla oynanır, sonuçlar XP ve başarı olarak kaydedilir. [Faz 3](docs/RELEASE_PHASE_3.md)
- Sen Savun seviye, canlı oran, yıldız ve oyun XP'si gösterir.

- Platform yöneticisi münferit oyuncu ve basketbol okulu kaydı açabilir. Okul yöneticisi kendi öğrencilerinin kayıt davetlerini ve veli takip kodlarını yönetebilir.
- Oyuncu e-posta kullanmadan davetle etkinleşebilir ve cihaz eşleştirmesiyle gelişimine devam eder. Veli paneli bağlı oyuncunun ders, quiz, oyun, maç, taktik ve aktif kullanım raporlarını gösterir.

- Sunucudaki aile kaydı okunamadığında veli geçerli bir aile yedeğini geri yükleyebilir. Geçersiz kayıt yapısıyla gelen eşitleme yazımları reddedilir.

- Veliler e-posta koduyla aile oluşturabilir veya ailesine geri dönebilir. Çocuk cihazları kısa süreli davetle bağlanır. Veli, bağlı cihazları ve günlük aile yedeklerini yönetebilir.
- Cihaz bağlantısı kapatıldığında yerel kayıtlar kullanılmaya devam eder. Başka bir aileye geçilirken önceki kayıtlar Ayarlar’da ayrı bir geçiş yedeğinde saklanır.
- Aile eşitlemesi yeni sunucu üyeliğine ve sürüm denetimine dayanır. Eski kalıcı kod bağlantıları yeni davet akışına yönlendirilir.

- Rookie, Rising Star ve All-Star akademilerinde etkileşimli dersler, kısa maç senaryoları, gelişim ve tekrar ekranları.
- Hücum ve savunma perspektifleri, Taktik Laboratuvarı ve genişletilmiş Basketball IQ Merkezi.
- Yarım saha maç prototipinde üç görünüm, dokunmatik ve klavye kontrolleri, maç istatistikleri ve sanal koç.
- Arayüz, ders, taktik ve quiz akışlarında Türkçe/İngilizce dil seçimi.
- Önceki sürüm verileri açılışta korunur. Tüm kaydedilmiş profiller için kişisel yedek ve onaylı geri yükleme eklendi. Taktik paylaşımında ad, açıklama ve notlar yerine genel başlıkla saha çizimi kullanılır.
- Ders ve IQ seçenekleri karışık görünür. Beceri geri bildirimi aynı sorunun tekrarlarını, ipuçlarını ve ilk denemeyi izler. FIBA 2026 kural düzeltmeleri ve 42 ders alıştırması eklendi.
- İlk açılış hafifletildi. Ekranlar gerektiğinde yüklenir, PWA bekleyen güncellemeyi gösterir. Saha soruları ve editör için klavye ve dokunma seçenekleri, retro maçta top ve oyuncu işareti iyileştirildi.

## 2026-11-30 — GitHub Pages (`7d6f69a`)

- Filmler ekranına basketbol filmleri, yaş etiketleri ve fragman bağlantıları eklendi.
