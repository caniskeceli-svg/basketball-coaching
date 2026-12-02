# AI_PROMPTS — Claude Code ve Codex geçiş ve görev şablonları

Bu dosya kullanıcının ezberlemesi gereken bir komut listesi değildir. `AGENTS.md` ve `CLAUDE.md` bu dosyaya ve `docs/AI_WORKFLOW.md` belgesine yönlendirmelidir. Kullanıcı doğal dille istediğini söylediğinde ilgili prosedürü uygula.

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

Aşağıdaki köşeli parantezli alanlar şablondur; kullanıcıya verilen son promptta gerçek ve doğrulanmış bilgilerle doldur veya bilinmiyorsa açıkça doğrulama isteği yaz.

```text
Bu projeyi [önceki araç] ile geliştiriyordum. Şimdi [hedef araç] ile kaldığımız yerden devam edeceğiz.

Repository: [doğrulanmış repository adı veya kontrol talimatı]
Çalışma ortamı: [yerel klasör / ayrı klon / bulut, doğrulanmışsa]
Aktif geliştirme dalı: [doğrulanmış dal veya doğrulama talimatı]
Devir kontrol noktası: [doğrulanmış commit veya henüz doğrulanamadığı bilgisi]
Senkronizasyon durumu: [yerel/uzak durum; eksik adımlar]

Öncelikle kendi araç talimatını ([AGENTS.md veya CLAUDE.md]), PROJECT_RULES.md, docs/AI_WORKFLOW.md, docs/AI_PROMPTS.md, docs/HANDOVER.md, docs/DEVELOPMENT_STATUS.md, docs/BACKLOG.md ve ilgili karar/mimari belgelerini oku. Farklı dosya yolları kullanılmışsa eşdeğerlerini bul.

Git durumunu, doğru dalı ve son değişiklikleri doğrula. Başka bir klon veya bulut ortamındaysan doğru uzak dalın güncel halini al. Yerel değişikliklerin üzerine yazma. Önceki raporu doğrudan doğrulanmış kabul etme.

Güncel geliştirme fazı: [faz]
Tamamlandığı doğrulanan işler: [özet]
Önceki rapordan gelen veya henüz doğrulanamayan bilgiler: [özet]
Gerçek test sonuçları ve eksikleri: [özet]
Açık sorunlar ve riskler: [özet]

Şimdi yapılacak iş: [mevcut yetkili görev veya kullanıcıdan yeni görev alınması]
Kabul kriterleri: [somut kriterler]
Kapsam dışı işler ve bekleyen izinler: [sınırlar]

Ürün kalitesi, güvenlik, araştırma, kullanıcı deneyimi ve kapsamlı testler önceliklidir. Çalışan özellikleri ve kullanıcı verilerini koru. Gereksiz yeniden yazımdan kaçın ancak kanıtlı sorunları göz ardı etme. Ana proje kurallarını uygula.

Geliştirme bitiminde ortak proje belgelerini ve HANDOVER.md dosyasını güncelle; gerçek test sonuçlarını ve bilinen eksikleri Türkçe raporla. Git ve canlı yayın işlemlerini yalnızca geçerli kullanıcı yetkisine göre yap. Main'e merge/push ve üretim ortamına müdahale ayrıca onay gerektirir.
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

## 10. Kullanıcıya verilecek geçiş çıktısı

Devir sonucunda kısa durum özeti, Git senkronizasyonu için gerekiyorsa GitHub Desktop adımları ve tek bir doldurulmuş hedef araç promptu sun. Kullanıcıya bu şablonları ezberletme. Prompt, mevcut projenin gerçek görev ve kabul kriterlerini taşımalıdır; bütün projeler için sabit branch, dosya sayısı, faz veya test sonucu kullanma.
