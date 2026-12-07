# Teknik ve ürün kararları

Her yeni karar için tarih, durum, bağlam, karar, gerekçe ve yeniden değerlendirme koşulu yaz. Bir kararın yerine yenisi geçerse iki kayda da ilgili bağlantıyı ekle. Güncel davranış için kaynak kodu ve ilgili mimari belgeyi kullan.

## 2026-12-07 — Aydınlatma, kullanım rızası ve veri hakları

**Durum** KVKK altyapısı geliştirme dalında. Metinler avukat onayı olmadan kesin metin sayılmaz.

**Bağlam** Oyuncular çocuk olabilir. Hesap güvenliği, bağlı ilerleme ve etkin dakika hizmet ölçümü için sözleşmenin ifası dayanağı hukuk incelemesinde teyit edilecek. Aydınlatma ve isteğe bağlı kullanım istatistiğine verilen açık rıza ayrıdır. [Aydınlatma yükümlülüğü](https://www.kvkk.gov.tr/Icerik/6765/AYDINLATMA-YUKUMLULUGUNUN-YERINE-GETIRILMESI-HAKKINDA-KAMUOYU-DUYURUSU) · [Açık rıza ilkeleri](https://www.kvkk.gov.tr/Icerik/2037/Acik-Riza-Alirken-Dikkat-Edilecek-Hususlar)

**Karar** Aydınlatma okuma kaydı ve rıza ayrı sürümlenir. Güncel istemci aydınlatma okunduğunda bekleyen temel ilerlemeyi gönderir. Migration öncesinden etkin cihazın eski PWA’sı en çok 24 saat temel eşitlemeyi sürdürebilir. O cihazın güncel istemcide yaptığı ilk aydınlatma durumu sorgusu geçiş iznini kapatır. Yeni davette sunucu veli/yasal temsilci beyanını ve gerekiyorsa okul beyanını denetler. Cihazdaki beyan, beyan sahibinin bağımsız kimlik doğrulaması yerine geçmez. İsteğe bağlı kullanım rızası yalnız doğrulanmış bağlı veli veya yetkili okul yöneticisinden alınır. Varsayılan kapalıdır. Hizmeti kullanmak için rıza şartı yoktur.

**Gerekçe** İsteğe bağlı olaylar ayrı tablodadır. Rıza geri alınırsa yazma sunucuda hemen kapanır. Cihaz izin durumunu öne gelince ve çevrimiçiyken yaklaşık 10 saniyede bir yeniden okur. Yerel izin en çok 15 saniyelik olup eski rıza numarasıyla gelen olaylar sunucuda reddedilir. Kullanım silme işlemi yalnız kullanım olaylarını siler, rızayı kapatır ve aktör, zaman, silinen satır sayısı tutar. Okul yöneticisinin silme kapsamı da kendi erişim dönemidir. Diğer velilerin e-postaları rıza geçmişinde rol adıyla maskelenir.

**Yayın uyumu** Sunucu önce güncellenir. Aday istemci yalnız eksik RPC yanıtı `404/PGRST202` alırsa eski davranışı kullanır. İsteğe bağlı olaylar eski sunucuya gönderilmez. Migration tek işlemde ve tamamlanma işaretiyle uygulanır. Tekrar çalıştırmak cihaz penceresini uzatmaz. [Geçiş planı ve testler](RELEASE_PRIVACY.md)

**Saklama** 180 günü aşan ham kullanım olayları rapor ve dışa aktarma okunurken temizlenir. Kimliksiz günlük toplamlar süresizdir. Bağlı olmayan cihazda gönüllü toplam anahtarı sürümlüdür ve varsayılan kapalıdır. Toplam kayıtlarında hesap, cihaz, IP, kullanıcı ajanı, çerez veya parmak izi yoktur. Barındırma sağlayıcılarının bağlantı günlükleri ayrı değerlendirilir.

**Yeniden değerlendirme** Veri sorumlusu, başvuru adresi, hesap ve yedek saklama süreleri, çocuk/veli ilişkisinin kanıt seviyesi, okulun ve platformun rolleri, okul veri işleme sözleşmeleri ve VERBİS yükümlülüğü hukuk incelemesinde netleşir. Mevcut Supabase bölgesi Tokyo. Yurt dışı aktarım dayanağı ve alıcılar avukatla doğrulanır. Standart sözleşme kullanılırsa imza tamamlandıktan sonra beş iş günü içinde Kuruma bildirim yükümlülüğü ayrıca takip edilir. [Bölge listesi](https://supabase.com/docs/guides/platform/regions) · [Madde 9 açıklaması](https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/062384e3-d18c-4c38-b108-3a7a2a28e849.pdf#page=40) · [Standart sözleşme belgeleri](https://www.kvkk.gov.tr/Icerik/7938/Standart-Sozlesmeler-ve-Baglayici-Sirket-Kurallarina-Iliskin-Dokumanlar-Hakkinda-Kamuoyu-Duyurusu) · [VERBİS bilgilendirmesi](https://www.kvkk.gov.tr/Icerik/4117/Veri-Sorumlulari-Sicili-Hakkinda-Bilgilendirme)

## 2026-12-06 — Turnike sağ/sol, yakın şut ve adam geçme

**Durum** Uygulandı; canlıda `20261206000100_skill_list_v2.sql` migration'ını bekliyor.

**Bağlam** Kullanıcı yetenek kartında sağ turnike, sol turnike ve yakın şutun ayrı ayrı, adam geçmenin de ayrı bir beceri olmasını istedi.

**Karar** Beceri sayısı 20'den 23'e çıktı. Şut grubu: Sağ turnike (`layup`), Sol turnike (`layupLeft`), Yakın şut (`closeShot`), Orta mesafe, Uzak şut, Serbest atış. Top grubu: güçlü el, zayıf el, Adam geçme (`drive`), Pas. `layup` kimliği korunur; eski birleşik "Turnike ve yakın şut" puanları "Sağ turnike" olarak okunur. Eski Mikan animasyonu Yakın şuta geçti; sağ/sol turnike ve adam geçme için yeni animasyonlar yazıldı. Sunucu listesi yeni migration'la güncellenir.

**Gerekçe** Kimliği değiştirmek kayıtlı puanları ve antrenman geçmişini koparırdı. Sağ el turnike çocuklarda en yaygın taraftır; eski puanın en yakın karşılığıdır.

**Yeniden değerlendirme** Eski birleşik puanların ayrı gösterilmesi istenirse geçmişte "eski ölçüm" etiketi eklenebilir.

## 2026-12-06 — Yerel profilin Platform oyuncusuna aktarımı

**Durum** Uygulandı.

**Bağlam** Çocuk uygulamayı Platform'a bağlanmadan aynı cihazda yerel profille kullanmıştı. Yönetilen oyuncu ayrı yerel alan kullandığı için eşleştirmede ilerleme sıfırdan başlıyordu. Kullanıcı ilerlemenin aktarılmasını seçti.

**Karar** Cihaz eşleştikten sonra oyuncu ekranında "Bu cihazdaki ilerleme" paneli yerel profilleri listeler (tek profil varsa seçili gelir, "Aktarma, yeni başla" da seçilebilir). "Oyuncu uygulamasını aç" seçilen profili `basket-taktik-platform.import.<oyuncu>` altında saklar; oyuncu uygulaması açılışta yerel kayda en büyük değer kuralıyla ekler, ardından olayları tek işlemde gönderim kuyruğuna koyar. Aktarılır: ilerleme anahtarları (dersler `lesson_done`, açılışlar `lesson_open`, diğerleri `progress`), oyun rekorları (oyun başına en fazla 30 kayıt; ilki rekor), quiz/ders cevapları, forma, pozisyon, renk ve favori tercihleri. Aktarılmaz: yetenek puanları (`sk:v/r/x/g/ug`), aktif süre ve özel taktikler. Olay kimlikleri anahtardan türetilir (`imp-…`), tekrar aktarım sunucuda çift kayıt üretmez. Yerel profil silinmez. Sunucu değişikliği yoktur.

**Gerekçe** Mevcut `platform_record` doğrulaması ve olay akışı yeterli; raporlar aktarılan dersleri ve oyunları normal kayıt gibi gösterir.

**Yeniden değerlendirme** Aktarım sonrası yerel profilin gizlenmesi ya da başka cihazdan aktarım istenirse ayrı karar gerekir.

## 2026-12-06 — Film izleme işareti profil ilerlemesinde

**Durum** Canlıda.

**Karar** Yeni depolama alanı açılmadı. İşaret profilin `progress` haritasında `fw:<film>` (izledim) ve `fu:<film>` (kaldırdım) zaman damgasıyla tutulur; büyük olan kazanır (`sk:g`/`sk:ug` ile aynı desen). Film kimliği başlık + yıldan türetilir (`filmId`); değiştirilirse eski işaretler kaybolur.

**Gerekçe** `progress` eşitlemesi en büyük değeri korur; tek anahtarla işaret kaldırma eşitlemede geri gelirdi. Mevcut eşitleme, yedek ve Platform olay akışı ek iş olmadan çalışır.

## 2026-12-06 — Maç özetleri otomatik liste ve dokununca gömülü oynatıcı

**Durum** Canlıda: `highlights` Edge Function 2026-12-06'da kullanıcı onayıyla kuruldu, istemci main ile yayınlandı.

**Bağlam** Kullanıcı özet sayfasının dinamik olmasını, üstte lig seçilince o ligin son maç özetlerinin sayfada oynamasını istedi. Bu, 2026-12-05 kararının "yeniden değerlendirme" koşuludur.

**Karar** Supabase Edge Function `highlights`, resmî YouTube kanallarının herkese açık RSS akışlarını (NBA, EuroLeague, beIN SPORTS Türkiye + Süper Lig oynatma listesi) okur, başlığa göre özet videolarını süzer (shorts hariç, en fazla 28 gün, lig başına 12) ve 30 dakika bellekte tutar. Anahtar, veritabanı ve kişisel veri yoktur; `verify_jwt` kapalıdır. İstemci listeyi yerel olarak saklar, 30 dakikadan eskiyse ve sayfa yeniden göründüğünde yeniler. Kapak görseli `i.ytimg.com`'dan gelir; oynatıcı yalnız çocuk dokununca `youtube-nocookie.com` gizlilik kipinde yüklenir. Supabase adresi olmayan derlemede ve hata durumunda önceki resmî bağlantılar kalır.

**Gerekçe** Video kopyalanmaz ya da barındırılmaz; hak sahibinin kendi oynatıcısı kullanılır. RSS API anahtarı ve maliyet gerektirmez. Dokununca yükleme, izin verilmeden üçüncü taraf oynatıcı çerezini engeller. Kapak görseli YouTube'a IP adresi gösterir; bu, aile notunda belirtilen gömülü izleme kapsamındadır.

**Yeniden değerlendirme** Kanal ya da oynatma listesi değişir veya başlık süzgeci yanlış video seçerse `supabase/functions/highlights/feed.ts` güncellenir. Okul hesapları için gömme kapatılmak istenirse ayar eklenir.

## 2026-12-05 — Maç özetleri resmî sayfalara bağlantıdır

**Durum** 2026-12-06 kararıyla genişletildi; bağlantılar yedek olarak kalır.

**Bağlam** Kullanıcı NBA, EuroLeague ve Türkiye liginin son haftalardaki maç özetlerine ana menüden ulaşılmasını istedi.

**Karar** `#/ozetler` ekranı üç resmî kaynağı yeni sekmede açar: NBA YouTube kanalı, EuroLeague resmî video sayfası, Süper Lig için yayın hakkı sahibi beIN SPORTS'un video sayfası. Video gömülmez, indirilmez, kopyalanmaz; uygulama takip kodu eklemez. Ekran aileye haber verme notu ve izlerken uygulanacak taktik görevleri içerir.

**Gerekçe** Maç görüntüleri yayın haklarına tabidir; bağlantı vermek lisans gerektirmez ve içerik her zaman günceldir. Gömme ve otomatik liste, üçüncü taraf çerez/izleme ve API anahtarı gerektirir. YouTube 13 yaş altı için aile denetimi önerir; not bu yüzden vardır.

**Yeniden değerlendirme** Maç maç güncel liste istenirse resmî API ya da yayıncı anlaşması, gizlilik ve maliyet değerlendirmesiyle ayrı karar gerekir. Kaynak adresleri değişirse `src/highlights/sources.ts` güncellenir.

## 2026-12-05 — Yetenek puanını yetkili hesaplar verir

**Durum** `claude/yetenek-karti` dalında uygulandı; canlıda `20261205000100_skill_assessments.sql` migration'ını bekliyor. [Veli kilidi kararının](#2026-12-05--yetenek-kartı-kayıtları-ve-veli-kilidi) yazma kısmının yerine geçer.

**Bağlam** Kullanıcı puanların çocuğun kendi profilinden değil aile ya da basketbol okulu tarafından girilmesini istedi. İki senaryo: münferit oyuncu (yönetici oluşturur, aileye bağlantı gönderir) ve okul oyuncusu (okul oluşturur, aileye bağlantı gönderir; aile yalnız görür). Kullanıcı "Veli + okul koçu + admin" seçeneğini onayladı.

**Karar** Uygulamadaki PIN'li değerlendirme ekranı kaldırıldı. Puan yalnız Platform'daki oyuncu sayfasından, sunucu yetkisiyle yazılır: platform yöneticisi (`sk:r` = 3), oyuncunun etkin okulundaki okul personeli — okul yöneticisi, koç, yardımcı koç (2) — ve okula kayıtlı olmayan oyuncunun bağlı velisi (1). Okul oyuncusunun velisi kartı ve geçmişi salt okunur görür. Çocuk cihazı puan yazamaz: `platform_skill_guard` tetikleyicisi cihazdan gelen `sk:v/r/x/g/ug` olaylarını hata vermeden atlar; antrenman kayıtları (`sk:s`) geçer. Kayıtlar mevcut olay akışında aynı `sk:` anahtarlarıyla tutulur; cihaz bunları `platform_history` ile alır, kart kodu değişmez. Cihaz geçmişi açılışta, gönderimden sonra, dakikada bir ve uygulama öne geldiğinde yeniden okur. Davetler kod yanında tek dokunuşla açılan bağlantı (`?davet=…#/platform/veli|okul|oyuncu`) olarak paylaşılır.

**Gerekçe** Yetki sunucuda denetlenir; istemcideki PIN çocuğa karşı gerçek koruma değildi. Ek tablo yerine olay akışı kullanmak mevcut eşitleme, yedek ve rapor yollarını korur. Önceden cihazda verilen puanlar silinmez, kartta görünmeye devam eder.

**Yeniden değerlendirme** Okulda birden çok koç aynı oyuncuyu puanlıyorsa koç adı/notu ve onay akışı eklenebilir. Münferit oyuncunun velisinin puan vermesi istenmezse `skill_rater` içindeki 1 numaralı dal kapatılır.

## 2026-12-05 — Animasyonlu antrenman ve ⚡ bonusu

**Durum** `claude/yetenek-karti` dalında uygulandı, yayın bekliyor.

**Bağlam** Kullanıcı becerileri geliştiren video ve örnekler, belirli sayıda izlemeden sonra beceriye +1, animasyonlu ve çocukları motive eden bir akış istedi.

**Karar** Videolar uygulamanın kendi saha animasyonlarıdır (20 beceri, `src/skills/drills.ts`); internet, telif ve dış öneri akışı yoktur. Bir çalışma: animasyonu bir kez sonuna kadar izle, sahada hedef tekrarı say, bitir. Kayıt `sk:s:<zaman>:<özellik>` = 1. Son değerlendirmeden sonraki her 3 çalışma ayrı bir ⚡+1 antrenman bonusu verir (beceri başına en fazla +3); gerçek puan değişmez, yeni değerlendirmeyle bonus sıfırlanır. Aynı beceride günde en fazla 2 çalışma sayılır. Haftalık hedef 4 çalışma; 7 rozet çalışmalardan hesaplanır ve kaybedilmez. Kullanıcı bu iki seçeneği (ayrı bonus, kendi animasyonlarımız) onayladı.

**Gerekçe** Ödül gerçek çaba ve tekrar üzerine kurulur; kart veli/koç gözleminin doğruluğunu korur. Proje kuralları gereği rastgele ödül, kayıp korkusu yaratan seri cezası ve sınırsız tekrar ödülü yoktur. Hareket azaltma tercihi kutlama animasyonlarını kapatır.

**Yeniden değerlendirme** Kullanım verisi ve veli geri bildirimiyle sayılar (3 çalışma, günlük 2, haftalık 4) ayarlanabilir. Gerçek videolar istenirse kaynak, lisans ve çocuğa uygunluk incelemesiyle ayrı karar gerekir.

## 2026-12-05 — Yetenek kartı kayıtları ve veli kilidi

**Durum** Kayıt biçimi geçerli. Uygulama içi PIN'li yazma [yetkili hesap kararıyla](#2026-12-05--yetenek-puanını-yetkili-hesaplar-verir) kaldırıldı.

**Bağlam** Kullanıcı çocuğun becerilerinin puanlanmasını (ör. top sürme 55, şut 70), fiziksel ve zihinsel özellikleri de kapsayan bir beceri seti ve bundan çıkan gelişim planı istiyor. Şimdilik puanı veli verecek; ileride koçlar verecek.

**Karar** 5 grupta 20 özellik (şut, top, savunma, fiziksel, zihinsel), 1–99 ölçek ve çocuğun yaşına göre okuma. Puanlar profilin `progress` haritasında: `sk:v:<zaman>:<özellik>` puan, `sk:r:<zaman>` değerlendiren (1 veli, 2 koç), `sk:x:<zaman>` silme izi, `sk:g:` / `sk:ug:<özellik>` odak hedefi seçme/kaldırma zamanı. Her kayıt yeni bir tarihli değerlendirmedir; düzeltme de yeni değerlendirmedir. Oyun skorları puanları değiştirmez. Değerlendirme ekranı cihazda SHA-256 özeti tutulan 4 haneli veli PIN'i arkasındadır; unutulursa çarpma sorusuyla sıfırlanır. Çocuk kartı rakamlarla görür; vurgu gelişim (önceki değerlendirmeye göre değişim) ve odak becerilerdir, başka çocuklarla karşılaştırma ve sıralama yoktur.

**Gerekçe** `progress` birleştirmesi anahtar bazında en büyük değeri aldığı için tarihli anahtarlar iki cihazda kayıpsız birleşir ve sunucu şeması ya da migration gerekmez. Platform `progress` olayları da aynı anahtarlarla gider; yeni cihazda geri yüklenir. PIN gerçek güvenlik değildir; çocuğun yanlışlıkla puan değiştirmesini önler.

**Yeniden değerlendirme** Koç girişi Platform'a eklendiğinde değerlendirme sunucuda koç/okul yetkisiyle yazılmalı ve veli kilidi sunucu yetkisine dönüşmelidir. Görünürlük (rakam mı, yalnız gelişim mi) kullanıcı geri bildirimiyle değiştirilebilir.

## 2026-12-04 — Game Center kayıtları ve lisans sınırı

**Durum** Faz 3 dalında uygulandı, yayın bekliyor. [Faz 3 teslimi](RELEASE_PHASE_3.md)

**Bağlam** Yeni oyunların rekor, oynama, süre, XP ve başarı kaydı gerekiyor. Sunucu aile şeması ve eski istemciler `games` alanında yalnız sabit 14 oyun kimliğini kabul ediyor. Yeni kimlik eklemek eski cihazların eşitlemesini ve canlı doğrulayıcıyı bozardı.

**Karar** Yeni oyun kayıtları profilin `progress` haritasında `gc:` önekli sayısal anahtarlardadır: `gc:b:<oyun>` rekor, `gc:n:<oyun>:<cihaz>` oynama, `gc:t:<oyun>:<cihaz>` aktif saniye, `gc:w` galibiyet, `gc:x:<cihaz>` XP, `gc:l` son oynama, `gc:a:<başarı>` başarı zamanı, `gc:fav`/`gc:unfav` favori zamanı. Sayaçlar cihaz başınadır; toplam cihazların toplamıdır. Eski 9 oyun ayrıca kendi `games` kaydını yazar. Platform olayı oturum UUID'siyle `game` türünde gönderilir ve sunucu oyuncu + olay kimliğiyle tekilleştirir. lonski67/hoops'ta LICENSE dosyası ve varlık kaynağı olmadığı için kod ve varlık kullanılmaz; hoops88 MIT atfıyla uyarlanır.

**Gerekçe** `progress` birleştirmesi anahtar bazında en büyük değeri alır; cihaz başı sayaçlar tekrar birleştirmede çift sayım üretmez ve migration gerekmez. Oturum kimliği hem sekme içi hem sunucuda tekilliği sağlar.

**Yeniden değerlendirme** Sunucu şemasına oyun kaydı alanı eklenirse veya `progress` anahtar sayısı profil başına birkaç bini aşarsa ayrı şema ve taşıma tasarlanır.

## 2026-12-03 — Yönetici paneli ve oyuncu kaydı önceliği

**Durum** Yönetici, okul, oyuncu ve veli akışları sentetik testte çalışıyor. [Doğrulama](DEVELOPMENT_STATUS.md)

**Bağlam** Mevcut aile eşitlemesi veli hesabı ve davet edilen çocuk cihazı üzerinden çalışıyor. Kullanıcı kayıt ve takibin yönetici panelinden başlamasını istiyor.

**Karar** İlk akış platform yöneticisinin münferit oyuncu kaydı açması ve aileye takip daveti vermesidir. Basketbol okulu yöneticisi tek kullanımlık oyuncu daveti ve ayrı aile takip daveti oluşturur. Platform yöneticisi okul bazında kayıtlı öğrenci sayısını görür. Aile yalnız bağlı oyuncunun uygulama içi gelişimini, istatistiklerini ve aktif kullanım süresini görüntüler. [Ürün önceliği](BACKLOG.md#ürün-önceliği--yönetici-paneli-ve-oyuncu-kaydı)

**Gerekçe** Aynı oyuncu hesabı modeli münferit ve okul kayıtlarını destekler. Oyuncu kaydı ile aile takibi farklı erişim izinleri gerektirir.

**Uygulama** Oyuncu kimliği cihaz ve okul üyeliğinden bağımsız UUID’dir. Çocuk e-posta adresi kullanmadan davetle etkinleşir. Veli ve okul yöneticisi doğrulanmış e-posta ile giriş yapar. Oyuncu ve veli davetleri iki gün, cihaz eşleştirme kodu on dakika geçerlidir. Veli ve okul yönetici daveti, doğrulanan alıcı adresine bağlıdır. Aktif kullanım saniyeleri UTC dakika içinde saklanır ve yinelenen saniyeler bir kez sayılır.

**Yeniden değerlendirme** İlk münferit akış ve okul pilotunda davet, öğrenci sayısı ve aile ekranı kabul ölçütleri sınanır.

## 2026-12-03 — Aile verisi doğrulaması ve yedekten kurtarma

**Durum** Faz 2B.2 denetim takibi, yerelde doğrulandı. Canlı yayın NO-GO.

**Bağlam** Bozuk bir iç kayıt hem normal eşitlemeyi hem de veli yedeğinden kurtarmayı engelleyebiliyordu.

**Karar** Sunucu, uygulama şemalarından üretilen JSON Schema ile yeni yazımları denetler. Veli geçerli yedeği, güncel kaydın sürümüyle eşleştirerek yükler. Yerel emniyet kopyası korunur. Geri dönüşte uçlar bir operatör betiğiyle kapatılabilir.

**Yeniden değerlendirme** Yeni veri alanı veya istemci sürümü eklendiğinde şema uyumu, bozuk veri ve sürüm çakışması testleri tekrarlanır. [Denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)

## 2026-12-02 — Ortak geliştirme ve oturum devri

**Durum** Kabul edildi.

**Bağlam** Claude Code ve Codex bu depoda dönüşümlü çalışacak. Geliştirmeye devam etmek için kaynak kod, karar gerekçeleri ve son doğrulama sonuçları depodan okunabilmelidir.

**Karar** [PROJECT_RULES](../PROJECT_RULES.md) ortak talimatları, [CLAUDE](../CLAUDE.md) ve [AGENTS](../AGENTS.md) araç girişlerini taşır. [HANDOVER](HANDOVER.md) yalnızca son oturumun devir kaydıdır. [DEVELOPMENT_STATUS](DEVELOPMENT_STATUS.md) doğrulanmış faz geçmişini, [CHANGELOG](../CHANGELOG.md) kullanıcıya yansıyan sürüm değişikliklerini taşır. Devir kaydına oturum başlangıcındaki commit yazılır.

**Gerekçe** Ortak talimatların tek kaynaktan bakımı çelişkileri azaltır. Başlangıç commit'i çalışma ağacındaki değişiklikleri Git üzerinden izlenebilir kılar. Yetki ve veri sınırları iki araçta da aynı uygulanır.

**Yeniden değerlendirme** Git akışı, aktif dağıtım yöntemi veya ekip çalışma modeli değişirse ilgili kurallar ve bu karar birlikte güncellenir.

## 2026-12-02 — Doğal dil komutları ve otomatik devam promptu

**Durum** Kabul edildi.

**Bağlam** Kullanıcı araç değiştirirken eski promptları aramak, devir talimatlarını ezberlemek istemiyor. Claude Code genelde geçici bir bulut kapsayıcısında, Codex kullanıcının yerel Windows klonunda çalışıyor; iki ortam aynı klasörü paylaşmıyor.

**Karar** Kısa doğal dil ifadeleri (araç değiştirme, devam, kaydetme, denetim, durum, yayın hazırlığı) [AI_WORKFLOW](AI_WORKFLOW.md) bölüm 3'teki niyet tablosuyla prosedürlere bağlanır. Araç değişimi ve "çalışmayı kaydet" isteklerinde araç, [AI_PROMPTS](AI_PROMPTS.md) şablonunu doğrulanmış bilgilerle doldurup tek kopyalanabilir blok verir. Genel protokol dosyaları projeden bağımsızdır; projeye özel güncel durum ve hazır promptlar [HANDOVER](HANDOVER.md) içindedir. Devirde GitHub ortak teslim noktasıdır: gönderilmemiş çalışma devredilmiş sayılmaz. Kullanıcıya manuel Git adımları önce GitHub Desktop üzerinden anlatılır. Belirsiz ifadeler yıkıcı işlem veya canlı yayın onayı sayılmaz.

**Gerekçe** Kullanıcının bilişsel yükü azalır, devir sohbet geçmişinden bağımsız olur ve başka projelerde/ajanlarla da tekrar kullanılabilir.

**Yeniden değerlendirme** Çalışma ortamları aynı klasörü paylaşmaya başlarsa veya üçüncü bir araç eklenirse niyet tablosu ve senkronizasyon adımları güncellenir.

## 2026-12-02 — Açılış göçü, kurtarma ve paylaşım

**Durum** Yerel uygulamada kabul edildi.

**Bağlam** Eski açılış işaretçisi yokken göçten önce silme yapılabiliyordu. Bir paylaşım dosyası çocuk adı taşıyan taktik metnini içerebiliyordu.

**Karar** v2, geçerli yedek ve v1 güvenli okunur. Açılış mevcut veriyi silmez. Emniyet kopyası alınamazsa onarım terk edilir. Uyumluluk işaretçisi önceki sürüm için korunur. Kişisel kurtarma dosyası tam kaydedilmiş uygulama verisini taşır. Paylaşım özetinde geometri ve genel başlık bulunur.

**Gerekçe** Geri yükleme ve başka kişilerle taktik paylaşma farklı kullanım amaçlarıdır. Birleşik dışa aktarma iki ihtiyacı da güvensiz bırakıyordu.

**Yeniden değerlendirme** Depolama teknolojisi veya dosya biçimi değiştiğinde, eski uygulama ile ileri ve geri geçiş ve kota testleri tekrarlanır. [Güvenlik ve Gizlilik](SECURITY_AND_PRIVACY.md)

## 2026-12-02 — Aile erişimi yayın önkoşulu

**Durum** Yerel teknik doğrulaması tamamlanan tarihsel P0. [Faz 2B.2 kararı](#2026-12-02--faz-2b2-aile-oturumu-ve-doğrulanmış-aktarım) geçerli modeli tanımlar. Canlı yayın NO-GO.

**Karar** Yerel istemci bağlantı geçişlerini izole eder. Yeni üyelik, iptal/yenileme, oran sınırı ve yedek saklama tasarımı ayrı test projesinde doğrulanır. Sunucuya erişim ve geçiş ayrı onaya bağlıdır.

**Gerekçe** Uzun ömürlü taşıyıcı kodu istemciden iptal etmek, aile kaydına sunucu erişimini kesmez.

**Yeniden değerlendirme** İki aile, iptal, istek yarışları, pasif saklama ve eski cihaz göçü staging’de geçtiğinde. [Geçiş planı](SECURITY_AND_PRIVACY.md#eski-ailelerin-aktarımı)

## 2026-12-02 — Faz 2B.2 aile oturumu ve doğrulanmış aktarım

**Durum** Aday uygulama yerel sentetik doğrulamadan geçti. Üretim kararı açık.

**Bağlam** Eski kalıcı kod, aynı aile için erişim ve tanımlayıcı işlevlerini birlikte üstleniyordu. Aile cihazlarının çocuk e-postası olmadan yönetilebilmesi ve eski kayıtların güvenli saklanması gerekiyor.

**Karar** Supabase Auth ile doğrulanmış veli ve anonim cihaz oturumu, özel şemada aile üyeliği, süreli davet ve sürümlü RPC kullanılır. Ham davet özetiyle temsil edilir. Eski aile satırları özel arşive alınır. Bağımsız doğrulama vakasıyla operatör aktarımı yapılır. Yalnızca cihazdaki eski değişiklikler yerel yedekle taşınabilir. [Önceki karar](#2026-12-02--aile-erişimi-yayın-önkoşulu) · [Faz 2B.2 teslimi](RELEASE_PHASE_2B_2.md)

**Gerekçe** Hesap, aile kimliği, cihaz üyeliği ve davet farklı yaşam sürelerine sahiptir. Sunucu üyelik denetimi, tarayıcının durumunu aşan iptal ve aile ayrımı sağlar.

**Yeniden değerlendirme** Bağımsız inceleme, staging ve pilot doğrulandığında. Veli ilişkisi ve kurum rollerinin ayrıntıları Faz 6’da yeniden incelenir.

## 2026-12-02 — Öğrenme kanıtı ve PWA yüklemesi

**Durum** Yerel uygulamada kabul edildi.

**Karar** Seçenekler soru kimliğinden bağımsız tohumla sıralanır ve seçimin kimliğiyle değerlendirilir. İlerleme kayıtları korunur. Beceri ölçüsü yardımsız, farklı kanıtlara dayanır. Yeni PWA sürümü bekleme durumunda duyurulur, kullanıcı başlatınca devreye girer. Çevrimdışı erişim için yerel içerik paketleri kurulumda önbelleğe alınır.

**Gerekçe** Çocuğun soru konumunu ezberlemesi yerine karar üretmesi ve güncelleme anını seçebilmesi amaçlanır.

**Yeniden değerlendirme** Yeni soru türleri ve akademi büyümesi bağlamında kanıt çeşitliliği, ilk rota, içerik boyutu ve tarayıcı depolama bütçesi izlenir. [Ders incelemesi](LESSON_QUALITY_REVIEW.md) · [Mimari](ARCHITECTURE.md)

## README'den aktarılan tarihsel kararlar

Bu bölüm eski geliştirme adımlarının gerekçelerini korur. Ardışık kararlar önceki uygulamanın yerini almış olabilir. Geçerli kapsamı [geliştirme durumu](DEVELOPMENT_STATUS.md), [mimari](ARCHITECTURE.md), [test stratejisi](TEST_STRATEGY.md) ve kaynak koddan doğrula.

Belirsiz noktalarda seçilen yollar:

- **Koordinatlar:** x 0→15 (soldan sağa), y 0→28 (üstteki dip çizgiden aşağı), metre. Hücum her zaman üstteki potaya hücum eder. Yarım saha y 0→14.
- **Adım anlamı:** Bir adımdaki `players`, o adımın *sonundaki* yerlerdir. Oklar önceki adımdan bu adıma nasıl gelindiğini anlatır. İlk adım başlangıç dizilişidir, ok içermez.
- **Savunmacılar isteğe bağlı:** Bir adımda 5 savunmacı ya hep birlikte vardır ya hiç yoktur. "Pozisyonlar" gibi tanıtım oyunlarında savunma gösterilmez ki kafa karışmasın.
- **Vurgu:** Oyunda `team` alanı (`offense`/`defense`) kimin gözünden izlendiğini söyler. Hücum oyunlarında çocuğun numarasındaki hücumcu (O#), savunma oyunlarında aynı numaralı savunmacı (X#) vurgulanır.
- **focusNote:** Vurgulu oyuncu çocuğun pozisyonuna göre değiştiği için `focusNote` pozisyon numarasına göre anahtarlanır: `{ "4": "Sen burada perdeye gidiyorsun." }`.
- **Hash yönlendirme:** GitHub Pages'te sunucu ayarı gerekmesin diye adresler `#/izle/...` biçimindedir.
- **Saha hep dikey:** Masaüstünde de saha dikey durur, metin ve düğmeler yanda yer alır.
- **Temel diziliş:** 4 dış 1 iç. 1 tepe, 2 sağ kanat, 3 sol kanat, 4 sol köşe, 5 sağ pota yanı. 8 yaş için en çok boşluk bırakan, öğretmesi kolay diziliş.
- **Kural motoru:** `src/engine/manToMan.ts` saf fonksiyonlardan oluşur, bütün sabitler `src/engine/config.ts` içindedir. Top hayali orta çizgiye 1,2 m'den yakınsa "ortada" sayılır; o zaman topa 7,5 m'den yakın olanlar bir pas uzaktadır. Pivot bölgesi: orta çizgiye 3,3 m, dip çizgiye 5 m mesafe. Pivot kuralı yalnız pivot top tarafındayken uygulanır; yardım tarafındaki pivotu yardım kuralı yerleştirir. Yardımcı adamından en fazla 6,5 m uzaklaşır. Kanattaki topta pivot savunmacısı "arkada" kalır (kurallarda sadece "yukarıda" ve "dip köşede" tanımlı).
- **Senaryo vurgusu:** Senaryo modu savunmayı öğrettiği için çocuğun numarasındaki *savunmacı* vurgulanır.
- **Genişletme:** Yeni bir savunma tipi `DefenseScheme` arayüzünü uygulayıp `DEFENSE_SCHEMES` içine eklenir. Şimdilik sadece adam adama var.
- **Quiz:** Oturum 10 soru. Sorular sırayla savunma (kural motorundan) ve hücum (hazır oyunların adımlarından) olarak dağılır. "Benim pozisyonum" seçiliyse bütün sorular o pozisyondan sorulur; o pozisyon için hücum sorusu kalmazsa savunma sorusu gelir. Başlangıç yeri, çocukların sık yaptığı bir hatadan (adamına yapışmak, çok geride kalmak vb.) seçilir. Pozisyon "bilmiyorum" ise vurgu yerine "Beni sürükle" etiketi gösterilir.
- **Paylaşım linki:** `#/p/1.<lz-string verisi>`. Veri, oyunun kompakt bir hâlidir: koordinatlar 10 cm'ye yuvarlanır, adımlar arasında sadece yer değiştiren oyuncular yazılır. Önce zod şemasından geçirildiği için şemada olmayan hiçbir alan linke giremez. Oyun metinlerinde çocuğun adı geçiyorsa paylaşmadan önce "Oyuncu" ile değiştirilir. Hazır oyunların linkleri 2000, 8 adımlı dolu bir tam saha oyunu 3000 karakterin altında kalır (testle doğrulanır).
- **WhatsApp:** Telefonda "Paylaş" düğmesi Web Share menüsünü açar (WhatsApp orada çıkar). Ayrıca doğrudan `wa.me` bağlantısı ve "Linki kopyala" düğmesi var.
- **Editör okları:** Ok araçlarıyla bir oyuncuyu sürüklemek, onu yeni yerine taşır ve önceki adımdaki yerinden bir ok çizer. Her yeni ok bir sonraki sıra numarasını (`order`) alır, yani çizildiği sırayla oynatılır. İlk adım başlangıç dizilişidir, orada ok çizilmez.
- **Taslak:** Editördeki oyun her değişiklikte cihaza taslak olarak yazılır. "Kaydet" ile "Benim oyunlarım"a eklenir.
- **Vurgu ve isim:** Çocuğun adı sadece "Sen buradasın" etiketinde ve kişisel notta görünür. Pozisyon "bilmiyorum" ise hiçbir oyuncu vurgulanmaz.
- **Temalar:** Çocuk modunda parke dokulu saha, renkli yuvarlak oyuncular (rakip, takım renginin zıttı bir renk ve kesikli iç halka) ve daha büyük düğmeler var. Koç modunda beyaz taktik tahtası, hücum O, savunma X.
- **Sözlük ve oyun metinleri:** Terimler, oyun listesindeki sırayla ilk geçtikleri adımda açıklanır (ör. kat 3. oyunda, perde 5. oyunda). Hepsi Sözlük'te de var.
- **Çevrimdışı:** Service worker bütün uygulamayı önbelleğe alır. Hash yönlendirme sayesinde paylaşım linkleri çevrimdışıyken de açılır.
- **Oyun metinlerinin dili:** Oyun metinleri JSON içinde durur (veri), arayüz metinleri `tr.json` içinde. Oyun metinleri `{ "tr", "en" }` biçimini destekler.

### Veri güvenliği

- Bütün kalıcı veri tek anahtarda durur (`basket-taktik.data.v2`) ve sürüm numarası taşır. Eski tek profilli veri ilk açılışta kayıpsız taşınır, eski anahtarlar silinmez.
- **Okunamayan veri asla üzerine yazılmaz.** Önce `corrupt.*` anahtarına kopyalanır, sonra en yeni sağlam yedekten devam edilir. Bozuk tek kayıtlar (ör. bozuk bir çizim) ayıklanır, gerisi korunur.
- Her yazma "en güncel veriyi oku → değiştir → yaz" biçimindedir. İki sekme açık olsa da biri ötekinin değişikliğini ezmez.
- Otomatik yedekler: bugünün ve önceki günün hâli, ayrıca her silme/geri yükleme/içe aktarma öncesi bir güvenlik yedeği. Hepsi Ayarlar → Yedekler'den geri yüklenebilir.
- Silme işlemleri ad ya da "SİL" yazmadan onaylanmaz.
- Tarayıcıdan kalıcı depolama izni istenir (`navigator.storage.persist`). iPhone/iPad'de Safari, ana ekrana eklenmemiş sitelerin verisini bir süre kullanılmazsa silebilir; bu yüzden ana ekrana eklemek önerilir.
- Yedek dosyası (JSON) indirilip başka cihaza yüklenebilir. Gizlilik kuralı gereği dosyaya **isim ve forma numarası yazılmaz**; aynı cihaza geri yüklenince isimler korunur, yeni cihazda "Oyuncu 1" gibi yer tutucu ad verilir.
- Mini oyun skorları "en iyi skor" olarak tutulur. Quiz'de puan yoktur (ilk şartnameye uygun).
- Alt menü 5 öğe: İzle, Top kimde?, Quiz, Oyunlar, Çiz. Sözlük ana sayfada.

### Eski cihazlar arası eşitleme tasarımı (Faz 2B.1 öncesi)

- **Neden:** Ailedeki oyuncuların profilleri, skorları ve çizdikleri oyunlar telefon, tablet ve bilgisayarda aynı görünsün diye. İlk şartnamedeki "backend yok" kararı bu isteğe göre değişti.
- **Hesap/şifre yok:** Veri, ilk cihazın ürettiği 12 karakterlik bir **aile kodu** altında durur. Başka bir cihazda aile linkini (`#/aile/<kod>`) bir kez açmak yeterli. Kodu bilen herkes veriyi görebilir ve değiştirebilir; bu yüzden link sadece aileyle paylaşılır. İleride gerekirse gerçek hesaplara geçilebilir.
- **Neden kod var:** Site herkese açık. Kod olmasaydı siteyi açan herkes çocuğun adını görür ve profilini silebilirdi.
- **Sunucu tarafı:** `supabase/schema.sql`. Tabloya doğrudan erişim kapalıdır; uygulama sadece `get_family` ve `put_family` fonksiyonlarını çağırabilir, yani kodu bilmeyen veri listeleyemez. Yazmada iyimser kilit (sürüm numarası) vardır.
- **Birleştirme kuralları (`src/sync/merge.ts`):** Profil ve çizilen oyunlarda en son değişen kazanır. Silinenler iz bırakır, başka cihazdan geri gelmez. Skorlarda en iyi skor korunur. Hangi oyuncunun seçili olduğu cihaza özeldir. Bir cihaz aileye katılınca oradaki veriler silinmez, aileninkiyle birleşir.
- **Ne zaman eşitlenir:** Açılışta, her değişiklikten ~1 sn sonra, uygulamaya geri dönülünce, internet gelince ve açıkken 20 sn'de bir. İnternet yokken uygulama aynen çalışır.
- **Sunucu yedekleri (`supabase/002_backups.sql`):** Aile verisi her gün ilk değiştiğinde, değişmeden önceki hâli `family_backups` tablosuna yedeklenir; son 30 gün tutulur. Ayarlar → Cihazlar arası eşitleme → Sunucudaki yedekler'den geri dönülür. Geri dönüş cihazda uygulanır ve eşitlemeyle bütün cihazlara yayılır.
- **Eski kurulum** İki SQL dosyası ve yayınlanabilir Supabase ayarlarıyla yapılıyordu. Güncel kurulum ve yayın işlemleri Faz 2B.2 belgesinde yer alır. [Güncel yayın koşulları](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)
- **Pozisyon: "Her pozisyon" varsayılan.** Küçük yaşta pozisyonlar oturmadığı için çocuk tek role kilitlenmesin diye, yeni profillerde varsayılan "Her pozisyon"dur ("Bilmiyorum" seçeneğinin yerine geçti; artık vurgusuz mod yok). Bu modda İzle ve Top kimde? her yeni oyunda çocuğu sırayla başka pozisyona koyar; Quiz bütün pozisyonlardan sorar ve her soruda çocuk o sorunun oyuncusudur. İzle ve Top kimde?'de "Sen kaçsın?" seçicisiyle pozisyon her an değiştirilebilir. Sabit pozisyon seçeneği duruyor.
- **Top kimde? görevleri:** Serbest oyun alanının yanında 5 rehberli görev var (`src/engine/scenarioTasks.ts`). Her görevde çocuk belirli bir savunmacıdır; "topu 3'e ver", "2'yi köşeye sürükle" gibi adımları yapınca savunmacısının kural motoruna göre nereye gittiği ve nedeni gösterilir. Testler her görevin öğretmek istediği rolleri (yakın dur, pası kapat, yardım, pivotun arkası/yanı) gerçekten gösterdiğini doğrular.
- **Öğrenme yolu:** Kullanıcıyla konuşulan sırayla kuruldu: önce karar soruları ve hücumun temel akışı, sonra serbest atış, hızlı hücum ve top çıkarma; en sona mevcut savunma oyunları. Dersler `src/learn/path.json` içinde veridir. Ders ilerlemesi profil başına `progress` alanında tutulur ve eşitlemede büyük olan (en son tamamlanma) kalır.
- **Top çıkarma ve getirme kuralı:** Sayı yedikten sonra top dip çizginin dışından, potanın yanından oyuna girer; 1 numara topun tarafına gelir ve top kendi sahamızdan, boş taraftan, kenara yapışmadan getirilir. (Önceden "hep sağ taraftan" yazıyordu; bu yanlış anlamaydı, kural "kendi sahasından" olarak düzeltildi. Animasyonlarda top örnek olarak sağdan gelir ama metinler taraf dayatmaz.)
- **Serbest atış dizilişi (FIBA):** Ribaund yerlerinde en fazla 3 savunmacı ve 2 hücumcu durur, potaya en yakın yerler savunmanındır; top atıcının elinden çıkınca içeri girilebilir.
- **Alt menü:** Öğren, İzle, Top kimde?, Quiz, Oyunlar. Çiz ve Sözlük ana sayfada.
- **YouTube videoları:** Derslerin "Neden?" adımında "Videoda izle" linkleri var. Videolar uygulamaya gömülmez, dokununca YouTube'da açılır; böylece uygulamaya reklam ve takip kodu girmez. Her video YouTube oEmbed ile var olduğu doğrulanarak eklendi; içerikleri izlenmeden seçildi (başlık ve kanala göre), aile beğenmezse `src/learn/path.json`'dan çıkarılır. Çoğu İngilizcedir; çocuğa uygun Türkçe kaynak çok az bulundu.
- **Canlı izle / Sen savun:** 4 hazır hücum akışı (top ters tarafa, kanattan sürüş, pas ver ve kat et, pivota pas). Savunma her karede kural motoruyla hesaplanır ve yarım adım geriden takip eder. "Sen savun"da puan, doğru yerde (1,3 m) geçen sürenin oranıdır; top el değiştirince 0,9 sn tepki süresi tanınır. "Her pozisyon" modunda varsayılan savunmacı o akışta en çok yer değiştiren pozisyondur; kıpırdamadan durmanın yarım puanın altında kaldığı testle doğrulanır.
- **Üçlük Yarışması görünümleri:** Sepetler sol köşe, tepe ve sağ köşede. Köşelerde kamera yanda, pano yüzüyle görünür; fizikte pano kapalıdır (köşeden panoya çarptırılamaz) ve mesafe FIBA köşe üçlüğü olan 6,6 m'dir. Sağ köşede sahne aynalanır. Tepede kamera atıcının arkasındadır (perspektif izdüşümü); bu görünümde açı 55° sabittir, aşağı çekme sadece gücü belirler ve güç aralığı daraltılmıştır ki 8 yaşındaki bir çocuk için sokma penceresi yeterince geniş olsun (testle doğrulanır). Sol üstte küçük saha haritası atıcının yerini gösterir.
- **Pozisyonları tanıyalım:** İlk açılış üç adım: ad/numara/renk → 8 sayfalık pozisyon turu (diziliş, her pozisyona bir sayfa, "önemli sır": herkes her pozisyonu öğrenir, "sana hangisi uyabilir?") → pozisyon seçimi. Her pozisyon sayfasında oyuncunun bölgesi renkli alanla gösterilir ve tipik hareketi kısa bir döngülü animasyonla oynar (veri `src/learn/positionTour.ts`, kurallar testle denetlenir). Turdaki öneri sadece rozettir, seçimi kilitlemez; "Her pozisyon" en üstte önerilir. Tur atlanabilir ve sonradan ana sayfadaki "Pozisyonlar" (`#/pozisyonlar`) ile tekrar izlenebilir.
- **Quiz durum soruları:** Oyun adımlarından ve kural motorundan üretilen sorulara ek olarak `src/quiz/situations.ts`'te elle yazılmış 30 durum var (her pozisyona 4 hücum + 2 savunma). Savunma durumlarında doğru yeri yine kural motoru hesaplar, böylece motorla çelişmez. Her 10 soruluk turda en az 3 durum sorusu gelir ve tekrar etmez.
- **NBA yıldızları ve takımları:** Açılışın 4. adımında (atlanabilir) favori yıldız ve takım seçilir; "Benim yıldızım" (`#/yildizim`) ekranında kısa bilgiler, imza hareketi ve videolar var. Logo ya da fotoğraf kullanılmaz; formalar takım renkleriyle çizilir. Videolar YouTube **arama** linkleridir (belirli video yerine): linkler hiç bozulmaz, hep güncel kalır ve uygulamaya gömülü oynatıcı (reklam/takip) girmez. Bilgiler 2026 başı itibarıyla doğrulanabilir, değişmeyecek türden seçildi (şampiyonluklar, ödüller); oyuncuların "bugünkü takımı" yerine en çok tanındığı takım yazılır. Pozisyon turunda her pozisyonun yıldızları (efsaneler önce, iki Türk oyuncu dahil) gösterilir.
- **Üçlük Yarışması, karşıdan atış:** Karşıdan bakınca topun ne kadar uzağa gideceği anlaşılmadığı için üç yardım eklendi: sağda dikey güç çubuğu (yeşil bölge = sokan güç, gri çizgi = son atışın), sol üstte "yandan bakış" penceresi (çekerken topun yayı, atışta top) ve kaçan atışta "Kısa kaldı / Uzun gitti" uyarısı. Gerçek sokma aralığı çok dar (çubuğun ~%6'sı) olduğu için yeşil bölge iki yana genişletildi ve bu bölgedeki her atış sokan aralığa taşınır; bölgenin her noktasından atışın girdiği testle doğrulanır.
- **Gelişim raporu (`#/gelisim`):** Quiz'deki ve derslerdeki her cevap (ilk deneme) profil başına kaydedilir: zaman, soru türü, pozisyon, soru anahtarı, doğru/yanlış, hedefe uzaklık. Rapor; genel doğruluk, son 7 gün ile önceki 7 günün farkı, üst üste gün, haftalık doğruluk grafiği, tür/pozisyon/savunma durumuna göre doğruluk, zorlandığı konular ve son oturumları gösterir. Birden çok profil varsa üstten oyuncu seçilir. Cevaplar aile eşitlemesine ve yedek dosyasına girer (ad/forma girmez); eşitlemede iki cihazın kayıtları birleştirilir. Profil başına en yeni 3000 cevap tutulur (yaklaşık 300 quiz turu). Kayıt bu sürümle başladı; önceki cevaplar yoktur.
- **Terim: "kat etmek" (cut):** Topsuz oyuncunun boşa çıkmak için ani koşusu, ailenin isteğiyle "kesme" yerine "kat etmek / kat" olarak yazılır (V kat, arka kapı kat, pas ver ve kat et). Türkçe basketbol taktik terimleri için resmi ve açık bir sözlük bulunamadı: TBF'nin Türkçe kural kitabı internette açık değil, FIBA'nın kural kitabı ve FIBA Europe terim listesi yalnızca İngilizce. Kural terimleri (faul, adım, 3 saniye, serbest atış) bilinen kullanımlarıyla, taktik terimleri antrenörlerin sahada kullandığı dille yazılır. Kodda kimlikler (ör. `v-kesme`, `kesenAdam`) eşitleme ve ilerleme kayıtları bozulmasın diye değiştirilmedi.
- **Üçlük Yarışması (yeniden):** Sürükle-fırlat ve karşıdan görünüm kaldırıldı. Yarışmadaki gibi 5 sepet (sol köşe, sol kanat, tepe, sağ kanat, sağ köşe), hepsi yandan görünüş; sağ taraf aynalı. Atış "basılı tut, çubuk yeşildeyken bırak": açı sabit (52°), çubuk 1,8 saniyede dolup boşalır. Yeşil bölge fizikten hesaplanır ve iki yana biraz genişletilir; yeşilde bırakılan her atış girer, dışı kaçar (testle doğrulanır).
- **Smaç Uçuşu:** Eski zamanlama tabanlı smaç oyunu yerine cxong/Dunkman (MIT, Ludum Dare 46) oyununun mekaniği uyarlandı: potaya uçarken savunmacıların savurduğu kollardan topu kaçırırsın. Desenler ve zorluk artışı orijinalden, süre 40 saniyeye ölçeklendi; çarpışma yarıçapı biraz küçültüldü ve 4 can verildi. Dokunmatik kontrol göreli (parmak topu kapatmasın). Kaçan bir bilgisayar oyuncusunun çoğu oyunu kazandığı testle doğrulanır.
- **Ribaund Kap kaldırıldı → Top Sürme Ritmi:** Ribaund oyunu aile beğenmediği için çıkarıldı (eski skorlar silinmesin diye `ribaund-kap` kimliği kayıt listesinde duruyor). Yerine ritim oyunu geldi: toplar iki şeritte iner, çizgiye gelince doğru ele (sol/sağ) dokunulur; crossover, bacak arası, arkadan desenleri var, ritim 45 saniyede 0,72'den 0,36 saniyeye hızlanır. Zamanlama: ±85 ms "Süper", ±180 ms "İyi"; her 8 seride çarpan artar (en fazla x4).
- **Funderstruck hikâyesi:** Tek başına oyun yerine "Like {ad}" gibi 5 bölümlük bir hikâye oldu (`#/funderstruck`): yıldırım çarpan top, Potaris gezegeninden gelen Zıpzıplar'a karşı uzay maçı. Bölümler mevcut oyunları uzay temasıyla kullanır (yıldırımlı şut, uzaylı kollarına karşı smaç, uzay üçlük yarışması, uzaylı slalomu, galaksi finali). Uzaylılar ve gezegen bu projeye ait özgün karakterlerdir; bir filmin adı, karakteri ya da görüntüsü kullanılmaz. İlerleme `funder-hikaye` oyun kaydında tutulur. Yıldırımlı şut ve son saniye şutları da artık "basılı tut, yeşilde bırak" ile atılır.
- **Basketbol filmleri (`#/filmler`):** 50 film, en iyiden en kötüye. Sıra eleştirmen ve izleyici beğenisinin genel bilinen durumuna göre derlendi (resmî bir liste değil; veri `src/films/data.ts`). Her filmde ABD yaş derecelendirmesine göre etiket var (Aile = G/PG, 13+ = PG-13, 18+ = R) ve "Aile için" / "Belgeseller" filtreleri. Fragman linkleri YouTube aramasıdır (`<ad> <yıl> trailer`): belirli bir video kaldırılsa bile link bozulmaz ve uygulamaya oynatıcı gömülmez.
- **Maç simülatörü prototipi (`#/mac`, Faz 1):** Grafikten bağımsız, deterministik maç motoru (`src/match/engine/`): 1v1/2v2/3v3 yarım saha, check-ball kuralı, 14 sn şut saati, kural tabanlı yapay zekâ (boşluk, kat etme, ver-kaç, adam adama + yardım savunması, closeout), sanal koç (4 seviye) ve takım oyunu ölçüleri. Üç görünüm aynı durumu okur: A taktik (SVG), B retro piksel, C modern 2.5D (Canvas). Bağımlılık eklenmedi (Phaser/PixiJS yerine Canvas 2D; çevrimdışı PWA ve paket boyutu için). Grafikler geçici çizimdir; nihai yön kullanıcı kararını bekliyor. Ayrıntılar `docs/` altında.
- **Faz 1b (maç):** Retro piksel görünüm öncelikli oyun grafiği (A taktik ve C modern korunuyor, üçü aynı motoru kullanıyor). Karakterler kodla çizilir ve önbelleğe alınır (özgün piksel sanatı, dış görsel yok). Sesler Web Audio ile üretilir (dosya yok, lisans sorunu yok). Kurallar oyunun basitleştirilmiş kurallarıdır (check-ball, 14 sn, şut faulü + serbest atış, kenardan top) ve ekranda "resmî kural değildir" diye belirtilir. Başlangıç seviyesinde koç önemli hatalarda oyunu durdurur ve "Tekrar dene" ile birkaç saniye önceye döndürür. Eğitim maçında hep kendi karakterin; serbest maçta oyuncu değiştirme açık.
- **Önizleme adresi:** GitHub Pages depo başına tek site yayınladığı ve o site main'den geldiği için dal önizlemesi Pages'e konmadı (canlı siteyi değiştirirdi). Önizleme, eşitleme kapalı derlenip özel bir claude.ai sayfası olarak yayınlandı.
- **Bağımlılıklar:** zod 4, vite 6, vitest 4, vite-plugin-pwa 1.x; `npm audit` 0 açık. npm 10.9'daki bir hata nedeniyle kilit dosyası npm 11 ile üretiliyor (`npx npm@11 install --package-lock-only`), `npm ci` npm 10 ile çalışıyor.
- **Faz 2A (akademi):** Dersler veri, tek bir ders motoru oynatır (12 blok türü). Yeni depolama alanı açılmadı: ilerleme, yıldız, favori, son açılış, günlük hedef ve süre mevcut `progress` haritasında önekli anahtarlarla (`ak:*`, eşitlemede büyük değer kalır), cevaplar mevcut `answers` listesinde (`ak:<ders>:<blok>`, `iq:…`) tutulur; böylece eski cihazlarla eşitleme bozulmaz. Eski 17 dersin kimlikleri korundu. XP, seviye, IQ puanı oyun içidir; ekranda gerçek beceri/zekâ ölçümü olmadığı yazar. Kalp/can gibi ceza mekaniği kullanılmadı. Beceri hakkında en az 4 ilk-deneme cevabı olmadan hüküm verilmez. Yaşlar öneridir; hiçbir akademi kilitli değildir; içeriği yazılmamış akademiler "hazırlanıyor" diye gösterilir. Maç senaryoları faul kuralını kapatır (tek davranışa odak).
- **Faz 2B (Rising Star ve All-Star):** Seçeneklerin "alternatif sonucu" elle yazılmaz: seçenek eylem verisi taşır, sonuç sahne geometrisinden hesaplanır (`src/academy/branch.ts`) ve doğrulayıcı "doğru" denen seçeneğin sahada gerçekten iyi sonuçlandığını kontrol eder. Koç başarısızlık mesajı senaryonun değil, gerçekleşen motor olayının (pas arası, top çalındı, hücum süresi…) metnidir. Taktiklerde oyuncu görevleri (`roles`) ve savunmacı odak notları veri olarak tutulur; İzle ekranı, IQ "görev" modu ve dersler aynı veriyi kullanır. Taktik Laboratuvarı yalnızca kural motorunun hesapladığı sonuçları gösterir; sahte sonuç üretmez. Alan savunması ve tam saha pres dersleri yaş grubu/organizasyon kısıtı notu taşır (doğrulayıcı zorunlu tutar). Senaryolardaki "anchor" (yerinde kalan pivot, top oyuna girene kadar bekleyen savunmacı) öğretim için yapılmış bir basitleştirmedir. Yeni depolama alanı açılmadı; Rookie ders kimlikleri ve ilerlemeler korunur.
