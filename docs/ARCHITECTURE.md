# Mimari

## Bugün (doğrulandı)
```
src/
  court/      FIBA ölçüleri, tek SVG saha (CourtView)
  plays/      Oyunlar (JSON + zod şema + içerik kuralları)
  anim/       Adım animasyonu (timeline)
  engine/     Adam adama kural motoru, canlı akışlar, görevler
  learn/      Öğrenme yolu (path.json), pozisyon turu
  quiz/       Soru üretimi, 30 durum sorusu
  games/      Mini oyunlar + hikâye modları + şut fiziği
  match/      YENİ: maç motoru (engine/) + görünümler (render/) + kontroller
  stats/      Cevap kayıtları ve rapor hesapları
  state/      Kalıcı veri (store.ts), profil, tema
  sync/       Supabase eşitleme, birleştirme
  share/      Paylaşım linki
  i18n/       tr.json (ana), en.json
  screens/    Ekranlar (hash router: src/lib/router.ts, App.tsx)
```
Katmanlar: **saf mantık** (engine, match/engine, quiz, stats, learn, games/*logic*) → **durum** (state, sync) → **görünüm** (court, components, screens, match/render). Saf mantık React'a bağımlı değildir ve Vitest ile test edilir.

## Teknoloji kararı: maç grafikleri
Değerlendirilenler: Phaser, PixiJS, Canvas 2D, SVG, WebGL.
**Karar (Faz 1): bağımlılık eklemeden Canvas 2D + SVG.**
- Sahneler küçük (≤ 6 oyuncu + top); Canvas 2D 60 fps'yi telefonda rahat taşır.
- PWA çevrimdışı ve küçük paket önemli; Phaser (~1 MB) ve PixiJS (~450 KB) eklenmedi. lonski67/hoops'un Phaser'ı CDN'den yüklemesi çevrimdışı çalışmayı bozuyor.
- Motor grafikten bağımsız olduğu için ileride B ya da C görünümü PixiJS/WebGL'e taşınabilir; motor ve testler değişmez.
- Yeniden değerlendirme koşulu: 5v5 tam saha + parçacık efektleri + sprite atlasları gerektiğinde PixiJS (tek grafik motoru; birden fazla ağır motor eklenmez).

## Modül hedefi (sonraki fazlar)
Ortak altyapı: **Progression Engine** (XP, seviye, rozet, görev), **Lesson Engine** (veri odaklı ders), **Game SDK** (başlat/bitir/duraklat/skor/zorluk/XP/başarı), **Match Engine** (bu faz), **Auth + RBAC** (Faz 6). Menü rol ve yaşa göre sadeleşir; ana ekranda her modül gösterilmez.

## Navigasyon (bu faz)
Alt menü değişmedi (Ana sayfa, Öğren, İzle, Top kimde?, Quiz, Oyunlar). Maç simülatörü: ana sayfa kutusu "Maç" ve Oyunlar sayfasının en üstündeki kart → `#/mac`.
