# UI/UX Tasarımı

## Mevcut tasarım sistemi (doğrulandı)
- Renkler CSS değişkenleri (`--primary`, `--surface`, `--border`, `--muted`, `--bg`), iki tema (çocuk/koç) `state/theme.ts` ve `styles/app.css`.
- Bileşenler: `.btn`, `.btn-big` (≥48 px), `.seg` (segment seçici), `.card`, `.tile`, `.feedback`, `.badge`, `.hint`.
- Mobil önce: 360 px genişlikte kontrol, dokunma hedefleri ≥ 48 px, saha dikey ve pota üstte.

## Maç simülatörü ekranı (bu faz)
- Üstte skor (BİZ / RAKİP), oyun saati ve hücum saati; altında tek satır durum cümlesi ("Top sende: sür, pas ver ya da şut at").
- Saha görünümü (A/B/C), üzerinde koç balonu (ipucu koyu, övgü yeşil) ve şut çubuğu (yeşil = ideal bölge).
- Altında dokunmatik kontroller. Solda joystick, sağda **Şut**, **Pas** ve savunma eylemleri. Kolay mod şutu tek hareketle alır. Gelişmiş modda güç, yönlü pas ve ek hareketler var. Masaüstünde klavye, dokunmatik cihazda ekrandaki kontroller gösterilir.
- Görünüm düğmeleri maç sırasında; değiştirmek maçı sıfırlamaz.
- Maç sonu: kazanan, istatistik tablosu, takım oyunu ölçüleri, koçun güçlü yanlar / çalışılacaklar notları, "gerçek yetenek ölçümü değildir" notu.

## Sonraki adımlar
- Ortak tasarım sistemi belgesi (renk, tipografi, boşluk, ikon, hareket) ve bileşen kataloğu.
- Rol bazlı menü (oyuncu / veli / koç), yaşa göre sadeleşen ana ekran.
- Yatay tarayıcı düzeni joystick, saha ve eylemleri yan yana yerleştirir. Bağımsız kurulan PWA için manifestin yön tercihi ve gerçek cihaz davranışı birlikte doğrulanmalı.
- Tarayıcı ses sentezi derslerde var. Sesin dil ve kalitesi cihazla doğrulanmalı.
- Diyaloglarda klavye odağı, sürükleme alternatifleri ve masaüstü maç araçlarının dikey erişimi [backlog'da](BACKLOG.md) izlenir.
