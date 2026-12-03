# Basket Taktik ortak proje kuralları

Bu dosya Claude Code ve Codex için ortak çalışma talimatıdır. Her oturumda okunur. Ortak talimat değişiklikleri önce burada yapılır. Araç dosyaları bu kurala bağlanır ve kendi araçlarına özgü uygulamayı tarif eder. Kullanıcının güncel talimatı oturumun kapsamını ve yetkilerini belirler. Kurallar çeliştiğinde hangi talimatın uygulandığını teslimde kaydet.

## Ürün ve geliştirme ilkeleri

- Basket Taktik, bir çocuğun topsuz yerleşim, boşluk, pas, pas sonrası hareket, adam adama ve yardım savunması, set, top çıkarma ve geçiş kararlarını sahada uygulayabilmesi için geliştirilir. Kısa açıklama, görünür taktik, anlamlı karar ve yeniden deneme birlikte çalışmalıdır.
- Üç ürün hattını destekle. Akademi gerçek saha anlayışını geliştirir. Oyunlar kendi başına keyifli ve tekrar oynanabilir olmalıdır. Dijital koçluk ileride oyuncu, veli, koç ve kulüp iş akışlarını destekler. Dijital öğrenme, oyun içi kariyer ve gerçek saha performansı ayrı ölçülür.
- Birincil ölçüt ürün kalitesidir. Gerektiğinde kaynak kodu, alternatifleri, teknik borcu, erişilebilirliği ve gerçek kullanım akışlarını derinlemesine incele. Önceki aracın tamamlanma iddiasını kaynak kodu ve çalıştırılmış testlerle doğrula. Çalışan işlevleri gerekçesiz yeniden yazma.
- Yeni işe başlamadan fazı, kapsamı ve doğrulanabilir kabul ölçütlerini belirle. Bulguyu kaynak, etki, çözüm, önem ve önerilen fazla kaydet. İnceleme ve raporlama kapsamındaki sorunları backlog'a al.
- Ürün iletişimi, README, kullanıcı metinleri, kod yorumları ve commit mesajları Türkçedir. İngilizce ürün çevirisini aynı değişiklikte tamamla. Var olan kod adlandırmalarını ve kullanıcı terimlerini koru. Türkçe basketbol metinlerinde topsuz koşu için “kat etmek” kullan. Veriye bağlanan eski kimlikleri koru.

## Oturum başlangıcı

