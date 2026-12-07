# Geliştirme Durumu

## 2026-12-07 · Codex · KVKK öz denetimi

`b3ff8c0` başlangıç adayında eski ve yeni istemci geçişi ile migration tekrarı sorunları yeniden üretildi ve düzeltildi. Okul yöneticisinin kullanım silmesi kendi erişim dönemiyle sınırlandı. Yetişkin aydınlatma sorgusu sabitlendi. Temiz ve dolu veritabanı, iki sentetik cihaz ve PWA geri dönüşü doğrulandı. Canlı sürüm `59ea174`. Geri yüklenebilir canlı yedek, hukuk incelemesi ve ayrı üretim/yayın onayları açık. [Öz denetim ve canlıya geçiş planı](RELEASE_PRIVACY.md)

## 2026-12-07 · Codex · KVKK ve kullanım istatistikleri

Çalışma dalı `codex/kvkk-onay-analitik`. Canlı taban `59ea174`. Aydınlatma, çocuk başına isteğe bağlı rıza, kapsamlı kullanım raporları, kişisel veri dışa aktarma ve yönetici onaylı silme ayrı sentetik ortamda geliştirildi. Bağlı cihazların yerel ilerlemesi ve mevcut eşitleme kuyruğu korunur. Film ve maç özeti rotalarında etkin dakika sayımı eklendi. Hukuki metin ve üretim geçişi ayrı değerlendirme bekler. [Devir kaydı](HANDOVER.md) · [Canlı Pages](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47758185183)

1.031 Vitest, 62 Playwright ve izole native Supabase’de 15 Platform ile 12 aile testi geçti. Karşı cihaz profiline ait 6 Playwright koşulu atlandı. PWA güncellemesi ve geri dönüş sentetik v1/v2 verisini korudu. [Testler ve kapsam](HANDOVER.md)

## 2026-12-07 · Claude Code · Canlı `1ca331d`, Codex'e devir

Canlıda: dinamik Maç Özetleri (Edge Function `highlights`), film izleme işareti ve sıkı liste, Maça Hazırlan seviye düzeltmesi, davet türü otomatik denemesi, davet paylaşımında kod, PWA güncelleme denetimi. Vitest 1021/1021; Playwright tam koşu 55 geçti/5 atlandı (`c4dbc59`), sonraki değişikliklerde ilgili e2e'ler geçti; platform sunucu testi 11/11 (`ea65668` öncesi değişiklikle). Sıradaki iş Codex'te: KVKK onay altyapısı ve veli onaylı kullanım analitiği. [Devir kaydı](HANDOVER.md)

## 2026-12-05 · Claude Code · Canlı `876f79b`

Yetkili yetenek puanı ve Maç Özetleri canlıda; üç migration canlı veritabanında doğrulandı. [Devir kaydı](HANDOVER.md)

## 2026-12-05 · Claude Code · Yetkili yetenek puanı

`claude/yetenek-karti`: puan Platform'dan yönetici, okul ya da münferit oyuncunun velisi tarafından sunucu yetkisiyle girilir; okul oyuncusunun velisi görür. Davetler bağlantı olarak paylaşılır. Yeni migration canlıya uygulanmayı bekliyor. Vitest 1013, Playwright 53, platform sunucu testi 11/11. [Devir kaydı](HANDOVER.md)

## 2026-12-05 · Claude Code · Canlı yayın

Kullanıcı isteğiyle `main` ve Pages `b4abcc1`: Faz 2C, Faz 3 Game Center, Yetenek Kartı ve animasyonlu antrenman canlıda. İki Faz 2C migration'ı canlı veritabanına uygulanmadı; Platform'daki Akademi etkinliği ve uzman inceleme panelleri o zamana kadar hata gösterir. [Devir kaydı](HANDOVER.md)

## 2026-12-05 · Claude Code · Yetenek Kartı

`claude/yetenek-karti` dalında (Faz 3 üstünde) Yetenek Kartı hazır: veli kilitli değerlendirme, 20 beceri, tarihli geçmiş, gelişim planı ve animasyonlu antrenman (⚡ bonusu, haftalık hedef, rozetler). Vitest 1011, Playwright 53 (5 atlandı) geçti. Sunucu şeması değişmedi. Yayın kullanıcı kararını bekliyor. [Devir kaydı](HANDOVER.md)

