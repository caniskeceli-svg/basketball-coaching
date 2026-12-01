# Akademi Müfredatı (Faz 2)

Durum (Faz 2A sonu): **Rookie Akademi 105 gerçek ders** hazır ve tamamlanabilir. Rising Star, All-Star, Pro ve Elite akademilerinin **planı** hazır; dersleri yazılmadı ve uygulamada "Dersler hazırlanıyor" diye gösterilir (tamamlanmış gibi gösterilmez). Toplam hedef 525 ders.

## İlkeler
- Yaşlar yalnızca **önerilen başlangıçtır**; hiçbir akademi ya da ders kilitli değildir. Ön koşullar rehberdir. Fiziksel antrenmanlarda `minAge` önerisi ayrıca gösterilir.
- Her ders aynı döngüyü izler: **ÖĞREN → İZLE → KARAR → UYGULA → DEĞERLENDİR → TEKRAR**. Ders motoru blokları bu sıraya dizer.
- Her derste en az bir anlamlı etkileşim ve en az bir değerlendirme sorusu vardır (doğrulama aracı zorunlu tutar).
- Yanlış cevapta yalnızca "yanlış" yazılmaz: her seçeneğin kendi açıklaması vardır ve doğru alternatif söylenir. Birden fazla doğru olabilen durumlarda çok seçimli sorular ve senaryolarda "alternatif başarı" kullanılır.
- Kurallar kaynaklarına göre ayrılır: resmî (FIBA), küçük yaş (mini basketbol, lige göre değişir), uygulamanın maç oyunu (resmî değil). Maç oyununun basit kuralları resmî kural gibi öğretilmez.
- Hiçbir ders uzman onaylı değildir: inceleme durumu `internal`. Doğrulama aracı `expert` işaretini reddeder.

## Kaynaklar (src/academy/sources.ts)
FIBA Resmî Basketbol Kuralları; FIBA mini-basketbol kuralları (ülkeye ve yıla göre değişir: ör. 10 yaş altı için 2,60 m pota ve 3–5 numara top farklı belgelerde farklı geçer); Jr. NBA / USA Basketball çocuk basketbolu kılavuzları; oyuncu gelişim müfredatları (USA Basketball, Canada Basketball); uygulamanın adam adama kural motoru; Basket Taktik ekibi. Kaynak, konunun genel dayanağıdır; ders metinleri bu kaynaklardan kelime kelime alınmamıştır ve bu oturumda belgelerin tamamı okunmamıştır.

## Kategori dağılımı (ders sayısı)
| Kategori | Rookie (gerçek) | Rising Star (plan) | All-Star (plan) | Pro (plan) | Elite (plan) |
|---|---|---|---|---|---|
| Kurallar ve saha | 10 | 8 | 7 | 6 | 5 |
| Temel beceriler | 10 | 12 | 10 | 8 | 7 |
| Pas ve karar | 11 | 10 | 9 | 8 | 7 |
| Topsuz oyun ve boş alan | 16 | 11 | 10 | 9 | 8 |
| Hücum | 13 | 10 | 12 | 13 | 13 |
| Savunma | 12 | 12 | 13 | 14 | 14 |
| Set oyunları | 5 | 8 | 10 | 12 | 13 |
| Top çıkarma ve baskı | 8 | 8 | 8 | 7 | 7 |
| Hızlı hücum ve geçiş | 7 | 9 | 9 | 9 | 9 |
| Basketbol zekâsı | 4 | 7 | 8 | 10 | 13 |
| Fiziksel gelişim | 5 | 5 | 4 | 4 | 4 |
| Mental gelişim ve takım | 4 | 5 | 5 | 5 | 5 |
| **Toplam** | **105** | **105** | **105** | **105** | **105** |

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

