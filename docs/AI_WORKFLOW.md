# AI_WORKFLOW — Claude Code ve Codex ortak çalışma protokolü

## 1. Amaç ve kapsam

Bu belge, aynı Git repository üzerinde Claude Code, Codex ve gerektiğinde diğer geliştirme araçlarıyla dönüşümlü çalışmak için kullanılır. Genel bir protokoldür: başka projelerde de olduğu gibi kullanılabilir. Projeye özel dal, teknoloji, faz ve görev bilgileri bu dosyada değil, projenin kendi kural, durum ve devir belgelerinde tutulur. Sohbet geçmişi zorunlu bir bağımlılık değildir. Kaynak kod, Git geçmişi ve repository içindeki güncel proje belgeleri ortak hafızadır.

Kalite, güvenlik, araştırma, test kapsamı ve kullanıcı deneyimi önceliklidir. Token tasarrufu için kaliteden ödün verilmez. Kullanıcıya yönelik manuel işlemlerde masaüstü uygulamaları ve GitHub Desktop tercih edilir.

## 2. Talimatların organizasyonu

- `PROJECT_RULES.md`: bütün araçlar için ortak ve kalıcı geliştirme kuralları.
- `AGENTS.md`: Codex'e özgü kurallar ve ortak belgeleri okuma talimatı.
- `CLAUDE.md`: Claude Code'a özgü kurallar ve ortak belgeleri okuma talimatı.
- `docs/AI_WORKFLOW.md`: bu prosedür.
- `docs/AI_PROMPTS.md`: tetikleyici ifadeler ve hedef araca özel prompt üretme standardı.
- `docs/HANDOVER.md`: son çalışma, kalan işler, gerçek test sonuçları, devir durumu.
- `docs/DEVELOPMENT_STATUS.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md`: güncel durum, yapılacak işler ve önemli kararlar.
- Ürün vizyonu, mimari, güvenlik, test ve yol haritası belgeleri: ilgili işin gerektirdiği ayrıntılar.

Repository farklı isimler veya yollar kullanıyorsa eşdeğer belgeleri kullan. Gereksiz dosya ve tekrar oluşturma. Araca özel iki giriş dosyasında bu prosedürü ve prompt dosyasını okuma talimatı yer almalıdır. Ortak kuralları iki giriş dosyasına sürekli kopyalamak yerine ortak belgelerden yönet.

## 3. Doğal dil komutları

Kullanıcı ezberlenmiş komut yazmak zorunda değildir. Aşağıdaki ifadeleri ve anlamca eşdeğerlerini işlem talebi olarak yorumla. Niyet belirsizse güvenli olanı seç: belirsiz bir ifadeyi asla yıkıcı Git işlemi, `main`e merge/push, canlı yayın veya üretim verisine müdahale onayı olarak yorumlama. Hedef araç ya da kapsam anlaşılamıyorsa kısa bir soru sor.

| Niyet | Örnek ifadeler | İşlem |
|---|---|---|
| **Araç değiştirme** | Claude'da/Codex'te devam etmek istiyorum · Claude'a/Codex'e geçelim · Bundan sonrasını Codex/Claude yapsın · Diğer araca devret · Diğer yapay zekâ ile devam edelim | Bölüm 5'teki devir prosedürünü uygula ve [AI_PROMPTS](AI_PROMPTS.md) standardıyla hedef araca özel, doldurulmuş devam promptu üret. Hedef araç belli değilse ve yalnız iki araç kullanılıyorsa "diğeri"dir; aksi halde sor. |
| **Çalışmayı sürdürme** | Kaldığımız yerden devam et · Sıradaki göreve başla · Son geliştirmeyi tamamla · Bir sonraki faza geç | Bölüm 4'teki oturum başlangıcını yap, devir kaydındaki sıradaki görevi ve kabul ölçütlerini doğrula. Yetkili ve yarım kalmış görevi sürdür. Yeni faz, proje kuralları gerektiriyorsa ayrı onay ister; "sonraki faza geç" ifadesi o fazın kapsamı belgelenmiş ve onaylanmışsa başlatma talimatıdır, değilse kapsamı önerip onay iste. |
| **Çalışmayı kaydetme** | Bugünlük yeterli · Burada duralım · Daha sonra devam edeceğim · Çalışmayı kaydet · Oturumu kapatacağım · Devretmeye hazırla | Bölüm 6'daki oturum kapanışını uygula. Devam promptu, kullanıcı hedef araç söylemişse o araç için, söylememişse her iki araçta da kullanılabilir genel biçimde üretilir. |
| **Bağımsız denetim** | Claude'un/Codex'in yaptığı işi denetle · Son değişiklikleri incele · Önceki geliştiricinin işini kontrol et · Projenin kalitesini değerlendir | Bölüm 7'deki çapraz denetimi uygula. Kullanıcı istemedikçe düzeltme yapma; bulguları kanıtla raporla ve backlog'a işle. |
| **Proje yönetimi** | Şu an neredeyiz? · Proje ne durumda? · Neler kaldı? · Sonraki adım ne? | Git ve ortak belgeleri doğrulayarak tamamlanan, devam eden, bloke ve sıradaki işleri ayır; hedefleri gerçekleşen sayılardan ayır. Dosya değiştirme. |
| **Yayın hazırlığı** | Canlıya almaya hazırla · Yayın öncesi kontrolleri yap | Yayın öncesi kontrolleri çalıştır, riskleri ve geri dönüş planını raporla. Ayrı ve açık onay olmadan `main`e merge/push, deployment veya canlı veritabanı işlemi yapma. |

