# Güvenlik ve Gizlilik

## Bugünkü veri sınırları

- Profiller, çizimler, skorlar, öğrenme ilerlemesi ve cevaplar cihazda saklanır. Aile eşitlemesi isteğe bağlıdır. Kod, aynı aile verisine okuma, yazma ve sunucu yedek erişimi verir. Üretilen kod 32 sembolden 12 bağımsız seçimdir, yaklaşık 60 bit. Kimlik doğrulama, iptal, yenileme ve ayrı roller kodda bulunmuyor.
- Depodaki SQL, aile ve yedek tablolarına RLS açar ve doğrudan istemci yetkilerini kaldırır. Sınırlı `security definer` RPC'leri `anon` rolüne açılır. Sürüm denetimi ve yazma boyutu sınırı vardır. Bu doğrulama depodaki SQL'e dayanır. Canlı kural ve kayıtlar incelenmedi.
- Üretim yapılandırmasındaki tarayıcı anahtarı yayınlanabilir türdedir. Sunucu yetkili anahtarları Git'e ve istemciye eklenmez. Aile kodu, tanımlayıcı kişisel veri ve diğer gerçek erişim bilgileri hiçbir belgelendirme ya da test girdisine taşınmaz.
- React metni kaçışlayarak işler ve paylaşım bağlantısında çözülen taktik yeniden şemadan geçer. Uygulama kaynak taramasında `dangerouslySetInnerHTML`, `eval` ve `document.write` kullanımı görülmedi. Bu kontrol kapsamlı XSS veya penetrasyon testi kapsamı vermez.
- Maç simülasyonu ve ses tercihi lokaldir. Film ve öğrenme akışlarındaki dış bağlantılar açıldığında ağ ve üçüncü taraf hizmet gerekir.

## Devir incelemesinde açık kalanlar

| Önem | Kaynak ve etki | Önerilen işlem |
|---|---|---|
| P0 | `src/sync/client.ts`, `supabase/schema.sql` ve `supabase/002_backups.sql`: aile bağlantısını bilen kişi aile verisi ve yedeklerini kullanabilir. Bağlantıyı iptal etmek veya kişiye/role göre yetkiyi sınırlamak için mevcut akış yok. | Aktif eşitlemeyle geniş yayın veya pilot öncesi erişim sınırı, iptal/yenileme, loglardan sır çıkarma, oran sınırlama ve hakların sentetik test ortamında doğrulanması. Faz 6–7'de kimlik ve sunucu tarafında rol/kurum izolasyonu. |
| P0 | `src/state/store.ts`, `src/share/link.ts`: dışa aktarım profil adı ve forma alanlarını çıkarır fakat çizimleri serbest metinleriyle taşır. Paylaşım temizliği aktif profil adıyla sınırlı. Kullanıcı metnindeki diğer çocuk bilgileri dosya/linkte kalabilir. | Yayın öncesi serbest metinli çizim, çoklu profil ve forma için sentetik test, dışa aktarım önizlemesi ve veri minimizasyonu. |
| P1 | `src/sync/client.ts`: devam eden eşitleme eski aileyi yakalar. Aile değişikliği/ayrılma sonrası tamamlanan istek yeni yerel durumu bozabilir. Başarısız eşitleme durum olarak tutulduğundan katılım ekranı sonucu kesin başarı gibi yorumlayabilir. | Bekleyen isteği iptal et veya nesil belirteciyle sınırla. Geçerli aileyi her sonuç uygulamasında doğrula ve başarısızlığı kullanıcıya göster. Yerel sahte RPC ile durum geçişlerini test et. |
| P0 | `src/main.tsx`, `src/state/store.ts`: açılış sıfırlaması her iki dalda mevcut ve göçten önce çalışıyor. İşaretçisi olmayan, yalnızca v1 verili sentetik cihazda doğrudan göç mümkünken açılış sırası veriyi boşalttı. Yedekler de sıfırlamadan etkilenebilir. | Yayından önce önceki cihaz verisi ve geri dönüş için güvenli geçiş tasarla. Mevcut işaretçi ve zaman sınırına ilişkin değişiklik için kullanıcı yetkisi al. |
| P1 | `src/state/store.ts`, `src/screens/Settings.tsx`: `localStorage` üzerinde sekmeler arası oku–değiştir–yaz atomik değildir. İçe aktarmada sentetik `null` JSON girdisi kullanıcı hata sonucu yerine istisna üretti. | Çok sekme ve kota testi, dosya yapısı doğrulaması ve anlaşılır hata mesajı. |
| P1 | `supabase/002_backups.sql`: 30 günden eski yedekleri aynı aileye yeni yazı geldiğinde tetikleyici temizler. Etkin olmayan aile için takvim tabanlı temizleme görülmedi. `src/sync/merge.ts` skor, cevap ve ilerleme birleştirmesi nedeniyle sunucu yedeğine dönüş her alan için kesin zamanda geri alma sözü veremez. | Saklama süresi ve geri yükleme semantiğini kullanıcıya doğru belirt. Yaşam döngüsü, geri dönüş ve veri silmeyi ayrı onaylı altyapı işi olarak doğrula. |
| P2 | `src/sync/merge.ts`: `sameRemote` JSON dizgisi kıyaslıyor. JSONB nesne anahtarı sırasını korumadığı için eşit verinin değişmiş sayılması ve gereksiz RPC/yedek işlemi oluşması mümkün. | Şema ile normalleştirilmiş karşılaştırma ve sırası değişmiş sentetik yanıt testi. [PostgreSQL JSONB davranışı](https://www.postgresql.org/docs/current/datatype-json.html) |

## Yayın ve pilot

İnceleme ve önizlemeyi eşitleme kapalı, sentetik veriyle yap. Rol ve kurum bazında kullanım öncesi erişim modeli, veri göçü, veli onayı, saklama, denetim, silme, yedek ve geri dönüş tasarlanıp test edilir. Çocuklarla pilotta amaç ve veri alanları en aza indirilir, hedef pazarlardaki çocuk gizliliği yükümlülükleri uzmanla değerlendirilir. [Veri mimarisi](DATABASE_ARCHITECTURE.md) hedef modeli, [backlog](BACKLOG.md) uygulama sırasını tutar.

Bağımlılık kontrollerinin tarihi ve kapsamı [Geliştirme Durumu](DEVELOPMENT_STATUS.md) belgesindedir.