1. Gerçek Git kökünü ve aktif dalı doğrula. Çalışma ağacı, staged/unstaged dosyalar, takip edilmeyen değişiklikler, upstream ve son commit'leri incele. Yerel ve uzak dal uçlarını karşılaştır. Uzak sunucuya erişim yoksa yerel `origin/*` referanslarının hangi bilgiyi kanıtladığını açıkça belirt. Beklenen depo veya dal uyuşmazlığını dosya değişikliğinden önce bildir.
2. Bu dosyadan sonra [araçlar arası protokolü](docs/AI_WORKFLOW.md) ve [prompt standardını](docs/AI_PROMPTS.md), ardından sırasıyla [geliştirme durumunu](docs/DEVELOPMENT_STATUS.md), [devir kaydını](docs/HANDOVER.md) ve [backlog'u](docs/BACKLOG.md) oku. Göreve göre yol haritası, mimari, kararlar ve konu belgelerine geç. İlk kez devralırken çalışma ağacı ile son teslimi karşılaştır.
3. Yeni talimatı yol haritası ve geçmiş kararlarla karşılaştır. Planla uyuşmayan kullanıcı tercihini belirt ve geçerli kapsamı kullan. Kanıt gerektiren iddiaları ilgili kodla ve çalıştırılabilen testlerle kontrol et. Yerel değişikliklerin üzerine yazma ve uzak dal ayrışmasını otomatik birleştirme.

## Mimari ve kodlama

- React ve TypeScript ile mevcut modüllerin normal giriş noktalarını kullan. `strict` ve `noUncheckedIndexedAccess` geçerlidir. Kart, saha, durum, içerik ve hesaplama sorumluluklarını ayır. Harici veri sınırlarında çalışma zamanı şemasını ve boyut sınırlarını koru. Mevcut mantığı, veri türlerini ve görünüm bileşenlerini yeniden kullan.
- `src/court/` ve `src/anim/` ortak taktik sahası ve zaman çizelgesini sağlar. Koordinatlar metre cinsinden, `x` soldan sağa ve `y` üst dip çizgiden aşağı ölçülür. `src/engine/` taktik savunma motorunu, `src/match/engine/` canlı maç simülasyonunu, `src/academy/` ders ve gelişimi, `src/games/` mini oyunları içerir. Ayrıntılar [mimaride](docs/ARCHITECTURE.md) ve [maç motoru tasarımında](docs/GAME_ENGINE_DESIGN.md).
- React, çizim ve gerçek zaman bilgisini simülasyon motorundan uzak tut. Sabit simülasyon adımı, tohumlu RNG, tipli girdi, açık maç evreleri ve motor olaylarını koru. Eşit tohum, başlangıç durumu ve girdi dizisi için deterministik davranışı test et. Standart ve arcade kurallarının sınırını ekranda açıkça yaz. Aynı durumu okuyan A (Taktik 2D), B (Retro Pixel Art) ve C (Modern 2.5D) görünümlerini koru. B oyun görünümünün şu anki önceliğidir. Nihai sanat yönü ürün kararıdır.
- Taktik JSON'larında oyuncu konumları adımın sonunu, oklar önceki adımdan bu konuma hareketi temsil eder. Kurulum adımı oksuzdur. Pas oku alıcıyı belirtir. `order` animasyon sırasını, `roles` ve `focusNote` oyuncu perspektiflerini besler. `scripts/playkit.ts` ortak üretim yardımcılarıdır. Şema, içerik kuralları ve adım sonu pozisyon testlerini koru. Taktik üreticileri mevcut numara aralıklarını yeniden yazar, değişiklik kapsamına ve elle düzenlenen veriye dikkat et.
- `src/state/store.ts` değişmeden önce okuyup uyumluluk ve geçişleri anla. Profiller, çizimler, oyun kimlikleri, ders kimlikleri, blok cevap anahtarları ve `data.v2` biçimi geçmiş ilerlemeye bağlıdır. Kalıcı veriyi `update` ve türüne uygun yazma yardımcılarıyla değiştir. Damgaları, silme izlerini, yedekleri, v1 okumasını ve karantinayı koru. `RESET_EPOCH` ve `RESET_AT` toplu veri davranışını etkiler. Bunların değişmesi açık yetki gerektirir.
- Arayüz dizgileri `src/i18n/tr.json` ve `src/i18n/en.json` içinde tutulur. `t()` tipli, `tDyn()` hesaplanan anahtarlar, `lt()` iki dilli içerik içindir. `npm run i18n:sync` yeni anahtarları `TODO` olarak kopyalar. Türkçe ve İngilizce metni, yer tutucuları ve erişilebilir etiketleri doğrula.
- Yeni bağımlılığa somut gereksinim, lisans, paket boyutu, offline etkisi ve bakım maliyeti üzerinden karar ver. Üretim ve kilit dosyası değişikliklerini ilgili görevin kapsamına bağla. Oyun ve ürün referanslarından mekanik ve öğrenme yaklaşımı çıkar, özgün kod ve varlık üret. Kullanılan üçüncü taraf kod ve varlıkların lisans/atıflarını `THIRD_PARTY_NOTICES.md` ve [lisans belgesine](docs/THIRD_PARTY_LICENSES.md) işle.

## Eğitim, görsel kalite ve deneyim

- Müfredat kararlarını [Akademi Müfredatı](docs/ACADEMY_CURRICULUM.md) ve [Müfredat Tasarımı](docs/CURRICULUM_DESIGN.md) üzerinden takip et. Yaş ve ön dersler tavsiyedir. Akademi erişimini yaşa göre kilitleme. Her gerçek ders için benzersiz kimlik, açık kazanım, öğretim, anlamlı etkileşim, değerlendirme, seçeneklere açıklama, kaynak ve iki dilli metin gerekir. Fiziksel çalışmalar için yaş, güvenlik ve gözetim önerisini uygun içeriğe yaz.
- Kararların sahadaki sonuçlarını veriden, geometri veya motor olaylarından türet. Bağlama uygun alternatifleri kabul et, yanlış seçimin sonucunu açıkla ve yeniden deneme sağla. Resmî FIBA kuralı, mini basketbol/lig varyantı ve uygulama kuralı için kaynak ve kapsam ver. Uzman incelemesini gerçekten gerçekleştiren kişi/rol, tarih ve içerik sürümü üzerinden izlenebilir kıl. Otomatik doğrulama, içerik yazımı ve uzman incelemesi ayrı kanıtlardır.
- Yeni soru seçeneklerine metinden bağımsız, soru içinde benzersiz kimlik ver. Doğru cevap ve açıklama seçenek kimliğiyle eşleşsin. Bir ders güncellenirken kayıtlı ders kimliğini ve mevcut blok dizinlerini koru. Yeni blokları eklemeden önce konuma bağlı avantajı, ilk denemeyi, ipucunu ve tekrarın ölçüm etkisini kontrol et.
- Oyun içi XP, IQ, puan, rozet, seri ve kariyer verilerini uygulama içi geri bildirim olarak adlandır. Sanal koç kısa, somut ve destekleyici konuşur. Ders, oyun ve aktif kullanım kayıtlarını yetkili oyuncu, veli, okul ve platform raporları için asgari kapsamda işle. Reklam, üçüncü taraf analitik ve takip kodu, kumar benzeri ödüller, ücretli rastgele ödüller ve pay-to-win ekleme. Abonelik, ödeme ve satış ayrı onay gerektirir.
- Mobil öncelikli tasarla. Saha dikey, pota üstte. Temel dokunma hedefleri en az 48 CSS piksel. Telefon dikey ve yatay, 360 px ve masaüstü kullanımını dene. Fare, klavye ve dokunma akışlarını, odak yönetimini, renk dışı durum göstergelerini ve azaltılmış hareketi görevle ilgili ekranlarda doğrula. Çocukların ilk anlamlı eyleme kolayca ulaşması ve hata sonrası devam edebilmesi önceliklidir.
- Görsel kaliteyi çalışan uygulamada değerlendir. A'da taktik okunabilirliği, B'de piksel tutarlılığı ve hareket, C'de derinlik ve konum algısı önceliklidir. Ortak oyuncu/top silüetleri, okunabilir skor, animasyon ve ses tepkisi, duraklatma ve mobil performans için ekran görüntüsü ve oynanışla doğrulama yap. Özgün oyun sanatı ve sesi kullanım amacına uygun üret.

## Doğrulama ve kabul

- [Test stratejisine](docs/TEST_STRATEGY.md) göre değişen davranışın gerçek giriş noktalarını, hatalı girdileri, eski veriyi, yeniden denemeleri ve ilgili eşzamanlılık durumlarını doğrula. Gereksinim açısından önemli başarısız testleri koru ve nedenini incele. Eksik veya sahte bir özellik tamamlanmış sayılmaz.
- Doğrulama zinciri `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` ve ilgili `npm run test:e2e` kontrolleridir. Faz tamamlanışında tüm zinciri ve masaüstü/360 px tarayıcı kontrolünü çalıştır. İçerik için `npm run academy:report`, bağımlılık güvenliği için `npm audit` ve ilgili testler kullanılır. Kullanıcıya yönelik değişikliklerde gerçek cihaz ve kullanıcı doğrulaması yapılan kısım açıkça yazılır.
- Test verileri sentetik ve test tarayıcı profili temiz olmalıdır. Sunucusuz regresyon paketini ortam dosyalarını yüklemeden ve Supabase değerlerini boş tanımlayarak derle. Canlı adres ve anahtarın çıkmadığını paketten doğrula. Gerçek giriş gerektiren önizlemede ayrı test projesinin adresini ve yayınlanabilir anahtarını kullan. Önizlemeye canlıdan ayrı bir HTTPS adresi ver. Uygulama veya test için gerçek aile kaydına erişim ayrı yetki gerektirir.
- Depolama veya PWA davranışı değiştiğinde eski yerel veri ve tarayıcı önbelleğiyle güncelleme, çevrimdışı açılış ve güvenli geri dönüşü doğrula. Açık P0 varsa yayın kararını NO-GO olarak kaydet.

## Git, yayın ve veri güvenliği

- GitHub ortak kaynak deposudur. `main` onaylı canlı sürümdür. Geliştirme feature dalında yürür. Kullanıcının commit edilmemiş değişikliklerini koru. Aynı çalışma klasörünü aynı anda yalnızca bir araç düzenler. Paralel geliştirmede ayrı feature dalları ve worktree'ler kullan. Dalın güncel adını devir kaydından ve Git'ten doğrula.
- Commit ve feature push yetkisi oturuma göre belirlenir. Yetki varsa kaynak ve ilgili belgeleri birlikte kaydet. Yetki yoksa çalışma ağacında bırak ve dosyaları teslimde göster. Kullanıcıya gereken Git işlemlerini mümkün olduğunda GitHub Desktop üzerinden anlat.
- `main` dalına merge/push, canlı yayın, canlı veritabanına erişim/değişiklik, şema ve güvenlik politikası değişiklikleri, kullanıcı verisi silme ve toplu sıfırlama açık kullanıcı onayı gerektirir. Force push, dal silme, kullanıcı düzenlemelerini geri alma ve yıkıcı Git işlemlerini rutin süreçte kullanma. Özellikle `main` push'u GitHub Actions üzerinden Pages yayını başlatır. Feature önizlemesini ayrı, eşitlemesi kapalı yerel ortamda doğrula.
- Gerçek çocuk ve aile bilgilerini, kişisel sohbet geçmişini, erişim kodlarını, anahtarları ve gerçek veritabanı kayıtlarını repo, ekran görüntüsü, log ve teslim belgelerine ekleme. Oyun paylaşımı ve dışa aktarılan yedeklerde çocuk adı/forma numarası dahil kişisel alanları ve serbest metni denetle. Üretim gizli anahtarları tarayıcı paketi veya Git geçmişine konmaz. Ayrıntılar [güvenlik](docs/SECURITY_AND_PRIVACY.md) ve [veri mimarisi](docs/DATABASE_ARCHITECTURE.md) belgelerinde.

## Doğal dil komutları ve araç değişimi

Kullanıcı kısa doğal dil ifadeleriyle (araç değiştirme, devam etme, kaydetme, denetleme, durum sorma, yayın hazırlığı) çalışır. Niyetlerin listesi ve uygulanacak prosedür [AI_WORKFLOW](docs/AI_WORKFLOW.md) bölüm 3–8'de, devam promptunun zorunlu alanları [AI_PROMPTS](docs/AI_PROMPTS.md) bölüm 2'dedir. Bu protokol araçtan bağımsızdır; Claude Code, Codex veya ileride eklenecek başka bir ajan aynı belgeleri kullanır. Projeye özel güncel bilgiler (dal, faz, sıradaki görev, hazır devam promptları) [devir kaydında](docs/HANDOVER.md) tutulur.

## Oturum bitişi ve doküman sorumluluğu

Her anlamlı geliştirme veya başka araca devir sonunda ilgili belgeleri çalışma değişiklikleriyle birlikte güncelle. Durumu, bilinen hataları, çalıştırılmış/başarısız/atlanan testleri, geçici çözümleri ve sıradaki kabul ölçütlerini yaz. Kaynak kod ile belge çelişiyorsa tarihsel bağlamı işaretle ve doğrulanmış davranışı ilgili belgede göster.

| Belge | Sorumluluk |
|---|---|
| [README](README.md) | Uygulamayı tanıma, kurulum, komutlar, veri biçimi örnekleri ve doküman dizini |
| [PRODUCT_VISION](docs/PRODUCT_VISION.md) | Kullanıcılar, ürün amaçları ve kalıcı ürün ilkeleri |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Modüller, giriş noktaları, veri akışları ve genişleme sınırları |
| [DEVELOPMENT_ROADMAP](docs/DEVELOPMENT_ROADMAP.md) | Faz sırası, hedef kabiliyetler ve bağımlılıklar |
| [DEVELOPMENT_STATUS](docs/DEVELOPMENT_STATUS.md) | Güncel faz durumu, doğrulanmış teslimler ve tarihsel faz kayıtları |
| [BACKLOG](docs/BACKLOG.md) | Açık işler, bilinen kusurlar, önem, etki ve geliştirme fazı |
| [HANDOVER](docs/HANDOVER.md) | Son oturumun devri, temel Git referansı, gerçek sonuçlar, sıradaki iş, onaylar ve hedef araca hazır devam promptları |
| [AI_WORKFLOW](docs/AI_WORKFLOW.md) | Genel, projeden bağımsız araçlar arası çalışma, doğal dil komutları, kapanış, çapraz denetim ve GitHub Desktop adımları |
| [AI_PROMPTS](docs/AI_PROMPTS.md) | Genel devam/inceleme/kayıt prompt şablonları ve zorunlu prompt alanları |
| [DECISIONS](docs/DECISIONS.md) | Uzun ömürlü teknik ve ürün kararları, gerekçe, tarih ve değişim koşulu |
| [TEST_STRATEGY](docs/TEST_STRATEGY.md) | Test katmanları, komutlar, kalite kapıları ve kapsam sınırları |
| [SECURITY_AND_PRIVACY](docs/SECURITY_AND_PRIVACY.md) | Tehdit modeli, veri sınırları, bulgular ve güvenli yayın koşulları |
| [ACADEMY_CURRICULUM](docs/ACADEMY_CURRICULUM.md) | Müfredat, gerçek ve planlanan içerik envanteri, kalite ölçütleri |
| [CHANGELOG](CHANGELOG.md) | Kullanıcıya yansıyan sürüm değişiklikleri ve yayın bilgisi |

Mimari değiştiğinde ilgili tasarım belgesini, önemli yeni karar alındığında karar kaydını, kullanıcıya yansıyan değişiklikte changelog'u güncelle. [Faz 0 incelemesi](docs/CURRENT_STATE_ANALYSIS.md) ve [rakip araştırması](docs/COMPETITIVE_ANALYSIS.md) tarihli kanıtlardır. Canlı yayın ve paket sürümleri gibi değişken bilgileri Git, iş akışı ve kilit dosyasından doğrula.

`HANDOVER.md` için temel commit, oturum başında üzerinde çalışılan commit'tir. Çalışma ağacındaki değişiklikleri ayrı kaydet. Devir dosyasını içerecek commit'in kimliğini önceden yazma. Teslim geçmişi Git üzerinden izlenir. Son raporda kapsamı, önemli dosyaları, gerçek doğrulama sonuçlarını, kalan riskleri ve kullanıcının bekleyen kararlarını bildir.
