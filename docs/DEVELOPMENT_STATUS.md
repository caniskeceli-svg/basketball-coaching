# Geliştirme Durumu

Son güncelleme: 2026-12-01 · Dal: `claude/basket-taktik-app-kme8nv` · Push: yapılmadı (kullanıcı onayı bekleniyor).

## Faz 0 — Tamamlandı
Depo incelemesi, güvenlik taraması, test durumu, rakip ve açık kaynak araştırması, mimari kararlar, backlog. Belgeler: CURRENT_STATE_ANALYSIS, COMPETITIVE_ANALYSIS, ARCHITECTURE, DATABASE_ARCHITECTURE, SECURITY_AND_PRIVACY, BACKLOG.

## Faz 1 — Maç simülatörü prototipi: tamamlandı, grafik kararı bekleniyor

### Kabul kriterleri
| Kriter | Durum | Nasıl doğrulandı |
|---|---|---|
| Mevcut uygulama çalışıyor, dersler ve oyunlar korunuyor | ✅ | Mevcut 324 test + build geçiyor; veri biçimi değişmedi; maç kalıcı veri yazmıyor |
| Maç simülatörüne uygulamadan erişim | ✅ | Ana sayfa "Maç" kutusu, Oyunlar sayfası kartı → `#/mac` (Playwright) |
| En az 2v2 yarım saha oynanabilir | ✅ | 1v1, 2v2, 3v3 kuruluyor (birim test); 2v2 tarayıcıda oynandı |
| Kendi karakterini hareket ettirme | ✅ | Birim test + Playwright (klavye ok tuşları, dokunmatik joystick) |
| Top sürme, pas, şut | ✅ | Birim testler; Playwright'ta pas sonrası "Top arkadaşında" durumu, şutlarla sayı oldu |
| Takım arkadaşı ve rakipte temel akıllı davranış | ✅ | Test: savunmacı adamla pota arasında ≥%70, hücumcular boşlukta ≥%60; yapay zekâ pas veriyor, kat ediyor, şutları paylaşıyor (simülasyon özetleri) |
| Sayı ve top sahipliği takibi | ✅ | Test: istatistik toplamı = skor; sayı sonrası top değişimi |
| Yeniden başlatma | ✅ | Playwright: maç sonu "Yeniden oyna" → saat 2:00'dan başladı |
| A/B/C aynı durumu kullanıyor, geçişte sıfırlanmıyor | ✅ | Playwright: geçiş öncesi/sonrası saat 3:57 → 3:56 devam etti |
| Klavye ve temel mobil kontroller | ✅ | Playwright: masaüstü klavye; Pixel 5 emülasyonunda joystick + Pas düğmesi |
| Sanal koç birkaç davranış için yönlendirme | ✅ | Test (boşluk/boşa çık ipucu, seviyeler); tarayıcıda "Kendi oyuncuna dikkat et…", "Güzel sayı!" görüldü |
| Maç sonu temel istatistikler | ✅ | Playwright: tablo, takım oyunu ölçüleri, koç notları göründü |
| Build ve testler | ✅ | `tsc` hatasız, Vitest 22 dosya / 339 test geçti, `npm run build` başarılı |

### Bilinen eksikler (dürüst liste)
- Grafikler **geçici programcı çizimi**; nihai sanat değil. Ses yok.
- Faul, serbest atış, perde, pick and roll, 5v5 ve tam saha **yok**.
- Kullanıcı her zaman aynı oyuncuyu (`#7`) kontrol ediyor; savunmada oyuncu değiştirme yok.
- Her top değişiminde tepeden yeniden başlanıyor (check-ball); hızlı hücum/geçiş yok.
- Yapay zekâ kalıpları sınırlı: 3v3'te üçüncü oyuncu topa az dokunuyor.
- Dokunmatik testler sentetik olaylarla yapıldı; gerçek telefonda denenmedi.
- Lint aracı yok. E2E betikleri depoya eklenmedi (oturumda çalıştırıldı).
- Yatay (landscape) telefon düzeni ayrıca optimize edilmedi.

### Nasıl denenir
`npm install` → `npm run dev` → http://localhost:5173/basketball-coaching/#/mac (ya da ana sayfa → "Maç"). Ayarlar: maç türü, uzunluk, zorluk, koç seviyesi, görünüm. Maç sırasında A/B/C düğmeleriyle görünüm değişir.

## Sıradaki karar (kullanıcı)
A (taktik), B (retro piksel), C (modern 2.5D) görünümlerinden hangisi oyunun ana estetiği olacak? Karar sonrası Faz 1b (BACKLOG P0).
