# Devir Kaydı

## 2 Aralık 2026 · Codex · Faz 2B.1

- **Repo ve dal** `basketball-coaching` · `claude/basket-taktik-app-kme8nv`.
- **Klasör** `C:/basket-taktik/basketball-coaching`, Windows yerel klonu.
- **Temel commit** `9c82f78` · Claude Code çalışma protokolü devri. Uzak dal okuması `9c82f78`, uzak canlı dal `7d6f69a`.
- **Teslim commit’leri** `3bc80ca` veri bütünlüğü ve gizlilik, `51945f2` öğrenme kalitesi, `265cc17` performans/PWA ve erişilebilirlik. Son doğrulama ve devir bu belgeyi içeren commit’tedir. GitHub Desktop gönderimi kullanıcıya ait.
- **Faz durumu** 2B.1 yerel teslim. Canlı yayın **NO-GO**. Faz 2C kullanıcı kararı bekliyor.

## Doğrulanan sonuçlar

- 30 dosyada 746 Vitest testi, 33 Playwright testi ve beş cihaza özgü atlama. TypeScript, lint, üretim derlemesi, `academy:report`, `plays:sheet`, tam ve üretim npm audit başarılı. İki audit 0 bulgu. Derlemede Zod kaynak yorumları için iki uyarı var.
- Chrome’da işaretçisiz v1 iki açılışta korundu. İki profilli v2 önceki SW’den güncele taşındı. Güncelle düğmesiyle bekleyen yeni sürüm başlatıldı. Çevrimdışı akademi/taktik/senaryo/maç açıldı, ders tamamlandı. Önceki pakete geri dönüşte kayıtlar korundu.
- Windows Node.js 24.22.3/npm 11.19.1. CI `.nvmrc` ile Node.js 22. Sentetik Chrome ve eşitlemesi kapalı üretim paketi. Uzak CI sonucu bu yerel teslim için bekliyor.

## Açık işler ve sınırlar

- Aile kodu sunucuda iptal/yenileme, cihaz üyeliği ve oran sınırı bekliyor. Pasif aile yedeklerinin takvim tabanlı saklama testi ayrı proje ister. Ayrı onaylı test projesi ve kademeli göç planı [Güvenlik ve Gizlilik](SECURITY_AND_PRIVACY.md) içinde.
- Eşzamanlı sekme yazımı için işlemli depolama, akademi/taktik içeriği için ünite ve öğe bazlı yükleme, gerçek cihaz/ses ve gözetimli çocuk/uzman incelemesi açık.
- 315 ders, 80 taktik, 52 senaryo, eski ders/blok kimlikleri, kaydedilmiş profil/cevap/ilerleme/oyun skorları ve çevrimdışı kullanım korunmalıdır. Gerçek çocuk ve aile verileri doğrulama girdisi olamaz.
- [22 maddelik teslim raporu](RELEASE_PHASE_2B_1.md) · [Ders incelemesi](LESSON_QUALITY_REVIEW.md) · [Backlog](BACKLOG.md)

## Claude Code için hazır devam metni