## 2026-12-04 · Claude Code · Faz 3 Game Center

`claude/faz-3-game-center` dalında Oyun Salonu, ortak Game SDK ve 21 yeni oyun hazır. Eski 9 mini oyun ve Sen Savun korunarak salona bağlandı; toplam 31 ayrı oyun. Sonuçlar `gc:` ilerleme anahtarları ve oturum kimlikli platform olaylarıyla tekrar güvenli kaydedilir. Vitest 994, Playwright 49 (5 atlandı), Platform sunucu 10, aile sunucu 11 (1 atlandı) test geçti. 537 ders, 110 taktik, 74 senaryo değişmedi. Canlı `main` ve Pages `4fda491`. Kod adayı `1f06bc5` için [CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47351759400) başarılı. Yayın kullanıcı kararını bekliyor. [Faz 3 teslimi](RELEASE_PHASE_3.md) · [Devir kaydı](HANDOVER.md)

## 2026-12-04 · Codex · Yayın beklemesi ve Game Center devri

Faz 2C'nin yayını kullanıcının kararıyla beklemede. Canlı `main` ve Pages `4fda491`. Ürün adayı `4f315d8` için GitHub Actions başarılı. Fiziksel telefon provası yapılmadı. Geçici HTTPS bağlantısı kapatıldı. Önceki Pages arşivi doğrulandı. Canlı şema ön koşulları salt okunur incelendi. Yeni üretim yedeği, yalıtılmış geri yükleme provası ve iki Faz 2C migration'ı bekliyor. [Aday CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47338401188) · [Devir kaydı](HANDOVER.md)

