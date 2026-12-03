# Devir Kaydı

## 3 Aralık 2026 · Codex · Faz 2B.2 denetim takibi

- **Repo** `basketball-coaching`. Yerel klasör `C:/basket-taktik/basketball-coaching`.
- **Dal** `claude/basket-taktik-app-kme8nv`. Başlangıç ve Claude Code denetim tabanı `8fc1647`. Uzak `main` `7d6f69a`. [Denetlenen adayın CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46896855217)
- **Değişiklikler** P1-1 aile içi veri doğrulaması ve sürümlü veli yedeği kurtarması. Önceki yayımlanmış PWA paketiyle geçiş ve çevrimdışı geri dönüş. Eski ve yeni aile API’leri için veri silmeyen kapatma betiği.
- **Doğrulama** 12 gerçek yerel Supabase/PostgreSQL ve Chrome sonucu, 757 Vitest, 33 Playwright geçti. Beş cihaza özel atlama. TypeScript, lint ve derleme başarılı. [Denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)
- **Kalan işler** Düzeltmenin bağımsız incelemesi, staging Auth/SMTP, eski sahiplik kayıt süreci, staging geri dönüşü, fiziksel cihaz ve onay. Canlı yayın **NO-GO**.

## Sıradaki doğrulama

1. Güncel feature dalını ve GitHub Actions koşusunu doğrula. Önce `PROJECT_RULES.md`, bu devir kaydı, [teslim raporu](RELEASE_PHASE_2B_2.md), [güvenlik belgesi](SECURITY_AND_PRIVACY.md) ve [test stratejisini](TEST_STRATEGY.md) incele.
2. Yeni yazım doğrulamasını, bozuk veriden veli yedeğiyle kurtarmayı ve sürüm çakışmasını bağımsız denetle. `8fc1647` denetimini bu düzeltmenin kanıtıyla karıştırma.
3. Kullanıcı staging’e izin verdiğinde migration, Auth/SMTP, sahiplik vaka kaydı ve kapatma betiğini üretim benzeri sentetik ortamda doğrula. Sıradaki bulguları şiddet ve dosya konumuyla yaz.
4. 315 ders, 80 taktik, 52 senaryo, 19 IQ modu ve yerel/çevrimdışı davranış kontrol listesidir. Faz 2C ayrı karar bekler. Canlı şema, gerçek aile verisi, `main` birleştirmesi ve Pages yayını ayrı onay ister.
