# AI_WORKFLOW — Claude Code ve Codex ortak çalışma protokolü

## 1. Amaç ve kapsam

Bu belge, aynı Git repository üzerinde Claude Code, Codex ve gerektiğinde diğer geliştirme araçlarıyla dönüşümlü çalışmak için kullanılır. Sohbet geçmişi zorunlu bir bağımlılık değildir. Kaynak kod, Git geçmişi ve repository içindeki güncel proje belgeleri ortak hafızadır.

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

## 3. Kısa kullanıcı ifadeleri

Aşağıdaki ifadeleri ve anlamca eşdeğerlerini bir işlem talebi olarak yorumla. Kullanıcı ezberlenmiş komut veya tam cümle yazmak zorunda değildir.

| Kullanıcı isteği | İşlem |
|---|---|
| Claude'da devam etmek istiyorum / Claude'a geçelim | Mevcut işi Claude Code'a devretmeye hazırla ve Claude'a yapıştırılacak güncel promptu üret. |
| Codex'te devam etmek istiyorum / Codex'e geçelim | Mevcut işi Codex'e devretmeye hazırla ve Codex'e yapıştırılacak güncel promptu üret. |
| Diğer araca devret | Hedef araç bağlamdan belliyse devri hazırla; değilse hedefi sor. |
| Kaldığımız yerden devam et | Git durumunu ve ortak belgeleri doğrula; yetkili mevcut görevi sürdür. |
| Claude'un/Codex'in yaptığı işi denetle | Son değişiklikleri bağımsız incele; önceki araçtan gelen raporu kanıt sayma. |
| Güncel proje durumunu göster | Gerçekleşen, devam eden, bekleyen ve bloke olan işleri doğrulanmış bilgilerle raporla. |
| Canlıya almaya hazırla | Yayın öncesi kontrolleri yap ve yayın planını sun; ayrıca yetki verilmedikçe main'e merge/push veya deployment yapma. |

Bir devir talebi, sonraki geliştirme fazına başlama veya canlı yayın yetkisi değildir. Kullanıcının son talimatında verilen yetkileri koru, genişletme.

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

## 6. Git ve yayın ilkeleri

- GitHub, paylaşılması onaylı kod ve proje belgelerinin ortak sürüm deposudur; yereldeki kaydedilmemiş çalışma otomatik olarak diğer ortama geçmez.
- Aynı yerel çalışma klasörünü iki araç eş zamanlı değiştirmemelidir.
- Paralel çalışma istenirse ayrı branch ve ayrı worktree/klon kullan; birleşme ve regresyon risklerini yönet.
- Aktif geliştirme dalını dinamik olarak belirle. Eski bir proje dalını bütün projeler için sabitleme.
- Main'e merge/push, canlı deployment, üretim veritabanı ve güvenlik politikası değişiklikleri için geçerli ve açık kullanıcı yetkisi gerekir.
- Geliştirme dalındaki başarılı CI, canlı yayının gerçekleştiğini veya bütün özelliklerin doğru çalıştığını tek başına kanıtlamaz.

## 7. Gizlilik ve doğrulama

Repository belgelerine gerçek kullanıcı/çocuk bilgileri, erişim kodları, API anahtarları, kişisel sohbet geçmişi veya diğer gizli verileri ekleme. Public repository'lerde Git geçmişinin de kamuya açık olabileceğini dikkate al. Hassas testler için sentetik veriler kullan. Yerel araç kullanımının tamamen çevrimdışı veya hizmet sağlayıcıdan izole olduğunu varsayma.

Her raporda kaynak koddan doğrulanan, testte doğrulanan, yalnızca önceki rapordan gelen ve henüz doğrulanamayan bilgileri birbirinden ayır. Yapılmamış işlemi yapılmış gibi bildirme.
