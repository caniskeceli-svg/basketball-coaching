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

## Faz 1b eklemeleri
- **Ölü top akışı**: `scored` aşamasından sonra `next` ile yeniden başlar: `check` (tepeden), `inbound` (kenardan top çıkarma) ya da `ft` (serbest atış). Oyuncular yeni yerlerine **yürür** (`setTarget`), ışınlanma yok.
- **Faul ve serbest atış** (kural seti `standard`): baskı altındaki şutta (%20) şut faulü → kaçarsa 2/3 serbest atış, girerse +1 (and-one); başarısız top çalma denemesinde faul → kenardan top. `arcade` kural setinde faul yok. Kişisel faul istatistiği tutulur; faulle oyundan atılma yok.
- **Saha dışı**: serbest top yarım sahanın dışına çıkarsa (`isOut`) topa en son dokunan takımın rakibi en yakın kenardan oyuna sokar (`inboundSpot`).
- **Perde ve pick and roll**: oyuncunun `screen` durumu (yürüyor → kurdu → roll/pop). Perdeci savunmacının yanına gider (`screenSpot`); perdeye değen savunmacı 0,8 sn yavaşlar (`hungUntil`); top sürücüsü perdenin öbür tarafından sürer; perdeci %65 potaya döner, %35 açılır. Yapay zekâ hücum başına bir kez tepede sıkışınca perde çağırır; kullanıcı "Perde" düğmesiyle çağırır.
- **Kutulama (box out)**: şut havadayken savunmacılar adamıyla pota arasına girer, potaya yakın hücumcular ribaunda koşar; ribaund alan zıplar (`rebound` eylemi).
- **3'e 3 katılımı**: hücum başına dokunma sayısı tutulur; topa hiç dokunmamış arkadaşa pas önceliği. Top sürücüsü sıkışınca en yakın arkadaş ona doğru gelir.
- **Oyuncu değiştirme** (`switching`, sadece serbest maç): hücumda top kimdeyse kullanıcı onu yönetir; savunmada Değiştir ile topa en yakına geçer. Eğitim maçında hep kendi karakteri.
- **Crossover**: 0,35 sn hızlı yan adım; yakın savunmacı bir an takılabilir.
- **Sanal koç**: pas seçenekleri (açık yeşil / riskli kırmızı), önerilen yer + koşu oku, savunmada "kimi tutuyorsun" çizgisi, "şut zamanı" ipucu. Başlangıç seviyesinde önemli hatalarda (adamını kaybetme, pas sonrası durma, yığılma, yardım) oyun **durur**, koç açıklar; "Tekrar dene" ~3 sn önceki ana döner (ekran her saniye anlık görüntü tutar), "Devam" sürdürür. Aynı durdurma 25 sn içinde tekrar etmez.
- **Ses** (`match/sound.ts`): Web Audio ile üretilir (dosya yok): sektirme, pas, tutma, çember, file, düdük, seyirci, "ooh", korna, başlangıç. Ses seviyesi ve sessiz mod cihazda saklanır.
- **Kontroller**: Kolay (joystick + büyük Şut/Pas ya da Savun; şut tek dokunuş, ideal güç) ve Gelişmiş (şut gücü, yönlü pas, hızlı koşu, çal, değiştir, perde, crossover). Telefon yatayda joystick | saha | düğmeler yan yana; üst/alt menü gizlenir.
- **Tam saha / 5v5 için altyapı**: `Format`, `COURT_RECT`, `Restart` ve `setTarget` mekanizması genişletilebilir; bu fazda eklenmedi.

## Kurallar (prototip, yarım saha sokak kuralları)
- Maç: kısa (7 sayı / 2 dk) ya da normal (11 sayı / 4 dk). 2 ve 3 sayılık şutlar (FIBA çizgisi).
- **Check-ball**: her top değişiminde (sayı, savunma ribaundu, top çalma, şut saati) yeni hücum tepeden başlar. Hücum ribaundu sürer, şut saati yenilenir. Basit ve çocuk için anlaşılır.
- Şut saati 14 sn. Faul ve serbest atış yalnızca `standard` kural setinde (bkz. Faz 1b).
- Format: 1v1, 2v2, 3v3. Eğitim maçında kullanıcı hep `h1`'i kontrol eder; serbest maçta oyuncu değiştirme açık.

