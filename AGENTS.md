# Codex çalışma talimatları

İlk olarak [PROJECT_RULES.md](PROJECT_RULES.md) dosyasının tamamını oku ve uygula. Ürün, mimari, içerik, görsel kalite, test, veri güvenliği, Git ve dağıtım kuralları bu depoda iki araç için ortaktır. Araçlar arası devirde sohbet geçmişi yerine Git ve bu belgeleri kullan.

## Oturuma başlarken

1. Git kökünü, dalı, upstream ve çalışma ağacını doğrula. Kullanıcının beklediği dal veya depo ile farklılığı yazmadan önce bildir. Yerel değişiklikleri koru.
2. Ortak kurallardan sonra [geliştirme durumu](docs/DEVELOPMENT_STATUS.md), [devir kaydı](docs/HANDOVER.md) ve [backlog](docs/BACKLOG.md) üzerinden kaldığın yeri belirle. Görevle ilgili [yol haritası](docs/DEVELOPMENT_ROADMAP.md), [mimari](docs/ARCHITECTURE.md) ve [kararları](docs/DECISIONS.md) oku. Test, oyun, müfredat ve güvenlik belgelerine ortak doküman dizininden ulaş.
3. Son commit'lerle belge iddialarını ve kullanıcı talimatını karşılaştır. Kabul ölçütlerini belirle ve görev için gereken doğrulama düzeyini uygula.

## Codex araçları

- `/graphify` açıkça istendiğinde kurulu graphify becerisini veya talimatlarını önce oku ve kullan. Var olan grafiği mimari sorgularda başlangıç noktası olarak kullan. Önemli bulguları kaynak dosyalar ve testlerle doğrula.
- Windows'ta `npm.cmd` ve `npx.cmd` kullanılabilir. Sürümleri repo kilit dosyasına göre kur. Ortam kaynaklı bir test hatasını uygulama sonucu olarak raporlama. Geçici dosya, localhost veya ağ kısıtı doğrulamayı etkiliyorsa ortamı, yeniden denemeyi ve sonucu kaydet.
- Kullanıcı manuel adım uygulayacaksa GitHub Desktop ve grafik arayüzü tercih et. Tarayıcı doğrulamasını [test stratejisine](docs/TEST_STRATEGY.md) göre temiz profille yap. Birden fazla araç ayrı worktree'lerde çalışıyorsa kendi çalışma ağacının kapsamını koru.

## Oturumu bitirirken

Ortak kapanış adımlarını uygula. Devir kaydına Codex'i, başlangıç commit'ini, değişiklikleri, test sonuçlarını, kalan işleri ve onayları yaz. Kullanıcıya Türkçe, kanıtı ve doğrulama sınırını belirterek teslim et. Git ve yayın yetkisini güncel oturum talimatından doğrula.
