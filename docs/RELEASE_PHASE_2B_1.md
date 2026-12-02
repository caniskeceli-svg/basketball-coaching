# Faz 2B.1 · Teslim raporu

**2 Aralık 2026 · Yerel geliştirme dalı · Canlı yayın kararı NO-GO**

## 1. Başlangıç Git durumu

Çalışma klasörü `C:/basket-taktik/basketball-coaching`, dal `claude/basket-taktik-app-kme8nv`. Çalışma ağacı temizdi ve başlangıç commit’i `9c82f78` idi. `git ls-remote` geliştirme dalını `9c82f78`, `main` dalını `7d6f69a` olarak doğruladı. `97c6985` ve `9c82f78` ortak çalışma belgelerine ait değişikliklerdi.

## 2. Doğrulanan problemler

- İşaretçisi olmayan v1 verisi eski açılış sıfırlamasından sonra kaybolabiliyordu. `null` yedek kullanıcı hatası yerine istisna üretiyordu.
- Özel taktiğin serbest metni eski anonim yedekte taşınıyordu. Eşitleme katılımı, uzak aile bulunmadığı halde başarıya dönebiliyor ve geciken cevap eski bağlantıyı yeniden uygulayabiliyordu.
- Eski içerikte 245 tek doğru seçeneğin 241’inde doğru cevap ilk sıradaydı. Tek soruyu tekrar etmek beceri kanıtı sayısını artırıyordu.
- Senaryo testi, sayı sahibini bir basketten ve puan ile zamanı başka bir basketten okuyup yanlış başarı verdi. Pas görevleri önce yalnız top el değiştirmesine de dayanıyordu.
- İlk paket bütün rota ve içerikleri açıyordu. Lejant açılışta odağı içine almıyordu. Dikey telefon ölçümünde maçın alt araç satırı ekrana sığmıyordu.

## 3. Düzeltilen P0 problemleri

v1 ve v2 açılışı, bozuk kayıt kurtarma, emniyet kopyası ve önceki sürüm işaretçisi düzeltildi. Kişisel kurtarma yedeğine kaydedilmiş veri alanları dahil edildi. Paylaşılan özel taktikten profil bilgileri ve serbest metin çıkarıldı. Yerel istemci sentetik bağlantı yarışlarında doğrulandı.

## 4. Düzeltilen P1 problemleri

Seçim sırası ve ölçüm algoritması, FIBA 2026 örnekleri, ders uygulamaları, senaryo olayları, rota paketleri, klavye/dokunma ve retro maç görünümü güncellendi. Yedek içe aktarma doğrulaması, kota bildirimi, JSONB anahtar sırasından bağımsız eşitleme karşılaştırması ve yerel taktik raporu komutu düzeltildi.

## 5. Açık kalan problemler

- **P0 aile erişimi.** Kalıcı kodun iptali ve yenilenmesi, üye/cihaz yetkisi, oran sınırı ve pasif ailelerin saklama politikası sunucuda çözülmeli. Ayrı test projesinde doğrulama ve geçiş onayı gerekiyor.
- **P1 sekme yarışı.** Okuma ve yazma en güncel kayda dayanıyor. Eşzamanlı iki sekmenin oku–değiştir–yaz işlemi hâlâ atomik değil.
- Akademiye ilk girişte üç içerik paketi de açılıyor. Taktik kataloğu, ilgili ilk görsel bölüm veya İzle/Quiz açılınca birlikte yükleniyor. Ünite ve taktik kimliği başına yükleme sonraki ölçekleme adımıdır.
- Gerçek telefon, fiziksel ses, gözetimli çocuk akışı ve uzman antrenör/hakem onayı açık. Her senaryonun her alternatifini insanla tamamlama kapsamı da açık.

## 6. Veri göçü ve kurtarma testleri

Sentetik testlerde işaretçisiz v1’de profil, kaydedilmiş çizim ve ayarlar taşındı. İkinci açılış aynı v2 kaydını korudu. v2’de iki profil, ders ilerlemesi, quiz/akademi cevapları, taktikler, oyun skorları ve tema tercihleri doğrulandı. Bozuk/eksik veri, geçerli günlük yedek, ileri sürüm, kota, karantina ve emniyet kopyası test edildi.

Chrome’da eski sürümün service worker’ı varken yeni sürüm kuruldu. Eski sekme kapandıktan sonra yeni sürüm açıldı. Sonra bekleyen yeni worker için Güncelle düğmesi doğrulandı. Önceki pakete geri dönüşte v2 alanları ve çevrimdışı kazanılan ders ilerlemesi korundu. İlk yayımlanmış sürüme veya geçiş işaretçisini tanımayan başka bir sürüme dönüş ayrı senaryodur.

