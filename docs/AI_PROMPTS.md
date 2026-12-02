# AI_PROMPTS — Claude Code ve Codex geçiş ve görev şablonları

Bu dosya kullanıcının ezberlemesi gereken bir komut listesi değildir; tetikleyici ifadelerin tam listesi [AI_WORKFLOW](AI_WORKFLOW.md) bölüm 3'tedir. Dosya geneldir ve başka projelerde de kullanılabilir; doldurulmuş, projeye özel güncel promptlar projenin devir kaydında tutulur. `AGENTS.md` ve `CLAUDE.md` bu dosyaya ve `docs/AI_WORKFLOW.md` belgesine yönlendirmelidir. Kullanıcı doğal dille istediğini söylediğinde ilgili prosedürü uygula.

## 1. Otomatik prompt üretimi

Kullanıcı “Claude'da devam etmek istiyorum”, “Codex'te devam etmek istiyorum”, “Claude'a geçelim”, “Codex'e geçelim” veya eşdeğer bir ifade kullanırsa:

- Önce AI_WORKFLOW içindeki devir prosedürünü uygula.
- Hedef aracı belirle.
- Aşağıdaki devir promptu şablonunu mevcut repository'ye, doğrulanmış Git durumuna ve gerçek geliştirme görevine göre doldur.
- Kullanıcıya tek parça, doğrudan hedef araca yapıştırılabilir prompt ver. Kullanıcıdan eski sohbetleri bulmasını veya birden çok şablonu birleştirmesini isteme.
- Repository'ye erişemiyorsan bu sınırı belirt; kullanıcının sağladığı bağlamla promptu oluştur ve doğrulanmamış bilgileri hedef araca doğrulama görevi olarak ver.
- Gizli bilgileri, erişim tokenlarını, gerçek çocuk verilerini veya özel kullanıcı kayıtlarını prompta koyma.
- Kullanıcı yalnızca devir istediğinde yeni faza başlama, canlı yayın veya izinsiz commit/push talimatı ekleme.

## 2. Hedef araca özel devam promptu — ana şablon

Köşeli parantezli alanlar şablondur. Kullanıcıya verilen son promptta her alanı **o anki doğrulanmış bilgiyle** doldur; doğrulanamayan alanı "doğrula" görevi olarak yaz, uydurma. Bütün proje geçmişini kopyalama: kalıcı belgelere bağlantı ver, ama sıradaki görevin ayrıntılarını ve kabul ölçütlerini eksiksiz yaz.

Zorunlu alanlar: proje adı · hedef araç ve onun talimat dosyası · repository · doğru dal · doğrulanmış devir commit'i ve uzak dal durumu · mevcut faz · son tamamlanan görev · son oturumdaki değişiklikler · devam eden işler · tamamlanmamış işler · bilinen hatalar · teknik riskler · gerçek test sonuçları (çalıştırılmayanlar dahil) · okunacak ortak belgeler · sıradaki görev · kabul ölçütleri · korunacak özellikler ve veriler · yetkili Git işlemleri · ayrıca onay gerektiren işlemler.

```text
[Proje adı] projesini [önceki araç] ile geliştiriyordum; şimdi [hedef araç] ile kaldığımız yerden devam edeceğiz.

## Kaynak ve Git
- Repository: [sahip/ad]
- Dal: [dal] (main canlı sürümdür; main'e dokunma)
- Devir commit'i: [kısa hash ve başlık] — uzak dalda doğrulandı mı: [evet/hayır, nasıl]
- Çalışma ortamı: [yerel klon / bulut]; senkronizasyon: [ör. "önce dalı fetch/pull et"]

## Önce oku
[Hedef aracın talimat dosyası], PROJECT_RULES.md, docs/AI_WORKFLOW.md, docs/AI_PROMPTS.md, docs/HANDOVER.md, docs/DEVELOPMENT_STATUS.md, docs/BACKLOG.md, docs/DECISIONS.md ve görevle ilgili teknik belgeler: [liste].

## Durum
- Faz: [faz ve durumu]
- Son tamamlanan görev: [özet]
- Son oturumda değişenler: [dosya/alan özeti]
- Devam eden / tamamlanmamış işler: [liste veya "yok"]
- Bilinen hatalar ve teknik riskler: [en önemlileri; ayrıntı BACKLOG'da]
- Gerçek test sonuçları: [komut → sonuç; çalıştırılamayanlar ve nedeni]
- Yalnız önceki rapordan gelen, henüz doğrulanmamış bilgiler: [liste]

## Sıradaki görev
[Görev tanımı veya "kullanıcı yeni görev verecek; durum raporu verip bekle"]

Kabul ölçütleri:
1. [ölçülebilir ölçüt]
2. [...]

Korunacaklar: [mevcut özellikler, kimlikler, kullanıcı verisi, uyumluluk]

## Yetkiler
- Yetkili: [ör. feature dalına commit ve push]
- Ayrıca onay gerektirir: [ör. main'e merge/push, canlı yayın, üretim veritabanı/şema, toplu veri silme, yeni büyük faz]

## Çalışma ilkeleri
- Git durumunu, dalı ve uzak farkı doğrula; commit edilmemiş değişikliklerin üzerine yazma, force push yapma.
- Ortak proje kurallarını ve HANDOVER.md'yi oku; önceki geliştirmeleri koru, tamamlanmış işi gereksiz yere tekrar yapma.
- Önceki aracın iddialarını kaynak kod ve testlerle doğrula; gerektiğinde sorgula.
- Mevcut fazdan devam et; ürün kalitesinden ödün verme.
- Testleri ve ortak belgeleri güncelle; gerçek sonuçları Türkçe raporla.
- Bir sonraki araç değişiminde aynı protokolü (docs/AI_WORKFLOW.md) uygula.
```

