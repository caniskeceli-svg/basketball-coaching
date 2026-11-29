# Basket Taktik

8 yaşındaki çocuklar için kuşbakışı basketbol taktik uygulaması. Çocuk; sahadaki yerini, set oyunlarını, adam adama savunmayı, presi ve geri dönüşü telefonda ya da tablette adım adım izleyerek öğrenir.

- Hesap, sunucu, reklam, analytics ya da takip kodu **yok**. Bütün bilgiler cihazda (`localStorage`) durur.
- Lisans: [MIT](LICENSE)

## Kurulum

```bash
npm install
npm run dev        # geliştirme sunucusu
npm test           # birim testleri (Vitest)
npm run build      # tip denetimi + üretim derlemesi (dist/)
npm run preview    # derlenmiş sürümü yerelde aç
```

Node 20 veya üstü gerekir.

### Yayınlama (GitHub Pages)

`main` dalına yapılan her push, `.github/workflows/deploy.yml` ile test edilir, derlenir ve GitHub Pages'e yayınlanır.
İlk sefer için repo ayarlarında **Settings → Pages → Source: GitHub Actions** seçilmelidir.
Vite `base` ayarı repo adından otomatik gelir (`/basketball-coaching/`); gerekirse `BASE_PATH` ortam değişkeniyle değiştirilebilir.

## Kararlar

Belirsiz noktalarda seçilen yollar:

- **Koordinatlar:** x 0→15 (soldan sağa), y 0→28 (üstteki dip çizgiden aşağı), metre. Hücum her zaman üstteki potaya hücum eder. Yarım saha y 0→14.
- **Adım anlamı:** Bir adımdaki `players`, o adımın *sonundaki* yerlerdir. Oklar önceki adımdan bu adıma nasıl gelindiğini anlatır. İlk adım başlangıç dizilişidir, ok içermez.
- **Savunmacılar isteğe bağlı:** Bir adımda 5 savunmacı ya hep birlikte vardır ya hiç yoktur. "Pozisyonlar" gibi tanıtım oyunlarında savunma gösterilmez ki kafa karışmasın.
- **Vurgu:** Oyunda `team` alanı (`offense`/`defense`) kimin gözünden izlendiğini söyler. Hücum oyunlarında çocuğun numarasındaki hücumcu (O#), savunma oyunlarında aynı numaralı savunmacı (X#) vurgulanır.
- **focusNote:** Vurgulu oyuncu çocuğun pozisyonuna göre değiştiği için `focusNote` pozisyon numarasına göre anahtarlanır: `{ "4": "Sen burada perdeye gidiyorsun." }`.
- **Hash yönlendirme:** GitHub Pages'te sunucu ayarı gerekmesin diye adresler `#/izle/...` biçimindedir.
- **Saha hep dikey:** Masaüstünde de saha dikey durur, metin ve düğmeler yanda yer alır.
- **Temel diziliş:** 4 dış 1 iç. 1 tepe, 2 sağ kanat, 3 sol kanat, 4 sol köşe, 5 sağ pota yanı. 8 yaş için en çok boşluk bırakan, öğretmesi kolay diziliş.
- **Kural motoru:** `src/engine/manToMan.ts` saf fonksiyonlardan oluşur, bütün sabitler `src/engine/config.ts` içindedir. Top hayali orta çizgiye 1,2 m'den yakınsa "ortada" sayılır; o zaman topa 7,5 m'den yakın olanlar bir pas uzaktadır. Pivot bölgesi: orta çizgiye 3,3 m, dip çizgiye 5 m mesafe. Pivot kuralı yalnız pivot top tarafındayken uygulanır; yardım tarafındaki pivotu yardım kuralı yerleştirir. Yardımcı adamından en fazla 6,5 m uzaklaşır. Kanattaki topta pivot savunmacısı "arkada" kalır (kurallarda sadece "yukarıda" ve "dip köşede" tanımlı).
- **Senaryo vurgusu:** Senaryo modu savunmayı öğrettiği için çocuğun numarasındaki *savunmacı* vurgulanır.
- **Genişletme:** Yeni bir savunma tipi `DefenseScheme` arayüzünü uygulayıp `DEFENSE_SCHEMES` içine eklenir. Şimdilik sadece adam adama var.
- **Quiz:** Oturum 10 soru. Sorular sırayla savunma (kural motorundan) ve hücum (hazır oyunların adımlarından) olarak dağılır. "Benim pozisyonum" seçiliyse bütün sorular o pozisyondan sorulur; o pozisyon için hücum sorusu kalmazsa savunma sorusu gelir. Başlangıç yeri, çocukların sık yaptığı bir hatadan (adamına yapışmak, çok geride kalmak vb.) seçilir. Pozisyon "bilmiyorum" ise vurgu yerine "Beni sürükle" etiketi gösterilir.
- **Paylaşım linki:** `#/p/1.<lz-string verisi>`. Veri, oyunun kompakt bir hâlidir: koordinatlar 10 cm'ye yuvarlanır, adımlar arasında sadece yer değiştiren oyuncular yazılır. Önce zod şemasından geçirildiği için şemada olmayan hiçbir alan linke giremez. Oyun metinlerinde çocuğun adı geçiyorsa paylaşmadan önce "Oyuncu" ile değiştirilir. Hazır oyunların linkleri 1500, 8 adımlı dolu bir tam saha oyunu 3000 karakterin altında kalır (testle doğrulanır).
- **WhatsApp:** Telefonda "Paylaş" düğmesi Web Share menüsünü açar (WhatsApp orada çıkar). Ayrıca doğrudan `wa.me` bağlantısı ve "Linki kopyala" düğmesi var.
- **Editör okları:** Ok araçlarıyla bir oyuncuyu sürüklemek, onu yeni yerine taşır ve önceki adımdaki yerinden bir ok çizer. Her yeni ok bir sonraki sıra numarasını (`order`) alır, yani çizildiği sırayla oynatılır. İlk adım başlangıç dizilişidir, orada ok çizilmez.
- **Taslak:** Editördeki oyun her değişiklikte cihaza taslak olarak yazılır. "Kaydet" ile "Benim oyunlarım"a eklenir.