Game Center geliştirmesi `claude/faz-3-game-center` dalında Faz 2C kodu temel alınarak başlayabilir. Test ve geliştirme bulut ortamında sentetik verilerle yürütülür. Yayın adayı `codex/faz-2c-akademi` dalında tutulur. [Claude görev metni](HANDOVER.md#claude-code-için-faz-3-görev-metni)

## 2026-12-04 · Codex · Faz 2C yayın adayı

`codex/faz-2c-akademi` dalında 537 ders, 110 taktik ve 74 oynanabilir senaryo doğrulandı. Maç Analiz Odası, Maça Hazırlan, Kişisel Antrenman, Seviye Önerisi ve sözlük mevcut ilerlemeyle çalışıyor. Yetkili antrenör akışı ve Platform raporları sentetik Supabase’de doğrulandı. Canlı sürüm `4fda491`. [Faz 2C teslimi](RELEASE_PHASE_2C.md)

## 2026-12-04 · Codex · Canlı yayın

`4fda491` GitHub Pages’te canlı. Mevcut Akademi, oyunlar, 80 taktik, 52 senaryo, Basketbol IQ Merkezi, Taktik Laboratuvarı ve maç simülatörü aynı adreste. Platform Admin, münferit oyuncu, basketbol okulu, oyuncu daveti ve veli takibi etkin. Fiziksel telefonda internetsiz ders ve yenileme, canlıda eski paket geçişi ve mevcut doğrulanmış yönetici oturumu kontrol edildi. Eski eşitleme kayıtları ve günlük yedekleri özel arşivde korunuyor. [Canlı uygulama](https://caniskeceli-svg.github.io/basketball-coaching/) · [Yayın kaydı](HANDOVER.md#4-aralık-2026--codex--canlı-yayın)

## 2026-12-03 · Codex · Ana yayın adayı

Platform yönetimi, okul ve münferit oyuncu kaydı ile veli takibi ayrı Supabase’de e-posta kodu ve rol kapsamlarıyla doğrulandı. İlk PWA ve geri dönüş provaları tamamlandı. Şema, yedek, posta ve telefon kontrolleri 4 Aralık canlı yayın kaydında kapatıldı. [Ana yayın kontrolü](RELEASE_PHASE_2B_2.md#3-aralık-2026-ana-yayın-adayı) · [Canlı yayın kaydı](HANDOVER.md#4-aralık-2026--codex--canlı-yayın)

## 2026-12-03 · Codex · Platform yönetimi ve oyuncu kayıtları

`#/platform/admin`, `#/platform/okul`, `#/platform/oyuncu` ve `#/platform/veli` çalışıyor. Yönetici münferit oyuncu ve okul açabilir. Okul kendi öğrencileri için kayıt ve veli daveti verebilir. Oyuncu cihazı e-posta gerektirmeden bağlanır. Okul değişiminde oyuncunun kimliği ve gelişim geçmişi korunur. Veli yalnız bağlı oyuncunun raporunu okur.

- Tamamlanan ders, quiz, IQ, oyun, taktik ve maç kayıtları, aktif süre ve davet durumları gerçek veriden hesaplanır. Ölçümü henüz olmayan alanlar açıkça gösterilir.
- Ayrı test Supabase’inde sentetik yönetici, okul, oyuncu ve veli doğrulandı. Yerel tarayıcı, kayıt ve davetleri, çevrimdışı dersin sonradan veliye yansımasını ve okul listesini doğruladı. [Test kapsamı](TEST_STRATEGY.md)
- Platform sunucu ve tarayıcı koşusunda 6, önceki aile güvenliği koşusunda 12 ve Vitest’te 763 test geçti. Mevcut uygulamanın Playwright regresyonunda 33 test geçti. Klavye ve dokunma eşleşmesi nedeniyle beş koşul karşı ortamda atlandı. Tip denetimi, lint ve derleme başarılı. Yerel regresyon paketi ortam dosyaları kapatılarak derlendi ve Supabase adresi içermediği doğrulandı.
- Geçici HTTPS test önizlemesi ve sentetik girişler teslimde paylaşılır. Üretim erişimi ve dağıtımı ayrı kullanıcı onayı gerektirir. Faz 2B.2 yayın kararı canlı aile eşitlemesiyle sınırlıdır.

## 2026-12-03 · Codex · Faz 2B.2 yayın provası

`0d7b300` adayı ücretsiz ve ayrı `basket-taktik-2b2-test` Supabase projesinde sentetik verilerle doğrulandı. Eski kayıt ve günlük yedek arşivde korundu. Bulut SMTP kodu, aile izolasyonu, cihaz iptali, yedek ve geri dönüş adımları geçti. Telefon denemesi için ayrı bir HTTPS önizlemesi hazırlandı. Fiziksel cihaz sonuçları, yayın e-postası ve üretim onayı açık. [Prova sonuçları](RELEASE_PHASE_2B_2.md#3-aralık-2026-ayrı-supabase-yayın-provası)

## 2026-12-03 · Faz 2B.2 · Bağımsız denetim takibi

Claude Code, `8fc1647` için açık P0 bulmadı. P1-1 ve eksik üretim benzeri kanıtlar nedeniyle **NO-GO** verdi. Codex, aile yazımında iç veri doğrulamasını ve bozuk güncel kayıttan veli yedeği kurtarmasını ekledi. `7d6f69a` paketiyle yerel PWA geçişi ve geri dönüşü ile eski ve yeni uçları kapatan geri dönüş SQL’i doğrulandı. Üretim benzeri staging ve cihaz denemeleri yayın öncesi açık. [Denetim ve test kanıtı](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)

## 2026-12-02 · Codex · Faz 2B.2

Başlangıç `b3ddb2f`. Dal `claude/basket-taktik-app-kme8nv`. Faz 2B.1’in uzak dal ucu ve CI sonucu doğrulandı. [GitHub Actions](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46886464608)

- Doğrulanmış veli ve anonim cihaz oturumu, aile kapsamı, süreli tek kullanımlık davet, sunucu iptali ve kotası uygulandı. Türkçe/İngilizce aile arayüzü ile yerel kullanım açık.
- Eski tablo ve yedekler özel arşive taşınır. Eski RPC’ler kapanır. Aktarım yalnız doğrulanmış vakadan sonra boş yeni aileye operatör işlemiyle yapılır.
- Gerçek yerel Auth, PostgREST ve PostgreSQL ile iki aile, davet ve iptal yarışları, oran sınırı, yedek erişimi ve veri geçişi doğrulandı. Doğrulama ve regresyon sayıları [Faz 2B.2 teslim raporunda](RELEASE_PHASE_2B_2.md) tutulur.
- **Canlı yayın NO-GO.** Claude Code bağımsız denetimi ve staging onayları açık. [Devir kaydı](HANDOVER.md)

## 2026-12-02 · Codex · Faz 2B.1 yerel teslimi

Başlangıç commit’i `9c82f78`, dal `claude/basket-taktik-app-kme8nv`. Uzak dalın son okuması `9c82f78`, uzak `main` `7d6f69a`. Veri güvenliği, öğrenme, performans ve yayın doğrulaması yerel commit’lerde.

- İşaretçisiz v1 güvenle taşındı. Kişisel kurtarma yedeği, serbest metinsiz taktik paylaşımı ve istek yarışlarında güvenli aile istemcisi uygulandı.
- 315 ders, 80 taktik ve 52 senaryo doğrulandı. 67 dersin bireysel incelemesi ve 42 uygulama eklentisi kaydedildi. FIBA 2026 maddeleri, seçenek sırası ve ayırt edilebilir beceri kanıtları güncellendi.
- Ana sayfada JS gzip aktarımı 467,34 kB’den 141,92 kB’ye indi. İlk içerik görünümü aynı Chrome testinde 332 ms’den 220 ms’ye indi. İlk akademi, ders ve maç rota sürelerinde yükleme maliyeti var.
- 746 Vitest ve 33 Playwright senaryosu geçti. Beş cihaza özel Playwright atlaması var. TypeScript, lint, derleme, içerik ve taktik raporu geçti. İki bağımlılık taramasında toplam 0 bulgu. Chrome’da v1 göçü, eski → yeni PWA, onaylı güncelleme, çevrimdışı ders tamamlama ve yeni → eski geri dönüş geçti.
- **Canlı yayın NO-GO.** Sunucu aile erişimi P0 açık. Gerçek cihaz, uzman incelemesi ve bu commit’lerin GitHub Actions sonucu bekleniyor. [Teslim raporu](RELEASE_PHASE_2B_1.md) · [Devir kaydı](HANDOVER.md)

## Tarihsel kayıtlar

## 2026-12-02 — Claude Code: araçlar arası protokol entegrasyonu

Temel commit `97c6985` (Codex'in ortak altyapısı, kullanıcı tarafından feature dalına gönderilmiş). Yalnızca belge değişikliği: doğal dil komut kataloğu, oturum sonu otomatik kayıt, çapraz denetim ve GitHub Desktop adımları [AI_WORKFLOW](AI_WORKFLOW.md)'a; zorunlu alanlı devam promptu [AI_PROMPTS](AI_PROMPTS.md)'a eklendi; [CLAUDE](../CLAUDE.md), [AGENTS](../AGENTS.md) ve [PROJECT_RULES](../PROJECT_RULES.md) bu belgelere bağlandı; [HANDOVER](HANDOVER.md) hazır devam promptlarıyla güncellendi. Uygulama kodu, testler, kilit dosyası, canlı site ve Supabase değişmedi; bu yüzden test zinciri yeniden koşulmadı (son gerçek sonuçlar aşağıdaki Codex kaydında). Faz durumu değişmedi: Faz 2B tamam, Faz 2C onay bekliyor.

## 2026-12-02 — Codex bağımsız devir incelemesi

Temel dal ucu `aa8ee0a`. Yerel ve uzak feature dalı eşleşiyor. `main` ile `origin/main` `7d6f69a` ve feature dalı `main`den 27 commit ileride. GitHub'daki [dal kontrolü](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46839853824) temel commit için başarılı. Son başarılı Pages yayın kaydı `7d6f69a` commit'ine ait.

- **Envanter.** İçerik doğrulaması temiz. Rookie 105, Rising Star 105, All-Star 105, Pro 0, Elite 0. 80 farklı taktik kimliği ve 322 animasyon adımı. 52 maç senaryosu dağılımı 21/15/16. IQ kaydında 19 mod var. 315 dersin inceleme durumu `internal`.
- **Yerel doğrulama.** Windows ve Node.js 24.22.3/npm 11.19.1 ile kilit dosyasından kurulum, TypeScript, lint, Vitest (29 dosya, 669 geçti), derleme, akademi raporu, Playwright (26 geçti, 4 cihaz özel atlama) başarılı. Tam ve yalnız üretim `npm audit` sonucunda 0 bulgu raporlandı. Playwright sistem Chrome'u ve sentetik profil kullandı. Vitest ilk kısıtlı koşumda geçici dosya izin hatasına takıldı, yeniden koşum başarılı oldu.
- **Tarayıcı.** 360 px dikey, 640×360 yatay ve 1280 px masaüstünde örnek akademi/maç akışı ve A/B/C görünümleri gözlendi. Ölçülen yerleşimlerde yatay taşma yok. İngilizce dil geçişi başarılı. Klavyeyle diyalog açarken odak anında içeri taşınmıyor. Service worker devreye girdikten sonra çevrimdışı akademi yeniden yüklenebildi, tamamlanan sentetik ders kaydı korundu.
- **Derleme.** Ana JS 1.515,51 kB, gzip 464,98 kB. CSS 50,04 kB. Workbox derleme özeti 15 kalem, 1.596,99 KiB. Büyük chunk uyarısı ve Zod kaynak yorumlarıyla ilgili Rollup uyarıları vardı. Yerel pakette üretim eşitleme değerleri yoktu.
- **Açık riskler.** Sentetik kontrolde açılış sıfırlaması işaretçisiz v1 verisini sildi. Yedek, profil adı ve forma alanlarını çıkardı ancak çizim metnini taşıdı. Aile erişimi, sürüm geçişi, FIBA kural sürümü, seçenek konumu yanlılığı, klavye erişimi, gerçek cihaz ve uzman incelemesi açık. [Backlog](BACKLOG.md) ve [Güvenlik ve Gizlilik](SECURITY_AND_PRIVACY.md) etkileri ve sonraki adımları tutar.
- **Oturum teslimi.** Ortak kural ve devir düzeni belgelendi. Faz 2C ve canlı yayın kullanıcı kararını bekliyor. Uygulama kodu, kilit dosyası, canlı ortam ve Supabase oturum değişikliği kapsamına alınmadı. [Devir Kaydı](HANDOVER.md) devam noktasını gösterir.

## Önceki fazların kayıtları

Aşağıdaki sayılar ve açık maddeler, ilgili fazın sonundaki durumu yansıtır. Güncel sonuçları üst bölümden izle.

Son güncelleme: 2026-12-02 · Dal: `claude/basket-taktik-app-kme8nv` (GitHub'a gönderildi; main'e birleştirilmedi).

## Faz 0, 1, 1b — Tamamlandı
Depo incelemesi ve dokümanlar; maç motoru (1v1/2v2/3v3 yarım saha), A/B/C görünümleri, sanal koç; retro görünüm, ses, kolay/gelişmiş kontroller, yatay ekran, Playwright testleri ve CI. Ayrıntı: GAME_ENGINE_DESIGN.md, TEST_STRATEGY.md.

## Faz 2A — Akademi temeli ve Rookie Akademi — Tamamlandı (kullanıcı değerlendirmesi bekleniyor)

| Hedef | Durum | Kanıt |
|---|---|---|
| Ortak ders motoru (veri odaklı, tek oynatıcı) | ✅ | `src/academy/types.ts`, `ui/LessonPlayer.tsx`, 12 blok türü |
| Yeni akademi arayüzü | ✅ | `#/ogren` (5 akademi kartı, seviye/XP, görevler, öneriler), `#/ogren/a/<akademi>` ders haritası, listeler: kategori, zorluk, arama, favori, son, hatalı, tekrar, senaryolar, rozetler |
| 525 derslik müfredat planı | ✅ (plan) | `docs/ACADEMY_CURRICULUM.md`; uygulamada planlanan akademiler "Dersler hazırlanıyor" |
| Rookie: 105 gerçek ders | ✅ | Doğrulama aracı: 105/105 gerçek ders, sorun 0 (`npm run academy:report`) |
| Mevcut 17 ders korunuyor | ✅ | Kimlikler aynı; test |
| ≥25 Rookie taktik animasyonu, ≥10 yeni | ✅ | Derslerde 37 taktik kullanılıyor; 11 yeni (29–39) |
| ≥20 oynanabilir maç motoru senaryosu | ✅ | 21 senaryo; testte bir "kullanıcı botu" her birini çözüyor |
| İnteraktif karar senaryoları | ✅ | Animasyon karar noktaları, pas hedefi, çizim, bölge, sıralama |
| Temel uyarlamalı öğrenme | ✅ | Beceri durumu (en az 4 kanıt), öneriler, hata kütüphanesi, aralıklı tekrar |
| XP ve gelişim altyapısı | ✅ | XP, seviye, ünite/akademi tamamlama, sertifika, rozet, günlük/haftalık görev, günlük hedef, koç ataması için içerik referansları (hesap sistemi yok) |
| Basketball IQ Center ilk sürüm | ✅ | `#/iq`: 10 mod, uygulama içi IQ puanı (bilimsel ölçüm değil) |
| İçerik doğrulama araçları | ✅ | `src/academy/validate.ts` + testler |
| TR + EN içerik | ✅ (dersler) | Doğrulama tüm ders metinlerinde iki dili arıyor. Taktik animasyonlarının adım metinleri ve quiz durumları hâlâ yalnız Türkçe. |
| Otomatik testler | ✅ | Bkz. test sonuçları |

### Test sonuçları (bu fazın sonunda, gerçek çıktılar)
- `npx tsc --noEmit`: hatasız · `npm run lint`: hatasız
- `npm test`: 441 test geçti (akademi içeriği, gelişim motoru, 21 senaryo × oynanabilirlik, taktikler dahil)
- `npm run build`: başarılı
- `npm run test:e2e`: akademi ana ekranı, 105 düğümlü harita, bir dersi baştan sona bitirme, maç senaryosu, IQ merkezi; telefon ve masaüstü. Çoklu dokunma testi tam yükte bir kez zaman aşımına düştü, tekrar çalıştırınca geçti (dalgalı test olarak izleniyor).

### Bilinen eksikler
- Rising Star, All-Star, Pro, Elite: yalnızca plan (420 ders Faz 2B/2C).
- Dersler uzman antrenör tarafından incelenmedi (`internal`).
- Taktik animasyonu adım metinleri ve 30 quiz durumu İngilizceye çevrilmedi (ders metinleri çevrildi).
- Hedef toplam 110 taktik animasyonu Faz 2C sonu içindir; şu an 39 taktik var.
- Yanlış seçimin "alternatif sonucu" animasyonla değil, seçeneğe özel açıklamayla gösteriliyor; animasyon doğru sonucu oynatır.
- Sesli anlatım tarayıcının konuşma sentezine bağlı; Türkçe ses her cihazda olmayabilir. Kulakla denenmedi.
- Maç senaryoları faul kuralını kapatır (arcade) ve yarım saha / en çok 3'e 3'tür.
- Mini oyun görevi yeni sekmede açılır; dersin içinde gömülü değildir.
- Gerçek telefonda ve çocukla kullanılabilirlik testi yapılmadı.


## Faz 2B — Rising Star ve All-Star Akademi — Tamamlandı (kullanıcı değerlendirmesi bekleniyor)

| Hedef | Durum | Kanıt |
|---|---|---|
| 2A düzeltmeleri: alternatif sonuç animasyonu | ✅ | `src/academy/branch.ts`: seçeneğin eylemleri sahneden hesaplanır (pas arası, boşluk, yardım, şut mesafesi) ve animasyonla oynar; doğrulayıcı "doğru" seçeneğin sahada iyi sonuçlandığını kontrol eder |
| 2A düzeltmeleri: koç geri bildirimi gerçek olaya göre | ✅ | Senaryo başarısızlık mesajı motor olayından (`FAIL_DETAILS`); `coachEvents.test.ts` |
| 2A düzeltmeleri: çeviriler | ✅ | Taktik adım metinleri (`plays.en.json`), 30 quiz durumu, koç, arayüz; `en.json` 0 TODO; ayarlarda dil seçimi |
| 2A düzeltmeleri: dalgalı çoklu dokunma testi | ✅ | Deterministik hale getirildi (durum tabanlı bekleme) |
| Rising Star: 105 gerçek ders | ✅ | `npm run academy:report`: 105/105, doğrulama temiz |
| All-Star: 105 gerçek ders | ✅ | 105/105, doğrulama temiz; alan/pres derslerinde yaş-organizasyon kısıtı notu zorunlu |
| Toplam ≥ 75 taktik animasyonu | ✅ | 80 taktik (Rising 21: 40–60, All-Star 20: 61–80), oyuncu görevleri ve savunmacı notları ile |
| Toplam ≥ 51 maç senaryosu | ✅ | 52 (Rookie 21, Rising 15, All-Star 16); test botu her birini çözüyor, hiçbir şey yapmamak hücum senaryolarını çözmüyor |
| Çoklu perspektif | ✅ | İzle: hücum/savunma + pozisyon seçimi, "Senin görevin / Kimi takip / Nereye / Ne zaman pas al / Hangi karar" paneli; derslerde `persp` blokları; senaryolarda oyuncu seçimi (`roles`) |
| Tactics Lab | ✅ | `#/izle/lab/<taktik>`: taşı, top ver, pas/koşu/sürüş/şut sırası, başlangıç adımı, savunma elle / adam adama kural motoru / yok, canlı pas yolu, sonuçlar kural motorundan |
| IQ Center 2.0 | ✅ | 19 mod (10 eski + 9 yeni), görev tanıma soruları taktik görevlerinden üretiliyor |
| Akademiler arası beceri haritası | ✅ | `src/academy/skills.ts`: beceri ilişkileri, önerilerde önceki akademilerden temel dersler (zorunlu değil) |
| İçerik kalite kontrolü | ✅ (otomatik) | Benzer anlatım/kazanım, cevap tutarlılığı, taktik/senaryo bağlantıları, kural notları, fiziksel yaş/güvenlik; uzman incelemesi YAPILMADI |

### Test sonuçları (bu fazın sonunda, gerçek çıktılar)
- `npx tsc --noEmit`: hatasız · `npm run lint`: hatasız · `npm audit --omit=dev`: 0 açık
- `npm test`: 29 dosya, 669 test geçti
- `npm run build`: başarılı
- `npm run test:e2e`: 26 geçti, 4 atlandı (klavye testi yalnız masaüstünde, dokunmatik/yatay testler yalnız telefonda koşar; atlananlar öbür projedeki kopyalardır). Yeni: üç akademi × 105 düğüm, All-Star perspektif dersi, İzle perspektif + görev paneli, Taktik Laboratuvarı pas sonucu, IQ 2.0 görev modu
- 360 px ve masaüstü ekran görüntüleriyle elle kontrol (Playwright): yatay kaydırma yok

### Bilinen eksikler ve riskler
- Hiçbir ders uzman antrenör tarafından incelenmedi; otomatik kontroller bunun yerini tutmaz.
- All-Star kategori dağılımı plandan sapıyor (Temel beceriler 2, plan 10; Set oyunları 6, plan 10) — `docs/ACADEMY_CURRICULUM.md`.
- Maç motoru yarım saha ve en çok 3'e 3: alan savunması, tam saha pres, 5'e 5 setler ve topsuz perdeler senaryo olarak oynanamaz; bunlar ders ve animasyonla öğretiliyor (Faz 4 ihtiyaçları BACKLOG'da).
- Senaryolarda "anchor" (pivot kilidi, çizgi dışı savunmacı) gibi basitleştirmeler var; gerçek maç davranışı değildir.
- Taktik Laboratuvarı sonuçları basit kural motorudur (pas yolu, yardım, şut mesafesi); tam simülasyon değildir ve ekranda böyle yazar.
- Gerçek telefonda ve çocukla kullanılabilirlik testi yapılmadı. Sesli anlatım kulakla denenmedi.

## Sıradaki
Kullanıcı Faz 2B'yi değerlendirecek. Faz 2C (Pro + Elite) onay bekliyor. Main'e birleştirme onay bekliyor.