Bir devir veya kayıt talebi; yeni faza başlama, canlı yayın ya da yetki genişletme anlamına gelmez. Kullanıcının son talimatında verilen yetkileri koru.

## 4. Oturum başlangıcı

1. Doğru çalışma klasörü, repository, remote, aktif branch ve HEAD'i doğrula.
2. Yerel değişiklikleri, devam eden merge/rebase işlemlerini ve uzak dal durumunu kontrol et. Ağ erişimin yoksa uzak dal durumunu doğrulanmadı olarak bildir.
3. Ortak kuralları, HANDOVER, DEVELOPMENT_STATUS, BACKLOG ve ilgili kararları oku. Görev için gerekli kaynak kodu ve testleri incele.
4. Güncel kullanıcı talimatı, görev kapsamı, kabul kriterleri ve izinleri belirle.
5. Çelişki, yanlış dal veya riskli yerel değişiklik varsa üzerine yazma. Güvenli ilerleme yolu belirle.

## 5. Diğer araca devir prosedürü

1. Mevcut görevi güvenli ve açıklanabilir bir kontrol noktasında durdur. Kullanıcı istemedikçe yeni kapsam ekleme.
2. Değişiklikleri gözden geçir, ilgili testleri çalıştır ve gerçek sonuçları kaydet. Çalıştırılmayan testleri ayrıca belirt.
3. `docs/HANDOVER.md`, `docs/DEVELOPMENT_STATUS.md` ve `docs/BACKLOG.md` belgelerini güncelle. Önemli karar varsa DECISIONS ve ilgili mimari belgeleri de güncelle.
4. HANDOVER içinde son araç, tarih, repository/branch, temel commit, tamamlanan işler, devam eden işler, değişen önemli dosyalar, kalan işler, test sonuçları, bilinen hatalar, blokajlar, önerilen sonraki görev, kabul kriterleri ve bekleyen izinler bulunsun. Kendi içeriğini içeren commit hash'ini dosyaya önceden yazmaya çalışma; Git geçmişini ve temel commit'i kullan.
5. Yerel ve uzak durumları ayrı ayrı doğrula. Commit/push gerekiyorsa proje ve kullanıcı yetkilerine uy. Kullanıcı GitHub Desktop üzerinden yapıyorsa hangi branch'te hangi işlemi yapması gerektiğini açıkça söyle. İzin yoksa kendin commit/push yapma. Force push, reset ile veri kaybı, izinsiz merge ve canlı ortam değişiklikleri yapma.
6. Hedef araç aynı yerel klasörü kullanıyorsa ilk aracı durdur; temiz veya açıkça belgelenmiş çalışma durumunu hedef araca aktar. Farklı klon ya da bulut ortamı kullanıyorsa, kaynak kodu ve belgeleri yetkili commit/push ile GitHub'a gönderip hedef tarafta doğru dalı fetch/pull etmeden güncelliği varsayma.
7. `docs/AI_PROMPTS.md` standardına göre hedef araca yapıştırılabilecek tek, proje özelinde güncel devam promptu üret. Promptta gerçek repository adı, doğru dal, doğrulanmış durum, yapılacak sonraki iş ve sınırlar bulunsun. Doğrulanmamış commit, test, uzak durum veya özellik sayısı uydurma.
8. Kullanıcıya devir raporu, eksik senkronizasyon adımı varsa GUI talimatı ve tek parça kopyalanabilir devam promptu ver. Push başarısı doğrulanmadıysa devir tamamlandı deme.

## 6. Oturum kapanışı ve otomatik kayıt

Ortak hafıza yalnız araç değişiminde değil, her anlamlı geliştirme sonunda güncellenir; kullanıcının hatırlatmasını bekleme. Oturum beklenmedik şekilde kesilse bile sonraki araç devam edebilmelidir.

