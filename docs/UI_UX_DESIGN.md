# UI/UX Tasarımı

## Mevcut tasarım sistemi (doğrulandı)
- Renkler CSS değişkenleri (`--primary`, `--surface`, `--border`, `--muted`, `--bg`), iki tema (çocuk/koç) `state/theme.ts` ve `styles/app.css`.
- Bileşenler: `.btn`, `.btn-big` (≥48 px), `.seg` (segment seçici), `.card`, `.tile`, `.feedback`, `.badge`, `.hint`.
- Mobil önce: 360 px genişlikte kontrol, dokunma hedefleri ≥ 48 px, saha dikey ve pota üstte.

## Maç simülatörü ekranı (bu faz)
- Üstte skor (BİZ / RAKİP), oyun saati ve hücum saati; altında tek satır durum cümlesi ("Top sende: sür, pas ver ya da şut at").
- Saha görünümü (A/B/C), üzerinde koç balonu (ipucu koyu, övgü yeşil) ve şut çubuğu (yeşil = ideal bölge).
- Altında dokunmatik kontroller: solda joystick (128 px), sağda büyük **Şut** (basılı tut) ve **Pas** / **Çal**. Masaüstünde (fare + klavye) dokunmatik kontroller gizlenir, klavye ipucu gösterilir; dokunmatik cihazda klavye ipucu gizlenir.
- Görünüm düğmeleri maç sırasında; değiştirmek maçı sıfırlamaz.
- Maç sonu: kazanan, istatistik tablosu, takım oyunu ölçüleri, koçun güçlü yanlar / çalışılacaklar notları, "gerçek yetenek ölçümü değildir" notu.

## Sonraki adımlar
- Ortak tasarım sistemi belgesi (renk, tipografi, boşluk, ikon, hareket) ve bileşen kataloğu.
- Rol bazlı menü (oyuncu / veli / koç), yaşa göre sadeleşen ana ekran.
- Yatay (landscape) maç düzeni: saha solda, kontroller iki yanda.
- Sesli anlatım (tarayıcı TTS) seçeneği.