```text
Basket Taktik projesinde Codex sonrası Claude Code ile devam ediyoruz.

Kaynak ve Git
Repository basketball-coaching. Feature dalı claude/basket-taktik-app-kme8nv. Temel commit 9c82f78. 3bc80ca, 51945f2 ve 265cc17 ile 2B.1D devir commit’i kullanıcının GitHub Desktop gönderimini bekliyor. Uzak son okuma 9c82f78. Önce Git durumunu ve uzak farkı doğrula. Bulut ortamında gönderimden sonra dalı fetch et.

Önce oku
CLAUDE.md, PROJECT_RULES.md, docs/AI_WORKFLOW.md, docs/AI_PROMPTS.md, docs/HANDOVER.md, docs/DEVELOPMENT_STATUS.md, docs/BACKLOG.md, docs/DECISIONS.md ve docs/DEVELOPMENT_ROADMAP.md. Ayrıntılar docs/RELEASE_PHASE_2B_1.md, docs/SECURITY_AND_PRIVACY.md ve docs/TEST_STRATEGY.md içinde.

Durum
Faz 2B.1 yerel teslim edildi. Açılış göçü, kişisel yedek ve paylaşım, güvenli eşitleme istemcisi, öğrenme ölçümü ve FIBA 2026, rota/PWA/erişilebilirlik düzeltildi. Yerelde 746 Vitest, 33 Playwright (5 cihaza özel atlandı), TypeScript, lint, build, içerik raporu ve npm audit 0 bulgu. Chrome’da eski/yeni SW geçişi, çevrimdışı ders ve geri dönüş doğrulandı. Fiziksel telefon/ses, gözetimli çocuk, uzman incelemesi, sekme yarışı, sunucu politika testi ve uzak CI sonucu açık.

Sıradaki görev
Kullanıcı yeni görev verdiğinde aile erişim modelinin ayrı sentetik Supabase projesindeki hazırlığını değerlendir. Canlı yayın NO-GO. Faz 2C ayrı kullanıcı kararı bekliyor.

Kabul ölçütleri
1. Aile üyeliği, iptal/yenileme ve oran sınırı için iki sentetik aileyle izolasyonu ve eski cihaz geçişini kanıtla.
2. Devam eden istekle iptal sırası, pasif yedek saklama, kullanıcı onayı ve güvenli geri dönüş için test göster.
3. 315 ders, 80 taktik, 52 senaryo, cihazdaki v1/v2 ve paylaşım davranışı korunur. Hazırlık durumunu gerçek test sonuçlarıyla kaydet.

Yetkiler
Yerel geliştirme ve commit yetkisini yeni görevde doğrula. GitHub Desktop gönderimi kullanıcıya ait. Main merge/push, canlı deployment, gerçek aile kaydı, canlı şema değişikliği, geçmiş yeniden yazımı ve yeni faz ayrı onay gerektirir. Ortak devir protokolünü sürdür.
```

## Codex için hazır devam metni

```text
Basket Taktik projesinde yerel teslim sonrası Codex ile devam ediyoruz.

Kaynak ve Git
Repository basketball-coaching. Feature dalı claude/basket-taktik-app-kme8nv. Temel commit 9c82f78. 3bc80ca, 51945f2 ve 265cc17 ile 2B.1D devir commit’i kullanıcının GitHub Desktop gönderimini bekliyor. Uzak son okuma 9c82f78. Önce Git durumunu ve uzak farkı doğrula. Windows ortamında mevcut dalı ve çalışma ağacını kontrol et.

Önce oku
AGENTS.md, PROJECT_RULES.md, docs/AI_WORKFLOW.md, docs/AI_PROMPTS.md, docs/HANDOVER.md, docs/DEVELOPMENT_STATUS.md, docs/BACKLOG.md, docs/DECISIONS.md ve docs/DEVELOPMENT_ROADMAP.md. Ayrıntılar docs/RELEASE_PHASE_2B_1.md, docs/SECURITY_AND_PRIVACY.md ve docs/TEST_STRATEGY.md içinde.

Durum
Faz 2B.1 yerel teslim edildi. Açılış göçü, kişisel yedek ve paylaşım, güvenli eşitleme istemcisi, öğrenme ölçümü ve FIBA 2026, rota/PWA/erişilebilirlik düzeltildi. Yerelde 746 Vitest, 33 Playwright (5 cihaza özel atlandı), TypeScript, lint, build, içerik raporu ve npm audit 0 bulgu. Chrome’da eski/yeni SW geçişi, çevrimdışı ders ve geri dönüş doğrulandı. Fiziksel telefon/ses, gözetimli çocuk, uzman incelemesi, sekme yarışı, sunucu politika testi ve uzak CI sonucu açık.

Sıradaki görev
Kullanıcı yeni görev verdiğinde aile erişim modelinin ayrı sentetik Supabase projesindeki hazırlığını değerlendir. Canlı yayın NO-GO. Faz 2C ayrı kullanıcı kararı bekliyor.

Kabul ölçütleri
1. Aile üyeliği, iptal/yenileme ve oran sınırı için iki sentetik aileyle izolasyonu ve eski cihaz geçişini kanıtla.
2. Devam eden istekle iptal sırası, pasif yedek saklama, kullanıcı onayı ve güvenli geri dönüş için test göster.
3. 315 ders, 80 taktik, 52 senaryo, cihazdaki v1/v2 ve paylaşım davranışı korunur. Hazırlık durumunu gerçek test sonuçlarıyla kaydet.

Yetkiler
Yerel geliştirme ve commit yetkisini yeni görevde doğrula. GitHub Desktop gönderimi kullanıcıya ait. Main merge/push, canlı deployment, gerçek aile kaydı, canlı şema değişikliği, geçmiş yeniden yazımı ve yeni faz ayrı onay gerektirir. Ortak devir protokolünü sürdür.
```
