# Akademi Müfredatı (Faz 2)

Faz 2B.1 doğrulamasında **Rookie, Rising Star ve All-Star akademilerinin her biri 105 gerçek ders** içerir (toplam 315). Pro ve Elite için planlanan içerik “Dersler hazırlanıyor” olarak gösterilir. Toplam hedef en az 525 ders. Destek içerik 80 taktik animasyonu ve 52 maç motoru senaryosudur (Rookie 21, Rising 15, All-Star 16). 67 dersin incelemesi, 42 yeni alıştırma ve FIBA 2026 dayanakları [Ders İncelemesi](LESSON_QUALITY_REVIEW.md) belgesindedir.

“Gerçek ders”, kodda öğretim, kazanım, etkileşim ve değerlendirme içeren çalışma sayısını verir. Uzman doğrulaması, insanla tamamlanabilirlik ve farklı saha durumuna aktarım ayrı kanıtlardır. Faz 2C için seçenek konumu yanlılığı, All-Star uygulama dengesi ve kaynak sürümü [backlog'da](BACKLOG.md) izlenir.

## İlkeler
- Yaşlar yalnızca **önerilen başlangıçtır**; hiçbir akademi ya da ders kilitli değildir. Ön koşullar rehberdir. Fiziksel antrenmanlarda `minAge` önerisi ayrıca gösterilir.
- Her ders aynı döngüyü izler: **ÖĞREN → İZLE → KARAR → UYGULA → DEĞERLENDİR → TEKRAR**. Ders motoru blokları bu sıraya dizer.
- Her derste en az bir anlamlı etkileşim ve en az bir değerlendirme sorusu vardır (doğrulama aracı zorunlu tutar).
- Yanlış cevapta yalnızca "yanlış" yazılmaz: her seçeneğin kendi açıklaması vardır ve doğru alternatif söylenir. Birden fazla doğru olabilen durumlarda çok seçimli sorular ve senaryolarda "alternatif başarı" kullanılır.
- Kurallar kaynaklarına göre ayrılır: resmî (FIBA), küçük yaş (mini basketbol, lige göre değişir), uygulamanın maç oyunu (resmî değil). Maç oyununun basit kuralları resmî kural gibi öğretilmez.
- Hiçbir ders uzman onaylı değildir: inceleme durumu `internal`. Doğrulama aracı `expert` işaretini reddeder.

## Kaynaklar (src/academy/sources.ts)
FIBA Resmî Basketbol Kuralları; FIBA mini-basketbol kuralları (ülkeye ve yıla göre değişir: ör. 10 yaş altı için 2,60 m pota ve 3–5 numara top farklı belgelerde farklı geçer); Jr. NBA / USA Basketball çocuk basketbolu kılavuzları; oyuncu gelişim müfredatları (USA Basketball, Canada Basketball); uygulamanın adam adama kural motoru; Basket Taktik ekibi. Kaynak, konunun genel dayanağıdır; ders metinleri bu kaynaklardan kelime kelime alınmamıştır ve bu oturumda belgelerin tamamı okunmamıştır.

Kural kaydı, 1 Ekim 2026’da yürürlüğe giren FIBA 5’e 5 v1.1’i kullanır. Kural dersi, varsa madde numarası ve organizasyon bağlamıyla yayımlanır. Yaş ligi için yerel organizasyonun sezon talimatına bak. [FIBA kural kitabı](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-1.pdf) · [Ders incelemesi](LESSON_QUALITY_REVIEW.md)

## Kategori dağılımı (ders sayısı)
| Kategori | Rookie (gerçek) | Rising Star (gerçek) | All-Star (gerçek) | Pro (plan) | Elite (plan) |
|---|---|---|---|---|---|
| Kurallar ve saha | 10 | 8 | 8 | 6 | 5 |
| Temel beceriler | 10 | 11 | 2 | 8 | 7 |
| Pas ve karar | 11 | 11 | 10 | 8 | 7 |
| Topsuz oyun ve boş alan | 16 | 11 | 12 | 9 | 8 |
| Hücum | 13 | 10 | 8 | 13 | 13 |
| Savunma | 12 | 11 | 17 | 14 | 14 |
| Set oyunları | 5 | 8 | 6 | 12 | 13 |
| Top çıkarma ve baskı | 8 | 8 | 8 | 7 | 7 |
| Hızlı hücum ve geçiş | 7 | 9 | 8 | 9 | 9 |
| Basketbol zekâsı | 4 | 7 | 13 | 10 | 13 |
| Fiziksel gelişim | 5 | 6 | 4 | 4 | 4 |
| Mental gelişim ve takım | 4 | 5 | 9 | 5 | 5 |
| **Toplam** | **105** | **105** | **105** | **105** | **105** |

Plandan sapma (dürüst not): All-Star'da "Temel beceriler" 2 derste kaldı (plan 10). Bu yaşta bireysel beceriler Rising Star'da yoğun işlendi; All-Star takım sistemlerine odaklandı ve beceri çalışmaları (kilit, sürüş pası, kısa adım closeout) ilgili takım derslerinin içinde. "Savunma" ve "Basketbol zekâsı" plandan fazladır (perde savunması, rotasyon, oyun yönetimi). Set oyunları 6'dır (plan 10); diziliş ve perde hareketleri ayrıca "Hücum" ve "Topsuz oyun" altında sayıldı.

Rookie'de topsuz oyun ağırlıklıdır, çünkü hedef kullanıcının asıl soruları ("top bende değilken ne yapmalıyım, nerede durmalıyım") buradadır. Ayrıca birçok "Hücum" ve "Pas" dersi de topsuz kararları içerir.

## Kavram ilerlemesi (aynı konu, farklı derinlik — kopya değil)
| Kategori | Rookie 6–8 | Rising Star 9–10 | All-Star 11–12 | Pro 13–15 | Elite 16+ |
|---|---|---|---|---|---|
| Boş alan | Boş alan nedir, yığılma | Boş alana doğru zamanda gitmek | Arkadaşlarla koordineli boşluk (kay, doldur, değiştir) | Savunmanın davranışına göre boşluk yaratmak | Rotasyonları manipüle ederek takım hücumu |
| Pas | Açık pas yolu, boştaki arkadaş | Pas açıları, fintler, zamanlama | Ekstra pas, ters taraf, iki kişilik okumalar | Yardımı okuyup pas (skip, pocket, lob) | Avantajı sürdüren pas zinciri |
| Topsuz oyun | Gör–görün, V/L kat, arka kapı | Kat etme zamanlaması | Topsuz perdeler, perde okuma | Kesme okumaları (curl, flare, fade) | Set içinde ikinci/üçüncü hareketler |
| Hücum | Ver-kaç, sür-ver, şut seçimi | İki kişilik oyun, pick and roll temeli | Pick and roll / pop, motion temelleri | 4-out, 5-out, bölgeye karşı | Maç planı, eşleşme avantajı |
| Savunma | Kimi tutuyorum, top–adam–pota | Top tarafı / yardım zamanlaması | Rotasyon, perde savunması | Değişim, iletişim, ICE/hedge kavramları | Savunma planları ve oyun yönetimi |
| Set oyunları | Set nedir, 1-4, kutu | Basit setler ve işaretler | Set aileleri, girişler | Son saniye ve özel durumlar | Set ailelerini rakibe göre seçmek |
| Top çıkarma ve baskı | 5 saniye, topa gel, kutu | Pres kırma rolleri | Pres ve pres kırma sistemleri | Baskı altında karar | Özel durum çıkarmaları |
| Geçiş | Geri koş, ilk pas, 2'ye 1, 3'e 2 | Koridorlar, erken hücum | Geçiş savunması, eşleşme bulma | Erken hücum setleri | Geçiş avantajı yönetimi |
| Kurallar | Saha, temel ihlaller, mini kurallar | İhlaller ve fauller ayrıntılı | Hakem işaretleri, süre kuralları | FIBA/okul/kulüp farkları | Maç yönetimi kuralları (mola, son dakika) |
| Fiziksel | Oyunla ısınma, denge, hızlı ayak | Koordinasyon, çeviklik | Kuvvete hazırlık (vücut ağırlığı) | Temel kondisyon (uzman gözetiminde) | Performans ve toparlanma (uzman gözetiminde) |
| Mental | Sıradaki oyun, cesaretlendirme, koçu dinleme | Odak, iletişim | Rol kabulü, liderlik | Baskı altında karar | Takım kültürü |

## Üniteler
- **Rising Star (gerçek, 11 ünite):** Kurallar: ihlaller ve fauller (10) · İki elle top hâkimiyeti (11) · Doğru zamanda kat etmek (11) · Pas açıları ve kararlar (11) · İki ve üç kişilik oyun (11) · Top–sen–adam üçgeni (8) · Yardım ve dönüş (8) · Hızlı hücum ve geri dönüş (10) · Top çıkarma ve baskıdan kurtulma (9) · Basit set oyunları (9) · Oyunu okumak (7)
- **All-Star (gerçek, 12 ünite):** Kurallar ve sportmenlik (8) · Top dolaşımı ve pas (10) · Hücum dizilişleri (7) · Topsuz perdeler (10) · Pick and roll ailesi (9) · Takım savunması ve rotasyon (9) · Perde savunması (9) · Alan savunması ve pres (9) · Top oyuna sokma setleri (8) · Geçiş oyunu (9) · Oyun yönetimi (9) · Beden, zihin ve liderlik (8)
- **Pro (plan):** Kural farkları: FIBA, okul, kulüp · Savunmayı okuma · 4-out ve 5-out · Pick and roll okuma · Closeout ve şut seçimi · Bölge savunmasına karşı · Savunmada iletişim ve değişim · Son saniye oyunları · Fiziksel hazırlık temelleri · Baskı altında karar
- **Elite (plan):** Maç yönetimi kuralları · Rotasyonları manipüle etmek · Avantaj yaratma ve sürdürme · Set oyunu aileleri · Savunma planları ve eşleşmeler · Geçiş oyununun ileri prensipleri · Özel durumlar · Video ile rakip analizi · Performans ve toparlanma · Takım kültürü ve liderlik

Alan savunması (2-3, 3-2) ve tam saha pres dersleri, bazı yaş gruplarında ve organizasyonlarda bunların kısıtlı ya da yasak olduğunu söyler; doğrulayıcı bu notu zorunlu tutar.

Faz 2B ve 2C için gereken altyapı hazır: tam saha ve 5v5 taktik animasyonları zaten çiziliyor; maç motoru senaryoları yarım saha ve 3'e 3 ile sınırlı (5v5 ve tam saha maç motoru Faz 4).

## Ders veri modeli (src/academy/types.ts)
Kimlik, akademi, ünite, kategori, sıra (türetilir), başlık, öğrenme kazanımı, zorluk, süre, önerilen ön dersler, TR+EN içerik, bloklar (etkileşim + değerlendirme + açıklamalar), ilgili taktikler/oyunlar, XP (türetilir), beceri etiketleri, içerik sürümü, kaynaklar, inceleme durumu.

Blok türleri: anlatım (sesli okunabilir), izleme (karar noktalı), çoktan seçmeli (tek/çok doğru), sıralama, saha bölgesine dokunma, pas hedefi seçme, oyuncuyu doğru yere sürükleme (quiz durumları, oyun adımları ya da kural motoru: her seferinde farklı diziliş), koşu yolu çizme, rehberli savunma görevi, maç motoru senaryosu, gerçek saha antrenmanı, mini oyun görevi, **çoklu perspektif** (aynı sahne, farklı hücum/savunma oyuncularının gözünden sorular). Seçeneklere sahadaki sonucu hesaplanan eylemler (`act`) bağlanabilir: pas arası, boşluk, yardım, şut mesafesi `branch.ts` ile hesaplanır ve animasyonla gösterilir. Ders sonu: yıldız, özet, hata kütüphanesi, kaynaklar.

## İçerik doğrulama (src/academy/validate.ts, `npm run academy:report`)
Tekrarlanan kimlik, eksik başlık/kazanım/özet, eksik çeviri (bütün iki dilli metinler gezilir), değerlendirme ve etkileşim var mı, geçersiz cevaplar (doğru sayısı, açıklama uzunluğu, tekrar eden seçenek), bozuk taktik/oyun/senaryo/durum/rehberli görev bağlantıları, sürükleme sorusu gerçekten üretiliyor mu, pas sorularında "açık" ve "kapalı" pas yollarının geometrik kontrolü, ön koşul döngüsü, aynı başlık ve birbirine çok benzeyen anlatımlar, akademi başına **gerçek** ders sayısı (anlatım + etkileşim + değerlendirme + yeterli metin; boş/başlıktan ibaret ders sayılmaz). Faz 2B ekleri: dallı seçeneklerin sonucu "doğru" işaretiyle tutarlı mı, perspektif oyuncusu sahnede mi, çok benzer öğrenme kazanımları, fiziksel antrenmanlarda `minAge` ve güvenlik notu, alan/pres derslerinde kısıt notu, derste ileri akademi senaryosu kullanımı. Otomatik kontroller uzman incelemesinin yerini tutmaz: bütün dersler `internal` durumundadır.

## Bütün derslerin listesi (Rookie, Rising Star, All-Star)

`npm run academy:report` çıktısından alınmıştır.

### Sahayı tanı — Sahada nerede durmalıyım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 1 | `r-saha-cizgiler` | Saha ve çizgiler | Kurallar ve saha | 1 | zone |
| 2 | `r-iki-uc-sayi` | İki sayı mı, üç sayı mı? | Kurallar ve saha | 1 | choice, game |
| 3 | `r-kendi-sahamiz` | Kendi sahamız, hücum sahamız | Kurallar ve saha | 1 | zone, watch |
| 4 | `r-saha-disi` | Top dışarı çıkınca | Kurallar ve saha | 1 | zone, choice |
| 5 | `r-adimlama` | Adımlama | Kurallar ve saha | 1 | choice |
| 6 | `r-cift-dripling` | Çift dripling | Kurallar ve saha | 1 | choice |
| 7 | `r-uc-saniye` | Boyalı alanda 3 saniye | Kurallar ve saha | 2 | watch, zone, choice |
| 8 | `r-faul` | Faul nedir? | Kurallar ve saha | 1 | choice, game |
| 9 | `r-mini-kurallar` | Küçükler için kurallar | Kurallar ve saha | 1 | choice |
| 10 | `r-hucum-suresi` | Hücum süresi ve 8 saniye | Kurallar ve saha | 2 | order |
| 11 | `r-pozisyonlar` | Beş pozisyon: kim nerede? | Hücum | 1 | watch, choice, place |

### Top bende — Topla ne yapabilirim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 12 | `top-getirme` | Topu sahaya getirme | Hücum | 1 | watch, place, choice, scenario |
| 13 | `r-uclu-tehdit` | Üçlü tehdit duruşu | Temel beceriler | 1 | choice, drill |
| 14 | `r-top-surme` | Top sürme: başın yukarıda | Temel beceriler | 1 | choice, drill, game |
| 15 | `r-iki-el` | İki elle de sür | Temel beceriler | 1 | choice, drill |
| 16 | `r-durus` | İki ayakla dur | Temel beceriler | 1 | choice, drill |
| 17 | `r-pivot` | Pivot: bir ayak yerde dön | Temel beceriler | 1 | choice, drill |
| 18 | `r-gogus-pasi` | Göğüs pası | Temel beceriler | 1 | order, drill |
| 19 | `r-sektirme-pasi` | Sektirme pası ne zaman? | Temel beceriler | 2 | choice |
| 20 | `r-sut-formu` | Şut: denge, göz, dirsek, bilek | Temel beceriler | 1 | order, drill, game |
| 21 | `r-turnike` | Turnike adımları | Temel beceriler | 2 | order, choice, drill |
| 22 | `r-top-yakalama` | Topu yakalamak: eller hazır | Temel beceriler | 1 | choice, drill |

### Top bende değilken — Top bende değilken ne yapmalıyım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 23 | `r-topsuz-ne-yapar` | Top bende değil: 4 oyuncunun işi | Topsuz oyun ve boş alan | 1 | choice, place |
| 24 | `r-gor-gorun` | Gör ve görün | Topsuz oyun ve boş alan | 1 | choice, draw |
| 25 | `bosluk` | Boşluk: topa yığılma | Topsuz oyun ve boş alan | 1 | watch, place, choice, scenario |
| 26 | `r-uzak-dur` | Arkadaşına 4–5 adım uzak dur | Topsuz oyun ve boş alan | 1 | choice, draw |
| 27 | `r-kose-kanat` | Dış noktalar: köşe, kanat, tepe | Topsuz oyun ve boş alan | 1 | zone |
| 28 | `kanada-giris` | Kanada giriş pası: V kat | Topsuz oyun ve boş alan | 1 | watch, place, choice |
| 29 | `r-l-kat` | L kat ile boşa çık | Topsuz oyun ve boş alan | 2 | watch, place |
| 30 | `r-arka-kapi` | Arka kapı: savunmacın önüne geçtiyse | Topsuz oyun ve boş alan | 2 | watch, place, choice, scenario |
| 31 | `r-topa-kosma` | Topa koşma, top sana gelsin | Topsuz oyun ve boş alan | 1 | watch, choice |
| 32 | `r-ucgen` | Pas üçgeni | Topsuz oyun ve boş alan | 2 | watch, pass |
| 33 | `r-bosa-cik-senaryo` | Senaryo: boşa çık ve topu al | Topsuz oyun ve boş alan | 2 | scenario, choice |

### Nereye pas? — Nereye pas vermeliyim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 34 | `r-acik-pas-yolu` | Açık pas yolu | Pas ve karar | 1 | pass |
| 35 | `r-bos-arkadas` | Boştaki arkadaşı bul | Pas ve karar | 1 | pass, scenario |
| 36 | `r-kisa-pas` | Kısa pas güvenlidir | Pas ve karar | 1 | choice |
| 37 | `r-dis-el` | Pası savunmacıdan uzak tarafa ver | Pas ve karar | 2 | choice |
| 38 | `ters-taraf` | Topu ters tarafa çevir | Pas ve karar | 3 | watch, place, choice |
| 39 | `r-pivota-pas` | Pivota pas | Pas ve karar | 2 | pass, place, choice |
| 40 | `sur-ve-ver` | Sür ve boştakine ver | Pas ve karar | 2 | watch, place, choice |
| 41 | `r-riskli-pas` | Riskli pası tanı | Pas ve karar | 2 | choice |
| 42 | `r-sesle-pas` | Göz teması ve isim | Pas ve karar | 1 | order |
| 43 | `r-sut-yerine-pas` | Riskli şut yerine pas | Pas ve karar | 2 | scenario, choice |
| 44 | `r-pas-yolu-oyun` | Pas yolu avcısı | Pas ve karar | 1 | pass, game |

### Pas verdikten sonra — Pas verdikten sonra nereye gitmeliyim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 45 | `r-pas-ver-durma` | Pas verdin: durma! | Topsuz oyun ve boş alan | 1 | place, choice |
| 46 | `r-ver-kac` | Ver-kaç | Hücum | 1 | watch, scenario, order |
| 47 | `pas-ver-doldur` | Pas ver, kat et, boşluğu doldur | Topsuz oyun ve boş alan | 1 | watch, place, choice |
| 48 | `r-pas-yer-degistir` | Pas ver, yer değiştir | Hücum | 1 | watch, place, scenario |
| 49 | `r-uzak-perde` | Pas ver, uzak perde yap | Hücum | 2 | watch, choice |
| 50 | `r-bosluk-doldur` | Arkadaşın kat edince boşluğu doldur | Topsuz oyun ve boş alan | 1 | place, scenario |
| 51 | `r-kat-ettin` | Kat ettin, pas gelmedi | Topsuz oyun ve boş alan | 1 | place, choice |
| 52 | `r-pas-sonrasi-secim` | Pastan sonra hangisi? | Basketbol zekâsı | 2 | choice |
| 53 | `r-ver-kac-senaryo` | Senaryo: ver ve potaya kat et | Hücum | 2 | scenario, place |

### Boş alanı bul — Nasıl boş alan bulabilirim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 54 | `r-surus-kose-kay` | Arkadaşın sürünce köşeye kay | Topsuz oyun ve boş alan | 2 | watch, place, choice |
| 55 | `r-potaya-sur` | Yol açıksa potaya sür | Hücum | 1 | choice |
| 56 | `r-sut-zamani` | Ne zaman şut atmalıyım? | Hücum | 2 | choice, scenario |
| 57 | `r-perde-nedir` | Top sürene perde | Hücum | 2 | watch, choice |
| 58 | `r-perde-kullan` | Senaryo: perdeyi kullan | Hücum | 2 | scenario, choice |
| 59 | `r-hucum-ribaund` | Şut gidince potaya git | Hücum | 1 | watch, place, scenario |
| 60 | `r-dip-surus` | Dip çizgiden sürüş | Hücum | 2 | watch, place |
| 61 | `r-sur-ver-senaryo` | Senaryo: sür ve boştakine ver | Hücum | 2 | scenario, choice |
| 62 | `r-bos-alan-oku` | Boş alanı oku | Basketbol zekâsı | 2 | zone, draw, scenario |

### Kimi savunuyorum? — Kimi savunmalıyım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 63 | `ribaund-kapatma` | Ribaund kapatma | Savunma | 1 | watch, choice, scenario |
| 64 | `r-adamini-bil` | Kimi tutuyorum? | Savunma | 1 | watch, choice, place |
| 65 | `temel-durus` | Temel duruş: top, adam, pota | Savunma | 1 | watch, guided, choice |
| 66 | `r-savunma-durusu` | Savunma duruşu | Savunma | 1 | choice, drill |
| 67 | `r-kayma-adim` | Yan kayma adımı | Savunma | 1 | choice, drill |
| 68 | `r-topa-baski` | Top süreni tut | Savunma | 2 | place, choice |
| 69 | `r-pas-yolunu-kapat` | Pas yolunu kapat | Savunma | 2 | place |
| 70 | `top-yardim-tarafi` | Top tarafı ve yardım tarafı | Savunma | 2 | watch, guided, choice, scenario |
| 71 | `r-closeout` | Yaklaşma: kısa adımlar, eller yukarı | Savunma | 2 | watch, choice |
| 72 | `yardim-ve-don` | Yardım et ve adamına dön | Savunma | 2 | watch, place, choice |
| 73 | `r-adam-pota-senaryo` | Senaryo: adamınla pota arasında kal | Savunma | 2 | scenario, place |
| 74 | `r-yardim-senaryo` | Senaryo: arkadaşın geçilince yardım et | Savunma | 3 | scenario, choice |

### Top el değiştirince — Top kaybedilince ne yapmalıyım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 75 | `r-top-kaybi` | Top kaybettik: geri koş! | Hızlı hücum ve geçiş | 1 | watch, choice |
| 76 | `r-geri-donus` | Geri dönüş: önce pota, sonra adam | Hızlı hücum ve geçiş | 2 | watch, order, place |
| 77 | `r-ilk-pas` | Ribaunddan sonra ilk pas | Hızlı hücum ve geçiş | 2 | place, choice |
| 78 | `uc-koridor` | Üç koridor | Hızlı hücum ve geçiş | 2 | watch, place, choice |
| 79 | `ikiye-bir` | 2'ye 1 | Hızlı hücum ve geçiş | 2 | watch, place, choice, scenario |
| 80 | `uce-iki` | 3'e 2 | Hızlı hücum ve geçiş | 3 | watch, place, choice |
| 81 | `r-hizli-mi` | Hızlı hücum mu, yerleşik hücum mu? | Basketbol zekâsı | 2 | choice |
| 82 | `r-kayip-adam-senaryo` | Senaryo: top kaybettik, adamını bul | Hızlı hücum ve geçiş | 2 | scenario, place |

### Top oyuna giriyor — Top nasıl oyuna sokulur?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 83 | `top-cikarma` | Sayı yedikten sonra top çıkarma | Top çıkarma ve baskı | 1 | watch, place, choice |
| 84 | `r-bes-saniye` | Top çıkarırken 5 saniye | Top çıkarma ve baskı | 1 | choice |
| 85 | `serbest-atis-biz` | Serbest atış: biz atarken | Top çıkarma ve baskı | 1 | watch, choice |
| 86 | `serbest-atis-rakip` | Serbest atış: rakip atarken | Top çıkarma ve baskı | 1 | watch, place, choice |
| 87 | `r-dip-cizgi-kutu` | Dip çizgiden: Kutu | Top çıkarma ve baskı | 2 | watch, place, choice |
| 88 | `r-yan-cizgi` | Yan çizgiden top çıkarma: topa gel | Top çıkarma ve baskı | 1 | watch, place |
| 89 | `r-kenardan-senaryo` | Senaryo: kenardan doğru oyuncuya çıkar | Top çıkarma ve baskı | 2 | scenario, choice |
| 90 | `pres-kirma` | Pres kırma: ortaya gel | Top çıkarma ve baskı | 3 | watch, place, choice |

### Koçun taktiği — Koçun söylediği taktikleri nasıl uygularım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 91 | `r-set-nedir` | Set oyunu nedir? | Set oyunları | 1 | choice |
| 92 | `r-set-14` | Koçun oyunu: 1-4 yüksek | Set oyunları | 2 | watch, place |
| 93 | `r-set-sira` | Oyunun sırasını hatırla | Set oyunları | 2 | watch, order |
| 94 | `r-set-stack` | Yan çizgiden üst üste dizilim | Set oyunları | 2 | watch, place |
| 95 | `r-set-uygula` | Senaryo: koçun dediğini uygula | Set oyunları | 2 | scenario, choice |
| 96 | `r-iq-karisik` | Karışık sınav: oyunu oku | Basketbol zekâsı | 2 | place, choice |

### Beden ve takım — İyi bir takım arkadaşı ve sağlıklı bir sporcu nasıl olurum?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 97 | `r-isinma` | Oyunla ısınma | Fiziksel gelişim | 1 | drill, choice |
| 98 | `r-denge` | Denge oyunları | Fiziksel gelişim | 1 | drill, choice |
| 99 | `r-ayak-cabukluk` | Hızlı ayaklar | Fiziksel gelişim | 1 | drill, choice |
| 100 | `r-top-hakimiyeti` | Evde top hâkimiyeti | Fiziksel gelişim | 1 | drill, choice |
| 101 | `r-dinlenme` | Su, uyku ve dinlenme | Fiziksel gelişim | 1 | choice |
| 102 | `r-hata-sonrasi` | Hatadan sonra: sıradaki oyun | Mental gelişim ve takım | 1 | choice, order |
| 103 | `r-tesvik` | Arkadaşını cesaretlendir | Mental gelişim ve takım | 1 | choice |
| 104 | `r-koc-dinle` | Koçu dinlemek | Mental gelişim ve takım | 1 | choice, order |
| 105 | `r-saygi` | Hakeme ve rakibe saygı | Mental gelişim ve takım | 1 | choice |

### Kurallar: ihlaller ve fauller — Hangi hareket kurala uygun, hangisi değil?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 1 | `rs-pivot-ayagi` | Pivot ayağı kuralı | Kurallar ve saha | 2 | choice |
| 2 | `rs-iki-adim` | Toparlama adımı ve iki adım | Kurallar ve saha | 2 | order, choice |
| 3 | `rs-geri-saha` | Geri saha ihlali | Kurallar ve saha | 2 | zone, choice |
| 4 | `rs-sure-kurallari` | 8, 24 ve 14 saniye | Kurallar ve saha | 2 | choice |
| 5 | `rs-serbest-atis-sayisi` | Şut faulünde kaç serbest atış? | Kurallar ve saha | 2 | choice |
| 6 | `rs-hucum-faulu` | Hücum faulü mü, savunma faulü mü? | Kurallar ve saha | 2 | zone, choice |
| 7 | `rs-perde-kurali` | Kurala uygun perde | Kurallar ve saha | 2 | choice, watch |
| 8 | `rs-takim-faulu` | Takım faulleri | Kurallar ve saha | 2 | choice |
| 9 | `rs-hakem-isaret` | Hakemin kararını oku | Basketbol zekâsı | 2 | choice, game |
| 10 | `rs-mac-ici-konusma` | Maç içinde konuşmak | Mental gelişim ve takım | 1 | choice, order |

### İki elle top hâkimiyeti — Baskı altında topu nasıl korurum?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 11 | `rs-zayif-el-turnike` | Zayıf elle turnike | Temel beceriler | 2 | choice, drill |
| 12 | `rs-crossover` | Önden el değiştirme (crossover) | Temel beceriler | 2 | choice, drill |
| 13 | `rs-hiz-degisimi` | Hız değiştir, savunmacıyı geç | Temel beceriler | 2 | choice, scenario |
| 14 | `rs-koruyarak-sur` | Baskı altında topu koru | Temel beceriler | 2 | choice, scenario |
| 15 | `rs-geri-surme` | Geri sürüşle kurtul | Temel beceriler | 2 | choice, drill |
| 16 | `rs-pas-finti` | Pas finti | Temel beceriler | 2 | choice, scenario |
| 17 | `rs-itme-pasi` | Tek elle itme pası | Temel beceriler | 2 | order, drill |
| 18 | `rs-hareketli-yakalama` | Koşarken yakala, hazır dur | Temel beceriler | 2 | watch, place |
| 19 | `rs-bitiris-cesitleri` | Potada doğru bitirişi seç | Temel beceriler | 2 | choice |
| 20 | `rs-yakalama-hazirlik` | Pas gelmeden şuta hazırlan | Temel beceriler | 1 | choice, scenario |
| 21 | `rs-iki-top` | İki topla koordinasyon | Fiziksel gelişim | 2 | drill, choice |

### Doğru zamanda kat etmek — Ne zaman, nereye kat etmeliyim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 22 | `rs-basket-cut` | Basket cut: savunmacın topa dönünce | Topsuz oyun ve boş alan | 2 | watch, scenario, place |
| 23 | `rs-v-kat-zaman` | V kat: topçu görebilince çık | Topsuz oyun ve boş alan | 2 | choice, scenario |
| 24 | `rs-v-mi-l-mi` | V kat mı, L kat mı? | Topsuz oyun ve boş alan | 2 | choice, watch, place |
| 25 | `rs-backdoor-oku` | Arka kapıyı oku: el ve ayak pas yolunda | Topsuz oyun ve boş alan | 3 | persp, scenario |
| 26 | `rs-cut-fill` | Kat et ve doldur zinciri | Topsuz oyun ve boş alan | 2 | watch, order, scenario |
| 27 | `rs-relocation` | Sürüşte yer değiştir | Topsuz oyun ve boş alan | 2 | watch, scenario, place |
| 28 | `rs-alani-kapatma` | Arkadaşının yolunu kapatma | Topsuz oyun ve boş alan | 2 | choice |
| 29 | `rs-pas-acisi-yarat` | Pas açısı yarat | Topsuz oyun ve boş alan | 2 | draw, choice |
| 30 | `rs-destek-acisi` | Sıkışan arkadaşa destek açısı | Topsuz oyun ve boş alan | 2 | watch, scenario, place |
| 31 | `rs-flash` | Dirseğe parla (flash) | Topsuz oyun ve boş alan | 2 | pass |
| 32 | `rs-kat-sonrasi-cik` | Kat ettikten sonra nereye? | Topsuz oyun ve boş alan | 2 | choice |

### Pas açıları ve kararlar — Hangi pas güvenli, hangisi riskli?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 33 | `rs-guvenli-riskli` | Güvenli pas, riskli pas | Pas ve karar | 2 | pass, choice |
| 34 | `rs-ekstra-pas` | Ekstra pas | Pas ve karar | 2 | watch, scenario, place |
| 35 | `rs-penetre-kick` | Penetre et, dışarı aç | Pas ve karar | 2 | watch, pass |
| 36 | `rs-drive-dish` | Sür ve pivota bırak | Pas ve karar | 2 | watch, place |
| 37 | `rs-onune-pas` | Pası arkadaşının önüne at | Pas ve karar | 3 | watch, choice |
| 38 | `rs-ters-tarafa-iki-pas` | Topu tepeden ters tarafa çevir | Pas ve karar | 2 | watch, order |
| 39 | `rs-pivot-giris-acisi` | Pivota giriş açısı | Pas ve karar | 2 | pass |
| 40 | `rs-fintle-ac` | Fintle pas yolunu aç | Pas ve karar | 2 | choice |
| 41 | `rs-sut-mu-pas-mi` | Şut mu, pas mı: karar | Pas ve karar | 2 | persp |
| 42 | `rs-yerden-pas-acisi` | Yerden pasın açısı | Pas ve karar | 2 | choice, drill |
| 43 | `rs-uzun-pas-dikkat` | Uzun pas ne zaman? | Pas ve karar | 2 | choice, game |

### İki ve üç kişilik oyun — Arkadaşımla birlikte nasıl avantaj yaratırım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 44 | `rs-ver-kac-okuma` | Ver-kaç: savunmacına göre | Hücum | 2 | scenario, choice |
| 45 | `rs-yan-pnr` | Kanattan pick and roll | Hücum | 2 | watch, place |
| 46 | `rs-perde-zamanlama` | Perdeyi kullanmak: yavaş-hızlı | Hücum | 2 | watch, order |
| 47 | `rs-perdeci-don-ac` | Perdeci: dön mü, açıl mı? | Hücum | 3 | choice, place |
| 48 | `rs-pnr-pas` | Senaryo: perdeciye pas | Hücum | 2 | scenario, choice |
| 49 | `rs-uzak-perde` | Pas ver, uzağa perde yap | Hücum | 2 | watch, place |
| 50 | `rs-2v2-oku` | 2'ye 2: yardım nereden gelir? | Hücum | 2 | scenario, choice |
| 51 | `rs-3v3-ucgen` | 3'e 3: üçgeni koru | Hücum | 2 | watch, scenario, pass |
| 52 | `rs-dip-surus-oku` | Dip çizgiye sürüşü oku | Hücum | 2 | watch, scenario, place |
| 53 | `rs-sut-secimi` | İyi şut, kötü şut | Hücum | 2 | choice, scenario |
| 54 | `rs-turnike-icten-distan` | İç ve dış ayaktan turnike | Temel beceriler | 2 | choice, drill |

### Top–sen–adam üçgeni — Topsuz oyuncuyu nasıl savunurum?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 55 | `rs-ucgen-savunma` | Top–sen–adam üçgeni | Savunma | 2 | watch, place |
| 56 | `rs-pas-yolu-el-ayak` | Pas yolunu el ve ayakla kapat | Savunma | 2 | choice, scenario |
| 57 | `rs-arka-kapi-savunma` | Arka kapıya karşı savunma | Savunma | 3 | choice, place |
| 58 | `rs-pivot-savunma` | Pivotu savunmak: arkada mı, yanda mı? | Savunma | 2 | place, choice |
| 59 | `rs-topu-yonlendir` | Top süreni kenara yönlendir | Savunma | 2 | choice, scenario |
| 60 | `rs-savunma-sozleri` | Savunmada konuşan takım | Savunma | 2 | choice |
| 61 | `rs-savunma-ayaklari` | Savunma ayakları çalışması | Fiziksel gelişim | 2 | drill, choice |
| 62 | `rs-sakin-kal` | Baskı altında sakin kal | Mental gelişim ve takım | 1 | order |

### Yardım ve dönüş — Ne zaman yardım edip ne zaman dönerim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 63 | `rs-yardim-zamani` | Yardımın zamanı | Savunma | 3 | choice |
| 64 | `rs-yardim-don-senaryo` | Senaryo: yardım et ve dön | Savunma | 3 | scenario, place |
| 65 | `rs-closeout-oku` | Yaklaşma: şutçuya mı, sürücüye mi? | Savunma | 2 | watch, choice, scenario |
| 66 | `rs-dip-yardim` | Dip çizgi sürüşüne yardım | Savunma | 3 | watch, place |
| 67 | `rs-takim-kutu` | Takımca ribaund kapatma | Savunma | 2 | watch, scenario, choice |
| 68 | `rs-gereksiz-yardim` | Gereksiz yardımın bedeli | Basketbol zekâsı | 3 | choice |
| 69 | `rs-kim-yardim-eder` | Yardım kimden gelir? | Basketbol zekâsı | 2 | choice, place |
| 70 | `rs-ritim-merdiven` | Çizgi merdiveni | Fiziksel gelişim | 2 | drill, choice |

### Hızlı hücum ve geri dönüş — Koşu yollarını ve kararları nasıl okurum?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 71 | `rs-outlet-acisi` | Çıkış pasının açısı | Hızlı hücum ve geçiş | 2 | place, choice |
| 72 | `rs-koridor-doldur` | Koridorları geniş doldur | Hızlı hücum ve geçiş | 2 | watch, draw |
| 73 | `rs-bire-sifir` | 1'e 0: hızlı ve kontrollü | Hızlı hücum ve geçiş | 1 | watch, scenario, choice |
| 74 | `rs-ikiye-bir-oku` | 2'ye 1: savunmacının kararını oku | Hızlı hücum ve geçiş | 2 | persp, scenario |
| 75 | `rs-uce-iki` | 3'e 2: sabırlı paslaş | Hızlı hücum ve geçiş | 2 | scenario, place |
| 76 | `rs-trailer` | Geriden gelen uzun | Hızlı hücum ve geçiş | 2 | watch, place |
| 77 | `rs-erken-organize` | Avantaj yoksa organize ol | Hızlı hücum ve geçiş | 2 | watch, choice |
| 78 | `rs-tandem` | 3'e 2 savunması: önde-arkada | Hızlı hücum ve geçiş | 3 | watch, persp |
| 79 | `rs-geri-donus-konus` | Geri dönerken konuş | Hızlı hücum ve geçiş | 2 | watch, scenario, order |
| 80 | `rs-sprint-dinlen` | Kısa sprint, tam dinlenme | Fiziksel gelişim | 2 | drill, choice |

### Top çıkarma ve baskıdan kurtulma — Baskı altında top nasıl güvenle oyuna girer?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 81 | `rs-blob-cizgi` | Dip çizgiden: çizgi dizilişi | Top çıkarma ve baskı | 2 | watch, order, place |
| 82 | `rs-sob-stack` | Yan çizgiden üst üste | Top çıkarma ve baskı | 2 | watch, choice |
| 83 | `rs-baski-cikis` | Senaryo: baskı altında top çıkar | Top çıkarma ve baskı | 3 | scenario, choice |
| 84 | `rs-pres-kenar` | Pres: kenarda sıkışınca geri ver | Top çıkarma ve baskı | 3 | watch, place |
| 85 | `rs-tuzagi-tani` | Tuzağı tanı: biri boş | Top çıkarma ve baskı | 3 | pass |
| 86 | `rs-orta-flash` | Preste ortaya parla | Top çıkarma ve baskı | 2 | watch, place |
| 87 | `rs-cikarana-destek` | Top çıkarana iki yönlü destek | Top çıkarma ve baskı | 2 | watch, choice |
| 88 | `rs-bes-saniye-plan` | Top çıkaranın beş saniyelik planı | Top çıkarma ve baskı | 2 | order, scenario |
| 89 | `rs-baski-sakinlik` | Pres karşısında sakinlik | Mental gelişim ve takım | 1 | choice |

### Basit set oyunları — Takımın oyununda benim görevim ne?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 90 | `rs-set-3out` | 3-out dizilişi | Set oyunları | 2 | watch, zone |
| 91 | `rs-motion-kurallari` | Motion hücumunun üç kuralı | Set oyunları | 2 | choice, scenario |
| 92 | `rs-set-yan-pnr` | Pick and roll setinde beş görev | Set oyunları | 3 | persp |
| 93 | `rs-set-14-ikinci` | 1-4: ikinci seçenek | Set oyunları | 2 | watch, choice |
| 94 | `rs-set-kutu-perdeci` | Kutu setinde perdecinin görevi | Set oyunları | 2 | watch, choice |
| 95 | `rs-set-isaret` | Set oyunu işaretleri | Set oyunları | 1 | choice |
| 96 | `rs-set-perspektif` | Aynı set, iki görev | Set oyunları | 2 | persp |
| 97 | `rs-set-uygula` | Setin yerini bul | Set oyunları | 2 | choice, place |
| 98 | `rs-rol-kabulu` | Rolünü sev | Mental gelişim ve takım | 1 | choice |

### Oyunu okumak — Topu almadan önce ne görmeliyim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 99 | `rs-sahayi-tara` | Topu almadan önce sahayı tara | Basketbol zekâsı | 2 | choice, pass |
| 100 | `rs-vucut-yonu` | Savunmacının ayaklarını oku | Basketbol zekâsı | 2 | watch, scenario, place |
| 101 | `rs-arkadasini-tahmin` | Arkadaşının hamlesini tahmin et | Basketbol zekâsı | 3 | choice |
| 102 | `rs-hucumdan-savunmaya` | Hücumdan savunmaya bir saniyede | Basketbol zekâsı | 2 | choice |
| 103 | `rs-koordinasyon-ip` | İp atlama ve ritim | Fiziksel gelişim | 1 | drill, choice |
| 104 | `rs-soguma` | Antrenmandan sonra soğuma | Fiziksel gelişim | 1 | drill, choice |
| 105 | `rs-hedef-koy` | Kendine antrenman hedefi koy | Mental gelişim ve takım | 1 | choice |

### Kurallar ve sportmenlik — Hangi temas serbest, hangi davranış faul?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 1 | `as-yarim-daire` | Pota altındaki yarım daire | Kurallar ve saha | 2 | zone, choice |
| 2 | `as-silindir` | Dikeylik: kendi silindirin | Kurallar ve saha | 2 | choice |
| 3 | `as-uc-saniye-hucum` | Boyalıda üç saniye | Kurallar ve saha | 1 | watch, zone |
| 4 | `as-potaya-mudahale` | Potaya inen topa dokunmak | Kurallar ve saha | 2 | choice, order |
| 5 | `as-sportmenlik-disi` | Sportmenlik dışı faul | Kurallar ve saha | 2 | choice |
| 6 | `as-teknik-faul` | Teknik faul: davranış da kural | Kurallar ve saha | 1 | choice |
| 7 | `as-oyuncu-degisikligi` | Oyuncu değişikliği ve mola | Kurallar ve saha | 1 | order |
| 8 | `as-hakeme-saygi` | Hakem kararından sonra: sonraki oyun | Mental gelişim ve takım | 1 | choice |

### Top dolaşımı ve pas — Topu savunmadan hızlı nasıl dolaştırırız?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 9 | `as-skip-pas` | Skip pas: bir oyuncuyu atla | Pas ve karar | 3 | watch, pass, scenario |
| 10 | `as-cevir-saldir` | Çevir ve yaklaşana saldır | Pas ve karar | 2 | scenario, choice |
| 11 | `as-high-low-pas` | High-low: yukarıdan aşağıya | Pas ve karar | 3 | watch, scenario, choice |
| 12 | `as-inside-out` | İçeriden dışarı pas | Pas ve karar | 2 | pass, choice |
| 13 | `as-lob-pivot` | Önüne geçilen pivota havadan pas | Pas ve karar | 3 | choice |
| 14 | `as-sut-cebi` | Şut cebine pas | Pas ve karar | 2 | choice, drill |
| 15 | `as-cift-savunmadan-pas` | İki savunmacı gelince | Pas ve karar | 3 | persp |
| 16 | `as-yapisik-olmasin` | Top yapışmasın: bir saniye kuralı | Pas ve karar | 2 | order, choice |
| 17 | `as-yardimciyi-cezalandir` | Yardım edenin adamı boştur | Pas ve karar | 3 | watch, place |
| 18 | `as-zayif-el-pas` | Sürerken iki elle de pas | Temel beceriler | 2 | drill, choice |

### Hücum dizilişleri — 4-out, 5-out ve motion'da yerim neresi?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 19 | `as-4out-1in` | 4-out 1-in dizilişi | Set oyunları | 2 | watch, persp |
| 20 | `as-5out` | 5-out: boş boyalı, arka kapı | Set oyunları | 3 | watch, choice |
| 21 | `as-drift-lift` | Sürüşe göre kay: köşe aşağı, kanat yukarı | Topsuz oyun ve boş alan | 2 | watch, choice |
| 22 | `as-motion-oku` | Motion: savunmacına göre seç | Hücum | 3 | persp |
| 23 | `as-pivot-kilit` | Pivotta kilitle (seal) | Temel beceriler | 2 | drill, choice |
| 24 | `as-pivot-top-alinca` | Pivot topu alınca dışarıdakiler | Topsuz oyun ve boş alan | 2 | choice |
| 25 | `as-hucum-ribaund-ters` | Ters taraftan hücum ribaundu | Topsuz oyun ve boş alan | 2 | scenario, choice |

### Topsuz perdeler — Perdeyi nasıl kurar, nasıl kullanırım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 26 | `as-asagi-perde` | Aşağı perdeyi kullanmak | Topsuz oyun ve boş alan | 2 | watch, choice |
| 27 | `as-perdeci-gorevi` | Perdecinin işi: açı ve dönüş | Topsuz oyun ve boş alan | 2 | persp |
| 28 | `as-arka-perde` | Arka perde: görmediği perde | Topsuz oyun ve boş alan | 3 | watch, choice |
| 29 | `as-flare` | Flare perde: dışarı açıl | Topsuz oyun ve boş alan | 3 | watch, choice |
| 30 | `as-perdeciye-perde` | Perdeciye perde | Set oyunları | 3 | watch, order |
| 31 | `as-cift-perde` | Çift perde: duvarın etrafından | Set oyunları | 3 | watch, choice |
| 32 | `as-perdeyi-oku` | Perdeyi oku: kıvrıl mı, açıl mı? | Topsuz oyun ve boş alan | 3 | choice |
| 33 | `as-perde-reddet` | Perdeyi reddet | Topsuz oyun ve boş alan | 3 | choice |
| 34 | `as-ust-uste-perde` | Art arda iki perde (stagger) | Topsuz oyun ve boş alan | 3 | order, choice |
| 35 | `as-perdeciye-perde-savunma` | Perdeciye perde: iki gözden | Basketbol zekâsı | 3 | persp |

### Pick and roll ailesi — Perdeden sonra hangi seçeneği seçerim?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 36 | `as-pnr-uc-secenek` | Pick and roll: üç seçenek | Hücum | 3 | scenario, choice |
| 37 | `as-pick-pop` | Pick and pop | Hücum | 2 | watch, choice |
| 38 | `as-slip` | Slip: perdeyi kurmadan kaç | Hücum | 3 | watch, persp |
| 39 | `as-pnr-ucuncu-oyuncu` | Pick and roll'da köşedeki oyuncu | Topsuz oyun ve boş alan | 3 | choice, persp |
| 40 | `as-pnr-reddet` | Top süren perdeyi reddeder | Hücum | 3 | choice |
| 41 | `as-perdeci-zit-hareket` | Perdeci, kullananın tersine gider | Topsuz oyun ve boş alan | 3 | choice |
| 42 | `as-yeniden-perde` | Perdeyi yeniden kur | Hücum | 2 | order |
| 43 | `as-pnr-perspektif` | Aynı perde, dört göz | Basketbol zekâsı | 3 | persp |
| 44 | `as-perde-cagir` | Perdeyi isteyen konuşur | Mental gelişim ve takım | 1 | choice |

### Takım savunması ve rotasyon — Arkadaşım yardıma gidince kimi alırım?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 45 | `as-rotasyon` | Skip pasa karşı rotasyon | Savunma | 3 | watch, scenario, order |
| 46 | `as-yardimciya-yardim` | Yardım edene yardım | Savunma | 3 | persp |
| 47 | `as-iki-adam-tut` | Ters tarafta iki kişiyi gör | Savunma | 3 | choice |
| 48 | `as-pivot-onunden` | Pivotun önüne geç | Savunma | 3 | scenario, choice |
| 49 | `as-takim-savunma-yer` | Top her yer değiştirdiğinde | Savunma | 2 | scenario, place |
| 50 | `as-kisa-adim-closeout` | Uzun yaklaşmada kısa adımlar | Savunma | 2 | drill, choice |
| 51 | `as-sayi-sonrasi-esles` | Geçişte en yakını al | Savunma | 2 | choice |
| 52 | `as-savunma-ribaund-takim` | Rotasyondan sonra kutula | Savunma | 2 | choice |
| 53 | `as-yardim-sonrasi-kim` | Kim kimi alacak? Rotasyonu oku | Basketbol zekâsı | 3 | persp |

### Perde savunması — Hedge, drop, switch: hangisi ne zaman?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 54 | `as-hedge` | Hedge: kısa süre öne çık | Savunma | 3 | watch, order |
| 55 | `as-drop` | Drop: geride kal, potayı koru | Savunma | 3 | watch, persp |
| 56 | `as-switch` | Switch: adam değiştir | Savunma | 3 | watch, choice |
| 57 | `as-show-recover` | Show and recover: görün ve dön | Savunma | 3 | choice |
| 58 | `as-ustten-alttan` | Perdenin üstünden mi, altından mı? | Savunma | 3 | choice |
| 59 | `as-topsuz-perde-savunma` | Topsuz perdede adamını takip et | Savunma | 3 | persp |
| 60 | `as-uyumsuzluk-yardim` | Uyumsuz eşleşmeye yardım | Savunma | 3 | watch, choice |
| 61 | `as-perde-savunma-konusma` | Perde savunmasında üç söz | Mental gelişim ve takım | 2 | order |
| 62 | `as-perde-savunma-sec` | Hangi perde savunması? | Basketbol zekâsı | 3 | choice |

### Alan savunması ve pres — Alana ve prese karşı ne yaparız?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 63 | `as-zon-23` | 2-3 alan savunması | Savunma | 3 | watch, choice |
| 64 | `as-zon-32` | 3-2 alan savunması | Savunma | 3 | watch, choice |
| 65 | `as-zona-karsi-bosluk` | Alana karşı: iki savunmacının arası | Hücum | 3 | choice |
| 66 | `as-zona-karsi-cevir` | Alana karşı topu hızlı çevir | Hücum | 2 | choice, pass |
| 67 | `as-pres-tani` | Tam saha presi tanı | Top çıkarma ve baskı | 2 | watch, choice |
| 68 | `as-tuzaktan-pas` | Tuzaktan çıkış pası | Pas ve karar | 3 | choice, watch |
| 69 | `as-pres-kir` | Presi kır: ortaya çık | Top çıkarma ve baskı | 3 | scenario, choice |
| 70 | `as-pres-ters-cevir` | Preste ters çevirme pası | Top çıkarma ve baskı | 3 | watch, order |
| 71 | `as-alan-mi-adam-mi` | Alan mı, adam adama mı? | Basketbol zekâsı | 2 | choice |

### Top oyuna sokma setleri — Çizgi dışından sayıya nasıl gideriz?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 72 | `as-blob-perde` | Dip çizgiden: perde ve pota altı | Top çıkarma ve baskı | 3 | watch, scenario, order |
| 73 | `as-slob-perdeli` | Yan çizgiden perdeli çıkarma | Top çıkarma ve baskı | 3 | watch, scenario, choice |
| 74 | `as-guvenlik-oyuncusu` | Güvenlik oyuncusu | Top çıkarma ve baskı | 2 | choice |
| 75 | `as-kutu-blob` | Kutu dizilişinde görevler | Set oyunları | 2 | persp |
| 76 | `as-cikaran-geri-gir` | Top çıkaran oyuna geri girer | Top çıkarma ve baskı | 2 | choice |
| 77 | `as-sayi-sonrasi-cizgi` | Sayıdan sonra dip çizgide hareket | Kurallar ve saha | 2 | choice |
| 78 | `as-az-zaman-cikis` | Az zaman kala top çıkarma | Top çıkarma ve baskı | 3 | choice |
| 79 | `as-cikis-isaretleri` | Çıkarma işaretleri ve sözler | Mental gelişim ve takım | 1 | choice |

### Geçiş oyunu — Geçişte ne zaman koşar, ne zaman dururuz?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 80 | `as-ikinci-dalga` | İkinci dalga: geçişte perde | Hızlı hücum ve geçiş | 3 | watch, scenario, choice |
| 81 | `as-bes-gorev-gecis` | Geçişte beş görev | Hızlı hücum ve geçiş | 2 | order, choice |
| 82 | `as-erken-hucum` | Erken hücum mu, set mi? | Hızlı hücum ve geçiş | 2 | choice |
| 83 | `as-uzun-cikis-pasi` | Ribaunddan uzun pas | Hızlı hücum ve geçiş | 3 | choice |
| 84 | `as-ikiye-bir-savun` | 2'ye 1 savunması: oyala | Hızlı hücum ve geçiş | 3 | choice, watch |
| 85 | `as-ribaund-mu-don-mu` | Ribaunda mı, geri mi? | Hızlı hücum ve geçiş | 2 | choice |
| 86 | `as-gecis-tehlike-sirasi` | Geri dönüşte önce pota | Hızlı hücum ve geçiş | 2 | order |
| 87 | `as-gecis-pas-ilk` | Geçişte pas, sürüşten hızlıdır | Hızlı hücum ve geçiş | 2 | choice, place |
| 88 | `as-gecis-dur-karar` | Geçişte üç karar noktası | Basketbol zekâsı | 3 | order, scenario |

### Oyun yönetimi — Skor ve süreye göre nasıl oynarız?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 89 | `as-hucum-saati` | Hücum süresini izle | Basketbol zekâsı | 2 | scenario, choice |
| 90 | `as-son-hucum` | Skor eşit: son hücum | Set oyunları | 3 | watch, scenario, choice |
| 91 | `as-skoru-koru` | Öndeyken topu koru | Basketbol zekâsı | 2 | scenario, choice |
| 92 | `as-uclik-gerek` | 3 sayı gerideyken | Basketbol zekâsı | 3 | scenario, choice |
| 93 | `as-tempo` | Maçın hızı: tempo | Basketbol zekâsı | 2 | choice |
| 94 | `as-eslesme-ara` | Eşleşmeyi bul | Basketbol zekâsı | 3 | choice |
| 95 | `as-faul-durumu` | Faul sayısını bil | Basketbol zekâsı | 2 | choice |
| 96 | `as-mola-dinle` | Molada dinle, sahada uygula | Mental gelişim ve takım | 1 | choice |
| 97 | `as-sut-secimi-skor` | Skora göre şut seçimi | Basketbol zekâsı | 3 | choice |

### Beden, zihin ve liderlik — Hazır, sakin ve lider bir oyuncu nasıl olurum?

| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |
|---|---|---|---|---|---|
| 98 | `as-dinamik-isinma` | Hareketli ısınma | Fiziksel gelişim | 1 | drill, order |
| 99 | `as-yumusak-inis` | Sıçradıktan sonra yumuşak iniş | Fiziksel gelişim | 2 | drill, choice |
| 100 | `as-denge-bilek` | Ayak bileği için denge | Fiziksel gelişim | 1 | drill, choice |
| 101 | `as-uyku-su` | Uyku ve su: görünmeyen antrenman | Fiziksel gelişim | 1 | choice |
| 102 | `as-hatadan-sonra` | Hatadan sonra: sonraki oyun | Mental gelişim ve takım | 1 | order |
| 103 | `as-liderlik-konus` | Sahada liderlik: sesini kullan | Mental gelişim ve takım | 2 | choice |
| 104 | `as-serbest-atis-rutin` | Baskı altında serbest atış rutini | Mental gelişim ve takım | 2 | order, game |
| 105 | `as-hedef-ve-takip` | Haftalık hedef ve takip | Mental gelişim ve takım | 1 | choice |
