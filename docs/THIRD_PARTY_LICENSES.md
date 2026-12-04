# Üçüncü Taraf Lisansları

Tam lisans metinleri ve atıflar: depo kökündeki [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).

| Kaynak | Lisans | Kullanım | Dosya |
|---|---|---|---|
| douvy/hooping | MIT | Şut fiziği çekirdeği (kod uyarlaması) | `src/games/hoopPhysics.ts` |
| cxong/Dunkman | MIT | Smaç Uçuşu mekaniği (kod uyarlaması) | `src/games/dunkFlight.ts` |
| lonski67/hoops | README'de MIT (ayrı LICENSE dosyası yok; `e537b47` yeniden kontrol edildi) | **Fikir/mekanik referansı**, kod kopyalanmadı; Faz 3'te de kod ve varlık kullanılmadı: closeout, basılı tut-bırak şut gücü, check-ball, joystick + düğme düzeni, kodla üretilen piksel sprite yaklaşımı. Görseller (`assets/backgrounds`) ve NBA/WNBA adları kullanılmadı. | `src/match/engine/ai.ts`, `sim.ts`, `render/PixelRenderer.tsx` (yorumlarda atıf) |
| CarlosSardo/hoops88 | MIT (LICENSE var, Carlos Sardo ve Eduardo Sardo) | Retro Hoops oyun mekaniği (kod uyarlaması, `44c93d0`). Görsel, ses ve font dosyası alınmadı. | `src/gamecenter/games/retroHoops.ts` |
| npm bağımlılıkları | MIT (react, react-dom, zod, lz-string, vite, vitest…) | Paket yöneticisiyle | `package.json` |
| Supabase JS SDK ve `iceberg-js` | MIT | İsteğe bağlı aile Auth/RPC ve dolaylı bağımlılığı | `src/sync/auth.ts`, `package-lock.json` |
| `tslib` | 0BSD | SDK’nın dolaylı çalışma zamanı bağımlılığı | `package-lock.json` |
| `postgres` | Unlicense | Sadece yalıtılmış gerçek PostgreSQL testi | `scripts/test-family-server.mjs` |

Görsel ve ses varlığı: uygulamadaki tüm görseller kodla çizilir (SVG/Canvas); dış görsel ya da ses dosyası yoktur. NBA yıldızları sayfasında logo veya fotoğraf yoktur.

Faz 3 Game Center oyunlarında ticari oyunlardan (NBA Jam, NBA Street, Hoop Land, Basket Random, NBA 2K, Basketball Stars, Basketball Legends, Dunk Shot) yalnız genel tasarım dersleri alındı; kod, karakter, görsel, ses, marka ve seviye kullanılmadı. [Faz 3 araştırması](RELEASE_PHASE_3.md#araştırma-ve-lisans)