1. Çalışmayı güvenli bir noktada durdur; yarım değişikliği "tamamlandı" diye kaydetme.
2. İlgili testleri çalıştır. Geçen, başarısız, atlanan ve ortam yüzünden çalıştırılamayan kontrolleri ayrı yaz.
3. Proje durum belgesini, backlog'u, devir kaydını ve gerekiyorsa karar kaydı ile teknik belgeleri güncelle. Kaynak kod ile belgelerin tutarlı olduğunu kontrol et.
4. Git durumunu doğrula: aktif dal, commit edilmemiş değişiklikler, yerel ve uzak dal farkı. Yetki varsa ilgili dosyaları commit edip feature dalına push et ve push sonucunu doğrula; yetki yoksa dosyaları listele ve kullanıcıya GitHub Desktop adımlarını ver.
5. GitHub'a gönderilmemiş çalışma varsa bunu raporda açıkça belirt. Bulut veya geçici bir çalışma ortamında gönderilmemiş değişiklik ortam kapanınca kaybolabilir.

## 7. Bağımsız çapraz denetim

Bir aracın işi, diğer araç tarafından bağımsız değerlendirilebilir. Önceki aracın raporunu kanıt sayma; kaynak kodu, testleri ve çalışan uygulamayı kullan.

- Kapsam gerektiğinde: kod kalitesi, mimari, işlevsel doğruluk, güvenlik, performans, kullanıcı deneyimi, görsel kalite, oyun mekanikleri, eğitim içeriği, test kalitesi, geriye dönük uyumluluk.
- Her bulgu için: önem derecesi, kaynak dosya/satır, kanıt (komut çıktısı, ekran görüntüsü, test), etki ve önerilen çözüm.
- Yalnızca farklı bir yaklaşım tercih edildiği için çalışan özelliği yeniden yazma. Kanıtlı sorunları göz ardı etme.
- Doğrulanan, yalnız rapordan gelen ve doğrulanamayan iddiaları ayrı listele.

## 8. Kullanıcının manuel Git adımları

Kullanıcı masaüstü uygulamalarını tercih ediyorsa, terminal komutu vermeden önce işlemin GitHub Desktop ile yapılıp yapılamayacağını değerlendir ve önce grafik arayüz adımlarını ver:

1. **Current Branch** menüsünde doğru dalın seçili olduğunu kontrol et (gerekirse dalı oradan değiştir).
2. **Fetch origin** ile uzak durumu al; üstte **Pull origin** görünürse çek.
3. **Changes** sekmesinde commit edilmemiş değişiklikleri incele; başka bir araca devretmeden önce ya commit et ya da bilinçli olarak bekleyen iş diye kaydet.
4. Commit için özet yaz, **Commit to <dal>** ve ardından **Push origin**.
5. Birleştirme gerekiyorsa **Pull Request** oluştur; `main`e birleştirme ayrı kullanıcı onayıdır.

Diğer araca geçmeden önce kullanıcıya hangi dalda çalışacağını ve hangi senkronizasyon adımının gerektiğini açıkça söyle (ör. "hedef araç yerel klonda çalışıyorsa GitHub Desktop'ta Fetch origin → Pull origin").

## 9. Git ve yayın ilkeleri

- GitHub, paylaşılması onaylı kod ve proje belgelerinin ortak sürüm deposudur; yereldeki kaydedilmemiş çalışma otomatik olarak diğer ortama geçmez.
- Aynı yerel çalışma klasörünü iki araç eş zamanlı değiştirmemelidir.
- Paralel çalışma istenirse ayrı branch ve ayrı worktree/klon kullan; birleşme ve regresyon risklerini yönet.
- Aktif geliştirme dalını dinamik olarak belirle. Eski bir proje dalını bütün projeler için sabitleme.
- Main'e merge/push, canlı deployment, üretim veritabanı ve güvenlik politikası değişiklikleri için geçerli ve açık kullanıcı yetkisi gerekir.
- Geliştirme dalındaki başarılı CI, canlı yayının gerçekleştiğini veya bütün özelliklerin doğru çalıştığını tek başına kanıtlamaz.

## 10. Gizlilik ve doğrulama

Repository belgelerine gerçek kullanıcı/çocuk bilgileri, erişim kodları, API anahtarları, kişisel sohbet geçmişi veya diğer gizli verileri ekleme. Public repository'lerde Git geçmişinin de kamuya açık olabileceğini dikkate al. Hassas testler için sentetik veriler kullan. Yerel araç kullanımının tamamen çevrimdışı veya hizmet sağlayıcıdan izole olduğunu varsayma.

Her raporda kaynak koddan doğrulanan, testte doğrulanan, yalnızca önceki rapordan gelen ve henüz doğrulanamayan bilgileri birbirinden ayır. Yapılmamış işlemi yapılmış gibi bildirme.