## 7. Yedek ve paylaşım gizliliği

Kişisel dosya kaydedilmiş profilleri, ayarları, skorları, cevapları ve taktik metnini taşır. Geri yükleme önce dosyayı denetler, onay ve emniyet kopyası alır, sonra yerel veriyle birleştirir. Bozuk JSON, `null`, eksik alan, yanlış sürüm, fazla büyük dosya ve yazma hatası test edildi. Eski anonim v2 dosyaları da açılabilir. Aile kodu, cihaz dili/sesi ve kaydedilmemiş taslak cihaz kapsamındadır.

Paylaşım önizlemesi sahayı gösterir. Taktik dosyası ve bağlantısı genel başlıkla geometriyi taşır. Bağlantının iletilebileceği ve geometriden bağlam çıkarılabileceği açıklanır. Başlangıç commit’inde bulunan bir kişisel test referansı üç dosyayla eşleşiyordu, güncel kaynak ve belge taramasında aynı referans için eşleşme sıfır. Eski Git kopyaları konusunda görünürlük ve geçmiş kararı açık. [Gizlilik ve risk sınırları](SECURITY_AND_PRIVACY.md)

## 8. Aile erişimi

Katılma, mevcut aileyi ve tamamlanmış uzak işlemi bekler. Hata eski bağlantı ve yerel kayıtları korur. Ayrılma veya aile değişimi bekleyen isteği iptal eder ve sonradan gelen yanıtı başka aileye uygulamaz. Sunucunun daha önce kabul ettiği yazı geri alınamaz. Bağlı cihazlar eşitlemeye devam eder. Yeni cihaz açık seçimle bağlantı kurar. Yerelde sahte sunucuyla doğrulandı.

