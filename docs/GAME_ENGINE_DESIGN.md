# Maç Motoru Tasarımı

Kod: `src/match/engine/` (grafikten bağımsız, saf TypeScript, React yok). Renderer'lar: `src/match/render/`. Ekran: `src/screens/Match.tsx`.

## İlkeler
- **Grafikten bağımsız**: motor sadece `MatchState` üretir. Üç görünüm (A/B/C) aynı nesneyi okur; görünüm değişince durum sıfırlanmaz (ekran durumu `useRef`'te tutar).
- **Deterministik**: sabit adım (`STEP = 1/60 sn`), tohumlu üreteç (`rand(s)`, mulberry32, durum `rngState` içinde). Aynı tohum + aynı girdi = aynı maç. Testler buna dayanır.
- **Kural tabanlı yapay zekâ**: ücretli AI servisi yok. Kararlar eşiklerle verilir; çeşitlilik hücum başına tohumlu "eğilim" (`ai:mood`) ile gelir.
- **Uygulamayla aynı koordinatlar**: metre, x 0→15, y 0→14 (yarım saha), pota (7,5; 1,575). Taktik saha bileşenleri yeniden kullanılır.

## Bileşenler

| Dosya | Sorumluluk |
|---|---|
| `types.ts` | `MatchState`, `Player`, `BallState` (held / pass / shot / loose / dead), `Input`, olaylar, istatistikler, takım oyunu ölçüleri |
| `court.ts` | Saha sınırları, check noktası, boşluk noktaları, 2/3 sayı |
| `sim.ts` | `createMatch`, `step`, hareket, çarpışma (itme), pas (pas arası olasılığı pas çizgisine uzaklıkla), şut (mesafe + baskı + hız + beceri + şut çubuğu), serbest top/ribaund, top çalma, şut saati, check-ball kuralı, skor ve bitiş |
| `ai.ts` | Savunma yeri (top adamında: adamla pota arası, şut hazırlığında yaklaşma; topsuz: top–adam–pota üçgeni), yardım savunması (top sürücüsü potaya 3,2 m'den yakın ve savunmacısı geride), boşluk noktası seçimi (toptan ve arkadaştan uzak, yol uzunluğu cezası, seçime bağlılık), kat etme (sıkı tutulunca ve ver-kaç), top sürücüsü kararı (şut / pas / sürüş) |
| `coach.ts` | Sanal koç: ipuçları, övgüler, takım oyunu ölçüleri, maç sonu özeti |

## Kurallar (prototip, yarım saha sokak kuralları)
- Maç: kısa (7 sayı / 2 dk) ya da normal (11 sayı / 4 dk). 2 ve 3 sayılık şutlar (FIBA çizgisi).
- **Check-ball**: her top değişiminde (sayı, savunma ribaundu, top çalma, şut saati) yeni hücum tepeden başlar. Hücum ribaundu sürer, şut saati yenilenir. Basit ve çocuk için anlaşılır.
- Şut saati 14 sn. Faul ve serbest atış **yok** (sonraki faz).
- Format: 1v1, 2v2, 3v3. Kullanıcı her zaman `h1`'i kontrol eder (hücumda da savunmada da).

## Girdi
`Input = { move, pass, shoot, shotPower, steal, sprint }`. Klavye ve dokunmatik aynı yapıya yazar (`src/match/controls.tsx`). Tek seferlik düğmeler bir kez okunur. Şut: basılı tut → çubuk 1 sn'de dolar → bırak; 0,65–0,85 ideal (+%20), 0,55–0,95 nötr, dışı −%40.

## Sanal koç
- Seviyeler: başlangıç (yeşil öneri halkası + ipucu + övgü), orta (halka yok, seyrek ipucu, övgü yok), ileri ve profesyonel (maç sırasında gösterim yok; kayıt tutulur, maç sonunda özet).
- İpuçları: boştaki arkadaş, topu fazla tutma, pas sonrası hareket, boşluk, boşa çıkma, adamını bulma, yardım savunması, şut seçimi (arkadaş boştaysa "pas da iyi bir seçenek olabilirdi" — tek doğru varsayılmaz), top kaybı. Övgüler: asist, sayı, top çalma, ribaund, yardım.
- Aynı ipucu 9 sn, herhangi bir ipucu 3,8 sn içinde tekrar edilmez. Dil destekleyici, kısa.
- Ölçüler (`metrics`): boştaki arkadaşa pas, pas sonrası hareket/durma, boşluk süresi oranı, savunmada doğru yerde geçen süre oranı, boş/baskılı şut, yardım sayısı. Maç sonu ekranında "bu oyundaki kararlar; gerçek yetenek ölçümü değildir" notu ile gösterilir.

## Renderer'lar
- **A — Taktik 2D** (SVG): uygulamanın saha çizgileri, oyuncu numaraları, pas yolları (yeşil açık/kırmızı kapalı), boştaki oyuncu halkası, savunma eşleşme çizgileri, önerilen yer, pas çizgisi.
- **B — Retro piksel** (Canvas 200×225, `image-rendering: pixelated`): perspektifli parke, piksel çizgiler, tribün (sayıda zıplar), pota ve file, kodla çizilen 10×20 / 12×23 sprite'lar (koşu döngüsü, şut pozu, siluet çizgisi), piksel skor tabelası.
- **C — Modern 2.5D** (Canvas, devicePixelRatio): perspektif kamera, gradyan parke ve ışıklar, vinyet, yumuşak gölgeler, stilize karakterler (gradyanlı forma, numara, sallanan kol/bacak, şut zıplaması), şeffaf pano.
- Ortak izdüşüm: `render/project.ts` (kamera derinliği 11 m: oyun çoğunlukla üç sayı çizgisi civarında).
- **Tüm görseller geçicidir** (programcı sanatı). Nihai sanat yönü kullanıcı kararını bekliyor.

## Genişleme noktaları (sonraki fazlar)
- 5v5 ve tam saha: `Format`'a ekleme + `court.ts`'te tam saha sınırları + geçiş (transition) mantığı.
- Faul/serbest atış, perde (screen) eylemi, pick and roll AI: `ai.ts`'te yeni kararlar, `sim.ts`'te temas.
- Replay: deterministik olduğu için girdi kaydı (`Input[]` + tohum) tekrar oynatmaya yeter.
- Kural setleri: `MatchConfig`'e yaş kategorisi alanları (mini basketbol: 2,60 m pota vb.).
- Koç senaryoları: başlangıç dizilişi ve hedef koşulu veren `Scenario` tipi.
