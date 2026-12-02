# Devir Kaydı

## Başlangıç noktası

| Alan | Değer |
|---|---|
| Son güncelleme | 2026-12-02 |
| Son geliştirme aracı | Claude Code (bulut kapsayıcısı) |
| Repository | `caniskeceli-svg/basketball-coaching` |
| Dal | `claude/basket-taktik-app-kme8nv` |
| Temel commit | `97c698582f4ea4044caa6dffd5349b65f2e8f1dd` ("Multi-Agent Development and Handover Protocol"). Oturum başında uzak dalın ucuydu; yerel dal fast-forward ile alındı. |
| Main ve GitHub Pages | `7d6f69a`. Feature dalı main'den 28 commit ileride (bu oturumun commit'i hariç). |
| Geliştirme fazı | Faz 2B tamamlandı ve doğrulandı. Faz 2C başlangıç onayı bekliyor. |

## Son oturum (Claude Code) — araçlar arası protokol entegrasyonu

Yalnız belge görevi. Codex'in kurduğu ortak altyapı korunarak geliştirildi:

- [AI_WORKFLOW](AI_WORKFLOW.md): altı niyet grubundan oluşan doğal dil komut tablosu (araç değiştirme, sürdürme, kaydetme, denetim, proje yönetimi, yayın hazırlığı), oturum sonu otomatik kayıt, bağımsız çapraz denetim ve GitHub Desktop adımları eklendi; dosyanın projeden bağımsız olduğu yazıldı.
- [AI_PROMPTS](AI_PROMPTS.md): devam promptunun zorunlu alanları ve çalışma ilkeleri hatırlatmalarıyla ana şablon genişletildi; "çalışmayı kaydet" şablonu eklendi.
- [CLAUDE](../CLAUDE.md), [AGENTS](../AGENTS.md), [PROJECT_RULES](../PROJECT_RULES.md): oturum başında AI_WORKFLOW ve AI_PROMPTS okuma zorunluluğu, doğal dil komutları bölümü, bulut (Claude) ile yerel klon (Codex) arasındaki senkronizasyon notu.
- [DECISIONS](DECISIONS.md), [DEVELOPMENT_STATUS](DEVELOPMENT_STATUS.md), [TEST_STRATEGY](TEST_STRATEGY.md), [ARCHITECTURE](ARCHITECTURE.md) küçük eklemeler.
- Test zinciri bu oturumda koşulmadı (uygulama kodu değişmedi). Son gerçek sonuçlar aşağıdaki Codex bölümündedir.

## Önceki oturum (Codex) — bağımsız devir incelemesi

Codex oturumunun amacı (temel commit `aa8ee0a`), projeyi Git ve kaynak koddan devralmak, teslim iddialarını bağımsız denetlemek ve iki aracın aynı repo belgeleriyle devam etmesini sağlamaktı. Çalışma ağacı oturum başında temizdi. Feature dalı 27 commit ilerideydi, `main`e özgü ek commit yoktu. Bu belge düzenlemeleri daha sonra kullanıcı tarafından `97c6985` commit'iyle feature dalına gönderildi.

### Tamamlanan işler (Codex)

- [Ortak kurallar](../PROJECT_RULES.md), [Claude Code girişi](../CLAUDE.md), [Codex girişi](../AGENTS.md) ve belge sorumlulukları kuruldu. [README](../README.md) kurulum ve ürün dizinine, geçmişteki karar gerekçeleri [DECISIONS](DECISIONS.md) dosyasına bağlandı. Tarihsel kişisel referans ve erişim kodu biçimindeki örnek güncel metinden çıkarıldı.
- [Geliştirme durumu](DEVELOPMENT_STATUS.md), [yol haritası](DEVELOPMENT_ROADMAP.md), [backlog](BACKLOG.md), [mimari](ARCHITECTURE.md), [test stratejisi](TEST_STRATEGY.md), [güvenlik](SECURITY_AND_PRIVACY.md), [müfredat](ACADEMY_CURRICULUM.md) ve [sürüm notları](../CHANGELOG.md) güncellendi.
- Dalın uygulaması bağımsız çalıştırıldı. Akademi envanteri 315 gerçek ders (105/105/105/0/0), 80 taktik, 52 maç senaryosu (21/15/16) ve 19 IQ modu. Maç A/B/C görünümleri, 360 px ve masaüstü, kısa yatay ekran ve İngilizce dil geçişi kontrol edildi.
- Devir kararı [DECISIONS](DECISIONS.md) dosyasında. GitHub ortak teslim noktası, araç başlangıç dosyalarının ortak kuralı okuması ve devir belgesinin başlangıç commit'ini taşıması kararlaştırıldı.

