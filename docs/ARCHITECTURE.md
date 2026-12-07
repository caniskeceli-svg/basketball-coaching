# Mimari

Basket Taktik, React 18, TypeScript, Vite ve Workbox ile derlenen bir istemci PWA’sıdır. `src/main.tsx` veriyi güvenli açar, dili seçer ve React’i başlatır. `src/App.tsx` hash rotalarını ve profil akışını, `src/nav.ts` ana gezinmeyi yönetir. GitHub Pages alt yolu Vite’da repo adından türetilir.

## Modüller

| Modül | Sorumluluk ve giriş noktası |
|---|---|
| `src/court/`, `src/anim/`, `src/plays/` | Ortak SVG saha, zaman çizelgesi ve Zod ile okunan taktik JSON'ları. İzle, Çiz, Top kimde?, Quiz, ders ve Taktik Laboratuvarı ortak geometriyi kullanır. |
| `src/engine/`, `src/quiz/` | Adam adama yerleşim motoru, rehberli görevler, canlı hücum akışları, duruma ve pozisyona bağlı quiz üretimi. `DefenseScheme` taktik savunma modellerinin genişleme noktasıdır. |
| `src/academy/`, `src/learn/` | `#/ogren` ve `#/iq`. Akademi kayıtları `index.ts`, etkileşimler `ui/LessonPlayer.tsx` ve `ui/blocks.tsx`, seçenek sonuçları `branch.ts`, gelişim `progress.ts` ve `skills.ts`. Eski `learn/path.json` Rookie içeriği ve kimlikleri için kaynak. |
| `src/match/engine/`, `src/match/scenario/`, `src/match/render/` | Canlı maç, olayları değerlendiren kısa senaryolar, A/B/C çizim katmanları. `#/mac` ve akademi senaryoları aynı `step` simülasyonuna girdi verir. Senaryoda `roles` kullanıcının seçebileceği oyuncuları, `anchors` yerinde kalan yapay zekâ oyuncularını (pivot kilidi; savunmacı yalnız top oyuna girene kadar) belirtir. Başarısızlık mesajı gerçekleşen motor olayından seçilir. |
| `src/games/` | Faz 1–2 mini oyunları, `registry.ts`, saf mantık ve hikâyeler (salon bunları `gamecenter/catalog.ts` üzerinden açar). Kalıcı oyun kimlikleri `state/store.ts` içindeki `GAME_IDS` ile uyumludur. Eski skorların kimlikleri kayıtta kalabilir. |
| `src/gamecenter/` | Oyun Salonu (`#/oyunlar`) ve Game SDK. `catalog.ts` bütün oyunların kimlik, kategori ve yükleyicisi; `Stage.tsx` sabit adımlı döngü ve kontroller; `GamePlayer.tsx` tanıtım, duraklatma ve sonuç; `progress.ts` `gc:` kayıtları ve XP; `games/` saf oyun mantıkları. Eski mini oyunlar `legacy` kaydıyla aynı kabukta açılır. [Faz 3](RELEASE_PHASE_3.md) |
| `src/skills/` | Yetenek Kartı (`#/yetenek`, çocuk yalnız görür). `model.ts` beceri listesi, `sk:` ilerleme anahtarlarının okunması, değişim, odak becerileri ve oyun/akademi plan bağlantıları; `SkillScreens.tsx` kart, geçmiş ve Platform'da kullanılan değerlendirme formu (`src/platform/skills.tsx`, sunucu yetkisiyle `platform_skill_save`); `drills.ts` animasyon kareleri ve `stateAt` ara değerleme, `DrillPlayer.tsx` SVG oynatıcı, `TrainingScreens.tsx` antrenman salonu (`#/yetenek/calis[/<beceri>]`), çalışma akışı ve ödül. Antrenman kaydı `AppState.setProgressMany` ile yazılır; puanlar sunucudan `platform_history` ile gelir. |
| `src/state/`, `src/stats/` | `AppStateProvider` aktif profil, tema, soru kapsamı ve saklama yardımcılarını sağlar. Profil verisi `store.ts`, editörün taslağı `storage.ts`, cevaplar ve gelişim raporu `stats/` içinde tutulur. |
| `src/sync/`, `supabase/` | İsteğe bağlı uzak eşitleme, kayıt damgaları ve silme izleriyle birleştirme, günlük sunucu yedekleri. Güvenlik sınırları için [veri mimarisi](DATABASE_ARCHITECTURE.md). |
| `src/platform/` | `#/platform` altında ayrı React yönetim ve hesap arayüzü. Yönetici, okul, oyuncu ve veli rotaları, Supabase oturumu ve `platform_*` çağrıları, IndexedDB’de gönderim kuyruğu ve ilerleme raporları. |
| `src/legal/`, `src/platform/PrivacyPanels.tsx` | `#/gizlilik` ve `#/platform/gizlilik` için sürümlü TR/EN aydınlatma taslağı, sürüm okuma kaydı, çocuk başına rıza, ayrı kullanım silme, JSON ve tam silme talebi. |
| `src/share/`, `src/editor/` | Yerel taktik düzenleme ve `#/p/<payload>` için sıkıştırılmış, sürümlü paylaşım verisi. Çözümleme sırasında Zod şeması uygulanır. |
| `src/i18n/` | Türkçe/İngilizce arayüz anahtarları, oyun adımları ve quiz durumlarının eski çevirileri. Dil cihazda saklanır. |

