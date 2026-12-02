# Üçüncü Taraf Lisansları

Tam lisans metinleri ve atıflar: depo kökündeki [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).

| Kaynak | Lisans | Kullanım | Dosya |
|---|---|---|---|
| douvy/hooping | MIT | Şut fiziği çekirdeği (kod uyarlaması) | `src/games/hoopPhysics.ts` |
| cxong/Dunkman | MIT | Smaç Uçuşu mekaniği (kod uyarlaması) | `src/games/dunkFlight.ts` |
| lonski67/hoops | README'de MIT (ayrı LICENSE dosyası yok) | **Fikir/mekanik referansı**, kod kopyalanmadı: closeout, basılı tut-bırak şut gücü, check-ball, joystick + düğme düzeni, kodla üretilen piksel sprite yaklaşımı. Görseller (`assets/backgrounds`) ve NBA/WNBA adları kullanılmadı. | `src/match/engine/ai.ts`, `sim.ts`, `render/PixelRenderer.tsx` (yorumlarda atıf) |
| CarlosSardo/hoops88 | MIT (LICENSE var) | Henüz kullanılmadı; Faz 3 arcade adayı | — |
| npm bağımlılıkları | MIT (react, react-dom, zod, lz-string, vite, vitest…) | Paket yöneticisiyle | `package.json` |
| Supabase JS SDK ve `iceberg-js` | MIT | İsteğe bağlı aile Auth/RPC ve dolaylı bağımlılığı | `src/sync/auth.ts`, `package-lock.json` |
| `tslib` | 0BSD | SDK’nın dolaylı çalışma zamanı bağımlılığı | `package-lock.json` |
| `postgres` | Unlicense | Sadece yalıtılmış gerçek PostgreSQL testi | `scripts/test-family-server.mjs` |

Görsel ve ses varlığı: uygulamadaki tüm görseller kodla çizilir (SVG/Canvas); dış görsel ya da ses dosyası yoktur. NBA yıldızları sayfasında logo veya fotoğraf yoktur.
