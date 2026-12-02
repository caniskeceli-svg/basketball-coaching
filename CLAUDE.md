# Claude Code çalışma talimatları

İlk olarak [PROJECT_RULES.md](PROJECT_RULES.md) dosyasının tamamını, ardından araçlar arası çalışma protokolü [AI_WORKFLOW](docs/AI_WORKFLOW.md) ve prompt standardı [AI_PROMPTS](docs/AI_PROMPTS.md) belgelerini oku ve uygula. Basket Taktik'in ürün, mimari, içerik, görsel kalite, test, gizlilik ve Git standartları Claude Code ile Codex için ortaktır. Bu dosya Claude Code oturumunun işleyişini tarif eder.

## Oturuma başlarken

1. Çalışma dizinini, Git kökünü, aktif dalı ve upstream'i doğrula. Staged, unstaged ve takip edilmeyen değişiklikleri incele. Uyuşmazlık varsa yazmadan önce bildir.
2. Ortak kuralları okuduktan sonra [geliştirme durumuna](docs/DEVELOPMENT_STATUS.md), [devir kaydına](docs/HANDOVER.md) ve [backlog'a](docs/BACKLOG.md) bak. İlgili [yol haritasını](docs/DEVELOPMENT_ROADMAP.md), [mimariyi](docs/ARCHITECTURE.md) ve [karar kaydını](docs/DECISIONS.md) incele. Ortak belgeler başka bir oturumun sohbet geçmişine başvurmadan devam etmek için kullanılır.
3. Son commit'leri ve kullanıcı talimatını planla karşılaştır. Görev kapsamını, kabul ölçütlerini ve doğrulama ortamını belirle.

## Doğal dil komutları

Kullanıcı "Codex'te devam etmek istiyorum", "Bugünlük yeterli", "Kaldığımız yerden devam et", "Codex'in yaptığı işi denetle", "Şu an neredeyiz?" gibi ifadeler kullandığında [AI_WORKFLOW](docs/AI_WORKFLOW.md) bölüm 3'teki niyet tablosunu uygula. Araç değişimi veya kayıt isteğinde devam promptunu [AI_PROMPTS](docs/AI_PROMPTS.md) şablonuyla, güncel ve doğrulanmış bilgilerle doldurarak tek, kopyalanabilir bir blok halinde ver. Belirsiz ifade yıkıcı işlem veya yayın onayı değildir.

## Claude Code araçları

- Claude Code bu projede çoğunlukla geçici bir bulut kapsayıcısında çalışır; Codex ise kullanıcının yerel klonunda. İki ortam aynı klasörü paylaşmaz: devirden önce değişiklikler yetkiyle feature dalına commit ve push edilmeli, push doğrulanmalıdır. Gönderilmemiş iş kapsayıcı kapanınca kaybolabilir. Oturum başında `git fetch` ile Codex'in gönderdiği commit'leri al ve yalnızca fast-forward ile güncelle.
- Yerel önizleme esastır. Kullanıcı özel Claude artifact önizlemesi isterse veriyi sentetik tut ve paketi `BASE_PATH=./ VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY=` ortamıyla derle. [Test stratejisindeki](docs/TEST_STRATEGY.md) eşitleme kontrolünü uygula.
- Claude çalışma ortamında kurulu Chromium varsa `PW_CHROMIUM` ile yolunu tanımlayabilirsin. Claude bulut ortamında yol `/opt/pw-browsers/chromium` (2026-12-02'de doğrulandı); farklı ortamda önce doğrula.
- Taktik görsel kontrolünde `npx -y vite-node scripts/contact-sheet.tsx out.html` kullan. Komutun çalışma dizini depo köküdür. Diğer taktik üreticileri ve test yardımcıları için [mimari](docs/ARCHITECTURE.md) ve [test stratejisi](docs/TEST_STRATEGY.md) belgelerine bak.

## Oturumu bitirirken

Ortak kapanış prosedürünü uygula. Devir kaydına Claude Code'u, başlangıç commit'ini, değişiklikleri, gerçek test sonuçlarını ve sıradaki işin kabul ölçütlerini yaz. Git ve canlı ortam yetkisini güncel kullanıcı talimatından doğrula. Türkçe teslimde bekleyen kararları ve doğrulama sınırlarını belirt.