`ogren/a/<akademi>` harita, `ogren/liste/<filtre>` içerik listesi, `ogren/tekrar` hata kütüphanesi, `ogren/senaryo/<kimlik>` kısa maç, `ogren/<kimlik>` ders çalıştırır. `izle/lab/<kimlik>` Taktik Laboratuvarı, `senaryo` eski taktik görevleri ve canlı akışlar, `mac` maç prototipidir. `aile/<kod>` ayarlı bir sunucu ile aile bağlantısını ele alır. Ek kullanıcı ekranları `src/screens/` altındadır.

Platform'da `ActivityMeter` görünür ekrandaki gerçek klavye ve dokunma etkileşimini ölçer. 30 saniye hareketsizlik, gizli sekme, duraklatılmış oyun ve geciken tarayıcı tikleri süreyi artırmaz. Sayaç ana sayfa, film ve maç özetlerini de kapsar. `PlayerSync`, aydınlatma okunana kadar mevcut çevrimdışı kuyruğu tutar. Dakika maskesi ve öğrenme olayları rızadan bağımsızdır. `usage.ts` yalnız güncel rıza varken ayrı ekran/özellik olaylarını sıraya alır. Eski rıza olayları yeni temel kayıtları bloke etmez. Bağlı olmayan cihazda izin açılırsa bellek içi sayaç kimliksiz günlük toplam gönderir. [Veri sınırları](DATABASE_ARCHITECTURE.md#aydınlatma-rıza-ve-kullanım-istatistikleri)

Yönetim ekranları oyuncu arayüzünden ayrı rotada yüklenir. Platformda etkinleştirilmiş oyuncu cihazı `?oyuncu=1` görünümünde mevcut ders ve oyun ekranlarını kullanır. Yerel profil, taktik taslağı ve yedek anahtarları oyuncu UUID’siyle kapsamlanır. Ders, oyun ve cevap yazma noktaları aynı kalıcı ilerleme kayıtlarından platform olayları üretir. Gönderim kuyruğu geçici ağ kesintisini tolere eder. Bağlantı geldiğinde sunucu yanıtından aynı oyuncunun ilerlemesi tamamlanır.

## İçerik ve hesaplama akışı

