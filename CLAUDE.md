# Claude Code çalışma talimatları

İlk olarak [PROJECT_RULES.md](PROJECT_RULES.md) dosyasının tamamını oku ve uygula. Basket Taktik'in ürün, mimari, içerik, görsel kalite, test, gizlilik ve Git standartları Claude Code ile Codex için ortaktır. Bu dosya Claude Code oturumunun işleyişini tarif eder.

## Oturuma başlarken

1. Çalışma dizinini, Git kökünü, aktif dalı ve upstream'i doğrula. Staged, unstaged ve takip edilmeyen değişiklikleri incele. Uyuşmazlık varsa yazmadan önce bildir.
2. Ortak kuralları okuduktan sonra [geliştirme durumuna](docs/DEVELOPMENT_STATUS.md), [devir kaydına](docs/HANDOVER.md) ve [backlog'a](docs/BACKLOG.md) bak. İlgili [yol haritasını](docs/DEVELOPMENT_ROADMAP.md), [mimariyi](docs/ARCHITECTURE.md) ve [karar kaydını](docs/DECISIONS.md) incele. Ortak belgeler başka bir oturumun sohbet geçmişine başvurmadan devam etmek için kullanılır.
3. Son commit'leri ve kullanıcı talimatını planla karşılaştır. Görev kapsamını, kabul ölçütlerini ve doğrulama ortamını belirle.

## Claude Code araçları

- Yerel önizleme esastır. Kullanıcı özel Claude artifact önizlemesi isterse veriyi sentetik tut ve paketi `BASE_PATH=./ VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY=` ortamıyla derle. [Test stratejisindeki](docs/TEST_STRATEGY.md) eşitleme kontrolünü uygula.
- Claude çalışma ortamında kurulu Chromium varsa `PW_CHROMIUM` ile yolunu tanımlayabilirsin. Eski bulut oturumlarında yol `/opt/pw-browsers/chromium` idi. Önce bulunduğun ortamda doğrula.
- Taktik görsel kontrolünde `npx -y vite-node scripts/contact-sheet.tsx out.html` kullan. Komutun çalışma dizini depo köküdür. Diğer taktik üreticileri ve test yardımcıları için [mimari](docs/ARCHITECTURE.md) ve [test stratejisi](docs/TEST_STRATEGY.md) belgelerine bak.

## Oturumu bitirirken

Ortak kapanış prosedürünü uygula. Devir kaydına Claude Code'u, başlangıç commit'ini, değişiklikleri, gerçek test sonuçlarını ve sıradaki işin kabul ölçütlerini yaz. Git ve canlı ortam yetkisini güncel kullanıcı talimatından doğrula. Türkçe teslimde bekleyen kararları ve doğrulama sınırlarını belirt.
