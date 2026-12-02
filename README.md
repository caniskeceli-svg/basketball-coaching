# Basket Taktik

Oyuncunun sahada nerede duracağını, top kendisinde değilken ne yapacağını ve pas, savunma ve set kararlarını uygulayarak öğrenebileceği basketbol PWA'sı.

- **Öğren** beş akademinin müfredatını, derslerini, maç senaryolarını ve tekrar önerilerini sunar. Aktif dersler ile planlanan akademilerin güncel envanteri [Akademi Müfredatı](docs/ACADEMY_CURRICULUM.md) belgesindedir.
- **İzle** hazır taktikleri adım adım, hücum veya savunma perspektifinden gösterir. Taktik Laboratuvarı bir başlangıç sahnesinde hareket ve pas seçeneklerini denetmeye yarar.
- **Top kimde?** rehberli görev, canlı izle, serbest saha ve sen savun modlarını içerir. **Quiz** ve **IQ Merkezi** farklı oyun durumlarında kararları çalıştırır.
- **Maç** yarım saha 1'e 1, 2'ye 2 ve 3'e 3 prototipidir. Taktik, retro piksel ve modern görünümler aynı maçı gösterir. **Oyunlar** mini oyunlar ve hikâye modlarını içerir.
- **Çiz** ile taktik oluşturup bağlantı paylaşabilirsin. Çoklu profil, gelişim raporu, basketbol sözlüğü, Türkçe ve İngilizce ayarı da vardır. PWA, ilk başarılı yükleme ve önbelleğe almadan sonra temel ekranları çevrimdışı açar.

Veriler cihazdaki `localStorage` alanında tutulur. Etkinleştirilen aile eşitlemesi Supabase üzerinden çalışır. Hesap ve rol sistemi planlanmıştır. Veri sınırları ve paylaşım riskleri [Güvenlik ve Gizlilik](docs/SECURITY_AND_PRIVACY.md) belgesindedir.

Lisans [MIT](LICENSE). Üçüncü taraf atıfları [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) dosyasındadır.

## Kurulum

```bash
npm ci
npm run dev        # http://localhost:5173/basketball-coaching/
npm run check      # tip denetimi, lint, Vitest
npm run build      # tip denetimi ve üretim derlemesi (dist/)
npm run preview    # üretim derlemesini yerelde aç
```

GitHub Actions Node.js 22 kullanır. [Test stratejisi](docs/TEST_STRATEGY.md), aile eşitlemesi kapalı güvenli derleme ve Playwright adımlarını içerir.

### Yayınlama (GitHub Pages)

`main` dalına push, `.github/workflows/deploy.yml` ile test ve Pages yayınını tetikler. Main'e merge, push ve canlı yayın için kullanıcı onayı gerekir. GitHub Pages kurulumunda **Settings → Pages → Source → GitHub Actions** seçilir. Vite, repo adına göre `/basketball-coaching/` yolunu kullanır. Özel önizleme için `BASE_PATH` ile bu yol ayarlanabilir.

## Proje belgeleri

- [Ürün vizyonu](docs/PRODUCT_VISION.md), [mimari](docs/ARCHITECTURE.md) ve [yol haritası](docs/DEVELOPMENT_ROADMAP.md)
- [Güncel geliştirme durumu](docs/DEVELOPMENT_STATUS.md), [kalan işler](docs/BACKLOG.md) ve [son devir](docs/HANDOVER.md)
- [Ortak çalışma kuralları](PROJECT_RULES.md), [karar kaydı](docs/DECISIONS.md) ve [sürüm notları](CHANGELOG.md)

## Yeni oyun ekleme

1. `src/plays/` altına sıradaki numarayla bir JSON dosyası ekle, örneğin `81-yeni-oyun.json`. Dosya adına göre sıralanır.
2. Biçim aşağıda. `npm test` şemayı ve içerik kurallarını denetler: adım sayısı, cümle sayısı, üst üste binen oyuncular, pas zinciri, top sürenin topa sahip olması vb.
3. Bütün adımları gözle kontrol etmek için: `npx -y vite-node scripts/contact-sheet.tsx sayfa.html`. Bu komut her adımı tek bir HTML sayfasında çizer.