## 3. Claude'a geçmek

Kullanıcı “Claude'da devam etmek istiyorum” dediğinde mevcut araçtan Claude Code'a devir yap. Ana şablonda hedef araç Claude Code, araç talimat dosyası `CLAUDE.md` olsun. Claude Code farklı bir bulut ortamında çalışıyorsa yereldeki değişikliklerin GitHub'a gönderilmesi ve doğru uzak dalın alınması gerektiğini belirt. Hedef araca ait talimatları yeniden kurma; mevcut olanları oku ve kullan.

## 4. Codex'e geçmek

Kullanıcı “Codex'te devam etmek istiyorum” dediğinde mevcut araçtan Codex'e devir yap. Ana şablonda hedef araç Codex, araç talimat dosyası `AGENTS.md` olsun. Codex yerel klasörde çalışıyorsa, GitHub Desktop'ta doğru dal ve güncel dosyalar doğrulanmalıdır. Aynı klasörde başka araç çalışıyorsa önce o çalışmayı durdur.

## 5. İlk entegrasyon — yeni bir proje

```text
Bu projede Claude Code ve Codex'i dönüşümlü kullanacağım. Mevcut AGENTS.md, CLAUDE.md ve proje belgelerini incele. Geçerli kuralları koruyarak ortak PROJECT_RULES.md yapısını kur; docs/AI_WORKFLOW.md ve docs/AI_PROMPTS.md dosyalarını ekle veya eşdeğer belgelerle bütünleştir. Her iki araç talimat dosyasında bu ortak belgeleri okuma zorunluluğu ve kısa doğal dil tetikleyicileri yer alsın. Kullanıcı bir araca geçmek istediğinde devir prosedürünü uygula ve güncel projeye özel kopyalanabilir devam promptu üret. HANDOVER, DEVELOPMENT_STATUS, BACKLOG ve DECISIONS belgelerini ortak hafıza olarak kullan. Bu görevde uygulama işlevlerini değiştirme, gizli veri ekleme, izinsiz commit/push/merge veya canlı yayın yapma. Yapılan düzenlemeleri raporla.
```

## 6. Kaldığımız yerden devam et

```text
Ortak proje talimatlarını ve HANDOVER.md dosyasını oku. Repository, branch, yerel/uzak durum ve son değişiklikleri doğrula. Açık sorunları, testleri ve mevcut görev sınırını incele. Önceki geliştirme aracının tamamlanmamış, yetkili görevi varsa kaldığı yerden devam et. Yeni büyük faz veya canlı yayın için kendiliğinden yetki varsayma. Geliştirme sonunda ortak proje hafızasını güncelle ve doğrulanmış sonuçları raporla.
```

## 7. Bağımsız inceleme

```text
Önceki geliştirme aracının son değişikliklerini bağımsız incele. Doğru branch ve commit aralığını doğrula. Kod kalitesi, işlevsellik, test kapsamı, güvenlik, performans, kullanıcı deneyimi ve ürün gereksinimleri açısından değerlendir. Mümkünse testleri çalıştır ve uygulamayı kullan. Bulguları önem derecesi, kaynak dosya, kanıt, etki ve önerilen çözüm ile raporla. Doğrulanmamış iddiaları ayır. Kullanıcı düzeltme istemediyse inceleme sırasında fonksiyonel değişiklik yapma.
```

## 8. Güncel durum

```text
Git durumunu, ortak proje belgelerini ve ilgili kaynak/test sonuçlarını kontrol ederek güncel proje durumunu bildir. Tamamlanan, devam eden, bloke olan ve sonraki işleri ayır. Gerçekleşen sayıları hedeflerden ayır. Canlı sürüm ile geliştirme dalını karıştırma. Test, CI ve deployment durumunu yalnızca doğrulayabildiğin ölçüde bildir. Sonraki önerilen görevi belirt.
```

## 9. Canlı yayın hazırlığı

```text
Mevcut geliştirme dalını canlı yayın açısından değerlendir. Main ve geliştirme dalı arasındaki değişiklikleri, geriye dönük uyumluluğu, veri güvenliğini, build ve testleri, deployment yapılandırmasını ve geri dönüş planını incele. Gerekli kontrolleri çalıştır. Üretim verilerine erişmeden sentetik verilerle doğrula. Yayına hazır olup olmadığını ve riskleri raporla. Ayrıca açık onay verilmedikçe main'e merge/push yapma, deployment başlatma ve canlı veritabanına müdahale etme.
```

## 10. Çalışmayı kaydet

```text
Çalışmayı güvenli bir noktada durdur. Testleri çalıştır, sonuçları kaydet. Durum, backlog, devir kaydı ve gerekiyorsa karar/teknik belgeleri güncelle. Git durumunu doğrula; yetkin varsa feature dalına commit ve push et, push'u doğrula; yoksa bekleyen dosyaları ve GitHub Desktop adımlarını bildir. Sonraki oturum için kopyalanabilir devam promptunu (hedef araç belli değilse genel) üret. Gönderilmemiş çalışma varsa açıkça söyle.
```

## 11. Kullanıcıya verilecek geçiş çıktısı

Devir sonucunda kısa durum özeti, Git senkronizasyonu için gerekiyorsa GitHub Desktop adımları ve tek bir doldurulmuş hedef araç promptu sun. Kullanıcıya bu şablonları ezberletme. Prompt, mevcut projenin gerçek görev ve kabul kriterlerini taşımalıdır; bütün projeler için sabit branch, dosya sayısı, faz veya test sonucu kullanma.
