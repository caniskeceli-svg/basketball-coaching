# Test Stratejisi

## Katmanlar
| Katman | Araç | Durum |
|---|---|---|
| Tip denetimi | `tsc --noEmit` (strict) | Var, CI'da (build içinde) |
| Lint | — | **Yok** (öneri: ESLint + typescript-eslint, ayrı iş) |
| Birim (saf mantık) | Vitest (node) | Var: 22 dosya / 339 test |
| İçerik kuralları | Vitest (`plays/lint`, `learn/path.test`, `i18n/hardcoded.test`) | Var |
| Bileşen | — | Yok (öneri: Vitest + jsdom + Testing Library) |
| Uçtan uca | Playwright (oturumda betikle) | Depoda yok; CI'ya eklenmeli |

## Maç motoru testleri (`src/match/engine/match.test.ts`)
Kurulum (1v1/2v2/3v3), determinizm (aynı tohum = aynı maç), kullanıcı hareketi ve pası, şut ve skor + top değişimi, tam maçın bitmesi ve istatistik–skor tutarlılığı, yapay zekânın rastgele olmadığı (savunmacı adamla pota arasında ≥%70, hücumcular boşlukta ≥%60), sanal koç ipucu ve seviye davranışı, maç sonu özeti, başlangıç seviyesinde öneri halkası.
Bir "kullanıcı botu" (önerilen yere gider, boşsa şut, değilse pas) tam maçları oynatır.

## Uçtan uca kontrol listesi (her faz sonunda)
1. Onboarding → ana sayfa → `#/mac` → maç başlar.
2. Klavye: hareket, pas, şut (basılı tut-bırak); dokunmatik: joystick, Pas, Şut, Çal.
3. A/B/C geçişi: skor ve saat devam eder.
4. Maç sonu ekranı ve "Yeniden oyna".
5. 360 px (Pixel 5 emülasyonu) ve 1280 px masaüstü ekran görüntüleri; yatay kaydırma yok; konsol hatası yok.
6. Mevcut modüller açılıyor (Öğren, İzle, Quiz, Oyunlar).