- Sahanın birimi metredir. `x` 0–15, `y` üst dip çizgiden aşağı 0–28, üst pota (7,5 ve 1,575), yarım saha `y ≤ 14`. `CourtView` Pointer Events ve yakın oyuncu seçimi kullanır. Savunmacı `D3` varsayılan olarak `O3`'ü tutar. `state/position.ts` oynatılan taktik için kayıtlı, dönüşümlü veya geçici seçilmiş pozisyonu çözer.
- Taktik şeması `src/plays/schema.ts`. `roles` ve `focusNote` İzle ile IQ'da hücum/savunma perspektiflerini besler. Eski metinler `plays.en.json` ile eşleştirilir, yeni metinler `{ tr, en }` taşır. `anim/timeline.ts` adım sonu geometrisini korur. Taktik Lab sonucu `branch.ts` ve adam adama yerleşiminden türetilir.
- `src/academy/content/kit.ts` dersleri ünite, akademi ve inceleme bilgisiyle kurar. `content/rookie/legacy.ts` eski dersleri kimliklerini koruyarak birleştirir. Ders oynatıcı blokları öğren, izle, karar, uygula, değerlendir ve tekrar sırasına yerleştirir. `validate.ts` yerel referansları ve geometriyi denetler. İlerleme, yıldız, favori, son çalışma ve hedefler `data.v2` içindeki profil verisinden okunur. Cevap anahtarı, ders ve blok kimliğine bağlıdır. [Akademi Müfredatı](ACADEMY_CURRICULUM.md) içerik envanterini açıklar.
- `src/match/engine/` React ve renderere bağlanmadan `MatchState` üzerinde çalışır. `src/match/controls.tsx` klavye ve dokunmayı aynı `Input` tipine dönüştürür. `#/mac` ve senaryolar, sabit adımları tarayıcı kare döngüsünde tüketir. A için SVG, B ve C için Canvas 2D kullanılır. B çizimleri `pixelSprites.ts` ile önbelleğe alınır. Web Audio sesleri `match/sound.ts` üretir. [Maç motoru tasarımı](GAME_ENGINE_DESIGN.md) kurallar ve koç ayrıntılarını verir.
- Ana sayfa ilk pakette. Akademi, maç, editör, İzle ve diğer ekranlar rota açıldığında yüklenir. Salt metinle başlayan ders, saha veya etkileşim açılana kadar taktik ve oynatıcı bağımlılıklarını yüklemez. Maç senaryosunun çalıştırıcısı kendi sınırında yüklenir. Akademi araması iki dilde başlık, kazanım ve etiket dizinini bir kez kurar.
- Rookie, Rising ve All-Star içeriği derlemede üç dosyaya ayrılır. Mevcut ortak katalog ve ilerleme hesapları akademiye gelindiğinde üç dosyayı da yükler. İzle, Quiz ve taktik kullanan ders etkileşimleri 80 taktiğin ortak dizinini açar. Ünite ya da taktik kimliği başına bağımsız yüklemeye geçmek için önce küçük bir metadata dizini ve eski kayıtlarla çalışan bir içerik çözümleyicisi gerekir. [Ölçümler](RELEASE_PHASE_2B_1.md)
- Workbox, bölünmüş JavaScript, CSS, HTML ve yerel görselleri önceden önbelleğe alır. `PwaUpdateNotice` bekleyen sürümü duyurur, kullanıcı onayında etkinleştirir ve periyodik ağ kontrol hatasını yutar. İçerik ve kullanıcı verisi farklı depolarda tutulur. Yükleme ve güncelleme tarayıcı desteğine bağlıdır.

## Taktik yardımcıları

`npm run plays:sheet -- out.html` tüm adımları tek HTML dosyasında çizer. `npm run academy:report -- rapor.md` katalog doğrulamasını üretir. İkisi de kilitli Vite sürümüyle çalışır. Üreticiler aşağıdaki JSON aralıklarına yazar. Betikleri yalnızca bu içerikleri yenileme görevi kapsamında çalıştır.

| Betik | Aralık |
|---|---|
| `scripts/build-plays.ts` | 04–19 |
| `scripts/build-plays-2.ts` | 20–28 |
| `scripts/build-plays-3.ts` | 29–39 |
| `scripts/build-plays-4.ts` | 40–60 |
| `scripts/build-plays-5.ts` | 61–80 |

Çizim yönünün seçilme gerekçesi [karar kaydında](DECISIONS.md) durur. Daha güçlü renderer ihtiyacı, prototipin somut kare bütçesi, sprite ve efekt ihtiyaçlarıyla değerlendirilir. 5'e 5 ve tam saha için pota/atak yönü, alan, kural profilleri, oyuncu kimlikleri, restart ve senaryo değerlendiricileriyle birlikte ele alınmalıdır.
