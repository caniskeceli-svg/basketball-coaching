# Faz 3 · Game Center teslimi

Dal `claude/faz-3-game-center`. Başlangıç `a27753e` (Faz 2C adayı `4f315d8` + devir kaydı). Canlı `main` ve Pages `4fda491` değişmedi. Yayın kararı bekliyor. Faz 4 (tam saha, 5'e 5) ve Faz 5 (MyPlayer, MyCareer) başlatılmadı.

## Özet

- `#/oyunlar` artık **Oyun Salonu**: kategoriler (Taktik, Beceri, Arcade, Sokak, İki kişilik), öne çıkanlar, favoriler, son oynananlar, öneriler, rekor tablosu, arama, zorluk seçimi, kısa açıklama ve “Nasıl oynanır?”.
- Ortak **Game SDK** (`src/gamecenter/`) ile 21 yeni oyun. Eski 9 mini oyun ve Sen Savun aynı kabukta, kimlikleri ve rekorlarıyla korunarak açılır. Like ve Funderstruck hikâye modları salonda bağlantı olarak durur.
- Sayılan **31 ayrı oyun**: 21 yeni + 9 eski mini oyun + Sen Savun. Hikâye modları, maç simülatörü ve Akademi senaryoları sayıma dahil değildir. Zorluk, renk veya oyuncu sayısı farkı ayrı oyun sayılmadı.
- Sonuç, XP, rekor, başarı ve aktif oyun süresi mevcut profil kaydına ve platform gönderim kuyruğuna bağlandı. Çevrimdışı sonuç bağlantı gelince gider. Aynı sonucun tekrarı çift kayıt veya çift XP üretmez.

## Game SDK

| Parça | Görev |
|---|---|
| `types.ts` | `GameLogic` (create, step, draw, over, cues, hud) ve `GameModule` (düğmeler, işaretçi, test botu) sözleşmesi. Oyun mantığı React'ten bağımsız ve deterministiktir (tohumlu rastgelelik). |
| `Stage.tsx` | 1/60 sn sabit adımlı döngü, klavye eşlemesi (2. oyuncu tuşları ayrı), dokunma tuşları (sol yön haçı, sağ eylem tuşları; yatayda sahanın iki yanında), işaretçiyi mantıksal koordinata çevirme. Görünmezken ve duraklatılmışken adım ve aktif süre sayılmaz. |
| `GamePlayer.tsx` | Tanıtım → oyun → sonuç. Zorluk ve oyuncu sayısı cihaza kaydedilir. Esc/P ve görünürlük değişiminde duraklatma; Devam, Yeniden başlat, Salona dön. Oyun kodu ve eski oyun bileşenleri istek üzerine yüklenir. |
| `progress.ts` | Rekor, oynama, aktif süre, galibiyet, XP, başarı ve favori kayıtları; sunucu geçmişinin birleştirilmesi. |
| `catalog.ts` | Kimlik, kategori, beceri etiketi, oyuncu sayısı, kontrol türü, görsel stil, süre, öne çıkan/yeni bilgisi. Koç görevi, kariyer, oyuncu özellikleri, turnuva, kupa, açılan saha ve kişiselleştirme bu kayıtlar ve `GameOutcome.stats` üzerinden bağlanabilir. |
| `sfx.ts` | Dosyasız Web Audio efektleri; mevcut ses tercihine uyar. |

Kayıt kararı: yeni oyunlar `progress[profil]` içinde `gc:` önekli sayısal anahtarlarla tutulur. Sunucu JSON şeması ve eski istemciler `games` alanında yalnız sabit 14 kimliği kabul ettiği için migration gerekmedi ve eski cihazların eşitlemesi bozulmadı. Sayaçlar cihaz başınadır ve birleştirme anahtar bazında en büyük değeri aldığı için tekrar birleştirme çift sayım yapmaz. [Karar](DECISIONS.md#2026-12-04--game-center-kayıtları-ve-lisans-sınırı)

XP: 5 + 15 × performans + 4 × (zorluk − 1), 8 saniyeden kısa aktif oyunda 0. Ekranda “oyun içi geri bildirim, gerçek sportif yetenek ölçüsü değil” notu var. Ganimet kutusu, şans mekaniği, reklam, günlük giriş zorlaması veya süre ödülü yok.

## Oyun listesi

### Arcade ve sokak

| Oyun | Mekanik | Kontroller | Kaynak |
|---|---|---|---|
| Jam Arena | 2'ye 2, 2 dakika, turbo, smaç, üst üste 3 sayıda “ateşlenme”, şut saati, top değişince çizgi dışına çıkma | Yön tuşları/haç, ⇄ pas/top çalma, ● şut/blok, ⚡ turbo | Özgün |
| Street Battle | 1'e 1, 11'e kadar, 1 ve 2 sayı, sayı atan topu tutar, çalımla sendeletme ve dolan ölçerle özel hareket; zorluk rakibi seçer (Rüzgâr, Duvar, Kaplan) | Yön, ⇄ çalım, ● şut, ★ özel hareket | Özgün |
| Boss Battle | Art arda üç patron (Hırsız, Dev, Gölge), her biri 5 sayıya; patrona özel görev | Street Battle ile aynı | Özgün |
| Crazy Basketball | Tek tuşlu fizik: zıpla ve kolu kaldır, bırakma anı atışı belirler; her sayıda yeni kural (Ay çekimi, dev top, zıpzıp top, hızlı kollar); 5'e kadar | 1 tuş (1P: Boşluk; 2P: A ve L) | Özgün |
| Retro Hoops | 60 sn, bas-tut-bırak güç ölçeri, açı ayarı, yan duvardan Süper Şut, kombo çarpanı, kayan pota, aynı cihazda düello | ◀ ▶ yürü, ⤴ ⤵ açı, ● bas-bırak | **hoops88 (MIT) mekaniğinden TypeScript uyarlaması** |
| Basket Pinball | Paletler, fırlatıcı, tamponlar, pota hedefi, B-A-S-K-E-T şeritleri ve çarpan, 3 top | ◀ ▶ paletler, ▼ fırlat; ekranın sol/sağ yarısına dokunma | Özgün |
| Basketball Pong | Savunmacıyı kaydırıp topu potadan uzak tutma, kenar açısı, zamanlı smaç vuruşu; 7'ye kadar | ◀ ▶ veya sürükleme, ● smaç | Özgün |

### Taktik

| Oyun | Mekanik | Kontroller |
|---|---|---|
| Boş Alan Avcısı | Topsuz oyuncuyu süre bitmeden boşluğa yerleştir; puan arkadaş mesafesi, açık pas yolu ve boyalı alan dışından hesaplanır; “sürüş geliyor” turlarında yol aç | Sürükle-bırak veya yön + ✔ |
| Pas mı, Şut mu, Sürüş mü? | Hareketli savunmada karar anındaki duruma göre puan; erken doğru karar bonusu | ● şut, ⇧ sürüş, ➶ pas veya arkadaşa dokun |
| Sayısal Üstünlük | 2'ye 1 ve 3'e 2; savunmacının karar anını oku, pas ya da bitir | Arkadaşa/potaya dokun veya ➶ ● |
| Baskıdan Kurtul | Dip çizgiden 5 sn içinde açık pas yoluna oyuna sokma | Arkadaşa dokun veya 1–3 |
| Takımını Kurtar | Önce doğru yardım savunmacısı, sonra doğru dönüş | Dokun veya 1–5 |
| Seti Hatırla | Uygulamadaki gerçek taktiklerden birini izle, hamleleri sırayla kur; 3 hata hakkı | Oyuncuya dokun veya 1–5, ▶ geç |
| Perde Ustası | Perde yerleşince zamanla, sonra HEDGE/DROP/SWITCH/ICE'ı oku | ● kullan, ➶ ◎ ⇧ ↺ |
| Pas Arası | Pas niyetini oku, yola girip kes; adamını bırakırsan ceza; 45 sn | Sürükle veya yön |
| Sen Savun (iyileştirildi) | Canlı hücum akışında savunmacını doğru yerde tut; canlı oran, yıldız, seviye (ipucu = kolay, yavaş hız = orta, normal ve ipucusuz = zor), XP ve aktif süre | Sürükle |

### Beceri

| Oyun | Mekanik | Kontroller |
|---|---|---|
| HORSE | Lider yeri seçer; isabette rakip aynı yerden atar, kaçırırsa harf alır; bilgisayara karşı veya 2 kişi | Sahaya dokun, ● ölçer (2. oyuncu Enter/L) |
| Around the World | 7 nokta; kaçırınca Kal ya da Şans (kaçarsa başa dön); süre bonusu | ●, ↻, 🎲 |
| Buzzer Beater | 8 son saniye senaryosu: zamanlı yakalama, sürüş ya da şut, gereken sayı ve sirenden önce bırakma | ▲ sür, ● yakala/şut |
| Serbest Atış Yarışması | Önce nefes/odak ile şut bölgesini genişlet, sonra ölçeri durdur; baskı son atışlarda artar | ● basılı tut, bırak, tekrar ● |
| Ribaund Savaşı | Düşme noktasını oku, rakip iterken kutula, zamanlı zıpla; 10 ribaund ya da 75 sn | ◀ ▶, ■ kutula, ● zıpla |
| Refleks Challenge | Gerçek pasa doğru yöne tepki, pas fintine tepki verme, erken tepki hata; seri puanı | Yön tuşu veya arkadaşa dokun |

### Korunan eski oyunlar

Şut Merdiveni, Üçlük Yarışması, Smaç, Top Sürme, Şut Ustası, Pas Yolu, Slalom, İki mi Üç mü?, Hakem Ol. Kimlikleri, rekorları ve oynama sayıları değişmedi. Salon kabuğu bunlara da duraklatma, aktif süre, XP ve platform olayı ekler. Like ve Funderstruck hikâye modları ile maç simülatörü salondan açılır.

## Araştırma ve lisans

Ticari oyunlardan kod, karakter, görsel, ses, marka veya seviye alınmadı. Adlar “Jam Arena”, “Street Battle” gibi genel ifadelerdir; rakip ve patron adları özgündür.

| İncelenen | Alınan tasarım dersi | Bizdeki karşılığı |
|---|---|---|
| NBA Jam | Abartılı hız, seri sonrası güçlenme, kısa maç | Jam Arena'da ateşlenme, turbo, 2 dakikalık maç |
| NBA Street | Gösteri hareketi ölçeri ve özel hareket | Street Battle'da çalım ölçeri ve ★ |
| Hoop Land | Retro okunurluk, ankle breaker, kariyer bağı | Sendeletme, istatistikle sonraki fazlara bağlanabilir sonuç |
| Basket Random | Tek tuş, fizik kaosu, aynı cihazda 2 kişi | Crazy Basketball |
| NBA 2K | Zamanlama ölçeri, gerçekçi karar | Beceri oyunlarının ortak şut ölçeri; taktik oyunlarında saha okuma |
| Basketball Stars / Legends | 1'e 1 tur yapısı, rakip karakterleri | Street Battle rakipleri, Boss Battle |
| Dunk Shot | Tek dokunuşla hızlı tekrar | Kısa turlar, hızlı “Tekrar oyna” |

| Depo | Kod | Varlıklar | Karar |
|---|---|---|---|
| CarlosSardo/hoops88 (`44c93d0`) | MIT, LICENSE dosyası var (Carlos Sardo ve Eduardo Sardo) | Görsel ve sesler kodla üretiliyor | Retro Hoops mekaniği uyarlandı; lisans metni `THIRD_PARTY_NOTICES.md` içinde, dosya başında atıf. Kod Game SDK'ya göre yeniden yazıldı; sprite, ses veya dosya kopyalanmadı. |
| lonski67/hoops (`e537b47`) | README'de MIT yazıyor, LICENSE dosyası yok | Arka plan PNG'lerinin kaynağı belirsiz; Phaser CDN'den | Kod ve varlık kullanılmadı. Yalnız genel mekanik fikirleri (check ball, closeout) önceki fazlardaki gibi referans. |

## Doğrulama

| Kontrol | Sonuç |
|---|---|
| GitHub Actions | Kod adayı `1f06bc5`: tip, lint, Vitest, derleme ve Playwright başarılı. [Koşu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47351759400) |
| `npx tsc --noEmit`, `npm run lint` | Temiz |
| Vitest | 33 dosya, 994 test geçti. Yeni: her SDK oyunu iki tohumla botla sonuna kadar oynanır; boşta oynama düşük puan alır; 2 kişilik modlar başlar ve biter; kayıt tekilliği, cihazlar arası toplama, eski rekor uyumu, favori ve sunucu birleştirme. |
| Akademi envanteri | 537 ders (105 + 105 + 117 + 105 + 105), 110 taktik, 74 maç senaryosu, doğrulama temiz |
| Playwright (mobil + masaüstü) | 49 geçti, 5 atlandı (önceden de atlanan klavye/dokunma koşulları). Yeni `e2e/gamecenter.spec.ts`: salon, kategori, arama, kalıcı favori, her oyunu açma ve başlatma, duraklat/devam/yeniden başlat, oyunu gerçek sonuna kadar oynatma ve kaydın yazılması, eski oyunun salondan açılması |
| Platform sunucu (yalıtılmış native Supabase, sentetik) | 10/10 (`PLATFORM_BROWSER=1` dahil). Yeni senaryo: aynı oyun oturumunun tekrar ve eşzamanlı gönderimi tek kayıt; veli ve kendi okulu görür, diğer okul ve veli göremez; Platform Admin oyun kullanımını görür; sınır dışı skor reddedilir |
| Aile sunucu testi | 11 geçti, 1 tarayıcı testi atlandı |
| Çevrimdışı açılış | Salon, Jam Arena ve ders rotası internetsiz yeniden yüklemede servis çalışanından açıldı |
| Ekran kontrolü | 21 oyun 360 px dikey telefonda, 3 oyun yatay telefonda, salon ve 3 oyun masaüstünde görüntülendi; taşma ve sayfa hatası yok |

Platform tarayıcı testindeki düzeltme: servis çalışanı beklemesi `async` koşul kullandığı için fiilen beklemiyordu; yeni oyun dosyalarıyla önbellek kurulumu uzayınca yarış görünür oldu. Koşul eşzamanlı hale getirildi. Başlangıç commit'inde aynı test geçiyordu, değişiklikten sonra iki ardışık koşuda geçti.

## Önizleme

Gizli claude.ai önizlemesi: https://claude.ai/artifact/2mWac9JGnGJGdETjRfW46r. Paket `BASE_PATH=./` ve boş Supabase değişkenleriyle derlendi; üretim adresi ve anahtarı pakette yok. Veriler yalnız tarayıcıda, sentetik profille tutulur. Bağlantı yalnız sahibine açıktır; başkasıyla paylaşmak claude.ai paylaşım menüsünden yapılır.

## Bilinen sınırlar

- Oyun içi tuval yazıları (ipucu satırları, rakip adları, “GİRDİ!” gibi geri bildirimler) yalnız Türkçe. Salon, tanıtım, kurallar, HUD, sonuç ve istatistikler iki dilde.
- Fiziksel iOS/Android cihaz, gerçek ses çıkışı, uzun süreli pil/ısı ölçümü ve gerçek çocuk gözlemi yapılmadı. Performans yalnız masaüstü Chromium ve mobil emülasyonunda gözlendi.
- PWA güncelleme bildirimi bu dalda ayrıca prova edilmedi; mevcut mekanizma değişmedi.
- Eski şut, pas, slalom, top sürme ve smaç oyunları salon kabuğunun duraklatma, aktif süre, XP ve platform olayı özelliklerini aldı; iç mekaniklerine yeni zorluk seviyesi veya geri bildirim eklenmedi.
- Oyun başarıları koç görevi, kariyer ve kupa sistemine henüz bağlı değil; sözleşme buna hazır.
- Kısa oynanış videosu kaydedilmedi; yerine 360 px ekran görüntüleri ve uçtan uca testler var.
- Yeni oyunların sunucudaki aile yedeğine katkısı `progress` anahtarlarıyla sınırlıdır; Platform raporları oyun adını katalogdan çözer.

## Yayın değerlendirmesi

Kod tarafında P0 bulunmadı. Yayın öncesi açık işler: fiziksel telefon provası (dokunma tuşları, yatay mod, ses), Faz 2C'nin bekleyen üretim yedeği ve migration kararı, kullanıcı onayı. Bu dal `main`e ve Pages'e gönderilmedi.
