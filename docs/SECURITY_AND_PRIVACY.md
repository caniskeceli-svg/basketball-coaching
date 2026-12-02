# Güvenlik ve Gizlilik

## Yayın kapısı

Canlı yayın kararı **NO-GO**. Aile kodu hâlâ uzun ömürlü bir taşıyıcı sır. Kodu bilen cihaz aynı ailenin kayıtlarını ve sunucu yedeklerini kullanabilir. Depodaki RPC’lerde kodu iptal etme, yenileme, aile üyesi bazında yetki ve sunucu oran sınırlaması eksik. Aile istemcisi düzeltmeleri bu kapıyı kapatmaz.

- Depodaki SQL aile ve yedek tablolarına RLS açar, doğrudan istemci yetkilerini kaldırır ve sınırlı `security definer` RPC’leri `anon` rolüne açar. Sürüm ve yazma boyutu kontrolü vardır. Bu tespit depo SQL’ine dayanır.
- Üretim paketindeki tarayıcı anahtarı, yayınlanabilir Supabase anahtarıdır. Sunucu anahtarlarını tarayıcı paketine ve Git’e koyma. Test ve önizlemede iki yapılandırma değeri boş bırakılır. Canlı kayıtlar ve politikalar bu fazın doğrulama ortamı dışında kaldı.
- React metni kaçışlayarak işler ve paylaşım bağlantısından okunan taktiğe Zod şeması uygulanır. Kaynak kontrolü ve sentetik regresyon testleri bu incelemenin kapsamıdır.

## Yerel veri, yedek ve paylaşım

- Başlangıç, v2 ve geçerli günlük yedekleri okuyup işaretçisiz v1’i koruyarak taşır. Bozuk kaydın ham kopyası korunamazsa onarım yazmaz. Kasıtlı sıfırlama kullanıcı onayı ve emniyet yedeğiyle çalışır. `2026-11-30` uyumluluk işaretçisi önceki uygulamanın açılış silmesini engeller ve yerel verinin parçası değildir.
- Kişisel kurtarma yedeği, tüm kaydedilmiş profilleri, ayarları, cevap/ilerleme/skor kayıtlarını ve özel taktik metinlerini taşır. Dosya şifrelenmemiş kişisel veri içerir. Aile erişim kodu, tarayıcı dili, ses tercihi ve kaydedilmemiş çizim taslağı ayrı cihaz verileridir. Uygulama önizleme ve onaydan sonra dosyayı okur, mevcut kayıtlarla birleştirir ve önce emniyet kopyası alır. 20 MiB sınırı ve sürüm/alan doğrulaması vardır.
- Taktik dosyası ve kişisel taktik bağlantısı geometri, numaralar ve genel başlıkla oluşturulur. Özel başlık, açıklama, adım notu, rol metni, profil kimliği, adı ve forma verisi çıkarılır. Yayın alıcısı geometriden kendi bağlamını çıkarabilir. Bağlantıyı alan kişi başkasına iletebilir. Uygulama bağlantı erişimini geri çağıramaz. Önceden üretilmiş bağlantı ve kopyalar için de bu sınır geçerlidir.
- Güncel testlerdeki eski kişisel isim örnekleri sentetik adlarla değiştirildi. Aynı referanslar eski Git nesneleri, klonlar, fork’lar ve yayımlanmış test çıktılarında kalabilir. Depo sahibi önce görünürlüğü ve geçmiş dağıtımı değerlendirmelidir. Geçmişin yeniden yazılması, uzak kopyalara ilişkin işlem ve force push ayrı onay gerektirir.

## Eşitleme ve veri saklama

- Katılma, geçerli uzak aile ve başarıyla biten işlem gerektirir. Önceki bağlantı başarısız katılımda korunur. Ayrılma ve aile değişiminde istemci bekleyen isteği iptal eder ve geç gelen cevabın yanlış aileye uygulanmasını engeller. İptal, sunucunun daha önce kabul ettiği yazıyı geri alamaz. Kullanıcı zaten bağlıysa eşitleme sürer. Yeni cihazın bağlantı oluşturması için açık seçim gerekir.
- İstemci anlamsal JSONB eşitliğiyle değişmemiş kayıt için yeniden yazmaz. İki tarayıcı sekmesindeki ortak `localStorage` kayıtları son durumu okumaya ve depolama olayına dayanır. Eşzamanlı oku–değiştir–yaz atomik değildir. Aygıttaki depolama kotası aşılırsa arayüz yazma hatasını bildirir.
- Sunucu yedeklerindeki 30 günlük temizleme aynı ailenin yeni yazısıyla tetiklenir. Etkin olmayan aileler için takvim tabanlı silme ve kesin saklama doğrulanmadı. Uzak yedek geri yüklemesi yerel birleştirmeden geçer. Bütün alanlar için kesin bir zamana dönme sözü verilmez.
- Maç ve ses tercihi lokaldir. Harici film, kural ve öğrenme bağlantıları açıldığında dış hizmet devreye girer.

## Ayrı aile erişim kararı ve geçiş planı

1. Ayrı test projesinde yalnız sentetik eski aile/yedek verisi oluştur. Aileyi kalıcı kimlikle tanıyan üyelik ve cihaz oturumu modelini doğrula. Veli hesabı ve aile sahipliği kullanıcı tarafından doğrulanır. Paylaşılan eski kod, sahiplik kararı vermek için tek başına yeterli kanıt değildir.
2. Yeni daveti rastgele ve kısa ömürlü üret. Sunucuda kodun özeti, süre, kullanım ve iptal durumu saklansın. Aile/cihaz yetkileri ve her okuma, yazma, yedek işlemi sunucuda doğrulansın. Kod iptali, oturum düşürme ve davet yenileme çalışma biçimleri aile sahibine gösterilsin. Davet/katılım için sunucu tarafında oran sınırı, boyut sınırı ve hassas alanı ayıklayan kayıt tutma uygula.
3. Eski aile için isteğe bağlı ve onaylı geçiş akışı tanımla. Önce son yedeği ve kayıt sayısını doğrula. Geçiş sırasında yeni kayıtların çakışmaması için sunucuda bir aileye tek yazma yetkisi ver. Sürüm/üyelik değişikliği ile her yeni yazıyı aynı işlemde denetle. Güncelleme sonrası ayrılan cihaz ve eski kod yazamamalı. Aile kaydı, eski oturumu kilitlemeden önce yetkili cihazda doğrulanmalı.
4. Staging’de iki aile arası izolasyonu, eski/yenilenmiş/iptal edilmiş kodları, hız sınırını, aynı anda katılma ve yazmayı, sürmekte olan istek ile üyelik iptalinin sırasını, yedek geri yüklemeyi, etkin ve pasif ailelerde saklamayı test et. Takvim tabanlı temizleme ve silme politikasını, kullanıcıya bildirilecek süre ve yedek kapsamıyla karara bağla.
5. Pilot geçişini ayrı onayla küçük bir grupla yürüt. Hata halinde geçişi durdur ve doğrulanmış yedeğe dön. Geçişi tamamlayan ailede iptal edilmiş kodları yeniden etkinleştirme. Canlı değişiklik ve gerçek aile verisi kullanımı ayrı yetki gerektirir.

[Veri mimarisi](DATABASE_ARCHITECTURE.md) uzun vadeli hesap ve kurum modeli, [Faz 2B.1 teslimi](RELEASE_PHASE_2B_1.md) yerel testler ve yayın kapısı, [backlog](BACKLOG.md) açık iş sırası için kullanılır.
