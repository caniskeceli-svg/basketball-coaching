# Backlog

P0 güvenli yayın veya pilot önkoşulu. P1 yüksek ürün, öğrenme veya teknik etki. P2 iyileştirme. Tamamlanmış işlerin geçmişi [Geliştirme Durumu](DEVELOPMENT_STATUS.md) belgesindedir.

## P0 — Güvenli yayın öncesi

- [ ] Aile kodu erişim ve yedek sınırlarını ürün kararına bağla. Eşitlemesi kapalı önizleme ve ayrı sentetik test ortamı kullan. Mevcut aileler için iptal/yenileme, oran sınırı ve veri göçü seçeneğini değerlendir. [Güvenlik ve Gizlilik](SECURITY_AND_PRIVACY.md)
- [ ] Yedek ve paylaşımda profil alanlarının yanında çizim serbest metninde çocuk bilgisi temizliğini doğrula. İşaretçisiz v1 verisini açılış sıfırlamasından koruyan sürüm geçişi ve geri dönüş tasarla. SW güncellemesini eski önbellekle doğrula. Kaynak ve geçmişteki kişisel referans eşleşmeleri için ayrı gizlilik kararı kaydet.
- [ ] Yayın adayında gerçek telefonla Türkçe onboarding, bir ders ve bir maç / senaryo akışına bak. Kurulu PWA'da yatay kullanım, dokunma, ses ve offline denetimi yap. Kritik ders kuralı örneklerini antrenörle doğrula.

## P1 — Önerilen ilk Faz 2C dilimi

- [ ] Seçenek konumu yanlılığını kaldır. Tek doğru seçenekli ders bloklarında aynı konuma bağımlılık, tekrar ve ipucu şişmesini denetle. `src/academy/ui/blocks.tsx`, `src/academy/progress.ts`. Mevcut ders ve blok kayıtlarını koru.
- [ ] FIBA kaynaklarını sürüm ve maddeyle izle. Takım faulü istisnasını ve 2026 temas sınıflandırmasını TR/EN incele. Uzman inceleme kaydı ve yayın kabul ölçütünü tanımla. `src/academy/sources.ts`, ilgili Rising Star ve All-Star üniteleri.
- [ ] Diyalog açıldığında klavye odağını yönet. Sürükleme gerektiren eğitim sorularına dokunma ve klavye alternatifleri sağla. Masaüstü maçta görünüm/duraklatma düğmelerinin erişimini ve mobilde eşik boyutlarını doğrula. `Modal.tsx`, `PlaceQuestion.tsx`, `styles/app.css`.
- [ ] İlk yüklenen uygulama paketi ve içerik için bütçe ölç. Rota, taktik ve akademi veri yüklemesini böl, Workbox kapsamı ve eski önbellekle uyumluluğu doğrula. `App.tsx`, `academy/index.ts`, `plays/index.ts`, `vite.config.ts`.
- [ ] Senaryolarda kullanıcı rolü, ana ve alternatif başarı, hiçbir şey yapmama ve başarısızlık yolları için test genişlet. Sayı, zamanı ve oyuncuyu aynı motor olayıyla ilişkilendir. `src/match/scenario/index.ts`.
- [ ] All-Star temel beceri ve set uygulamasını iyileştir. Pro 105 ve Elite 105 dersi, ayrıca en az 30 yeni özgün taktiği ünite dilimleri halinde yaz, doğrula ve uzman incelemesiyle ilerlet.
- [ ] Film Room, Match Day, kişisel antrenman planı, seviye belirleme ve etkileşimli sözlük. Sahne, beceri, karar ve tekrar referanslarını yeniden kullan. Gerçek maç ve taktik sahnesi kabiliyetlerini uygun etiketle.

## P1 — Eşitleme ve güvenilirlik

- [ ] Aile değişimi/ayrılma sırasında bekleyen eşitleme sonuçlarını izole et, başarısız katılmayı göster, içe aktarma hatalarını geçerli kullanıcı mesajına dönüştür. Sahte RPC, eski veri, canlı değil sentetik iki tarayıcı sekmesi ve kota testlerini ekle.
- [ ] Sunucu yedeği saklama ve geri yükleme semantiğini doğrula. Gereksiz yazmayı azaltmak için JSONB ile sıra bağımsız eşitlik kullan.

## Faz 3 — Game Center

- [ ] Game SDK ile başlat/duraklat/bitir, giriş, zorluk, skor, XP, başarı, kişisel rekor ve görev sözleşmesi.
- [ ] Taktik, beceri ve arcade kategorilerinde 30 oyun. Mevcut oyunları geçir, hoops88 adayının lisans ve entegrasyon kapsamını doğrula, özgün oyunları dokunma ve klavye ile test et.

## Faz 4 — Maç motoru

- [ ] 4'e 4 ve 5'e 5. 4-out 1-in, 5-out ve motion setlerine dayanan senaryolar.
- [ ] Tam saha, iki pota, top değişimi ve temizleme/geçiş. Pres, pres kırma, geri saha/8 saniye ve ikinci dalga.
- [ ] Alan savunması ve alana karşı hücum. Topsuz perdeler, curl/pop, perdeye karşı hedge/drop/show/switch ve koordineli rotasyon.
- [ ] Kutu/stack, güvenlik oyuncusu, sayıdan sonra dip çizgi hareketi. Hücum ribaundu ve geri dönüşü takım kuralıyla ölç.
- [ ] Kural profilleri, takım faulü, son saniye faulü, hücum faulü, adımlama, blok, smaç ve alley-oop.
- [ ] Replay Center ve koç için olay/girdi kaydı. 3'e 3 karşılaştırma akışları, 5'e 5 kare ölçümü ve özgün sanat/ses. Maçtan uygun derse ve tekrar çalışmasına köprü.

## Faz 5–7 ve P2 iyileştirmeler

- [ ] Karakter ve takım seçimi, forma/ayakkabı, kariyer, yerel çok oyunculu ve diğer modlar. [Yol haritası](DEVELOPMENT_ROADMAP.md)
- [ ] Gerçek kimlikler, veli-çocuk, roller, takım/kurum yetkileri, atamalar ve panel. Aile verisi göçü, izin testleri, denetim, yedek ve veri yaşam döngüsü.
- [ ] `plays:sheet` komutunu proje bağımlılık politikasına uygun hale getir. Kullanılan kilitli araç sürümlerini bilinçli bakım işiyle değerlendir.