### Çalışan testler ve ortam (Codex)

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

## Hazır devam promptları

Aşağıdaki promptlar bu devir anındaki durumla doldurulmuştur. Bir sonraki oturumda araç, bu bölümü güncel durumla yeniden üretir. Hedef araç sıradaki görevi kullanıcıdan alacaktır; bu yüzden promptlar yeni geliştirme başlatmaz.

### Claude Code → Codex

```text
Basket Taktik projesini Claude Code ile geliştiriyordum; şimdi Codex ile kaldığımız yerden devam edeceğiz.

## Kaynak ve Git
- Repository: caniskeceli-svg/basketball-coaching
- Dal: claude/basket-taktik-app-kme8nv (main canlı sürümdür; main'e dokunma)
- Devir noktası: dalın GitHub'daki en son commit'i ("Araçlar arası doğal dil komutları ve devam promptu" başlıklı belge commit'i). Temeli 97c6985. Yerel klonda GitHub Desktop'ta Current Branch'i bu dala al, Fetch origin → Pull origin yap ve `git log -1` ile doğrula.
- Çalışma ortamı: yerel Windows klonu. Claude Code bulutta çalıştı; bütün değişiklikleri push etti.

## Önce oku
AGENTS.md, PROJECT_RULES.md, docs/AI_WORKFLOW.md, docs/AI_PROMPTS.md, docs/HANDOVER.md, docs/DEVELOPMENT_STATUS.md, docs/BACKLOG.md, docs/DECISIONS.md; görev gerektirirse docs/ARCHITECTURE.md, docs/TEST_STRATEGY.md, docs/ACADEMY_CURRICULUM.md.

## Durum
- Faz: Faz 2B (Rookie/Rising Star/All-Star 105'er ders, 80 taktik, 52 senaryo, 19 IQ modu) tamam. Faz 2C onay bekliyor.
- Son tamamlanan görev: araçlar arası protokol entegrasyonu (yalnız belge).
- Son oturumda değişenler: AI_WORKFLOW, AI_PROMPTS, CLAUDE.md, AGENTS.md, PROJECT_RULES.md, HANDOVER, DECISIONS, DEVELOPMENT_STATUS, TEST_STRATEGY, ARCHITECTURE.
- Devam eden iş: yok.
- Bilinen hatalar/riskler (ayrıntı BACKLOG ve HANDOVER'da): tek doğrulu çoktan seçmelilerde doğru seçenek çoğunlukla ilk sırada ve ekranda karıştırılmıyor; diyalog klavye odağı; işaretçisiz v1 verisinin açılışta sıfırlanması; yedekte serbest metin; büyük ilk paket; uzman incelemesi yok; gerçek cihaz/çocuk testi yok.
- Gerçek test sonuçları: Codex oturumu (temel aa8ee0a): typecheck, lint, Vitest 669/669, build, academy:report temiz, Playwright 26 geçti/4 cihaz özel atlama, npm audit 0. Bu oturumda uygulama kodu değişmediği için testler yeniden koşulmadı.

## Sıradaki görev
Kullanıcı yeni görevi verecek. Önce git durumunu doğrula, kısa bir durum raporu ver ve görevi bekle. Kullanıcı "kaldığımız yerden devam et" derse HANDOVER'daki önerilen Faz 2C başlangıç dilimini öner ama onay olmadan başlama.

Kabul ölçütleri (bu devir için):
1. Doğru dal ve son commit doğrulandı; çalışma ağacı temiz ya da bekleyen değişiklikler raporlandı.
2. Ortak belgeler okundu; HANDOVER'daki iddialarla kod/test arasında çelişki varsa raporlandı.

Korunacaklar: mevcut ders/blok/oyun kimlikleri, kullanıcı ilerlemesi (data.v2), 315 ders ve tüm testler.

## Yetkiler
- Yetkili: kullanıcının vereceği görev kapsamında feature dalına commit ve push.
- Ayrıca onay gerektirir: main'e merge/push, canlı yayın, Supabase/üretim veritabanı, toplu veri sıfırlama, Faz 2C başlangıcı, force push.

## Çalışma ilkeleri
- Git durumunu ve uzak farkı doğrula; commit edilmemiş değişikliklerin üzerine yazma.
- Ortak kuralları ve HANDOVER.md'yi oku; önceki geliştirmeleri koru, tamamlanmış işi tekrar yapma.
- Önceki aracın iddialarını kaynak kod ve testlerle doğrula; gerektiğinde sorgula.
- Mevcut fazdan devam et; ürün kalitesinden ödün verme.
- Testleri ve ortak belgeleri güncelle; gerçek sonuçları Türkçe raporla.
- Sonraki araç değişiminde docs/AI_WORKFLOW.md protokolünü uygula.
```

