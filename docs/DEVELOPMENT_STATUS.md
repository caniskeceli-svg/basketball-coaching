# Geliştirme Durumu

Son güncelleme: 2026-12-02 · Dal: `claude/basket-taktik-app-kme8nv` (GitHub'a gönderildi; main'e birleştirilmedi).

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


## Faz 2B — Rising Star ve All-Star Akademi — Tamamlandı (kullanıcı değerlendirmesi bekleniyor)

| Hedef | Durum | Kanıt |
|---|---|---|
| 2A düzeltmeleri: alternatif sonuç animasyonu | ✅ | `src/academy/branch.ts`: seçeneğin eylemleri sahneden hesaplanır (pas arası, boşluk, yardım, şut mesafesi) ve animasyonla oynar; doğrulayıcı "doğru" seçeneğin sahada iyi sonuçlandığını kontrol eder |
| 2A düzeltmeleri: koç geri bildirimi gerçek olaya göre | ✅ | Senaryo başarısızlık mesajı motor olayından (`FAIL_DETAILS`); `coachEvents.test.ts` |
| 2A düzeltmeleri: çeviriler | ✅ | Taktik adım metinleri (`plays.en.json`), 30 quiz durumu, koç, arayüz; `en.json` 0 TODO; ayarlarda dil seçimi |
| 2A düzeltmeleri: dalgalı çoklu dokunma testi | ✅ | Deterministik hale getirildi (durum tabanlı bekleme) |
| Rising Star: 105 gerçek ders | ✅ | `npm run academy:report`: 105/105, doğrulama temiz |
| All-Star: 105 gerçek ders | ✅ | 105/105, doğrulama temiz; alan/pres derslerinde yaş-organizasyon kısıtı notu zorunlu |
| Toplam ≥ 75 taktik animasyonu | ✅ | 80 taktik (Rising 21: 40–60, All-Star 20: 61–80), oyuncu görevleri ve savunmacı notları ile |
| Toplam ≥ 51 maç senaryosu | ✅ | 52 (Rookie 21, Rising 15, All-Star 16); test botu her birini çözüyor, hiçbir şey yapmamak hücum senaryolarını çözmüyor |
| Çoklu perspektif | ✅ | İzle: hücum/savunma + pozisyon seçimi, "Senin görevin / Kimi takip / Nereye / Ne zaman pas al / Hangi karar" paneli; derslerde `persp` blokları; senaryolarda oyuncu seçimi (`roles`) |
| Tactics Lab | ✅ | `#/izle/lab/<taktik>`: taşı, top ver, pas/koşu/sürüş/şut sırası, başlangıç adımı, savunma elle / adam adama kural motoru / yok, canlı pas yolu, sonuçlar kural motorundan |
| IQ Center 2.0 | ✅ | 19 mod (10 eski + 9 yeni), görev tanıma soruları taktik görevlerinden üretiliyor |
| Akademiler arası beceri haritası | ✅ | `src/academy/skills.ts`: beceri ilişkileri, önerilerde önceki akademilerden temel dersler (zorunlu değil) |
| İçerik kalite kontrolü | ✅ (otomatik) | Benzer anlatım/kazanım, cevap tutarlılığı, taktik/senaryo bağlantıları, kural notları, fiziksel yaş/güvenlik; uzman incelemesi YAPILMADI |

### Test sonuçları (bu fazın sonunda, gerçek çıktılar)
- `npx tsc --noEmit`: hatasız · `npm run lint`: hatasız · `npm audit --omit=dev`: 0 açık
- `npm test`: 29 dosya, 669 test geçti
- `npm run build`: başarılı
- `npm run test:e2e`: 26 geçti, 4 atlandı (klavye testi yalnız masaüstünde, dokunmatik/yatay testler yalnız telefonda koşar; atlananlar öbür projedeki kopyalardır). Yeni: üç akademi × 105 düğüm, All-Star perspektif dersi, İzle perspektif + görev paneli, Taktik Laboratuvarı pas sonucu, IQ 2.0 görev modu
- 360 px ve masaüstü ekran görüntüleriyle elle kontrol (Playwright): yatay kaydırma yok

### Bilinen eksikler ve riskler
- Hiçbir ders uzman antrenör tarafından incelenmedi; otomatik kontroller bunun yerini tutmaz.
- All-Star kategori dağılımı plandan sapıyor (Temel beceriler 2, plan 10; Set oyunları 6, plan 10) — `docs/ACADEMY_CURRICULUM.md`.
- Maç motoru yarım saha ve en çok 3'e 3: alan savunması, tam saha pres, 5'e 5 setler ve topsuz perdeler senaryo olarak oynanamaz; bunlar ders ve animasyonla öğretiliyor (Faz 4 ihtiyaçları BACKLOG'da).
- Senaryolarda "anchor" (pivot kilidi, çizgi dışı savunmacı) gibi basitleştirmeler var; gerçek maç davranışı değildir.
- Taktik Laboratuvarı sonuçları basit kural motorudur (pas yolu, yardım, şut mesafesi); tam simülasyon değildir ve ekranda böyle yazar.
- Gerçek telefonda ve çocukla kullanılabilirlik testi yapılmadı. Sesli anlatım kulakla denenmedi.

## Sıradaki
Kullanıcı Faz 2B'yi değerlendirecek. Faz 2C (Pro + Elite) onay bekliyor. Main'e birleştirme onay bekliyor.