Sunucu önerisi kalıcı aile kimliği, doğrulanmış sahiplik, cihaz oturumu, kısa ömürlü davet, iptal, oran sınırı, saklama ve kademeli geçişten oluşur. Pilot ve geri dönüş kabul ölçütleri [güvenlik planındadır](SECURITY_AND_PRIVACY.md#ayrı-aile-erişim-kararı-ve-geçiş-planı).

## 9. Soru ve cevap sistemi

Ders, IQ ve perspektif ekranı seçenekleri tohumlu olarak karıştırır. Bir soru açıkken sıra korunur. Tek ve çoklu seçim ile açıklamalar seçenek kimliğine bağlanır. Sıralama alıştırması hazır doğru sırayla başlamaz. Eski seçeneklerde mevcut TR metninden türetilmiş kimlik, yeni üretilen seçeneklerde açık kimlik kullanılır. Kalıcı cevap anahtarı ders/blok olarak kaldı. Quiz konum soruları seçenek sırasına dayanmaz. Hakem mini oyununun mevcut karıştırma ve karar kimliği kontrol edildi.

## 10. Adaptif öğrenme

Aynı soru farklı oturum veya ders/IQ ekranlarında yeniden çözülse bile yeni bağımsız kanıt üretmez. Yardımsız ilk denemeler, farklı saha düzenleri, perspektifler ve senaryo rolleri değerlendirilir. Alternatif senaryo çözümü geçerli ilerlemeye yazılabilir. Ana kazanımın kanıtı için ana koşul aranır. İpucu ve sonradan doğru cevap oturumda kaydedilir. Hata kütüphanesi sonraki yardımsız doğru denemeyi, aralıklı tekrar ise zamanında gelen oturumu kullanır. Mevcut XP, yıldız, tamamlama ve geçmiş kayıtları korunur. IQ uygulama içi geri bildirim ölçüsüdür.

## 11. Basketbol bilgisi ve kaynaklar

1 Ekim 2026 yürürlük tarihli FIBA 5’e 5 v1.1 kullanıldı. Madde 42 takım faulü ve top kontrolü, Madde 34.2.3 son iki dakika top çıkarma faulü, Madde 36 teknik faul kategorileri, Madde 37–38 oyunun akışını bozan ve kasti fauller, Madde 44 serbest atış yerleri ve giriş zamanını düzenler. Ayrıca pivot, adımlama, boyalıda üç saniye, hücum saati, geri saha, yarım daire, çember müdahalesi ve dip çizgi çıkarması örnekleri düzeltildi. Kaynak bağlantıları TR/EN ders özetinde görünür. [FIBA kural kitabı](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-1.pdf) · [TBF 2026 duyurusu](https://tbf.org.tr/ligler/16848/haber/fiba-resmi-basketbol-kurallarindaki-degisiklikleri-yayimladi-2026-07-23)

TBF organizasyon, FIBA Mini ve Jr. NBA/USA Basketball çocuk rehberi, NBA lig kuralları ve uygulamanın arcade kuralı farklı bağlamlarla belirtilir. İç inceleme statüsü korunur. [Ders incelemesi](LESSON_QUALITY_REVIEW.md)

## 12. İyileştirilen dersler

315 ders tarandı. Anlatım ve çoktan seçime dayalı 67 ders ayrı ayrı değerlendirildi. 42 derse uygulama eklendi. Bunların 23’ü All-Star. Pas hedefi, rota çizme, duraklatmalı animasyon, çoklu perspektif, saha bölgesi, eşli antrenman ve mevcut motor senaryosu kullanıldı. 25 dersin kazanımı metin ve seçimle çalışılır. Ders, taktik ve senaryo sayıları 315, 80 ve 52’dir. [67 dersin listesi](LESSON_QUALITY_REVIEW.md#yalnızca-anlatım-ve-seçim-içeren-67-ders)

## 13. Maç senaryosu testleri

52 senaryonun kurulum ve sınırları, altı tohumlu bot denemeleri, bekleme ve tuş kullanmadan yön değiştirme kontrolü çalıştı. Seçilebilir roller kurulumda doğrulandı. Kısa pas ile potaya yakın yakalama aynı olayı, sayı sahibi ile süre/puan aynı basketi gerektiriyor. Gerçek pas yakalama, pas sonrasında hareket, erken/geç basket ve pas arası/çalma ayrımı için regresyonlar eklendi. Tarayıcıda gerçek tuş, dokunma, ipucu, yeniden başlatma ve derse dönüş örneklendi. Bot doğrulaması her alternatifin insanla oynanabilirliğine ilişkin incelemeyi tamamlamaz.

## 14. Performans ve çevrimdışı erişim

Chrome başsız, 1280 × 860, dört kat CPU yavaşlatma, aynı yerel gzip sunucusu, aynı sentetik veri. Her sürüm için beş temiz bağlam ve medyan. Zaman ölçümleri tarayıcı emülasyonudur. JS belleği ana sayfa → akademi → ders → maç akışının ardından çöp toplama sonrası ölçüldü.

| Ölçüm | Önce | Sonra |
|---|---:|---:|
| Ana JS dosyası | 1.515,51 kB | 319,69 kB |
| Ana JS gzip | 464,98 kB | 111,74 kB |
| Ana sayfada indirilen JS gzip | 467,34 kB | 141,92 kB |
| İlk içerik görünümü | 332 ms | 220 ms |
| Akademi ilk rota geçişi | 18,0 ms | 81,7 ms |
| Metinle başlayan ders ilk geçişi | 20,0 ms | 31,3 ms |
| Maç ayarları ilk geçişi | 9,7 ms | 26,1 ms |
| Maç açıldıktan sonra JS heap | 7,10 MB | 6,34 MB |
| Kurulum önbelleği | 15 kalem, 1.596,99 KiB | 73 kalem, 1.666,59 KiB |

Ana sayfanın JS aktarımı yaklaşık %70 azaldı. Rotalara ilk geçişte ek yükleme var. Workbox kapsamı daha çok dosyaya yayıldı. Çevrimiçi kurulumdan sonra Akademi, ders, senaryo, taktik ve maç çevrimdışı yeniden açıldı. Bir ders çevrimdışı tamamlandı ve puanı yeniden yükleme sonrasında kaldı. Ekran ve ham ölçüm kanıtları yerel `test-results/release-2b1` klasöründedir.

## 15. Mobil ve erişilebilirlik

Lejant diyaloğu açıldığında odağı alır, Tab döngüde kalır, Escape odağı düğmeye döndürür. Konum, rota ve bölge çalışmaları ok düğmeleriyle yapılabilir. Pas hedefi ve editör oyuncusu düğmeyle seçilebilir. 360 × 640, 640 × 360, 834 × 1112 ve 1280 × 860 Chrome görünümlerinde maç araç çubuğu kontrol edildi. Retro topta kontrastlı kenar, kontrol edilen oyuncuda ayak halkası ve üst işaret görünür. PWA manifesti iki yönü kabul eder.

## 16. Gerçek test sonuçları

| Kontrol | Yerel sonuç |
|---|---|
| TypeScript, ESLint ve diff denetimi | Geçti |
| Kilit dosyasından temiz `npm ci` | Geçti. ESLint sürüm desteği ve esbuild kurulum betiği için npm uyarıları görüldü. |
| Vitest birim ve entegrasyon | 30 dosya, 746 test |
| Playwright, Chrome emülasyonu ve masaüstü | 33 geçti, 5 cihaza özel atlama |
| Üretim derlemesi | Geçti. Zod kaynak yorumlarına ilişkin iki Rollup uyarısı var. |
| İçerik doğrulama, akademi raporu, taktik HTML çıktısı | Geçti |
| npm audit ve yalnız üretim bağımlılıkları | İkisinde de 0 bulgu |
| PWA, v1, v2, çevrimdışı kayıt ve geri dönüş | Geçti |
| GitHub Actions ve fiziksel cihaz | Yerel teslimin dışında, sonuç bekliyor |

Windows’ta uygulama kontrolleri Node.js 24.22.3 ve npm 11.19.1 ile koştu. `.nvmrc` ve CI Node.js 22’yi kullanır. Tarayıcı paketinde üretim eşitleme değerleri bulunmadığı doğrulandı. Sunucu SQL’i ve gerçek aile politikası testleri ayrı test projesi gerektirir.

Ara denemede PWA betiği kurulumun tamamlanmasını erken varsayıyordu. Bekleyen ve etkin worker durumları ayrı izlenerek aynı derlemelerle yeniden koşuldu. Sonraki Playwright denemesinde eski perspektif testi yükleme sırasında ikinci bir Devam düğmesini bekledi. Dört rolün cevabını ve ders sonunu doğrulayan senaryo geçen koşuma dahil edildi.

## 17. Değiştirilen dosyalar ve commit’ler

| Commit | Ana dosyalar |
|---|---|
| `3bc80ca` — 2B.1A | `src/state/store.ts`, `src/state/backup.ts`, `src/share/privacy.ts`, `src/sync/client.ts` ve veri testleri |
| `51945f2` — 2B.1B | `src/academy/choices.ts`, `src/academy/progress.ts`, ders metinleri, `src/match/scenario` ve öğrenme testleri |
| `265cc17` — 2B.1C | `src/App.tsx`, `vite.config.ts`, `src/components/Modal.tsx`, saha kontrolleri, render ve rapor araçları |
| Bu raporu içeren 2B.1D | Son yerleşim ve ders yükleme düzeltmeleri, `scripts/verify-release.mjs`, Playwright, CI ve devir belgeleri |

## 18. Güncellenen proje belgeleri

Ortak kurallar ve devir, durum, backlog, kararlar, yol haritası, mimari, test stratejisi, güvenlik, müfredat, README ve sürüm notları güncellendi. `AI_WORKFLOW.md` ve `AI_PROMPTS.md` ortak şablonlarının kullanımı [devir kaydında](HANDOVER.md) sürüyor.

## 19. Manuel cihaz testi

1. Eşitlemesi kapalı HTTPS test sürümünü iPhone ve Android’de sentetik adla aç. Mobil ana ekrana kur. Kurulumdan sonra uçak modunda Akademi ve bir ders aç, cevapla, yeniden yükle.
2. Retro 2’ye 2 maçı aç. Dikey ve yatayda topu ve sarı işaretli oyuncuyu bul. Joystick ile giderken Pas veya Şut’a ikinci parmakla bas. Maçı duraklatıp Ayarlar’a dön. Sesin açık ve kapalı çalıştığını kulakla kontrol et.
3. Bir çocukla yetişkin gözetiminde kısa ders, klavyeyle veya dokunarak konum sorusu ve bir senaryo dene. Takıldığı adımı kaydet. Antrenör/hakemle takım faulü, geç top çıkarma, teknik/kasti faul ve serbest atışı kontrol et.

## 20. GitHub Desktop işlemleri

GitHub Desktop’ta **basketball-coaching** deposunda `claude/basket-taktik-app-kme8nv` dalını seç. **Push origin** ile dört yerel commit’i gönder. Dal için **Actions** kontrollerini doğrula. Canlı dal ve yayın kararı Bölüm 21’de.

## 21. GO / NO-GO

- [x] Yerel veri taşıma, kurtarma, gizlilik ve eşitleme istemcisi regresyonları.
- [x] İçerik doğrulama, üretim paketi ve Chrome regresyonu.
- [x] SW güncelleme, çevrimdışı kayıt ve önceki pakete dönme.
- [ ] Sunucu aile erişimi, iptal/yenileme, oran sınırı ve saklama.
- [ ] Gerçek cihaz, fiziksel ses, gözetimli çocuk testi ve kural uzmanı.
- [ ] Bu commit’ler için GitHub Actions sonucu ve yayın onayı.

**Karar NO-GO.** En önemli açık P0, aile kodunun sunucudaki uzun ömürlü yetkisidir. Yerel ve eşitlemesi kapalı değerlendirme yapılabilir.

## 22. Sıradaki geliştirme görevi

Ayrı sentetik Supabase projesinde aile üyeliği ve iptal edilebilir daveti doğrula. Ardından geçiş, geri dönüş ve saklama kapılarını ölç. Fiziksel cihaz ve uzman doğrulamasını kaydet. Faz 2C yeni içerik üretimi ayrı kullanıcı kararıyla başlar.
