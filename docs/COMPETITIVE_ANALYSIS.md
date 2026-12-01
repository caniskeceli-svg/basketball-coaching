# Rakip ve Açık Kaynak Araştırması

İnceleme tarihi: 2026-12-01. Kaynak sütunu, bilginin nereden geldiğini gösterir.
**"Doğrulandı"** = bu oturumda kaynağa bakıldı (mağaza sayfası, depo). **"Genel bilgi"** = bilinen ürün özelliği, bu oturumda kaynağı açılmadı; karar vermeden önce kontrol edilmeli.
Mağaza sayfaları geliştiricinin kendi tanıtımıdır; etkinlik iddiaları bağımsız olarak doğrulanmamıştır.

## Eğitim ve koçluk uygulamaları

| Ürün | Kaynak | Hedef | Öne çıkan (kaynağa göre) | Bize alınabilecek | Öncelik |
|---|---|---|---|---|---|
| HooperIQ | [App Store](https://apps.apple.com/app/id1662110984) — doğrulandı | Oyuncular | Maç görüntüsünü durdur → tahmin et → tepki ver quizleri; XP, seri (streak), açılabilir eşya; oyuncu arketipi | Animasyonu karar anında durdurup soru sorma (bizde "Karar" adımı var → animasyon içinde durma ekle); seri ve günlük görev | Yüksek |
| Ballogy | [App Store](https://apps.apple.com/app/id1276974145) — doğrulandı | Oyuncu, koç | Beceri değerlendirmesi, AI ipuçları, antrenman planlayıcı, Apple Health | Fiziksel antrenman kütüphanesi + "kendi beyanı / veli onayı / koç onayı" ayrımı | Orta (Faz 6) |
| HomeCourt | [App Store](https://apps.apple.com/app/id1258520424) — doğrulandı | Oyuncu, takım | Kamerayla şut takibi, AR çeviklik oyunları, takım ve görünür ilerleme | Kamera analizi için mimaride yer bırak (Faz 7+); takım içi görünür ilerleme | Düşük (şimdilik) |
| Elite Hoops | [App Store](https://apps.apple.com/app/id6443711183) — doğrulandı | Koç | Kare kare animasyonlu oyun tasarımı, etiketleme, beyaz tahta, video kaydı | Editörümüze kare zamanlaması ve etiketler; koçun oyunu "görev" olarak ataması | Yüksek (Faz 6) |
| The Hoops Geek | [Web](https://app.thehoopsgeek.com), [App Store](https://apps.apple.com/app/id6477780680) — doğrulandı | Koç | Çizilen oyun otomatik animasyon, sürükle-bırak, oyuncu değişikliği yöneticisi, antrenman planlayıcı, hesapsız link ile paylaşım | Bizde link paylaşımı var; oyuncu dakika/rotasyon yöneticisi ve antrenman planı eklenebilir | Orta |
| Jr. NBA | Genel bilgi (bu oturumda doğrulanamadı) | 6–14 yaş | Yaşa göre müfredat, koç eğitimi | Yaş grubuna göre akademi seviyeleri; mini basketbol kuralları | Yüksek (Faz 2) |
| MOJO Sports | Genel bilgi (arama sonuç vermedi) | Çocuk takımları, veliler | Takım yönetimi, veli iletişimi, kısa antrenman içerikleri | Veli paneli, haftalık özet | Orta (Faz 6) |
| Duolingo | Genel bilgi | Herkes | Seri, XP, lig, kısa dersler, uyarlanabilir tekrar | Progression Engine, seri, adaptif tekrar (zorlanılan konular zaten raporda) | Yüksek (Faz 2) |

## Oyunlar

| Ürün | Kaynak | Öne çıkan | Bize alınabilecek |
|---|---|---|---|
| Hoop Land | [Steam](https://store.steampowered.com/app/2453660/Hoop_Land/) — doğrulandı | 2D retro basketbol, 3D pota/top fiziği, kariyer (lise sonrası genç oyuncu), franchise, ankle breaker, spin, step back, alley-oop, chase-down blok | Retro piksel görünüm (Renderer B), kariyer yolu, özel hareketler (Faz 4–5). Kod/görsel kullanılmaz. |
| NBA Jam / NBA Street | Genel bilgi | Abartılı arcade, "on fire" seri, özel hareketler | Street Mode'da seri/güç mekaniği; gerçek takım/oyuncu adları ve görselleri kullanılmaz |
| NBA 2K (MyPlayer/MyCareer) | Genel bilgi | Karakter yaratma, öznitelikler, kariyer | MyPlayer öznitelikleri derslerle bağlanır; para karşılığı avantaj yok (çocuk kuralı) |

## Açık kaynak basketbol oyunları

| Depo | Lisans | Ne var | Karar |
|---|---|---|---|
| [CarlosSardo/hoops88](https://github.com/CarlosSardo/hoops88) | MIT, `LICENSE` dosyası var (© 2026 Carlos Sardo ve Eduardo Sardo) | Tek dosya vanilla JS (1115 satır), CRT/neon arcade, basılı tut-bırak şut çubuğu, duvardan sektirme "Super Shot", kombo, 2 kişilik yerel 1v1, Web Audio | Arcade oyunları (Faz 3) için doğrudan entegrasyon adayı. Görsel dosyası yok (kodla çiziliyor). |
| [lonski67/hoops](https://github.com/lonski67/hoops) | README sonunda "MIT" yazıyor; ayrı `LICENSE` dosyası ve telif sahibi adı yok | Phaser 3 (CDN'den), 480×270 piksel, 3v3 yarım saha, adam adama + yardım savunması, pas arası, faul, şut saati, check-ball, sanal joystick, kodla üretilen piksel sprite'lar, Web Audio | **Referans alındı (kullanıcı onayıyla).** Bu fazda kodu kopyalanmadı; şu fikirler kendi motorumuza uyarlandı ve kodda atıfla belirtildi: şut hazırlığında savunmacının yaklaşması (closeout), basılı tut-bırak şut gücü ve "ideal bölge" bonusu, check-ball kuralı, solda joystick + sağda şut/pas/çal düğmeleri, kodla üretilen piksel sprite yaklaşımı. **Görsel uyarısı:** `assets/backgrounds/*.png` (Paris, Tokyo vb.) ve NBA/WNBA takım adları kullanılmaz; kaynağı belirsiz. Phaser'ı CDN'den yüklemesi çevrimdışı PWA ile uyumsuz. |
| [cxong/Dunkman](https://github.com/cxong/Dunkman) | MIT | Smaç mini oyunu | Zaten "Smaç Uçuşu" olarak uyarlandı (THIRD_PARTY_NOTICES.md) |
| [douvy/hooping](https://github.com/douvy/hooping) | MIT | Şut fiziği | Zaten `hoopPhysics.ts` olarak kullanılıyor |

Lisans politikası (kullanıcı kararı, 2026-12-01): MIT/BSD/Apache kod kullanılabilir, bildirim korunur. Görsel hakları belirsizse görsel yeniden çizilir, oyun elenmez. Kod izni belirsizse mekanik incelenip özgün implementasyon yazılır. Belirsizlikler dokümante edilir ama işi durdurmaz.

## Bu listede olmayan ama değer katacak öneriler

1. **Maçtan derse köprü**: sanal koçun maçta yakaladığı hatalar (ör. "pas verdikten sonra durdu") doğrudan ilgili derse ve tekrar quizine bağlansın. (Adaptif öğrenme + maç motoru birleşimi; rakiplerde görmedik.)
2. **"Gerçek maçımı çiz" modu**: veli/koç, çocuğun gerçek maçtaki bir pozisyonunu editörde çizer, çocuk onu "Sen savun" gibi oynar.
3. **Sesli koç (TTS)**: tarayıcının yerleşik konuşma sentezi ile ipuçlarını okumak — okuma yükü az, harici servis yok.
4. **Ebeveyn için haftalık özet kartı**: tek ekranda "bu hafta öğrendiği 3 şey + çalışılacak 1 şey".
5. **Takım arkadaşı rolü değiştirme**: maçta "sen 1 numarasın, sen 5 numarasın" gibi pozisyon görevleriyle oynamak (pozisyon turu ile bağlantı).

## Faz 2 güncellemesi (2026-12-01): öğrenme mekanikleri
Bu bölümde yalnızca bu oturumda kaynağını açtığımız/aradığımız bilgiler var; doğrulanamayanlar belirtildi.

| Uygulama | Doğrulanan mekanik | Kaynak | Bizde nasıl (özgün uygulama) |
|---|---|---|---|
| Duolingo | Öğrenme yolunun içine tekrar düzeyleri yerleştirir (aralıklı tekrar); hataları tekrar etme bölümü vardır (Practice Hub abonelik özelliği). | blog.duolingo.com (practice hub, how to review lessons) | Ders haritası (ünite → düğümler), hata kütüphanesi ücretsiz, tekrar zamanı gelen dersler (Leitner kutuları). |
| Lichess | Başarısız olunan bulmacalar giderek artan aralıklarla yeniden sorulur; bulmacalar temalara ayrılır; bulmaca puanı oyun puanından ayrıdır. | lichess.org blog "New puzzles are here", "Some puzzling analysis" | Beceri etiketleri (25 kavram), hata tekrarında aynı kavramdan farklı bir durum, IQ puanı maçtan ayrı ve "oyun içi" diye etiketli. |
| HooperIQ | App Store tanımına göre: NBA görüntülerinden kısa video quizleri, "durdur–tahmin et–tepki ver", XP, seri, kalp. | apps.apple.com/app/id1662110984 | Animasyon karar noktasında durur ve sorar (lisanslı video yok, kendi animasyonlarımız). Kalp/can mekanizması **kullanılmadı** (çocuk hata yapmaktan korkmasın). |

Doğrulanamayanlar: Jr. NBA, HomeCourt, Ballogy, The Hoops Geek, Elite Hoops, MOJO, Khan Academy Kids, Brilliant ve Chess.com'un güncel özellikleri bu fazda yeniden doğrulanmadı; Faz 0 notları geçerli. Kaynaklar: https://blog.duolingo.com/guide-to-duolingo-practice-hub/ , https://blog.duolingo.com/how-to-review-lessons-on-duolingo , https://lichess.org/blog/X-S6gRUAAGjNX4ki/new-puzzles-are-here , https://lichess.org/blog/YAMFfhUAAGjN49-C/some-puzzling-analysis , https://apps.apple.com/app/id1662110984
