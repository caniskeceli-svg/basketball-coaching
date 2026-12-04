# Faz 2C · Basketbol Akademisi

Teslim dalı `codex/faz-2c-akademi`. Canlı taban `4fda49116c78b08967865d283702299e000190b1`. Önceki geliştirme dalındaki `85e968c` devir belgeleri adaya dahil. Canlı sürüm 4 Aralık 2026’da GitHub Pages’te doğrulandı. [Canlı yayın kaydı](HANDOVER.md#4-aralık-2026--codex--canlı-yayın)

## İçerik

| İçerik | Önceki sürüm | Faz 2C |
|---|---:|---:|
| Rookie | 105 | 105 |
| Rising Star | 105 | 105 |
| All-Star | 105 | 117 |
| Pro | 0 | 105 |
| Elite | 0 | 105 |
| **Toplam ders** | **315** | **537** |
| Taktik animasyonu | 80 | 110 |
| Maç motoru senaryosu | 52 | 74 |

All-Star’a sekiz temel beceri ve dört set dersi eklendi. İki eski perde dersine eklenen uygulamalar, tarihî cevap kimliklerini korumak için mevcut bloklardan sonra kaydedilir. Pro’da iki taraflı saha okuma, Horns, Princeton, Triangle, Flex, Motion, DHO, Spain, Double Drag, Stagger, Hammer, Floppy, perde savunmaları ve pres vardır. Elite’te ikinci taraf, kısa devrilme, eşleşme takası, mola sonrası setler, film ve analitik işlenir. eFG%, TS%, hücum ve savunma verimi, tempo, asist/top kaybı, şut haritası ve pozisyon başına sayı örnekleri dahildir. [Kategori dağılımı](ACADEMY_CURRICULUM.md)

Yeni 22 senaryo mevcut yarım saha maç motorunda 1’e 1 ile 3’e 3 kapasitesi içindedir. Tam saha presi ve beş kişilik setler animasyon ve Taktik Laboratuvarı ile öğretilir. Motor genişletmeleri Faz 4’te izlenir. [Backlog](BACKLOG.md#faz-4--maç-motoru)

## Öğrenme akışları

- `#/ogren` sıradaki dersi ve çalışma yollarını gösterir. Her akademide tek açık ünite ile gezinilir. Yaş ve yerleştirme sonucu başlangıç önerisidir.
- `#/ogren/film` beş seviyede karar karesi, açık oyuncu veya alan seçimi, iki farklı rol ve saha geometrisiyle hesaplanan sonuçlar sunar. Rookie klibi yerel maç motorundan, diğerleri özgün taktik animasyonlarından gelir. Eğitim işaretleri kaynaktan ayrı tutularak gelecekte izinli bir zaman kodlu kaynak bağlanabilir.
- `#/ogren/maca-hazirlan` ve `#/ogren/plan` 5, 10 ve 15 dakikalık çalışmalar sunar. Ders, animasyon, IQ sorusu ve senaryo aynı akışta açılır. Program hataları, beceri kanıtını ve öğrenme geçmişini kullanır. Maça hazırlık üç saha hatırlatmasıyla biter.
- `#/ogren/seviye` altı konudaki 12 soruyla tekrar konularını ve bir başlangıç akademisini önerir. `#/sozluk` iki dilli temel ve ileri terimleri dersler, animasyonlar ve örneklerle bağlar. Ders içi açıklama aynı konumu koruyan bir diyalogda açılır.

Tasarımda ünite yolu ve tekrar, karar anında durdurma, eylem sonucunu görme ve kısa yönlendirmeli oyun kullanıldı. Arayüz Basket Taktik’e özgü yapıldı. [Duolingo öğrenme yolu](https://blog.duolingo.com/new-duolingo-home-screen-design/) · [HooperIQ](https://www.hooperiq.com/) · [Brilliant etkileşimleri](https://brilliant.org/help/features/how-do-i-use-interactives-on-brilliant/) · [Khan Academy Kids](https://www.khanacademy.org/kids)

Kurallar güncel FIBA kitabına, antrenman yaklaşımı WABC kılavuzuna, istatistik tanımları NBA Stats sözlüğüne dayanır. Yaş grubu ve yerel organizasyon kuralları için sezon talimatına bakılır. [FIBA 2026 v1.1](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-1.pdf) · [WABC belgeleri](https://about.fiba.basketball/en/wabc-documents) · [NBA Stats sözlüğü](https://www.nba.com/stats/help/glossary)

## Platform ve uzman incelemesi

Planın dersleri, cevapları, taktik izlemesi ve çalışma tamamlamaları mevcut oyuncu deposunu ve eşitleme kuyruğunu kullanır. Veli, yetkili okul yöneticisi ve Platform Admin kapsamları önceki oyuncu izinlerine dayanır. Plan, film ve senaryo sayıları mevcut ilerleme olaylarından hesaplanır. Pro ve Elite taktiklerinin kütüphane etiketi kişisel kopyaya taşınmaz, böylece aile verisi ve paylaşım biçimi önceki sürümle uyumludur.

Platform Admin `#/platform/admin/inceleme` üzerinden bir sürümü sıraya alır. Yetkili antrenör `#/platform/inceleme` üzerinden e-posta koduyla girer. Operatör, doğrulanmış yetişkin hesabının antrenör kimliğini doğruladıktan sonra özel inceleyici listesine ekler. Kararlar, sürüm, tarih, not ve inceleyiciyle birlikte tutulur. Farklı sürüm yeniden inceleme ister. Canlı kullanıcıya yalnız o sürümün onay durumu gösterilir. Bu teslimde gerçek antrenör onayı bulunmuyor. [Veritabanı modeli](DATABASE_ARCHITECTURE.md#faz-2c-ders-incelemesi-ve-öğrenme-olayları)

## Yerel doğrulama

| Kontrol | Sonuç |
|---|---|
| TypeScript, ESLint, Vite ve içerik raporu | Geçti. 537 ders doğrulandı. |
| Vitest | 934 test geçti. |
| Playwright üretim paketi | 41 geçti. Beş klavye veya dokunma testi karşı cihaz profilinde atlandı. |
| Aile Auth, PostgreSQL, PostgREST ve Chrome | 12 sentetik test geçti. |
| Platform Auth, PostgreSQL, PostgREST ve Chrome | 9 sentetik test geçti. Antrenör yetkisi, yarışan onaylar, sürüm geçmişi, veli ve okul kapsamı ve çevrimdışı film eşitlemesi dahil. |
| PWA `4fda491` → Faz 2C → `4fda491` | Kullanıcı onaylı güncelleme, yerel v1/v2 verisi, çevrimdışı açılış ve geri dönüş geçti. |
| Eski içerik uyumluluğu | 315 dersin eski blokları ve sırası, 80 taktik ve 52 senaryo canlı tabanla eşleşti. All-Star’daki iki derste ek blok var. |

Native Supabase API, veritabanı ve Mailpit hem Ubuntu hem Windows tarafında `127.0.0.1` üzerinde doğrulandı. Gönderilen e-posta ve oyuncu kayıtları sentetikti. Önizleme ve PWA kıyasında üretim ortam değişkenleri yüklenmedi. [Tekrar adımları](TEST_STRATEGY.md)

Beş yerel Chrome ölçümünde ilk boya medyanı 280 ms’den 288 ms’ye, Akademi rota görünümü 91 ms’den 169 ms’ye çıktı. Adayın önbelleğine 89 varlık ve yaklaşık 2,15 MiB girdi. Akademi içerikleri seviye paketlerine ayrılmış durumda, ünite düzeyinde talep üzerine yükleme backlog’da. Dosya kanıtları yerel teslim klasöründeki Akademi raporu, PWA ölçümü ve ekran görüntüleridir.

## Main yayını için

1. Ayrı yayın onayıyla güncel `main` ve aday commit’i sabitle. Fiziksel telefonda yeni ders, Maça Hazırlan, yatay senaryo, güncelleme ve çevrimdışı açılışı kaydet.
2. Güncel üretim yedeğini ve önceki Pages paketini hazırla. Onaylanan hedefte `20261204000100_academy_review.sql` ardından `20261204000200_academy_activity.sql` uygula. Bu iki adım ders inceleme kayıtlarını ve ilerleme okumasını ekler. Eski aile arşivine aktarım gerekmez.
3. Yönetici oturumu, veli/okul kapsamı, oyuncu eşitlemesi ve içerik paketini yeniden kontrol et. Adayı `main` ile birleştirip Pages’te beklenen commit’in açıldığını doğrula.
4. Kritik arayüz hatasında önceki web paketini yayınla. Erişim sorunu varsa Platform API kapatma betiğiyle erişimi durdur ve kayıtları koru. Yeni inceleme geçmişini silmeden eski paketle geri dönülebilir. [Geri dönüş](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)