## Planlanan üniteler (her akademi 10 ünite)
- **Rising Star:** Kurallar: ihlaller ve fauller · İki elle top hâkimiyeti · Doğru zamanda kat etmek · İki kişilik oyun: ver-kaç ve perde · Pas açıları ve pas fintleri · Top tarafı savunması · Yardım ve dönüş zamanlaması · Hızlı hücumda doğru koridor · Basit set oyunları · Odak ve takım iletişimi
- **All-Star:** Hakem işaretleri ve süre kuralları · Üç kişilik hareketler · Pick and roll ve pick and pop · Topsuz perdeler · Motion hücumu temelleri · Savunma rotasyonu · Perde savunması · 3'e 2 ve geçiş savunması · Pres ve pres kırma · Liderlik ve rol kabulü
- **Pro:** Kural farkları: FIBA, okul, kulüp · Savunmayı okuma · 4-out ve 5-out · Pick and roll okuma · Closeout ve şut seçimi · Bölge savunmasına karşı · Savunmada iletişim ve değişim · Son saniye oyunları · Fiziksel hazırlık temelleri · Baskı altında karar
- **Elite:** Maç yönetimi kuralları · Rotasyonları manipüle etmek · Avantaj yaratma ve sürdürme · Set oyunu aileleri · Savunma planları ve eşleşmeler · Geçiş oyununun ileri prensipleri · Özel durumlar · Video ile rakip analizi · Performans ve toparlanma · Takım kültürü ve liderlik

Faz 2B ve 2C için gereken altyapı hazır: tam saha ve 5v5 taktik animasyonları zaten çiziliyor; maç motoru senaryoları yarım saha ve 3'e 3 ile sınırlı (5v5 ve tam saha maç motoru Faz 4).

## Ders veri modeli (src/academy/types.ts)
Kimlik, akademi, ünite, kategori, sıra (türetilir), başlık, öğrenme kazanımı, zorluk, süre, önerilen ön dersler, TR+EN içerik, bloklar (etkileşim + değerlendirme + açıklamalar), ilgili taktikler/oyunlar, XP (türetilir), beceri etiketleri, içerik sürümü, kaynaklar, inceleme durumu.

Blok türleri: anlatım (sesli okunabilir), izleme (karar noktalı), çoktan seçmeli (tek/çok doğru), sıralama, saha bölgesine dokunma, pas hedefi seçme, oyuncuyu doğru yere sürükleme (quiz durumları, oyun adımları ya da kural motoru: her seferinde farklı diziliş), koşu yolu çizme, rehberli savunma görevi, maç motoru senaryosu, gerçek saha antrenmanı, mini oyun görevi. Ders sonu: yıldız, özet, hata kütüphanesi, kaynaklar.

## İçerik doğrulama (src/academy/validate.ts, `npm run academy:report`)
Tekrarlanan kimlik, eksik başlık/kazanım/özet, eksik çeviri (bütün iki dilli metinler gezilir), değerlendirme ve etkileşim var mı, geçersiz cevaplar (doğru sayısı, açıklama uzunluğu, tekrar eden seçenek), bozuk taktik/oyun/senaryo/durum/rehberli görev bağlantıları, sürükleme sorusu gerçekten üretiliyor mu, pas sorularında "açık" ve "kapalı" pas yollarının geometrik kontrolü, ön koşul döngüsü, aynı başlık ve birbirine çok benzeyen anlatımlar, akademi başına **gerçek** ders sayısı (anlatım + etkileşim + değerlendirme + yeterli metin; boş/başlıktan ibaret ders sayılmaz).

## Rookie Akademi: 105 dersin tam listesi
(Aşağıdaki liste `npm run academy:report` çıktısıdır; ders verisinden üretilir.)

Doğrulama: temiz

- rookie: 105 gerçek ders / 105 kayıt (hedef 105)
- rising: 0 gerçek ders / 0 kayıt (hedef 105)
- allstar: 0 gerçek ders / 0 kayıt (hedef 105)
- pro: 0 gerçek ders / 0 kayıt (hedef 105)
- elite: 0 gerçek ders / 0 kayıt (hedef 105)

| Kategori | Ders |
|---|---|
| Kurallar ve saha | 10 |
| Hücum | 13 |
| Temel beceriler | 10 |
| Topsuz oyun ve boş alan | 16 |
| Pas ve karar | 11 |
| Basketbol zekâsı | 4 |
| Savunma | 12 |
| Hızlı hücum ve geçiş | 7 |
| Top çıkarma ve baskı | 8 |
| Set oyunları | 5 |
| Fiziksel gelişim | 5 |
| Mental gelişim ve takım | 4 |

Blok türleri: learn 120, zone 11, choice 104, game 5, watch 40, order 10, place 50, scenario 23, drill 15, draw 3, pass 7, guided 2
Maç senaryoları: 21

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
