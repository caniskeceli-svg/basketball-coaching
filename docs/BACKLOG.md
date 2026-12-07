# Backlog

P0 güvenli yayın veya pilot önkoşulu. P1 yüksek ürün, öğrenme veya teknik etki. P2 iyileştirme. Tamamlanmış işlerin geçmişi [Geliştirme Durumu](DEVELOPMENT_STATUS.md) belgesindedir.

## Ürün önceliği — Yönetici paneli ve oyuncu kaydı

- [x] Platform yöneticisi panelinden münferit oyuncu ve anlaşmalı basketbol okulu kaydı aç. Okul başına kayıtlı öğrenci sayısını ve öğrenci listesini göster.
- [x] Münferit oyuncuyu okul seçmeden kaydet. Platform yöneticisi o oyuncunun ailesine iletmek için takip daveti oluşturabilsin.
- [x] Okul yöneticisi tek kullanımlık oyuncu daveti oluşturabilsin. Daveti kullanan oyuncu okulun listesine ve kayıt sayısına eklensin. Okul yöneticisi kendi oyuncusunun ailesine ayrı takip daveti oluşturabilsin.
- [x] Aile kendi çocuğunun tamamladığı dersleri, quiz sonuçlarını, oyun ve maç istatistiklerini, aktif kullanım süresini ve uygulama içi gelişimini görüntüleyebilsin.
- [x] Aile erişimini salt okunur ve bağlı oyuncuyla sınırlı tut. Okul yetkisini kendi öğrenci listesiyle sınırla. Aynı oyuncu daveti iki kayıt açamasın. Münferit kayıt ve aile takibini gerçek Auth ile uçtan uca doğrula.
- [x] Kullanıcının fiziksel telefon çevrimdışı denemesini ve doğrulanmış canlı yönetici hesabının masaüstü kontrolünü kaydet. [Yayın kaydı](HANDOVER.md#4-aralık-2026--codex--canlı-yayın)
- [ ] Eski bir yerel profili ana oyuncu hesabına bağlama veya taşıma talebi gelirse sahipliği ve aktarım kapsamını doğrula.

## P0 — Güvenli yayın öncesi

- [x] Üyelik ve tek kullanımlık daveti, iptali, oran sınırını, iki aile arası erişimi ve eski şema geçişini yalıtılmış sentetik Supabase’de doğrula. [Faz 2B.2 teslimi](RELEASE_PHASE_2B_2.md)
- [x] Claude Code bağımsız incelemesi. Denetlenen `8fc1647` için P0 bulunmadı ve yayın kararı NO-GO. P1-1 ve kalan doğrulamalar teslim raporunda. [Denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)
- [x] Ayrı Supabase test projesinde iki migration, gerçek şema yetkileri, sentetik SMTP/OTP, anonim cihaz erişimi, günlük saklama ve geri dönüş provası. [Prova sonuçları](RELEASE_PHASE_2B_2.md#3-aralık-2026-ayrı-supabase-yayın-provası)
- [x] Canlı sekiz haneli e-posta doğrulamasını, cihaz giriş kotasını ve ayrı veritabanına geri yüklemeyi doğrula. [Yayın kaydı](HANDOVER.md#4-aralık-2026--codex--canlı-yayın)
- [x] Onayla canlı Supabase geçişini uygula. İlk Platform Admin kimliğini doğrula ve eski kayıtları özel arşivde koru. [Geçiş](SECURITY_AND_PRIVACY.md#eski-ailelerin-aktarımı)
- [x] Kullanıcının fiziksel telefonunda yeni paketin açılışını, internetsiz dersi ve internetsiz sayfa yenilemeyi doğrula. [Yayın kaydı](HANDOVER.md#4-aralık-2026--codex--canlı-yayın)

## P1 — Faz 2B.1 sonrası takip

- [x] Faz 2B.2 denetimi P1-1. Bozuk aile kayıtlarını sunucuda reddet. Önceden bozulmuş kayıtta veli yedeğine erişim, sürümlü geri yükleme ve yerel emniyet kopyasını doğrula. [Denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)
- [ ] Aynı anda iki sekmede yapılan yazımlar için geçişi koruyan tek işlemli depolama tasarla. Mevcut v1/v2 ve yedekleri dikkate al. İki sekmeden profil, cevap, skor ve silme yazımında çakışmayı tarayıcıda doğrula.
- [ ] Ünite ve taktik kimliği düzeyinde talep üzerine yükleme için küçük bir arama metadata dosyası ve içerik çözümleyicisi dene. Eski ders/blok kimlikleri ve çevrimdışı rotalar için bütçe belirle. [Mimari](ARCHITECTURE.md)
- [ ] Tüm senaryolarda ana hedef ve her alternatif için gerçek oyuncu gözlemi. Birden çok rolün aynı hedefi ne kadar öğrettiğini ve sanal koçun yaşa uygunluğunu kaydet.
- [ ] iOS ve Android’de kurulum, yatay/dikey görünüm, ses, joystick ve pası kapsayan cihaz denemelerini genişlet. Gözetimli çocuk akışını ve antrenör/hakemle kural doğrulamasını kaydet. [Manuel kontrol](RELEASE_PHASE_2B_1.md)
- [ ] Depo ve eski kopyalarda kişisel referans geçmişi için görünürlük ve dağıtım kararı al. [Gizlilik](SECURITY_AND_PRIVACY.md)

## Faz 2C — Yayın adayı ve izleme

- [x] All-Star’ı 117 derse çıkar. İki ileri akademiye 105’er ders, 30 özgün taktik ve 22 oynanabilir senaryo ekle.
- [x] Film Room, Maça Hazırlan, Kişisel Antrenman, Seviye Önerisi ve etkileşimli sözlüğü ortak ilerleme kaydıyla bağla.
- [x] Ders sürümüne bağlı, yetkili antrenörce kullanılabilen inceleme akışını ve Platform raporlarına yeni çalışma sayılarını ekle.
- [x] `4f315d8` adayını GitHub Actions ile doğrula. Önceki `4fda491` Pages paketinin arşiv özetini ve canlı varlıklarla eşleşmesini kontrol et. Faz 2C migration ön koşullarını canlı veritabanında salt okunur doğrula. [Devir kaydı](HANDOVER.md)
- [ ] İlk antrenörün kimliğini üretimden önce doğrula ve öncelikli Pro/Elite derslerini bağımsız olarak incelet. Kural, senaryo ve gerçek saha aktarımı üzerine bulguları ders sürümüyle kaydet.
- [ ] Yayın yeniden başlatıldığında geçici, eşitlemesiz HTTPS provasında fiziksel telefon testini tamamla. Pro/Elite, Maça Hazırlan, Film Room, yatay senaryo, PWA güncellemesi ve çevrimdışı ders yenilemesini doğrula. Mobil Chrome emülasyonu ayrı kanıt. [Yayın kontrolü](RELEASE_PHASE_2C.md)
- [ ] Güncel şifreli üretim yedeğini al ve yalıtılmış geri yükleme ile doğrula. Yayın kapıları tamamlandığında yalnız iki onaylı Akademi migration'ını sırayla uygula, arşiv ve ilerlemeyi koru, rol/eşitleme kontrolü yap ve Faz 2C adayını Pages'te doğrula. Yayın kullanıcı kararıyla beklemede. [Devir kaydı](HANDOVER.md)

## Faz 3 — Game Center

- [x] 3A · Ortak Game SDK ve Oyun Salonu; eski oyunlar, kimlikler ve rekorlar korundu. [Faz 3 teslimi](RELEASE_PHASE_3.md)
- [x] 3B · Jam Arena, Street Battle, Crazy Basketball, Retro Hoops (hoops88 MIT), Basket Pinball, Basketball Pong, Boss Battle. lonski67/hoops kodu ve varlıkları kullanılmadı.
- [x] 3C · 8 taktik ve 6 beceri oyunu; Sen Savun seviye, canlı oran ve XP ile iyileştirildi. Toplam 31 ayrı oyun.
- [ ] 3C takip · Eski şut, pas, slalom, top sürme ve smaç oyunları salon kabuğuna (duraklatma, aktif süre, XP, olay) bağlandı; iç mekaniklerine zorluk seçimi ve yeni geri bildirim eklenmedi.
- [x] 3D · Tekrar güvenli XP ve eşitleme, Platform kapsamı (sentetik native Supabase), klavye/dokunma, dikey/yatay, çevrimdışı açılış ve her yeni oyun için başlangıçtan bitişe bot testleri.
- [ ] 3D takip · Fiziksel iOS/Android provası: dokunma tuşları, yatay düzen, ses, uzun oyun performansı. Oyun içi tuval metinlerinin İngilizcesi. PWA güncelleme bildiriminin yeni paketle provası.
- [ ] Faz 3 yayın kararı: kullanıcı onayı, Faz 2C üretim yedeği ve migration'larıyla birlikte değerlendirilir.

## Yetenek Kartı

- [x] Veli kilidiyle yerel değerlendirme, 20 beceri, tarihli geçmiş, odak hedefleri ve gelişim planı (`claude/yetenek-karti`). [Karar](DECISIONS.md#2026-12-05--yetenek-kartı-kayıtları-ve-veli-kilidi)
- [x] Animasyonlu antrenman (20 beceri), ⚡ antrenman bonusu, haftalık hedef ve rozetler. [Karar](DECISIONS.md#2026-12-05--animasyonlu-antrenman-ve--bonusu)
- [ ] Animasyonların gerçek antrenör incelemesi; çocukla kullanılabilirlik denemesi (tekrar sayıları, süre).
- [x] Değerlendirme Platform'dan sunucu yetkisiyle: yönetici, okul personeli, münferit oyuncunun velisi; okul oyuncusunun velisi salt okunur; veli panelinde kart ve geçmiş. [Karar](DECISIONS.md#2026-12-05--yetenek-puanını-yetkili-hesaplar-verir)
- [x] Canlı veritabanına üç migration uygulandı ve doğrulandı (`876f79b`).
- [ ] Koç notu, takım görünümü ve gelişim grafiği.
- [ ] Yaş grubuna göre puan rehberi ve gözlem ölçütleri; gerçek antrenör incelemesi.
- [ ] Görünürlük ayarı: çocuğa rakam yerine yalnız gelişim gösterme seçeneği.

## Faz 4 — Maç motoru

- [ ] 4'e 4 ve 5'e 5. 4-out 1-in, 5-out ve motion setlerine dayanan senaryolar.
- [ ] Tam saha, iki pota, top değişimi ve temizleme/geçiş. Pres, pres kırma, geri saha/8 saniye ve ikinci dalga.
- [ ] Alan savunması ve alana karşı hücum. Topsuz perdeler, curl/pop, perdeye karşı hedge/drop/show/switch ve koordineli rotasyon.
- [ ] Kutu/stack, güvenlik oyuncusu, sayıdan sonra dip çizgi hareketi. Hücum ribaundu ve geri dönüşü takım kuralıyla ölç.
- [ ] Kural profilleri, takım faulü, son saniye faulü, hücum faulü, adımlama, blok, smaç ve alley-oop.
- [ ] Replay Center ve koç için olay/girdi kaydı. 3'e 3 karşılaştırma akışları, 5'e 5 kare ölçümü ve özgün sanat/ses. Maçtan uygun derse ve tekrar çalışmasına köprü.
- [ ] Maç Analiz Odasına izinli görüntü bağlamak için kaynak oturumu, zaman kodları ve kullanım izni kaydı. Kişisel görüntüleri ve oyuncu verisini birbirinden bağımsız yetkilendir.

## Faz 5–7 ve P2 iyileştirmeler

- [ ] Karakter ve takım seçimi, forma/ayakkabı, kariyer, yerel çok oyunculu ve diğer modlar. [Yol haritası](DEVELOPMENT_ROADMAP.md)
- [ ] Takım yönetimi, koç yetkileri, atamalar, denetim ve veri yaşam döngüsü. Oyuncu, okul ve aile kayıtları için [güncel ürün önceliğini](#ürün-önceliği--yönetici-paneli-ve-oyuncu-kaydı) izle.
- [ ] Kilitli araç sürümlerini bakım çalışmasında değerlendir.
- [ ] Aile giriş ekranını desteklenen OTP uzunlukları için test et. Supabase varsayılanı değiştiğinde form ve yönergenin uyumunu koru.
- [ ] E-posta koduyla giriş tamamlandıktan sonra yönetim servisi kullanılamıyorsa servis durumunu göster. Kurulum bekleyen paneldeki genel kod uyarısını düzelt.
- [ ] Sonraki yayın provaları için sentetik kayıt kurulumunu ve geçici telefon önizlemesini tekrarlanabilir hale getir.

## Gizlilik ve analitik (6 Aralık 2026)

- [x] Kayıtta sürümlü aydınlatma, veli/okul beyanı, çocuk başına ayrı rıza ve geri alma, kapsamlı kullanım raporu, veri dışa aktarma ve silme akışları geliştirme dalında. [Karar](DECISIONS.md#2026-12-07--aydınlatma-kullanım-rızası-ve-veri-hakları)
- [x] Film ve Maç Özetleri gibi eski sayaç listesinde dışarıda kalan rotalarda etkin dakika üretimini düzelt. Sentetik tarayıcıda gerçek ölçümle denetle.
- [x] Eski ve yeni istemci ile dolu şemayı doğrula. Migration tekrarını, iki bağlı cihazın aydınlatma sonrası kuyruğunu ve okul kullanım silme sınırını denetle. [Öz denetim](RELEASE_PRIVACY.md)
- [ ] Üretim onayı sonrası etkin dakika ve bekleyen aydınlatma akışını gerçek cihazda doğrula. Üretim veritabanı değişikliğini ve Pages yayınını ayrı onayla uygula.
- [ ] Üretim yedeğinin ayrı ortamda geri yüklenmesini ve hosted Advisor sonucunu yayın planına göre kaydet. Amaçlı Data API izinlerini katalog ve rol kontrolleriyle karşılaştır.
- [ ] KVKK hukuk incelemesi. Veri sorumlusu ve başvuru alanları, saklama süreleri, veli ilişkisinin kanıtı, okul veri işleme sözleşmesi, VERBİS ve Tokyo aktarım dayanağı. Standart sözleşme seçilirse Kurum bildirimini takip et.
- [ ] Maç Özetleri: EuroLeague ve beIN videolarının Türkiye'deki cihazda sayfada oynadığını doğrula; oynamıyorsa o ligi doğrudan YouTube'da aç.
