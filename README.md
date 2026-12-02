# Basket Taktik

8 yaşındaki çocuklar için kuşbakışı basketbol taktik uygulaması. Çocuk; sahadaki yerini, set oyunlarını, adam adama savunmayı, presi ve geri dönüşü telefonda ya da tablette adım adım izleyerek öğrenir.

- **Öğren:** 5 ünite, 17 derslik öğrenme yolu (Hücumun mantığı, Serbest atış, Hızlı hücum, Top çıkarma, Savunmanın mantığı). Her ders: izle → "Neden?" kuralı → kendin dene → "Sen olsan ne yapardın?" karar soruları.
- **İzle:** 28 hazır oyun, kategoriye göre gruplu. İleri/geri, oynat/duraklat, 0,5x/1x hız, adım açıklaması ve sana özel not.
- **Top kimde?:** 5 rehberli görev, **Canlı izle** (hücum kendi kendine oynar, savunma her an kurala göre kayar) ve **Sen savun** (hücum oynarken kendi savunmacını sürüklersin, uygulama doğru yerde durduğun süreyi puanlar). Serbest modda topu bir hücumcuya ver, hücumcuları sürükle. Adam adama savunma kural motoruyla canlı yerleşir, her savunmacının yanında nedeni yazar.
- **Quiz:** "Nerede durmalısın?" Oyuncunu doğru yere sürükle, "Kontrol et"e bas. Puan ya da rozet yok, sadece anlık geri bildirim ve oturum özeti var.
- **Çiz:** Kendi oyununu çiz, cihazına kaydet, linkle (WhatsApp) paylaş.
- **Like {ad}:** Sihirli ayakkabılar hikâyesi. 5 bölüm, her bölüm bir güç açar (Keskin Göz, Şimşek Hız, Uçan Smaç, Üçlük Yağmuru) ve son bölüm Büyük Maç'ta son saniye şutu. Adı etkin profilin adından gelir (koda isim gömülmez).
- **Oyunlar:** 10 basketbol mini oyunu: Şut Merdiveni, Üçlük Yarışması, Smaç Zamanı, Funderstruck, Şut Ustası, Pas Yolu, Top Sürme Slalomu, 2 mi 3 mü?, Ribaund Kap, Hakem Ol. Şut fiziği açık kaynak [Hooping](https://github.com/douvy/hooping) projesinden (MIT); ayrıntılar `THIRD_PARTY_NOTICES.md`. Her oyuncunun en iyi skoru ayrı tutulur.
- **Birden fazla oyuncu:** Açılışta "Kim oynuyor?" diye sorulur. Pozisyon, tema ve skorlar oyuncuya özeldir.
- **Sözlük**, **Lejant**, iki görünüm (**Çocuk modu**, **Koç modu**), ana ekrana eklenebilir ve çevrimdışı çalışır (PWA).

Reklam, analytics ya da takip kodu **yok**, hesap ve şifre de yok. Veriler önce cihazda (`localStorage`) durur; eşitleme açıksa bir **aile kodu** altında Supabase'e de yazılır ve ailenin bütün cihazlarında aynı görünür. Çocuğun adı hiçbir zaman oyun paylaşım linkine girmez.

Lisans: [MIT](LICENSE)

## Kurulum

```bash
npm install
npm run dev        # geliştirme sunucusu (http://localhost:5173/basketball-coaching/)
npm test           # birim testleri (Vitest)
npm run build      # tip denetimi + üretim derlemesi (dist/)
npm run preview    # derlenmiş sürümü yerelde aç
```

Node 20 veya üstü gerekir.

### Yayınlama (GitHub Pages)

`main` dalına yapılan her push, `.github/workflows/deploy.yml` ile test edilir, derlenir ve GitHub Pages'e yayınlanır.
İlk sefer için repo ayarlarında **Settings → Pages → Source: GitHub Actions** seçilmelidir.
Vite `base` ayarı repo adından otomatik gelir (`/basketball-coaching/`); gerekirse `BASE_PATH` ortam değişkeniyle değiştirilebilir.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/plays/*.json` | Hazır oyunlar (veri) |
| `src/plays/schema.ts` | Oyun şeması: TypeScript tipleri + zod doğrulaması |
| `src/plays/lint.ts` | Hazır oyunlar için içerik kuralları (3–8 adım, en fazla iki cümle, pas zinciri…) |
| `src/engine/` | Adam adama savunma kural motoru (`manToMan.ts`) ve ayarları (`config.ts`) |
| `src/court/` | FIBA ölçülü SVG saha ve oyuncu/ok çizimi |
| `src/anim/timeline.ts` | Adımlar arası animasyon zaman çizelgesi |
| `src/quiz/` | Quiz sorusu üretimi |
| `src/games/` | Mini oyunlar ve saf oyun mantığı (`logic.ts`) |
| `src/state/store.ts` | Kalıcı veri: profiller, skorlar, çizilen oyunlar, yedekler |
| `src/editor/ops.ts` | Editörün saf işlemleri |
| `src/share/link.ts` | Paylaşım linki kodlama/çözme |
| `src/i18n/` | `tr.json` (bütün arayüz metinleri), `en.json` (aynı anahtarlar, çevrilmeyi bekliyor) |

## Yeni oyun ekleme

1. `src/plays/` altına sıradaki numarayla bir JSON dosyası ekle, örneğin `20-yeni-oyun.json`. Dosya adına göre sıralanır.
2. Biçim aşağıda. `npm test` şemayı ve içerik kurallarını denetler: adım sayısı, cümle sayısı, üst üste binen oyuncular, pas zinciri, top sürenin topa sahip olması vb.
3. Bütün adımları gözle kontrol etmek için: `npx vite-node scripts/contact-sheet.tsx sayfa.html`. Bu komut her adımı tek bir HTML sayfasında çizer.

Kendi oyununu uygulamadaki **Çiz** ekranında çizip paylaşarak da ekleyebilirsin.

> `scripts/build-plays.ts`, 04–19 numaralı oyunları ilk yazarken kullanılan yardımcıdır. Savunmayı kural motoruyla yerleştirir. Esas kaynak JSON dosyalarıdır; betiği yeniden çalıştırmak 04–19'un üzerine yazar.

## Oyun JSON formatı

```jsonc
{
  "id": "ver-kac",                 // küçük harf, rakam, tire
  "title": "Ver-kaç",             // düz metin ya da { "tr": "...", "en": "..." }
  "category": "set",              // temel | set | cizgi-disi | hizli-hucum | savunma | pres-geri-donus
  "court": "half",                // half (yarım saha) | full (tam saha)
  "team": "offense",              // kimin gözünden: offense (vurgu O#) | defense (vurgu X#)
  "difficulty": 1,                // 1–3
  "summary": "Pas ver, potaya koş, topu geri al.",
  "steps": [
    {
      "players": {                // bu adımın SONUNDA oyuncuların yeri (metre)
        "O1": { "x": 7.5, "y": 9 }, "O2": { "x": 12.9, "y": 6.4 }, "O3": { "x": 2.1, "y": 6.4 },
        "O4": { "x": 0.8, "y": 1.4 }, "O5": { "x": 10.3, "y": 2.4 },
        "D1": { "x": 7.5, "y": 7.9 }  // D1–D5 isteğe bağlı: ya beşi birden ya hiçbiri
      },
      "ball": "O1",               // oyuncu, { "x", "y" } noktası (şut, ribaund) ya da null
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
- **Oyuncu kimlikleri:** `O1`–`O5` hücum (1 oyun kurucu, 2 şutör, 3 kanat, 4 uzun forvet, 5 pivot), `D1`–`D5` savunma. `D3`, `O3`'ü tutar.

## Çeviri (i18n)

Arayüzdeki bütün metinler `src/i18n/tr.json` içindedir. Kodda gömülü metin olmadığını bir test denetler. İngilizce eklemek için:

1. `node scripts/sync-en.mjs` çalıştır. Bu komut `en.json`'u `tr.json`'un anahtarlarıyla eşitler, eksikleri `"TODO"` yapar.
2. `en.json`'daki `TODO`'ları çevir. Çevrilmemiş anahtarlar Türkçe gösterilir.
3. Oyun metinleri için `"text": "..."` yerine `"text": { "tr": "...", "en": "..." }` yaz.
4. `src/i18n/index.ts` içindeki `setLang('en')` ile dil değişir. Ayarlara bir dil seçici eklemek tek satırlık iş.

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
- **Paylaşım linki:** `#/p/1.<lz-string verisi>`. Veri, oyunun kompakt bir hâlidir: koordinatlar 10 cm'ye yuvarlanır, adımlar arasında sadece yer değiştiren oyuncular yazılır. Önce zod şemasından geçirildiği için şemada olmayan hiçbir alan linke giremez. Oyun metinlerinde çocuğun adı geçiyorsa paylaşmadan önce "Oyuncu" ile değiştirilir. Hazır oyunların linkleri 2000, 8 adımlı dolu bir tam saha oyunu 3000 karakterin altında kalır (testle doğrulanır).
- **WhatsApp:** Telefonda "Paylaş" düğmesi Web Share menüsünü açar (WhatsApp orada çıkar). Ayrıca doğrudan `wa.me` bağlantısı ve "Linki kopyala" düğmesi var.
- **Editör okları:** Ok araçlarıyla bir oyuncuyu sürüklemek, onu yeni yerine taşır ve önceki adımdaki yerinden bir ok çizer. Her yeni ok bir sonraki sıra numarasını (`order`) alır, yani çizildiği sırayla oynatılır. İlk adım başlangıç dizilişidir, orada ok çizilmez.
- **Taslak:** Editördeki oyun her değişiklikte cihaza taslak olarak yazılır. "Kaydet" ile "Benim oyunlarım"a eklenir.
- **Vurgu ve isim:** Çocuğun adı sadece "Sen buradasın" etiketinde ve kişisel notta görünür. Pozisyon "bilmiyorum" ise hiçbir oyuncu vurgulanmaz.
- **Temalar:** Çocuk modunda parke dokulu saha, renkli yuvarlak oyuncular (rakip, takım renginin zıttı bir renk ve kesikli iç halka) ve daha büyük düğmeler var. Koç modunda beyaz taktik tahtası, hücum O, savunma X.
- **Sözlük ve oyun metinleri:** Terimler, oyun listesindeki sırayla ilk geçtikleri adımda açıklanır (ör. kat 3. oyunda, perde 5. oyunda). Hepsi Sözlük'te de var.
- **Çevrimdışı:** Service worker bütün uygulamayı önbelleğe alır. Hash yönlendirme sayesinde paylaşım linkleri çevrimdışıyken de açılır.
- **Oyun metinlerinin dili:** Oyun metinleri JSON içinde durur (veri), arayüz metinleri `tr.json` içinde. Oyun metinleri `{ "tr", "en" }` biçimini destekler.

### Veri güvenliği

- Bütün kalıcı veri tek anahtarda durur (`basket-taktik.data.v2`) ve sürüm numarası taşır. Eski tek profilli veri ilk açılışta kayıpsız taşınır, eski anahtarlar silinmez.
- **Okunamayan veri asla üzerine yazılmaz.** Önce `corrupt.*` anahtarına kopyalanır, sonra en yeni sağlam yedekten devam edilir. Bozuk tek kayıtlar (ör. bozuk bir çizim) ayıklanır, gerisi korunur.
- Her yazma "en güncel veriyi oku → değiştir → yaz" biçimindedir. İki sekme açık olsa da biri ötekinin değişikliğini ezmez.
- Otomatik yedekler: bugünün ve önceki günün hâli, ayrıca her silme/geri yükleme/içe aktarma öncesi bir güvenlik yedeği. Hepsi Ayarlar → Yedekler'den geri yüklenebilir.
- Silme işlemleri ad ya da "SİL" yazmadan onaylanmaz.
- Tarayıcıdan kalıcı depolama izni istenir (`navigator.storage.persist`). iPhone/iPad'de Safari, ana ekrana eklenmemiş sitelerin verisini bir süre kullanılmazsa silebilir; bu yüzden ana ekrana eklemek önerilir.
- Yedek dosyası (JSON) indirilip başka cihaza yüklenebilir. Gizlilik kuralı gereği dosyaya **isim ve forma numarası yazılmaz**; aynı cihaza geri yüklenince isimler korunur, yeni cihazda "Oyuncu 1" gibi yer tutucu ad verilir.
- Mini oyun skorları "en iyi skor" olarak tutulur. Quiz'de puan yoktur (ilk şartnameye uygun).
- Alt menü 5 öğe: İzle, Top kimde?, Quiz, Oyunlar, Çiz. Sözlük ana sayfada.

### Cihazlar arası eşitleme (Supabase)

- **Neden:** Baba ve Ayaz'ın profilleri, skorları ve çizdikleri oyunlar telefon, tablet ve bilgisayarda aynı görünsün diye. İlk şartnamedeki "backend yok" kararı bu isteğe göre değişti.
- **Hesap/şifre yok:** Veri, ilk cihazın ürettiği 12 karakterlik bir **aile kodu** altında durur (ör. `NKKM-HTXE-BTNG`). Başka bir cihazda aile linkini (`#/aile/<kod>`) bir kez açmak yeterli. Kodu bilen herkes veriyi görebilir ve değiştirebilir; bu yüzden link sadece aileyle paylaşılır. İleride gerekirse gerçek hesaplara geçilebilir.
- **Neden kod var:** Site herkese açık. Kod olmasaydı siteyi açan herkes çocuğun adını görür ve profilini silebilirdi.
- **Sunucu tarafı:** `supabase/schema.sql`. Tabloya doğrudan erişim kapalıdır; uygulama sadece `get_family` ve `put_family` fonksiyonlarını çağırabilir, yani kodu bilmeyen veri listeleyemez. Yazmada iyimser kilit (sürüm numarası) vardır.
- **Birleştirme kuralları (`src/sync/merge.ts`):** Profil ve çizilen oyunlarda en son değişen kazanır. Silinenler iz bırakır, başka cihazdan geri gelmez. Skorlarda en iyi skor korunur. Hangi oyuncunun seçili olduğu cihaza özeldir. Bir cihaz aileye katılınca oradaki veriler silinmez, aileninkiyle birleşir.
- **Ne zaman eşitlenir:** Açılışta, her değişiklikten ~1 sn sonra, uygulamaya geri dönülünce, internet gelince ve açıkken 20 sn'de bir. İnternet yokken uygulama aynen çalışır.
- **Sunucu yedekleri (`supabase/002_backups.sql`):** Aile verisi her gün ilk değiştiğinde, değişmeden önceki hâli `family_backups` tablosuna yedeklenir; son 30 gün tutulur. Ayarlar → Cihazlar arası eşitleme → Sunucudaki yedekler'den geri dönülür. Geri dönüş cihazda uygulanır ve eşitlemeyle bütün cihazlara yayılır.
- **Kurulum:** Supabase'de proje aç, `supabase/schema.sql` ve ardından `supabase/002_backups.sql`'i SQL Editor'de çalıştır, Project URL ve `anon` anahtarını `.env.production` dosyasına yaz:
  ```
  VITE_SUPABASE_URL=https://xxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJ...
  ```
  `anon` anahtarı gizli değildir (tarayıcıya zaten gider). Bu iki değer yoksa eşitleme kendiliğinden kapalıdır.
- **Pozisyon: "Her pozisyon" varsayılan.** Küçük yaşta pozisyonlar oturmadığı için çocuk tek role kilitlenmesin diye, yeni profillerde varsayılan "Her pozisyon"dur ("Bilmiyorum" seçeneğinin yerine geçti; artık vurgusuz mod yok). Bu modda İzle ve Top kimde? her yeni oyunda çocuğu sırayla başka pozisyona koyar; Quiz bütün pozisyonlardan sorar ve her soruda çocuk o sorunun oyuncusudur. İzle ve Top kimde?'de "Sen kaçsın?" seçicisiyle pozisyon her an değiştirilebilir. Sabit pozisyon seçeneği duruyor.
- **Top kimde? görevleri:** Serbest oyun alanının yanında 5 rehberli görev var (`src/engine/scenarioTasks.ts`). Her görevde çocuk belirli bir savunmacıdır; "topu 3'e ver", "2'yi köşeye sürükle" gibi adımları yapınca savunmacısının kural motoruna göre nereye gittiği ve nedeni gösterilir. Testler her görevin öğretmek istediği rolleri (yakın dur, pası kapat, yardım, pivotun arkası/yanı) gerçekten gösterdiğini doğrular.
- **Öğrenme yolu:** Kullanıcıyla konuşulan sırayla kuruldu: önce karar soruları ve hücumun temel akışı, sonra serbest atış, hızlı hücum ve top çıkarma; en sona mevcut savunma oyunları. Dersler `src/learn/path.json` içinde veridir. Ders ilerlemesi profil başına `progress` alanında tutulur ve eşitlemede büyük olan (en son tamamlanma) kalır.
- **Top çıkarma ve getirme kuralı:** Sayı yedikten sonra top dip çizginin dışından, potanın yanından oyuna girer; 1 numara topun tarafına gelir ve top kendi sahamızdan, boş taraftan, kenara yapışmadan getirilir. (Önceden "hep sağ taraftan" yazıyordu; bu yanlış anlamaydı, kural "kendi sahasından" olarak düzeltildi. Animasyonlarda top örnek olarak sağdan gelir ama metinler taraf dayatmaz.)
- **Serbest atış dizilişi (FIBA):** Ribaund yerlerinde en fazla 3 savunmacı ve 2 hücumcu durur, potaya en yakın yerler savunmanındır; top atıcının elinden çıkınca içeri girilebilir.
- **Alt menü:** Öğren, İzle, Top kimde?, Quiz, Oyunlar. Çiz ve Sözlük ana sayfada.
- **YouTube videoları:** Derslerin "Neden?" adımında "Videoda izle" linkleri var. Videolar uygulamaya gömülmez, dokununca YouTube'da açılır; böylece uygulamaya reklam ve takip kodu girmez. Her video YouTube oEmbed ile var olduğu doğrulanarak eklendi; içerikleri izlenmeden seçildi (başlık ve kanala göre), aile beğenmezse `src/learn/path.json`'dan çıkarılır. Çoğu İngilizcedir; çocuğa uygun Türkçe kaynak çok az bulundu.
- **Canlı izle / Sen savun:** 4 hazır hücum akışı (top ters tarafa, kanattan sürüş, pas ver ve kat et, pivota pas). Savunma her karede kural motoruyla hesaplanır ve yarım adım geriden takip eder. "Sen savun"da puan, doğru yerde (1,3 m) geçen sürenin oranıdır; top el değiştirince 0,9 sn tepki süresi tanınır. "Her pozisyon" modunda varsayılan savunmacı o akışta en çok yer değiştiren pozisyondur; kıpırdamadan durmanın yarım puanın altında kaldığı testle doğrulanır.
- **Üçlük Yarışması görünümleri:** Sepetler sol köşe, tepe ve sağ köşede. Köşelerde kamera yanda, pano yüzüyle görünür; fizikte pano kapalıdır (köşeden panoya çarptırılamaz) ve mesafe FIBA köşe üçlüğü olan 6,6 m'dir. Sağ köşede sahne aynalanır. Tepede kamera atıcının arkasındadır (perspektif izdüşümü); bu görünümde açı 55° sabittir, aşağı çekme sadece gücü belirler ve güç aralığı daraltılmıştır ki 8 yaşındaki bir çocuk için sokma penceresi yeterince geniş olsun (testle doğrulanır). Sol üstte küçük saha haritası atıcının yerini gösterir.
- **Pozisyonları tanıyalım:** İlk açılış üç adım: ad/numara/renk → 8 sayfalık pozisyon turu (diziliş, her pozisyona bir sayfa, "önemli sır": herkes her pozisyonu öğrenir, "sana hangisi uyabilir?") → pozisyon seçimi. Her pozisyon sayfasında oyuncunun bölgesi renkli alanla gösterilir ve tipik hareketi kısa bir döngülü animasyonla oynar (veri `src/learn/positionTour.ts`, kurallar testle denetlenir). Turdaki öneri sadece rozettir, seçimi kilitlemez; "Her pozisyon" en üstte önerilir. Tur atlanabilir ve sonradan ana sayfadaki "Pozisyonlar" (`#/pozisyonlar`) ile tekrar izlenebilir.
- **Quiz durum soruları:** Oyun adımlarından ve kural motorundan üretilen sorulara ek olarak `src/quiz/situations.ts`'te elle yazılmış 30 durum var (her pozisyona 4 hücum + 2 savunma). Savunma durumlarında doğru yeri yine kural motoru hesaplar, böylece motorla çelişmez. Her 10 soruluk turda en az 3 durum sorusu gelir ve tekrar etmez.
- **NBA yıldızları ve takımları:** Açılışın 4. adımında (atlanabilir) favori yıldız ve takım seçilir; "Benim yıldızım" (`#/yildizim`) ekranında kısa bilgiler, imza hareketi ve videolar var. Logo ya da fotoğraf kullanılmaz; formalar takım renkleriyle çizilir. Videolar YouTube **arama** linkleridir (belirli video yerine): linkler hiç bozulmaz, hep güncel kalır ve uygulamaya gömülü oynatıcı (reklam/takip) girmez. Bilgiler 2026 başı itibarıyla doğrulanabilir, değişmeyecek türden seçildi (şampiyonluklar, ödüller); oyuncuların "bugünkü takımı" yerine en çok tanındığı takım yazılır. Pozisyon turunda her pozisyonun yıldızları (efsaneler önce, iki Türk oyuncu dahil) gösterilir.
- **Üçlük Yarışması, karşıdan atış:** Karşıdan bakınca topun ne kadar uzağa gideceği anlaşılmadığı için üç yardım eklendi: sağda dikey güç çubuğu (yeşil bölge = sokan güç, gri çizgi = son atışın), sol üstte "yandan bakış" penceresi (çekerken topun yayı, atışta top) ve kaçan atışta "Kısa kaldı / Uzun gitti" uyarısı. Gerçek sokma aralığı çok dar (çubuğun ~%6'sı) olduğu için yeşil bölge iki yana genişletildi ve bu bölgedeki her atış sokan aralığa taşınır; bölgenin her noktasından atışın girdiği testle doğrulanır.
- **Gelişim raporu (`#/gelisim`):** Quiz'deki ve derslerdeki her cevap (ilk deneme) profil başına kaydedilir: zaman, soru türü, pozisyon, soru anahtarı, doğru/yanlış, hedefe uzaklık. Rapor; genel doğruluk, son 7 gün ile önceki 7 günün farkı, üst üste gün, haftalık doğruluk grafiği, tür/pozisyon/savunma durumuna göre doğruluk, zorlandığı konular ve son oturumları gösterir. Birden çok profil varsa üstten oyuncu seçilir. Cevaplar aile eşitlemesine ve yedek dosyasına girer (ad/forma girmez); eşitlemede iki cihazın kayıtları birleştirilir. Profil başına en yeni 3000 cevap tutulur (yaklaşık 300 quiz turu). Kayıt bu sürümle başladı; önceki cevaplar yoktur.
- **Terim: "kat etmek" (cut):** Topsuz oyuncunun boşa çıkmak için ani koşusu, ailenin isteğiyle "kesme" yerine "kat etmek / kat" olarak yazılır (V kat, arka kapı kat, pas ver ve kat et). Türkçe basketbol taktik terimleri için resmi ve açık bir sözlük bulunamadı: TBF'nin Türkçe kural kitabı internette açık değil, FIBA'nın kural kitabı ve FIBA Europe terim listesi yalnızca İngilizce. Kural terimleri (faul, adım, 3 saniye, serbest atış) bilinen kullanımlarıyla, taktik terimleri antrenörlerin sahada kullandığı dille yazılır. Kodda kimlikler (ör. `v-kesme`, `kesenAdam`) eşitleme ve ilerleme kayıtları bozulmasın diye değiştirilmedi.
- **Üçlük Yarışması (yeniden):** Sürükle-fırlat ve karşıdan görünüm kaldırıldı. Yarışmadaki gibi 5 sepet (sol köşe, sol kanat, tepe, sağ kanat, sağ köşe), hepsi yandan görünüş; sağ taraf aynalı. Atış "basılı tut, çubuk yeşildeyken bırak": açı sabit (52°), çubuk 1,8 saniyede dolup boşalır. Yeşil bölge fizikten hesaplanır ve iki yana biraz genişletilir; yeşilde bırakılan her atış girer, dışı kaçar (testle doğrulanır).
- **Smaç Uçuşu:** Eski zamanlama tabanlı smaç oyunu yerine cxong/Dunkman (MIT, Ludum Dare 46) oyununun mekaniği uyarlandı: potaya uçarken savunmacıların savurduğu kollardan topu kaçırırsın. Desenler ve zorluk artışı orijinalden, süre 40 saniyeye ölçeklendi; çarpışma yarıçapı biraz küçültüldü ve 4 can verildi. Dokunmatik kontrol göreli (parmak topu kapatmasın). Kaçan bir bilgisayar oyuncusunun çoğu oyunu kazandığı testle doğrulanır.
- **Ribaund Kap kaldırıldı → Top Sürme Ritmi:** Ribaund oyunu aile beğenmediği için çıkarıldı (eski skorlar silinmesin diye `ribaund-kap` kimliği kayıt listesinde duruyor). Yerine ritim oyunu geldi: toplar iki şeritte iner, çizgiye gelince doğru ele (sol/sağ) dokunulur; crossover, bacak arası, arkadan desenleri var, ritim 45 saniyede 0,72'den 0,36 saniyeye hızlanır. Zamanlama: ±85 ms "Süper", ±180 ms "İyi"; her 8 seride çarpan artar (en fazla x4).
- **Funderstruck hikâyesi:** Tek başına oyun yerine "Like {ad}" gibi 5 bölümlük bir hikâye oldu (`#/funderstruck`): yıldırım çarpan top, Potaris gezegeninden gelen Zıpzıplar'a karşı uzay maçı. Bölümler mevcut oyunları uzay temasıyla kullanır (yıldırımlı şut, uzaylı kollarına karşı smaç, uzay üçlük yarışması, uzaylı slalomu, galaksi finali). Uzaylılar ve gezegen bu projeye ait özgün karakterlerdir; bir filmin adı, karakteri ya da görüntüsü kullanılmaz. İlerleme `funder-hikaye` oyun kaydında tutulur. Yıldırımlı şut ve son saniye şutları da artık "basılı tut, yeşilde bırak" ile atılır.
- **Basketbol filmleri (`#/filmler`):** 50 film, en iyiden en kötüye. Sıra eleştirmen ve izleyici beğenisinin genel bilinen durumuna göre derlendi (resmî bir liste değil; veri `src/films/data.ts`). Her filmde ABD yaş derecelendirmesine göre etiket var (Aile = G/PG, 13+ = PG-13, 18+ = R) ve "Aile için" / "Belgeseller" filtreleri. Fragman linkleri YouTube aramasıdır (`<ad> <yıl> trailer`): belirli bir video kaldırılsa bile link bozulmaz ve uygulamaya oynatıcı gömülmez.
- **Maç simülatörü prototipi (`#/mac`, Faz 1):** Grafikten bağımsız, deterministik maç motoru (`src/match/engine/`): 1v1/2v2/3v3 yarım saha, check-ball kuralı, 14 sn şut saati, kural tabanlı yapay zekâ (boşluk, kat etme, ver-kaç, adam adama + yardım savunması, closeout), sanal koç (4 seviye) ve takım oyunu ölçüleri. Üç görünüm aynı durumu okur: A taktik (SVG), B retro piksel, C modern 2.5D (Canvas). Bağımlılık eklenmedi (Phaser/PixiJS yerine Canvas 2D; çevrimdışı PWA ve paket boyutu için). Grafikler geçici çizimdir; nihai yön kullanıcı kararını bekliyor. Ayrıntılar `docs/` altında.
- **Faz 1b (maç):** Retro piksel görünüm öncelikli oyun grafiği (A taktik ve C modern korunuyor, üçü aynı motoru kullanıyor). Karakterler kodla çizilir ve önbelleğe alınır (özgün piksel sanatı, dış görsel yok). Sesler Web Audio ile üretilir (dosya yok, lisans sorunu yok). Kurallar oyunun basitleştirilmiş kurallarıdır (check-ball, 14 sn, şut faulü + serbest atış, kenardan top) ve ekranda "resmî kural değildir" diye belirtilir. Başlangıç seviyesinde koç önemli hatalarda oyunu durdurur ve "Tekrar dene" ile birkaç saniye önceye döndürür. Eğitim maçında hep kendi karakterin; serbest maçta oyuncu değiştirme açık.
- **Önizleme adresi:** GitHub Pages depo başına tek site yayınladığı ve o site main'den geldiği için dal önizlemesi Pages'e konmadı (canlı siteyi değiştirirdi). Önizleme, eşitleme kapalı derlenip özel bir claude.ai sayfası olarak yayınlandı.
- **Bağımlılıklar:** zod 4, vite 6, vitest 4, vite-plugin-pwa 1.x; `npm audit` 0 açık. npm 10.9'daki bir hata nedeniyle kilit dosyası npm 11 ile üretiliyor (`npx npm@11 install --package-lock-only`), `npm ci` npm 10 ile çalışıyor.
- **Faz 2A (akademi):** Dersler veri, tek bir ders motoru oynatır (12 blok türü). Yeni depolama alanı açılmadı: ilerleme, yıldız, favori, son açılış, günlük hedef ve süre mevcut `progress` haritasında önekli anahtarlarla (`ak:*`, eşitlemede büyük değer kalır), cevaplar mevcut `answers` listesinde (`ak:<ders>:<blok>`, `iq:…`) tutulur; böylece eski cihazlarla eşitleme bozulmaz. Eski 17 dersin kimlikleri korundu. XP, seviye, IQ puanı oyun içidir; ekranda gerçek beceri/zekâ ölçümü olmadığı yazar. Kalp/can gibi ceza mekaniği kullanılmadı. Beceri hakkında en az 4 ilk-deneme cevabı olmadan hüküm verilmez. Yaşlar öneridir; hiçbir akademi kilitli değildir; içeriği yazılmamış akademiler "hazırlanıyor" diye gösterilir. Maç senaryoları faul kuralını kapatır (tek davranışa odak).
- **Faz 2B (Rising Star ve All-Star):** Seçeneklerin "alternatif sonucu" elle yazılmaz: seçenek eylem verisi taşır, sonuç sahne geometrisinden hesaplanır (`src/academy/branch.ts`) ve doğrulayıcı "doğru" denen seçeneğin sahada gerçekten iyi sonuçlandığını kontrol eder. Koç başarısızlık mesajı senaryonun değil, gerçekleşen motor olayının (pas arası, top çalındı, hücum süresi…) metnidir. Taktiklerde oyuncu görevleri (`roles`) ve savunmacı odak notları veri olarak tutulur; İzle ekranı, IQ "görev" modu ve dersler aynı veriyi kullanır. Taktik Laboratuvarı yalnızca kural motorunun hesapladığı sonuçları gösterir; sahte sonuç üretmez. Alan savunması ve tam saha pres dersleri yaş grubu/organizasyon kısıtı notu taşır (doğrulayıcı zorunlu tutar). Senaryolardaki "anchor" (yerinde kalan pivot, top oyuna girene kadar bekleyen savunmacı) öğretim için yapılmış bir basitleştirmedir. Yeni depolama alanı açılmadı; Rookie ders kimlikleri ve ilerlemeler korunur.
