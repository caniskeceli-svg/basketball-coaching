# Devir Kaydı

## Başlangıç noktası

| Alan | Değer |
|---|---|
| Son güncelleme | 2026-12-02 |
| Son geliştirme aracı | Codex |
| Dal | `claude/basket-taktik-app-kme8nv` |
| Temel commit | `aa8ee0a039ed7fd2eeeaf286ff9dbf915e38dc73`. Oturum başlangıcındaki HEAD. |
| Main ve GitHub Pages | `7d6f69aaccc4d3573e3881c8809e220f730c8718`. GitHub dal uçları ve son başarılı Pages yayın kaydı salt okunur doğrulandı. |
| Geliştirme fazı | Faz 2B kaynak kodu ve testleri doğrulandı. Faz 2C başlangıç onayı bekliyor. |

Oturumun amacı, projeyi Git ve kaynak koddan devralmak, teslim iddialarını bağımsız denetlemek ve iki aracın aynı repo belgeleriyle devam etmesini sağlamaktı. Çalışma ağacı oturum başında temizdi. Feature dalı 27 commit ilerideydi, `main`e özgü ek commit yoktu. Mevcut belge düzenlemeleri yerel çalışma ağacında, temel commit'in üzerinde duruyor. Bundan sonraki geliştirme geçmişi Git'ten izlenir.

## Tamamlanan işler

- [Ortak kurallar](../PROJECT_RULES.md), [Claude Code girişi](../CLAUDE.md), [Codex girişi](../AGENTS.md) ve belge sorumlulukları kuruldu. [README](../README.md) kurulum ve ürün dizinine, geçmişteki karar gerekçeleri [DECISIONS](DECISIONS.md) dosyasına bağlandı. Tarihsel kişisel referans ve erişim kodu biçimindeki örnek güncel metinden çıkarıldı.
- [Geliştirme durumu](DEVELOPMENT_STATUS.md), [yol haritası](DEVELOPMENT_ROADMAP.md), [backlog](BACKLOG.md), [mimari](ARCHITECTURE.md), [test stratejisi](TEST_STRATEGY.md), [güvenlik](SECURITY_AND_PRIVACY.md), [müfredat](ACADEMY_CURRICULUM.md) ve [sürüm notları](../CHANGELOG.md) güncellendi.
- Dalın uygulaması bağımsız çalıştırıldı. Akademi envanteri 315 gerçek ders (105/105/105/0/0), 80 taktik, 52 maç senaryosu (21/15/16) ve 19 IQ modu. Maç A/B/C görünümleri, 360 px ve masaüstü, kısa yatay ekran ve İngilizce dil geçişi kontrol edildi.
- Devir kararı [DECISIONS](DECISIONS.md) dosyasında. GitHub ortak teslim noktası, araç başlangıç dosyalarının ortak kuralı okuması ve devir belgesinin başlangıç commit'ini taşıması kararlaştırıldı.

## Çalışan testler ve ortam

| Kontrol | Sonuç |
|---|---|
| `npm ci` | Windows, Node.js 24.22.3, npm 11.19.1. Kilitli bağımlılıklar kuruldu. |
| `npm run typecheck` ve `npm run lint` | Başarılı. |
| `npm test -- --maxWorkers=4` | 29 dosya, 669 geçti. İlk kısıtlı koşumda geçici dosya taşıma izin hatası vardı. İzinli yeniden koşum başarılı. |
| `npm run academy:report` | Temiz, üç aktif akademide 105'er gerçek ders. |
| `npm run build` | Başarılı. Ana JS 1.515,51 kB, gzip 464,98 kB. Workbox 15 precache kalemi, 1.596,99 KiB. Büyük paket ve Rollup/Zod yorum uyarıları kayda alındı. |
| `npm run test:e2e` | Playwright, sistem Chrome, Pixel 5 emülasyonu ve 1280 px. 26 geçti, 4 cihaz özel atlama. Tekrar kapalı, iki worker. |
| Ek tarayıcı kontrolü | 360×780, 640×360 ve 1280×860 örneklerinde yatay taşma yok. Temiz profilde service worker önbelleğinden çevrimdışı rota ve ders açıldı, tamamlanma yeniden yükleme sonrası korundu. İlk kez çevrimdışı giriş ağ kapalıyken açılmadı. Masaüstünde İngilizce geçiş ve diyalog odak sorunu gözlendi. |
| Sentetik veri sınırı | Doğrudan v1 göçü başarılı, işaretçisiz v1 verisi açılış sıralamasında sıfırlandı. Yedek profil alanlarını temizledi, çizim metnindeki sentetik adı taşıdı. `null` JSON içe aktarımında istisna oluştu. |
| `npm audit` | Tam ve üretim kapsamlarında 0 bildirim. |
| GitHub | [Temel commit CI sonucu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46839853824) başarılı. Bu kayıt oturum başındaki commit'e aittir. |