### Codex → Claude Code

```text
Basket Taktik projesini Codex ile geliştiriyordum; şimdi Claude Code ile kaldığımız yerden devam edeceğiz.

## Kaynak ve Git
- Repository: caniskeceli-svg/basketball-coaching
- Dal: claude/basket-taktik-app-kme8nv (main canlı sürümdür; main'e dokunma)
- Devir noktası: [Codex, devirde doğrulanmış commit hash'ini ve başlığını buraya yazar]. Codex'in yerel değişiklikleri GitHub Desktop'ta Changes → Commit → Push origin ile gönderilmiş olmalı; Claude Code bulut ortamında `git fetch` ile dalı alıp fast-forward yapmalı ve uzak uç ile karşılaştırmalı.
- Çalışma ortamı: Claude Code bulut kapsayıcısı (geçici; iş bitince commit ve push şart).

## Önce oku
CLAUDE.md, PROJECT_RULES.md, docs/AI_WORKFLOW.md, docs/AI_PROMPTS.md, docs/HANDOVER.md, docs/DEVELOPMENT_STATUS.md, docs/BACKLOG.md, docs/DECISIONS.md ve görevle ilgili teknik belgeler.

## Durum
[Codex, devir anında HANDOVER'daki Durum alanlarını günceller: faz, son tamamlanan görev, değişenler, devam eden/tamamlanmamış işler, bilinen hatalar ve riskler, gerçek test sonuçları ve çalıştırılamayanlar, yalnız rapordan gelen bilgiler.]
Bu devir anındaki bilinen durum: Faz 2B tamam, Faz 2C onay bekliyor; açık riskler BACKLOG'da.

## Sıradaki görev
[Codex devirde doldurur; görev yoksa: "Durum raporu ver ve kullanıcıdan görev bekle."]

Kabul ölçütleri:
1. Doğru dal ve devir commit'i doğrulandı; Codex'in iddiaları kaynak kod ve testlerle kontrol edildi.
2. [Göreve özel ölçütler]

Korunacaklar: mevcut ders/blok/oyun kimlikleri, kullanıcı ilerlemesi (data.v2), 315 ders ve tüm testler.

## Yetkiler
- Yetkili: [Codex devirde kullanıcının verdiği yetkiyi yazar; tipik olarak feature dalına commit ve push]
- Ayrıca onay gerektirir: main'e merge/push, canlı yayın, Supabase/üretim veritabanı, toplu veri sıfırlama, yeni faz başlangıcı, force push.

## Çalışma ilkeleri
- Git durumunu ve uzak farkı doğrula; commit edilmemiş değişikliklerin üzerine yazma.
- Ortak kuralları ve HANDOVER.md'yi oku; önceki geliştirmeleri koru, tamamlanmış işi tekrar yapma.
- Önceki aracın iddialarını kaynak kod ve testlerle doğrula; gerektiğinde sorgula.
- Mevcut fazdan devam et; ürün kalitesinden ödün verme.
- Testleri ve ortak belgeleri güncelle; gerçek sonuçları Türkçe raporla.
- Sonraki araç değişiminde docs/AI_WORKFLOW.md protokolünü uygula.
```

Not: Codex → Claude promptundaki köşeli parantezli alanlar, Codex'in o anki devirde doldurması gereken yerlerdir; Codex devirde bu bölümü güncel bilgiyle yeniden üretir.
