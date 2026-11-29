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