Yerel tarayıcı profilleri sentetik, aile eşitlemesi derlemede kapalıydı. PowerShell süreç ortamında iki eşitleme değişkeni de boş bırakıldı. Kurulu Chrome yolu `PW_CHROMIUM` ile verildi. Gerçek telefon, kurulu mobil PWA, sesin işitilmesi, çocuk gözlemi, uzman antrenör ve canlı SQL/RLS doğrulama bekliyor.

## Açık işler, kusurlar ve riskler

**Devam eden uygulama işi** Yok. **Bekleyen** Faz 2C, güvenli yayın kararı ve [backlog](BACKLOG.md) işleri.

- **Yayın.** Aile kodunun yetkisi ve serbest metinli yedek paylaşımı önce ele alınmalı. İşaretçisiz eski veriyi açılışta koruma ve kurtarma yolu tasarlanmalı. Güncel doküman temizliğinden sonra geçmiş eşleşmeleri ve mevcut sentetik profil test adları için ayrı gizlilik değerlendirmesi gerekir.
- **Eğitim.** Tek doğru seçenekli 245 `choice` bloğunun 241'inde doğru seçenek ilk sırada. `Options` seçenekleri veri sırasıyla gösteriyor. Bölüm başına bağımsız beceri kanıtları, FIBA kural yılı/maddesi, güncel temas sınıflandırması ve koç inceleme süreci eksik.
- **Kullanım.** Diyalog klavye odağını içeri taşımıyor. Sürükleme alternatifleri eksik. Kurulu PWA manifesti dikey yön bildiriyor, yatay düzen tarayıcıda doğrulandı.
- **Performans ve oyun.** Eager içerik ve rotalar tek büyük ilk pakete giriyor. Tam saha, 5'e 5, geçiş ve topsuz perde canlı motor kapsamı dışında. Bot testi her senaryonun en az bir tohumdaki ana veya alternatif başarısını gösteriyor. İnsan ve tüm roller ayrı doğrulama ister.
- **Geçici çözüm.** Değerlendirme için sentetik profil ve eşitlemesi kapalı derleme. Maç ve sahne çalışmaları mevcut yarım saha kabiliyetiyle etiketlenir. Uzman değerlendirmesi yapılana dek ders durumu `internal`.

## Sonraki önerilen görev ve kabul ölçütleri

Onaydan sonra küçük bir Faz 2C başlangıç dilimiyle değerlendirme güvenilirliği, kural kaynakları, içerik inceleme kaydı ve offline performans ölçümü üzerinde ilerle. Önerilen kabul ölçütleri şunlardır.

1. Öğrenci doğru seçeneğin sırasına dayanarak ilerleyemez. İlk deneme, ipucu ve tekrar kanıtları belirgin biçimde işlenir. Mevcut ders ve cevap kimlikleri korunur.
2. Kural örneklerinde kural seti, yıl ve madde görülebilir. Bir Pro örnek ünitesi iki dilde, anlamlı uygulama ve değerlendirme içerir. Uzman durumu kanıtla işaretlenir.
3. 360 px ve masaüstünde örnek ders akışı geçer. Offline yeniden açılış ve sentetik ilerleme test edilir. Ana JS ve precache tabanı ölçülüp yeni dilimle karşılaştırılır.
4. Pro/Elite seri üretimine geçmeden önce uygun içerik ve uzman geri bildirimiyle bu dilimi değerlendir. Tam saha ve 5'e 5 maç davranışlarını Faz 4 kabiliyetiyle planla.

Faz 2C geliştirmesine başlama, commit/push, `main`e merge ve canlı yayın, Supabase şeması/politikası ve gerçek veri işlemleri güncel kullanıcı yetkisine bağlıdır. Kullanıcının verdiği bir sonraki görevi esas al.
