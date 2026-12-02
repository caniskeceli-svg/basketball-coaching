# Devir Kaydı

## 2 Aralık 2026 · Codex · Faz 2B.2

- **Repo** `basketball-coaching`. Yerel klasör `C:/basket-taktik/basketball-coaching`.
- **Dal** `claude/basket-taktik-app-kme8nv`. Başlangıç `b3ddb2f`. Faz 2B.1 GitHub koşusu başarılı. Uzak `main` başlangıçta `7d6f69a`. [Önceki koşu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46886464608)
- **Değişiklikler** E-posta OTP veli hesabı, anonim çocuk cihazı, tek kullanımlık davet ve sunucu üyelik iptali. Eski RPC kapatma, özel arşiv ve bağımsız kayıtla doğrulanmış tek seferlik geçiş. Türkçe/İngilizce aile arayüzü ve korumalı yerel yedek.
- **Doğrulama** Yerel gerçek Supabase ve Chrome koşusu 10, Vitest 753, Playwright 33 geçti. Playwright’ta beş cihaza özel atlama. TypeScript, lint, derleme, akademi raporu ve iki audit başarılı. Native test yığını `127.0.0.1` adresinde yalnız sentetik verilerle çalıştı. [Test tekrarı](TEST_STRATEGY.md#izole-aile-güvenlik-testi) · [Teslim raporu](RELEASE_PHASE_2B_2.md)
- **Kalan işler** Claude Code bağımsız güvenlik ve veri bütünlüğü incelemesi. Staging Auth/SMTP, eski sahiplik, geri dönüş tatbikatı, fiziksel cihaz ve onay. Canlı yayın **NO-GO**.

## Bağımsız incelemenin kapsamı

1. Güncel feature dalını ve GitHub Actions koşusunu doğrula. Önce `PROJECT_RULES.md`, bu devir kaydı, [teslim raporu](RELEASE_PHASE_2B_2.md), [güvenlik belgesi](SECURITY_AND_PRIVACY.md) ve [test stratejisini](TEST_STRATEGY.md) incele.
2. Özel tablo izinlerini, oturum doğrulamasını, aile kilitlerinin sırasını, geciken yanıtı ve aynı cihazda başka aileye geçişi kaynak ve gerçek yalıtılmış testlerle bağımsız denetle.
3. Geri dönüş sırasında eski RPC’lerin kapalı kaldığını, eksik ve yinelenen veri taşıma işlemini, çevrimdışı aile kopyasını ve yetkili aktarım kanıtını denetle. Sıradaki bulguları şiddet ve dosya konumuyla yaz.
4. 315 ders, 80 taktik, 52 senaryo, 19 IQ modu ve yerel/çevrimdışı davranış kontrol listesidir. Faz 2C ayrı karar bekler. Canlı şema, gerçek aile verisi, `main` birleştirmesi ve Pages yayını ayrı onay ister.