## Girdi
`Input = { move, pass, shoot, shotPower, steal, sprint, switchPlayer, callScreen, move2 }`. Klavye ve dokunmatik aynı yapıya yazar (`src/match/controls.tsx`). Tek seferlik düğmeler bir kez okunur. Şut: basılı tut → çubuk 1 sn'de dolar → bırak; 0,65–0,85 ideal (+%20), 0,55–0,95 nötr, dışı −%40.

## Sanal koç
- Seviyeler: başlangıç (yeşil öneri halkası + ipucu + övgü), orta (halka yok, seyrek ipucu, övgü yok), ileri ve profesyonel (maç sırasında gösterim yok; kayıt tutulur, maç sonunda özet).
- İpuçları: boştaki arkadaş, topu fazla tutma, pas sonrası hareket, boşluk, boşa çıkma, adamını bulma, yardım savunması, şut seçimi (arkadaş boştaysa "pas da iyi bir seçenek olabilirdi" — tek doğru varsayılmaz), top kaybı. Övgüler: asist, sayı, top çalma, ribaund, yardım.
- Aynı ipucu 9 sn, herhangi bir ipucu 3,8 sn içinde tekrar edilmez. Dil destekleyici, kısa.
- Ölçüler (`metrics`): boştaki arkadaşa pas, pas sonrası hareket/durma, boşluk süresi oranı, savunmada doğru yerde geçen süre oranı, boş/baskılı şut, yardım sayısı. Maç sonu ekranında "bu oyundaki kararlar; gerçek yetenek ölçümü değildir" notu ile gösterilir.

## Renderer'lar
- **A — Taktik 2D** (SVG): uygulamanın saha çizgileri, oyuncu numaraları, pas yolları (yeşil açık/kırmızı kapalı), boştaki oyuncu halkası, savunma eşleşme çizgileri, önerilen yer, pas çizgisi.
- **B — Retro piksel** (Canvas 224×240, `image-rendering: pixelated`; oyun için öncelikli görünüm): tahta parke, takım renginde boyalı alan, tribün ve LED bandı, jumbotron skor tabelası, pota/file animasyonu, `pixelSprites.ts`'te kodla çizilen 4 yönlü ve pozlu sprite'lar (dış çizgi, önbellek), efektler.
- **C — Modern 2.5D** (Canvas, devicePixelRatio): perspektif kamera, gradyan parke ve ışıklar, vinyet, yumuşak gölgeler, stilize karakterler (gradyanlı forma, numara, sallanan kol/bacak, şut zıplaması), şeffaf pano.
- Ortak izdüşüm: `render/project.ts` (kamera derinliği 11 m: oyun çoğunlukla üç sayı çizgisi civarında).
- Görseller özgün, kodla çizilmiş sanattır; Faz 1b'de B öncelikli seçildi. Profesyonel sanat sonraki iş.

## Genişleme noktaları (sonraki fazlar)
- 5v5 ve tam saha: `Format`'a ekleme + `court.ts`'te tam saha sınırları + geçiş (transition) mantığı.
- Topsuz perde, hücum faulü, blok/smaç: `ai.ts` ve `sim.ts`'te yeni kararlar.
- Replay: deterministik olduğu için girdi kaydı (`Input[]` + tohum) tekrar oynatmaya yeter.
- Kural setleri: `MatchConfig`'e yaş kategorisi alanları (mini basketbol: 2,60 m pota vb.).
- Koç senaryoları: başlangıç dizilişi ve hedef koşulu veren `Scenario` tipi.

## Game Center oyunları (Faz 3)

Maç motorundan ayrı, küçük oyunlar için `src/gamecenter/` Game SDK'sı kullanılır. Her oyun `GameLogic` uygular: `create(init)` tohumlu durum, `step(s, input, 1/60)` saf adım, `draw(ctx, s)` Canvas çizimi, `over(s)` sonuç, `cues(s)` ses ipuçları, `hud(s)` gösterge. `GameModule` dokunma/klavye düğmelerini ve testte oyunu sonuna kadar oynatan botu tanımlar. Kabuk görünmezken ve duraklatılmışken adım atmaz. Arcade oyunları `games/arena.ts` üst görünüm motorunu, taktik oyunları `games/tac.ts` saha kitini (adam adama yerleşim ve gerçek taktik kayıtları), beceri oyunları `games/shotkit.ts` ortak şut ölçerini paylaşır. [Faz 3 teslimi](RELEASE_PHASE_3.md)