Kendi oyununu uygulamadaki **Çiz** ekranında çizip paylaşarak da ekleyebilirsin.

> `scripts/build-plays.ts`, 04–19 numaralı oyunları ilk yazarken kullanılan yardımcıdır. Savunmayı kural motoruyla yerleştirir. Esas kaynak JSON dosyalarıdır; betiği yeniden çalıştırmak 04–19'un üzerine yazar.

## Oyun JSON formatı

Örnek, kurulumdan sonraki bir adımı gösterir. Hazır oyunlarda ilk adımın ok dizisi boştur. Şemanın tamamı `src/plays/schema.ts` dosyasındadır.

```jsonc
{
  "id": "ver-kac",                 // küçük harf, rakam, tire
  "title": "Ver-kaç",             // düz metin ya da { "tr": "...", "en": "..." }
  "category": "set",              // temel | set | cizgi-disi | hizli-hucum | savunma | pres-geri-donus
  "court": "half",                // half (yarım saha) | full (tam saha)
  "team": "offense",              // offense (vurgu O#) | defense (vurgu D#)
  "difficulty": 1,                // 1–3
  "summary": "Pas ver, potaya koş, topu geri al.",
  "steps": [
    {
      "players": {                // bu adımın SONUNDA oyuncuların yeri (metre)
        "O1": { "x": 7.5, "y": 2.5 }, "O2": { "x": 12.9, "y": 6.4 }, "O3": { "x": 2.1, "y": 6.4 },
        "O4": { "x": 0.8, "y": 1.4 }, "O5": { "x": 10.3, "y": 2.4 }
      },
      "ball": "O3",               // oyuncu, { "x", "y" } noktası (şut, ribaund) ya da null
      "arrows": [                 // önceki adımdan bu adıma nasıl gelindi (ilk adımda boş)
        { "type": "pass", "from": "O1", "to": "O3", "order": 1 },
        { "type": "cut", "from": "O1", "order": 2, "via": [{ "x": 8.4, "y": 8.2 }] }
      ],
      "text": "1, 3'e pas verir ve potaya koşar.",          // en fazla iki kısa cümle
      "focusNote": { "1": "Pas verdin, şimdi kaç!" }      // pozisyon numarasına göre kişisel not
    }
  ]
}
```

- **Koordinatlar:** x 0→15 (soldan sağa), y 0→28 (üstteki dip çizgiden aşağı), metre. Hücum her zaman üstteki potaya (7,5; 1,575) hücum eder. Yarım saha y ≤ 14. Çizgi dışından top sokan oyuncu için sahanın biraz dışı (−1,5 … 16,5 / 29,5) kullanılabilir.
- **Ok tipleri:** `pass` (kesikli ok, `to` bir oyuncu), `cut` (düz ok), `dribble` (zikzak ok), `screen` (ucu T çizgi). Koşu/sürme/perde oklarının ucu, oyuncunun bu adımdaki yeridir. `via` eğri yol için ara noktalar verir.
- **`order`:** Okların sırası. Aynı sayıdakiler birlikte, küçük sayı önce oynar (ör. önce pas, sonra kat). Varsayılan 1.
- **Oyuncu kimlikleri**. `O1`–`O5` hücum, `D1`–`D5` savunma. Hazır taktikte bir adımda savunmacı konumu veriliyorsa beşi birden yazılır. `D3`, `O3`'ü tutar.

## Çeviri (i18n)

Arayüzdeki bütün metinler `src/i18n/tr.json` içindedir. Kodda gömülü metin olmadığını bir test denetler. İngilizce eklemek için:

1. `node scripts/sync-en.mjs` çalıştır. Bu komut `en.json`'u `tr.json`'un anahtarlarıyla eşitler, eksikleri `"TODO"` yapar.
2. `en.json`'daki `TODO`'ları çevir. Çevrilmemiş anahtarlar Türkçe gösterilir.
3. Oyun metinleri için `"text": "..."` yerine `"text": { "tr": "...", "en": "..." }` yaz.
4. Dil seçimini Ayarlar ekranında doğrula. `npm test` eksik çeviri, TODO ve yer tutucu uyumsuzluklarını denetler.
