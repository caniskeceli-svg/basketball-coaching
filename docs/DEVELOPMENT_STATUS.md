# Geliştirme Durumu

Son güncelleme: 2026-12-01 · Dal: `claude/basket-taktik-app-kme8nv` (GitHub'a gönderildi; main'e birleştirilmedi).

## Faz 0 — Tamamlandı
Depo incelemesi, güvenlik taraması, rakip ve açık kaynak araştırması, mimari kararlar, backlog.

## Faz 1 — Maç simülatörü prototipi — Tamamlandı
2v2 yarım saha, A/B/C görünümleri, sanal koç, istatistikler.

## Faz 1b — Oynanış ve görsel iyileştirmeler — Tamamlandı (kullanıcı değerlendirmesi bekleniyor)

### Kabul kriterleri
| Kriter | Durum | Nasıl doğrulandı |
|---|---|---|
| Mevcut özellikler korunmuş | ✅ | 346 birim test; e2e "smoke": 12 ekran hatasız, yatay taşma yok (telefon + masaüstü) |
| 1v1, 2v2, 3v3 oynanabilir | ✅ | Birim testler (kurulum + tam maçlar); ekran görüntüleri 2v2 ve 3v3 |
| A/B/C geçişi | ✅ | e2e: geçişte süre devam ediyor, maç sıfırlanmıyor |
| Retro görünüm belirgin şekilde gelişti | ✅ (görsel) | Ekran görüntüleri: 4 yönlü sprite'lar, koşu/sürme/pas/şut/zıplama/savunma/top çalma/perde pozları, dış çizgi, gölge, forma numarası, takım renkleri, seçim halkası ve oku, pas seçeneği okları, tahta parke, ışık bandı, takım renginde boyalı alan, tribün (sayıda zıplar, flaş), LED bandı, jumbotron skor tabelası, sayı parçacıkları, +2/+3, file dalgası, çember titremesi, şut izi, ekran sarsıntısı. Değerlendirme kullanıcıda. |
| Klavye ve mobil kontroller | ✅ | e2e: klavye hareket + pas; dokunmatik joystick + Pas |
| Mobil yatay ekran | ✅ | e2e: 851×393'te menüler gizli, joystick | saha | düğmeler yan yana, saha ekrana sığıyor |
| Kolay ve Gelişmiş kontroller | ✅ | e2e: gelişmişte 7 düğme; kolayda büyük düğmeler |
| Takım arkadaşları daha anlamlı | ✅ | Testler: 3v3'te rakibin üç oyuncusu da topa dokunuyor; yapay zekâ pick and roll oynuyor; sıkışan top sürücüsüne yardım, kutulama, ver-kaç |
| Perde ve pick and roll | ✅ | Testler: kullanıcı perde çağırınca arkadaş gelip kuruyor; yapay zekâ maçlarında perde olayları |
| Sanal koçun eğitim kabiliyeti | ✅ | Test: başlangıç seviyesinde koç oyunu durdurup açıklıyor; "Tekrar dene" anlık görüntüye dönüyor (ekranda denendi) |
| Ses ayarlanabilir | ✅ | e2e: sessiz mod kaydediliyor. Sesin kulakla kontrolü yapılmadı (ortamda hoparlör yok). |
| Otomatik testler depoda | ✅ | `src/**/*.test.ts` (Vitest), `e2e/*.spec.ts` (Playwright), `.github/workflows/ci.yml` |
| Regresyon yok | ✅ | Tüm eski testler geçiyor |
| Güvenlik açıkları raporlandı | ✅ | `npm audit`: 0 açık (bkz. SECURITY_AND_PRIVACY.md) |

### Kurallar (oyunun basitleştirilmiş kuralları; resmî kural değildir)
Yarım saha; her top değişiminde tepeden başlama (check); 14 sn hücum süresi; 2 ve 3 sayı; şut faulü ve serbest atış; reach-in faulü → kenardan top; saha dışı → rakip kenardan; arcade kural setinde faul yok.

### Bilinen eksikler
- Sanat hâlâ kodla çizilmiş özgün piksel sanatıdır; profesyonel bir piksel sanatçısının elinden çıkmış gibi değildir. Karakter özelleştirme (saç/forma seçimi) yok.
- Sesler sentez; gerçek kayıt değil. Kulakla doğrulanmadı.
- Tam saha, 5v5, hızlı hücum/geçiş oyunu yok (check-ball). Faulle oyundan atılma, takım faulü, hücum faulü, adımlama gibi ihlaller yok.
- Perde sadece "üstten pick and roll"; topsuz perde ve hareketli perde ihlali yok.
- Gerçek telefonda denenmedi; dokunmatik testler emülasyonla (Pixel 5) yapıldı.
- Önizleme adresi (claude.ai sayfası) bu oturumda kendi tarayıcımda açılarak doğrulanamadı.

### Nasıl denenir
- **Önizleme (canlı siteyi etkilemez):** https://claude.ai/artifact/7qHCFfkJmAPvGBQAys6oL5 (claude.ai hesabıyla açılır; eşitleme kapalı). İçeride: ana sayfa → "Maç".
- **Yerel:** `npm ci && npm run dev` → http://localhost:5173/basketball-coaching/#/mac
- **Testler:** `npm run check` (tip + lint + birim), `npm run build && npm run test:e2e`.

## Sıradaki
Kullanıcı Faz 1b'yi değerlendirecek. Sonraki büyük fazlara (akademiler, Game Center, kariyer, koç-veli) başlanmadı.
