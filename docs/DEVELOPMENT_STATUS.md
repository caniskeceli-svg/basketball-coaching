# Geliştirme Durumu

Son güncelleme: 2026-12-01 · Dal: `claude/basket-taktik-app-kme8nv` (GitHub'a gönderildi; main'e birleştirilmedi).

## Faz 0, 1, 1b — Tamamlandı
Depo incelemesi ve dokümanlar; maç motoru (1v1/2v2/3v3 yarım saha), A/B/C görünümleri, sanal koç; retro görünüm, ses, kolay/gelişmiş kontroller, yatay ekran, Playwright testleri ve CI. Ayrıntı: GAME_ENGINE_DESIGN.md, TEST_STRATEGY.md.

## Faz 2A — Akademi temeli ve Rookie Akademi — Tamamlandı (kullanıcı değerlendirmesi bekleniyor)

| Hedef | Durum | Kanıt |
|---|---|---|
| Ortak ders motoru (veri odaklı, tek oynatıcı) | ✅ | `src/academy/types.ts`, `ui/LessonPlayer.tsx`, 12 blok türü |
| Yeni akademi arayüzü | ✅ | `#/ogren` (5 akademi kartı, seviye/XP, görevler, öneriler), `#/ogren/a/<akademi>` ders haritası, listeler: kategori, zorluk, arama, favori, son, hatalı, tekrar, senaryolar, rozetler |
| 525 derslik müfredat planı | ✅ (plan) | `docs/ACADEMY_CURRICULUM.md`; uygulamada planlanan akademiler "Dersler hazırlanıyor" |
| Rookie: 105 gerçek ders | ✅ | Doğrulama aracı: 105/105 gerçek ders, sorun 0 (`npm run academy:report`) |
| Mevcut 17 ders korunuyor | ✅ | Kimlikler aynı; test |
| ≥25 Rookie taktik animasyonu, ≥10 yeni | ✅ | Derslerde 37 taktik kullanılıyor; 11 yeni (29–39) |
| ≥20 oynanabilir maç motoru senaryosu | ✅ | 21 senaryo; testte bir "kullanıcı botu" her birini çözüyor |
| İnteraktif karar senaryoları | ✅ | Animasyon karar noktaları, pas hedefi, çizim, bölge, sıralama |
| Temel uyarlamalı öğrenme | ✅ | Beceri durumu (en az 4 kanıt), öneriler, hata kütüphanesi, aralıklı tekrar |
| XP ve gelişim altyapısı | ✅ | XP, seviye, ünite/akademi tamamlama, sertifika, rozet, günlük/haftalık görev, günlük hedef, koç ataması için içerik referansları (hesap sistemi yok) |
| Basketball IQ Center ilk sürüm | ✅ | `#/iq`: 10 mod, uygulama içi IQ puanı (bilimsel ölçüm değil) |
| İçerik doğrulama araçları | ✅ | `src/academy/validate.ts` + testler |
| TR + EN içerik | ✅ (dersler) | Doğrulama tüm ders metinlerinde iki dili arıyor. Taktik animasyonlarının adım metinleri ve quiz durumları hâlâ yalnız Türkçe. |
| Otomatik testler | ✅ | Bkz. test sonuçları |

### Test sonuçları (bu fazın sonunda, gerçek çıktılar)
- `npx tsc --noEmit`: hatasız · `npm run lint`: hatasız
- `npm test`: 441 test geçti (akademi içeriği, gelişim motoru, 21 senaryo × oynanabilirlik, taktikler dahil)
- `npm run build`: başarılı
- `npm run test:e2e`: akademi ana ekranı, 105 düğümlü harita, bir dersi baştan sona bitirme, maç senaryosu, IQ merkezi; telefon ve masaüstü. Çoklu dokunma testi tam yükte bir kez zaman aşımına düştü, tekrar çalıştırınca geçti (dalgalı test olarak izleniyor).

### Bilinen eksikler
- Rising Star, All-Star, Pro, Elite: yalnızca plan (420 ders Faz 2B/2C).
- Dersler uzman antrenör tarafından incelenmedi (`internal`).
- Taktik animasyonu adım metinleri ve 30 quiz durumu İngilizceye çevrilmedi (ders metinleri çevrildi).
- Hedef toplam 110 taktik animasyonu Faz 2C sonu içindir; şu an 39 taktik var.
- Yanlış seçimin "alternatif sonucu" animasyonla değil, seçeneğe özel açıklamayla gösteriliyor; animasyon doğru sonucu oynatır.
- Sesli anlatım tarayıcının konuşma sentezine bağlı; Türkçe ses her cihazda olmayabilir. Kulakla denenmedi.
- Maç senaryoları faul kuralını kapatır (arcade) ve yarım saha / en çok 3'e 3'tür.
- Mini oyun görevi yeni sekmede açılır; dersin içinde gömülü değildir.
- Gerçek telefonda ve çocukla kullanılabilirlik testi yapılmadı.

## Sıradaki
Kullanıcı öğrenme deneyimini ve içerik kalitesini değerlendirecek; ardından Faz 2B (Rising Star + All-Star). Main'e birleştirme onay bekliyor.
