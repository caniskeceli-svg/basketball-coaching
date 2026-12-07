# Devir Kaydı

## 7 Aralık 2026 · Codex · KVKK öz denetimi ve yayın hazırlığı

- **Başlangıç** Uzak ve yerel `main` ile canlı Pages `59ea174`. Aday `b3ff8c0`, çalışma ağacı temiz ve aday `main`den iki commit öndeydi.
- **Düzeltmeler** Migration güvenli tekrar, iki şema arasında sınırlı eski istemci uyumu, adayın eski sunucuda temel akışa dönüşü, okul dönemine bağlı kullanım silme ve yetişkin makbuzunda tek durum isteği. İki sentetik mevcut cihazın bekleyen ilerlemesi ayrı okuma kayıtlarından sonra eşitlendi.
- **Testler** 1.031 Vitest, 62 Playwright, 17 native Platform, 12 native aile, iki gerçek paketle geçiş, sıfır uyarılı ESLint, tip ve üretim derlemesi, PWA güncelleme ve geri dönüş geçti. Playwright’ta karşı cihaz profiline ait 6 koşul atlandı. Üretim yedeği, hosted Advisor ve fiziksel telefon bu denetimde prova edilmedi. [A–F kanıtları ve yayın planı](RELEASE_PRIVACY.md)
- **Yayın kapısı** Önce onaylı metin ve doğrulanmış üretim yedeği. Ardından ayrı izinle yalnız KVKK migration’ı, salt okunur kontrol ve ayrıca onaylı Pages yayını. Migration, main ve dağıtım için bu oturumda üretim değişikliği yapılmadı.

## 7 Aralık 2026 · Codex · Veli davetinin e-posta metni

- **Değişiklik** `7f2074e` üzerine veli davetinin Türkçe ve İngilizce paylaşım metni güncellendi. Bağlantının hemen altındaki bağımsız satırda, ana ekran uygulamasına yapıştırılacak kod var. Mevcut kopyalama ve paylaşma düğmeleri aynı veli daveti metnini kullanır.
- **Doğrulama** Tip denetimi, uyarısız ESLint ve 1.031 Vitest geçti. İlk Vitest koşusu Windows dosya erişim kısıtına takıldı, depo içinde normal dosya izinleriyle tekrar çalıştı. Yalıtılmış native Supabase’de 15 Platform testi geçti. Chrome gerçek sentetik veli davetinde kopyalanan ve paylaşılan metni ve ardından kodun kabulünü doğruladı.
- **Yayın durumu** Değişiklik `codex/kvkk-onay-analitik` dalında. Canlı Pages `59ea174`. Üretim yedeği ve geçişi ile aydınlatma metninin onayı bekliyor.

## 7 Aralık 2026 · Codex · KVKK onayı ve kullanım istatistikleri

- **Git** `codex/kvkk-onay-analitik` dalı `59ea1740ea8a465f2f11c8cd86c068d938cc4feb` tabanından açıldı. Başlangıçta `main` ve `claude/yetenek-karti` aynı commit’teydi. Canlı Pages koşusu `47758185183`, Claude CI koşusu `47758180944`. [Canlı dağıtım](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47758185183) · [Claude CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47758180944)
- **Değişiklikler** İki dilli taslak aydınlatma ve sürümlü okuma kaydı. Çocuk ve okul beyanları, çocuk başına rıza ve geri alma, kimliksiz toplam, 7/30 gün kullanım, veri JSON dosyası ve iki adımlı silme. `20261207000100_platform_privacy.sql` sentetik native Supabase’de uygulandı. Mevcut `sk:`, `ak:`, `fw:/fu:` kayıtları, eski oyun kimlikleri, yerel aktarım, davet türü denemesi ve PWA davranışı korundu.
- **Etkin dakika** `59ea174` paketi aynı sentetik cihazla Filmler’de 0, Akademi’de aktif süre yazdı. Film ve Maç Özetleri eski rota listesinde yoktu. Yeni sayaç görünür ve etkileşimli süreyi 30 saniye hareketsizlik sınırıyla mevcut dakika maskesine yazar. Yeni Chrome koşusunda Filmler, isteğe bağlı rıza kapalıyken temel süreyi yazdı. Canlı sayaç durumu bu oturumda sorgulanmadı.
- **Kanıt** Kilitli bağımlılık kurulumu, tip denetimi, uyarısız ESLint, 1.031 Vitest ve üretim derlemesi geçti. Tam Playwright koşusunda 62 geçti ve 6 koşul diğer cihaz profili nedeniyle atlandı. İlk paralel koşuda iki mobil çevrimdışı hazırlık beklentisi zaman aşımına uğradı. İlgili koşullar izole tekrar ve üç tarayıcı işçisiyle tam tekrarda geçti. Windows satır sonuna duyarlı mevcut beceri testi düzeltildi. `59ea174` ile son aday arasında kullanıcı onaylı PWA güncellemesi, çevrimdışı açılış ve yerel veri korunarak geri dönüş geçti.
- **Yerel sunucu ve arayüz** Native Supabase Auth, PostgREST, PostgreSQL ve Chrome ile 15 Platform ve 12 aile testi geçti. Chrome'da eski bağlı cihazın çevrimdışı dersi aydınlatma kabulüne kadar kuyrukta kaldı, sonra gönderildi. Rıza penceresi, geri alma, kişisel veri dosyası, yalnız analitik silme, kimliksiz izin, eski aile arşivini koruma ve kapsam sınırları doğrulandı. Fiziksel iOS veya Android denemesi yapılmadı. Sentetik yığın durduruldu.
- **Kalan** Üretim hazırlığında taslağın sorumlu ve başvuru alanlarını doldur, avukat incelemesini ve aktarım/saklama kararını kaydet. Geçerli yayın yetkisi geldikten sonra yedek ve ayrı geri yükleme, geçiş sırası, eski PWA güncellemesi ve etkin dakika pilotunu prova et. Önceden verilmiş bekleyen okul davetlerinde yeni okul beyanı ve yeni kod gerekebilir. Bu oturumda `main`, Pages ve canlı Supabase için değişiklik yapılmadı.

## 7 Aralık 2026 · Claude Code → Codex devri · Oturum kapanışı

- Canlı `main` = `1ca331d` (Pages ve CI başarılı). Bu oturumda canlıya çıkanlar: dinamik Maç Özetleri (+ `highlights` Edge Function), PWA öne gelince güncelleme denetimi, Maça Hazırlan seviye/soru düzeltmesi, davet türü otomatik denemesi, film izleme işareti ve sıkı film listesi, davet paylaşımında kod + PWA talimatı.
- Etkin dakika kontrolünde inceleme gerektiren boş kayıtlar bildirildi. Sonraki adım, fiziksel cihaz ve sentetik sunucuda sayaç davranışını karşılaştırmaktı.
- Açık konular: KVKK onay altyapısı + veli onaylı analitik (Codex görevi), avukat soruları (yurt dışı aktarım/standart sözleşme, VERBİS, okul veri işleme sözleşmesi), Maç Özetleri EuroLeague/beIN gömme kısıtının Türkiye'de doğrulanması, aktif süre 0 sorunu.
- Claude Code ayarı: `.claude/settings.json` ile Supabase salt okuma araçlarına izin ekleme denemesi otomatik güvenlik denetimince reddedildi; dosya eklenmedi. Kullanıcı isterse kendisi ekler.

## 6 Aralık 2026 · Claude Code · Film izleme işareti

- `src/films/data.ts` `filmId`, `isWatched`, `watchEntry`; `src/screens/Films.tsx` profil başına "İzledim" düğmesi, sayaç, "İzlenecek/İzlediklerim" süzgeci. Testler: `films/data.test.ts`, `e2e/smoke.spec.ts` (işaretle, yenile, kaldır). vitest 1021/1021.

## 6 Aralık 2026 · Claude Code · Oyuncu bağlama ve davet türü

- Önceki canlı denetimde davetle eşleşme ve yerel profil aktarımı doğrulandı.
- `PlayerConnect`: kod seçilen türle `unavailable` dönerse diğer türle (oyuncu ↔ cihaz) bir kez yeniden denenir. Platform sunucu testi bu durumu kapsar: yerel native Supabase'de `test-platform-server.mjs` 11/11 geçti.

## 6 Aralık 2026 · Claude Code · Maça Hazırlan seviye düzeltmesi

- Kullanıcı yetkisi (6 Aralık 2026): Claude Code, testleri geçen değişiklikleri ayrıca onay beklemeden main'e fast-forward gönderip yayınlayabilir. Canlı veritabanı değişikliği, ücretli hizmet ve veri silme bu genel yetkinin dışında, ayrı onay gerektirir.
- Hata: `startingAcademy` seviye testi yoksa en son *açılan* dersin akademisini alıyordu; Elite dersine bir kez bakan profil Maça Hazırlan'da Elite soruları (ör. "dunker konumunu sürüşten uzağa taşı") alıyordu. IQ sorusu da planda anlatılmayan, bitirilmemiş derslerden seçilebiliyordu.
- Düzeltme (`src/academy/training.ts`): seviye = seviye testi → son *bitirilen* ders → yaş → Rookie. IQ sorusu bitirilen derslerden, yoksa plandaki derslerden. `training.test.ts`'e iki regresyon testi (eski kodda kırmızı). vitest 1020/1020, akademi e2e 24/24.

## 6 Aralık 2026 · Claude Code → Codex devri · Kullanım analitiği

- PWA: uygulama öne gelince (`visibilitychange`) yeni sürüm denetlenir; iOS ana ekran uygulamasında eski sürümde kalma sorunu için (`72506ba`). main'e alındı.
- Sıradaki görev Codex'te: `codex/kullanim-analitigi` dalında veli onaylı, varsayılanı kapalı kullanım analitiği; aydınlatma metni taslağı (#/gizlilik, sürümlü); "kullanım verilerini sil" düğmesi; anonim toplu sayaç; yönetici paneli; 180 gün saklama. Ayrıntılı görev ve kabul ölçütleri kullanıcıya verilen Codex promptundadır.
- KVKK açık soruları (avukatla doğrulanacak): canlı Supabase ap-northeast-1'de olduğu için yurt dışı aktarımda standart sözleşme ve Kurul bildirimi; VERBİS yükümlülüğü; okullarla veri işleme sözleşmesi. Aydınlatma metni avukat onayına kadar taslaktır.

## 6 Aralık 2026 · Claude Code · Dinamik maç özetleri

- `supabase/functions/highlights/` (Deno): `feed.ts` saf RSS çözücü ve seçici, `index.ts` 30 dk önbellekli herkese açık GET uç noktası. `src/highlights/api.ts` Zod şeması, yerel önbellek, `youtube-nocookie` gömme adresi. `src/screens/Highlights.tsx` lig sekmeleri, kart listesi, dokununca oynatıcı, hata/yapılandırma yoksa resmî bağlantı.
- Testler: `src/highlights/feed.test.ts` (çözücü, süzgeç, şema); `e2e/smoke.spec.ts` sahte uç noktayla sekme ve iframe. CI Supabase adresi olmadan derlediği için gömülü yol yerelde `VITE_SUPABASE_URL=https://ornek.supabase.co` ile derlenip doğrulandı. Canlı akış denemesi: NBA 6, EuroLeague 11, Süper Lig 4 video.
- Kullanıcı onayıyla `highlights` Edge Function canlı projeye kuruldu (sürüm 1, `verify_jwt: false`); ilk çağrı NBA 6, EuroLeague 10, Süper Lig 4 video döndürdü, CORS `*`.
- Canlı denetim (bulut sunucusundan): NBA videosu sayfada oynadı; beIN Süper Lig videosu "ülkende yok", EuroLeague videosu "içerik kullanılamıyor" verdi (bölge ya da gömme kısıtı; Türkiye'deki cihazda doğrulanmalı). Her karta "YouTube'da aç" bağlantısı eklendi.
- Kabul ölçütü: Edge Function canlı projeye `verify_jwt: false` ile kurulunca `https://vvfqmkauoxwdutmzsujn.supabase.co/functions/v1/highlights` üç ligi döndürmeli; canlı sitede sekmeler video göstermeli.

## 6 Aralık 2026 · Claude Code · Supabase connector ve güvenlik

- Kullanıcı Supabase connector'ını bağladı; Claude canlı projeye (`vvfqmkauoxwdutmzsujn`) okuma ve onaylı değişiklik yapabilir. Doğrulama: 23 beceri, 5 yeni RPC, `platform_skill_guard` var; 1 admin, 1 oyuncu, 0 cihaz, 0 puan.
- Kullanıcı onayıyla canlıda `revoke execute on function public.rls_auto_enable() from public, anon, authenticated;` çalıştırıldı (Supabase'in kendi olay tetikleyicisi yardımcısı; tetikleyici etkin kalır, yalnız REST'ten çağrı kapandı). Güvenlik danışmanının kalan uyarıları tasarım gereği: RLS açık/kuralsız özel tablolar, yetkiyi içeride denetleyen `security definer` RPC'ler, herkese açık ders onay etiketi.

## 6 Aralık 2026 · Claude Code · Yeni beceriler

- **Değişiklik** 23 beceri: `layupLeft`, `closeShot`, `drive` eklendi, `layup` = Sağ turnike. Yeni animasyonlar (`layupFrames`, `drive`). Migration `20261206000100_skill_list_v2.sql` sunucu listesini günceller. [Karar](DECISIONS.md#2026-12-06--turnike-sağsol-yakın-şut-ve-adam-geçme)
- **Test** Vitest 1016, Playwright 52 + 1 takılan quiz erişilebilirlik testi (tek başına ve değişiklik öncesi 3 tekrarda geçti; ilgisiz), native Supabase platform testi 11/11 (yeni becerilerle kayıt).
- **Yayın sırası** Önce canlı veritabanında migration, sonra `main`. Ters sırada yeni beceriye puan kaydı sunucuda reddedilir.

## 6 Aralık 2026 · Claude Code · Yerel profil aktarımı

- **Değişiklik** Oyuncu portalında "Bu cihazdaki ilerleme" paneli ve açılışta tek seferlik aktarım (`src/platform/importLocal.ts`, `main.tsx`, `outbox.recordPlatformEvents`). [Karar](DECISIONS.md#2026-12-06--yerel-profilin-platform-oyuncusuna-aktarımı)
- **Test** Vitest 1016 (2 yeni), Playwright 53 (5 atlandı), lint, tsc, build; native Supabase platform testi 11/11 (tarayıcı akışında sentetik yerel profil aktarıldı, sunucuda ders/oyun/cevap olayları var, yetenek puanı yok, yerel profil duruyor).
- **Sıradaki** Ayaz'ın iPad'inde: admin panelinde oyuncu oluştur, davet bağlantısını iPad'de aç, yerel profili seç, aç; admin raporunda derslerin göründüğünü doğrula.

## 5 Aralık 2026 · Claude Code · Canlı yayın `876f79b`

- Kullanıcı üç migration'ı canlı Supabase projesine (`vvfqmkauoxwdutmzsujn`, panelde "caniskeceli-svg's Project") uyguladı; `basket-taktik-2b2-test` test projesidir. Dışarıdan doğrulama: beş yeni RPC oturumsuz çağrıda `42501` döndü (var ve kapalı). `main` `876f79b`'ye hızlı ileri sarıldı, Pages dağıtımı başarılı, canlı pakette `#/ozetler` var.
- **Sıradaki** Ayaz kurulumu (münferit oyuncu, cihaz ve veli bağlantısı, ilk değerlendirme) ve fiziksel telefonda doğrulama.

## 5 Aralık 2026 · Claude Code · Yetenek puanı yetkili hesaplara taşındı

- **Araç ve dal** Claude Code, bulut kapsayıcısı. `claude/yetenek-karti`, başlangıç `a450f98`. Canlı Supabase'e dokunulmadı (yetki yok). Sentetik veri.
- **Değişiklik** Uygulama içi PIN'li değerlendirme kaldırıldı; çocuk kartı ve antrenmanı görür. Platform oyuncu sayfasına (yönetici, okul, veli) "Yetenek Kartı" paneli: kart, geçmiş, yetkiliyse "Yetenekleri puanla" formu. Yetki: yönetici, oyuncunun okulu (her personel rolü), okulsuz oyuncunun velisi; okul oyuncusunun velisi salt okunur. Yeni migration `20261205000100_skill_assessments.sql`. Davetler paylaşılabilir bağlantı olarak da verilir; bağlantı kodu hazır doldurur. Cihaz geçmişi dakikada bir ve öne gelince yenilenir. [Karar](DECISIONS.md#2026-12-05--yetenek-puanını-yetkili-hesaplar-verir) · [Şema](DATABASE_ARCHITECTURE.md#yetenek-kartı-değerlendirmeleri)
- **Test** tsc, ESLint, Vitest 1013, Playwright 53 (5 atlandı), build; yerel native Supabase ile platform sunucu testi 11/11 (yeni yetki alt testi ve tarayıcı akışı: yönetici puanlar → cihaz görür → münferit veli puanlar → okul puanlar; davet bağlantıları).
- **Maç Özetleri (ek)** `#/ozetler`: üç resmî kaynağa dış bağlantı (gömme yok). Smoke testine eklendi. [Karar](DECISIONS.md#2026-12-05--maç-özetleri-resmî-sayfalara-bağlantıdır)
- **Canlı için gerekli** Yedek alındıktan sonra sırayla `20261204000100_academy_review.sql`, `20261204000200_academy_activity.sql`, `20261205000100_skill_assessments.sql`. Migration olmadan Platform'daki Yetenek Kartı paneli hata gösterir ve puan girilemez.
- **Sıradaki** Kullanıcıyla Ayaz kurulumu: yönetici panelinde münferit oyuncu, cihaz bağlantısı, veli bağlantısı, ilk değerlendirme. Fiziksel telefonda doğrulama.

## 5 Aralık 2026 · Claude Code · Canlı yayın (kullanıcı isteğiyle)

- **Yayın** Kullanıcı "her şeyi main'e push edelim" dedi. `claude/yetenek-karti` (`b4abcc1`; Faz 2C + Faz 3 + Yetenek Kartı ve antrenman) `main`'e hızlı ileri sarmayla gönderildi. [Pages dağıtımı](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47524695438) başarılı; canlı paket yeni ekranları içeriyor. Önceki canlı sürüm `4fda491`; geri dönüş `deploy.yml` geri dönüş paketiyle ya da `main`'i `4fda491` içeriğine döndüren commit'le yapılır.
- **Atlanan ön koşullar** Faz 2C yayın planındaki güncel üretim yedeği, fiziksel telefon provası ve iki migration (`20261204000100_academy_review.sql`, `20261204000200_academy_activity.sql`) bu yayından önce yapılmadı; Claude'un canlı Supabase yetkisi yok. Etki: Platform raporlarındaki "Akademi etkinliği" paneli ve uzman inceleme paneli hata mesajı gösterir, ders onay etiketi "iç inceleme" kalır. Çocuk uygulaması, eşitleme ve mevcut raporlar etkilenmez (yeni sunucu çağrısı yok).
- **Sıradaki** Yetkili kişi canlı veritabanı yedeğini alıp iki migration'ı sırayla uygulamalı ve Platform rapor/inceleme panellerini doğrulamalı. Fiziksel telefonda Oyun Salonu, Yetenek Kartı ve antrenman denenmeli.

## 5 Aralık 2026 · Claude Code · Yetenek Kartı

- **Araç ve dal** Claude Code, bulut kapsayıcısı. `claude/yetenek-karti`, Faz 3 dalının üstünde, başlangıç `586e46d`. `main`, Pages ve canlı Supabase'e dokunulmadı. Gerçek kullanıcı verisi ve çocuğun gerçek adı kullanılmadı.
- **Değişiklik** `#/yetenek` Yetenek Kartı ve veli PIN'li `#/yetenek/degerlendir`. 5 grupta 20 beceri, 1–99 yaşa göre puan, tarihli geçmiş, değişim, en fazla 3 odak hedefi, saha çalışmaları ve oyun/akademi/IQ/Kişisel Antrenman bağlantılı gelişim planı. Kayıtlar `progress` içinde `sk:` anahtarlarıyla; sunucu şeması değişmedi. Ana sayfaya kutu eklendi. [Karar](DECISIONS.md#2026-12-05--yetenek-kartı-kayıtları-ve-veli-kilidi)
- **Test** Vitest 1002 (7 yeni model testi), Playwright 51 (5 atlandı; 2 yeni yetenek kartı testi), tsc, lint, build. Platform ve aile sunucu testleri bu değişiklikte yeniden çalıştırılmadı (sunucu kodu değişmedi). 360 px ekran görüntüleri incelendi.
- **Antrenman (ek)** 20 becerinin özgün animasyonlu çalışması, izle → sahada say → ödül akışı, ⚡ bonusu (3 çalışma = +1, en fazla +3, gerçek puandan ayrı, yeni değerlendirmede sıfırlanır), günlük sınır 2, haftalık hedef 4, 7 rozet. Vitest 1011, Playwright 53 (5 atlandı) geçti. [Karar](DECISIONS.md#2026-12-05--animasyonlu-antrenman-ve--bonusu)
- **Sıradaki** Animasyonların antrenör incelemesi ve çocukla deneme. Kullanıcı görünürlük tercihini (rakam + gelişim karışımı) ve beceri listesini doğrulamalı. Koç değerlendirmesi Platform'dan sunucu yetkisiyle; veli panelinde kart ve gelişim grafiği. Yayın Faz 3 kararıyla birlikte değerlendirilir.

## 4 Aralık 2026 · Claude Code · Faz 3 Game Center

- **Araç ve dal** Claude Code, bulut kapsayıcısı. `claude/faz-3-game-center`, başlangıç `a27753e`. `main`, Pages ve canlı Supabase'e dokunulmadı. Gerçek kullanıcı verisi ve gizli anahtar kullanılmadı.
- **Değişiklik** `#/oyunlar` Oyun Salonu oldu. Ortak Game SDK (`src/gamecenter/`), 21 yeni oyun (7 arcade/sokak, 8 taktik, 6 beceri), eski 9 mini oyun ve Sen Savun salona bağlandı; toplam 31 ayrı oyun. Kayıtlar `progress` içinde `gc:` anahtarlarıyla, platform olayları oturum UUID'siyle tutulur. Duraklatılmış ve arka plandaki süre aktif süreye sayılmaz. Retro Hoops hoops88 (MIT) mekaniğinden uyarlandı; lonski67/hoops kullanılmadı. [Faz 3 teslimi](RELEASE_PHASE_3.md) · [Karar](DECISIONS.md#2026-12-04--game-center-kayıtları-ve-lisans-sınırı)
- **Test** Vitest 994, Playwright 49 (5 atlandı), Platform sunucu 10 (tarayıcı dahil), aile sunucu 11 (1 atlandı). 537 ders, 110 taktik, 74 senaryo doğrulandı. Platform tarayıcı testindeki servis çalışanı beklemesinin gerçekte beklemediği bulundu ve düzeltildi. Kod adayı `1f06bc5` için GitHub Actions başarılı. [CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47351759400) Fiziksel telefon, gerçek ses ve PWA güncelleme bildirimi provası yapılmadı.
- **Önizleme** Gizli claude.ai önizlemesi, sentetik yerel veri, Supabase bağlantısı yok: https://claude.ai/artifact/2mWac9JGnGJGdETjRfW46r
- **Sıradaki** Faz 3 yayın değerlendirmesi kullanıcıda. Kabul ölçütleri: fiziksel telefonda dokunma tuşları, yatay düzen ve ses; Faz 2C üretim yedeği ve migration kararıyla birlikte yayın sırası; eski beceri oyunlarının iç mekanik iyileştirmesi ve tuval metinlerinin İngilizcesi isteğe bağlı takip. Faz 4 ve 5 başlatılmadı.

## 4 Aralık 2026 · Codex · Faz 2C yayın beklemesi ve Faz 3 devri

- **Yayın durumu** Kullanıcı fiziksel telefon denemesini erteledi ve Faz 2C canlı yayınını beklemeye aldı. Canlı `main` ve Pages `4fda491`. Üretimde şema, izin veya veri değişikliği yapılmadı. [Önceki Pages dağıtımı](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47321613645)
- **Ürün adayı** `codex/faz-2c-akademi` üzerindeki `4f315d8492a376fe9c85d1f9c60b323139f39c4f`. 537 ders, 110 taktik, 74 oynanabilir senaryo. Ürün kodu devir belgesi güncellemesinden önceki adayla aynı. [Aday CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47338401188) · [Faz 2C raporu](RELEASE_PHASE_2C.md)
- **Test kanıtı** Adayın 934 Vitest, 41 Playwright, 12 yalıtılmış aile ve 9 yalıtılmış Platform testi geçti. Beş tarayıcı koşulu karşı cihaz profilinde atlandı. Yerel PWA güncellemesi, çevrimdışı açılış ve geri dönüş geçti. Geçici HTTPS önizlemesinde mobil Chrome emülasyonu eski paketi açtı, güncellemeyi onaylayıp yenileme sonrası yeni pakete geçti ve sentetik ders kaydını korudu. Son ek HTTPS koşusu Maça Hazırlan test seçicisinde durdu. Maça Hazırlan ve Film Room için tam yerel Playwright kapsamı önceki aday koşusunda mevcut. **Faz 2C fiziksel telefon testi yapılmadı.** Geçici HTTPS bağlantısı kapatıldı.
- **Yayın ön hazırlığı** Canlı PostgreSQL 17.12’de iki Akademi migration’ının kullandığı Platform yardımcıları ve migration’ların henüz uygulanmadığı salt okunur kontrolle doğrulandı. Önceki Pages arşivinin SHA-256 özeti ve varlık adları canlı paketle eşleşti. Kaynak ve dağıtım kaydı GitHub’da. Actions paketinin süresi dolarsa `4fda491` kaynak ve dağıtım ayarlarıyla geri dönüş paketini yeniden hazırla. Yeni üretim veri yedeği ve geri yükleme provası bekliyor.
- **Yayın devamı** Kullanıcı yayını yeniden başlattığında önce güncel üretim yedeğini ayrı ortamda geri yükle. Fiziksel telefonda Pro/Elite, Maça Hazırlan, Film Room, yatay senaryo, çevrimdışı ders ve PWA güncellemesini yeni güvenli HTTPS provasında doğrula. Ardından yalnız `20261204000100_academy_review.sql` ve `20261204000200_academy_activity.sql` sırasıyla uygulanabilir. Arşivler, ilerleme, Auth, veli/okul/oyuncu/Admin kapsamları ve eşitleme doğrulandıktan sonra Faz 2C adayını `main` ile birleştir ve Pages’i doğrula. Geri dönüşte kullanıcı kayıtlarını ve inceleme geçmişini koru. Gerçek antrenör onayı henüz yok. [Yayın sırası ve geri dönüş](RELEASE_PHASE_2C.md#main-yayını-için)
- **Claude dalı** `claude/faz-3-game-center`, Faz 2C kodu ve bu devirden başlar. Faz 2C canlıya çıkmadan Faz 3 geliştirmesi bu dalda yetkili. Bu dalı ana yayına dahil etme. Depodan ve Claude’un bulut ortamından devam et. [Game Center dalı](https://github.com/caniskeceli-svg/basketball-coaching/tree/claude/faz-3-game-center)

## Claude Code için Faz 3 görev metni

Basket Taktik’in oyun bölümünü Faz 3 Game Center’a dönüştür. Oyuncuların eğitim dışında da kendi istekleriyle açıp oynayacağı bir basketbol oyun salonu geliştir. GitHub deposu `caniskeceli-svg/basketball-coaching`, çalışma dalı `claude/faz-3-game-center`. Uzaktan bu dalı fetch et ve mevcut ucundan başla. Git kökünü, upstream’i ve çalışma ağacını doğrula. `PROJECT_RULES.md`, `CLAUDE.md`, `docs/HANDOVER.md`, `docs/DEVELOPMENT_STATUS.md`, `docs/BACKLOG.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/GAME_ENGINE_DESIGN.md` ve `docs/TEST_STRATEGY.md` ile başla. Kullanıcı değişikliklerini koru. Bilgisayarım kapalı olacak. Kaynak, devir ve test kurulumu için GitHub ile kendi bulut çalışma ortamını kullan.

### Sürüm ve yetki

- Faz 2C ürün adayı `4f315d8492a376fe9c85d1f9c60b323139f39c4f`, `codex/faz-2c-akademi` dalında. [Aday CI](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47338401188). Game Center dalı bu kodu ve güncel devir belgelerini içeriyor.
- Bu tabanda **537 ders, 110 taktik animasyonu, 74 oynanabilir eğitim senaryosu**, Film Room, Maça Hazırlan, Kişisel Antrenman, Seviye Önerisi, iki dilli sözlük, sürüme bağlı antrenör incelemesi ve Platform ilerleme entegrasyonu var. Gerçek antrenör incelemesi bekliyor. Geçmiş kullanıcı kimliklerini, mevcut işlevleri ve ilerleme biçimini koru.
- Faz 2C’de 934 Vitest, 41 Playwright, 12 izole aile ve 9 izole Platform testi geçti. Beş Playwright koşulu karşı cihaz profili nedeniyle atlandı. Yerel PWA geçişi, çevrimdışı açılış ve geri dönüş geçti. **Fiziksel telefon testi yapılmadı. Yayın beklemede.**
- Canlı Pages ve `main` `4fda491` üzerinde. Bu devrin yetkisi Faz 3 geliştirme dalı, sentetik test, belge, commit ve push ile sınırlı. Faz 2C’yi yayımlama, `main`e merge veya push yapma, Pages dağıtımı başlatma, canlı Supabase’e bağlanma ya da değiştirme. Adaydaki iki Akademi migration’ını üretimde uygulama. Gerçek kayıt, gizli anahtar, yerel Windows dosyası ve önceki localhost veya geçici telefon bağlantısı kullanma. Ücretli hizmet için ayrı onay gerekir.

### 3A · Oyun salonu ve ortak Game SDK

Mevcut dokuz mini oyunu ve çalışan oyun/hikâye modlarını envanterleyip koru. Oyun kimlikleri, kişisel rekorlar, tarihçe ve ilerleme uyumlu kalmalı. Mevcut altyapıyı uygun yerlerde yeniden kullan. Ortak SDK benzersiz kimlik, başlatma, duraklatma, devam, yeniden başlatma, bitiş, skor, zorluk, XP, kişisel rekor, başarılar, istatistikler, aktif süre, beceri etiketleri, ses, klavye, dokunmatik kontrol, çevrimdışı çalışma ve mevcut ilerleme kaydını desteklesin. Oyunları açıldıklarında yükle. İleride koç görevleri, kariyer görevleri, oyuncu özellikleri, turnuvalar, kupalar, sahalar, özelleştirme ve başarılarla ilişkilendirilebilecek sözleşmeyi hazır tut.

Oyun salonunda **Taktik, Beceri, Arcade, Sokak basketbolu ve İki kişilik** kategorileri olsun. Öne çıkanlar, favoriler, son oynananlar, rekorlar, arama, zorluk, kısa açıklama, **Nasıl oynanır?**, öneriler ve yeni oyunlar sağla. Kategoriler gerçek oyun özelliklerini yansıtsın. İlk eylem kısa ve anlaşılır olsun.

### 3B · Arcade oyunları ve araştırma

NBA Jam, NBA Street, Hoop Land, Basket Random, NBA 2K, Basketball Stars, Basketball Legends, Dunk Shot ve benzer başarılı oyunları araştır. Kontrol, oynanabilirlik, fizik, grafik, animasyon, özel hareket, mod, zorluk, turnuva ve yerel çok oyunculu akışlardan tasarım sonuçları çıkar. `CarlosSardo/hoops88` ve `lonski67/hoops` GitHub depolarında kod ve her varlığın lisansını ayrı doğrula. Uygun olanı kaynak ve atıfla kullan. Hakları belirsiz veya tescilli kodu, karakteri, görseli, sesi, markayı ve oyun seviyesini kullanmadan özgün tasarım üret. Lisansı belirsiz aday için özgün alternatifle ilerle.

- **Jam Arena**. Hızlı 2v2 arcade maçları, abartılı smaçlar, kombo, özel hareket, akıcı animasyon, arcade skor ve ses. Uygun mevcut motor bileşenlerini kullan.
- **Street Battle**. 1v1 sokak basketbolu, çalım, hareket kombinasyonları, özel hareket ve farklı rakip davranışları.
- **Crazy Basketball**. Basit kontrollerle fizik tabanlı komik basketbol. Uygunsa aynı cihazda iki kişilik oyun.
- **Retro Hoops**. HOOPS ’88 gibi adayları değerlendir. Uygun lisanslı entegrasyon veya özgün retro oyun.
- **Basket Pinball**, **Basketball Pong** ve **Basketball Boss Battle**. Sırasıyla fizik, hedef ve kombo, hızlı refleks ve farklı rakip davranışlarına karşı görevler.

İlk dört arcade oyunu tam oynanış döngüsü, tekrar oynama değeri ve görsel/ses geri bildirimiyle teslim et. Retro piksel, modern 2D, arcade, stilize karakter veya taktik saha görünümünü oyuna göre seç. Karakter, hareket, ses, başlangıç/bitiş ekranları, okunabilir kontroller, mobil yerleşim ve erişilebilirliği çalışan oyunda dene. Ücretli varlık ve altyapı kullanma.

### 3C · Taktik ve beceri oyunları

**Boş Alan Avcısı** topsuz yerleşim ve alan açmayı, **Pas mı, Şut mu, Sürüş mü?** hareketli savunmada karar vermeyi, **Sayısal Üstünlük** 2v1 ve 3v2 pas/şut zamanını, **Baskıdan Kurtul** baskı altında pas açısı ve top çıkarmayı öğretsin. **Takımını Kurtar** yardım ve geri dönüşü, **Seti Hatırla** hareket sırasını, **Perde Ustası** zamanlama ve alternatifleri, **Pas Arası** pas okuma ve yerleşimi işlesin. Mevcut **Sen Savun** oyununu geliştir.

Mevcut şut, pas, slalom, top sürme ve smaç oyunlarını koru ve iyileştir. **HORSE, Around the World, Buzzer Beater, Serbest Atış Yarışması, Ribaund Savaşı ve Refleks Challenge** adaylarına ayrı kural, karar veya girdi döngüsü tasarla. Anlamlı ölçüde özgün ek oyunlarla en az **30 gerçekten oynanabilir oyun** hedefini tamamla. Renk, isim, mesafe, skor sınırı ve zorluk varyantları tek oyun sayılır. Ana simülatörü ve Akademi senaryolarını sayıya katma. Küçük egzersizleri tam saha maç olarak sunma.

### 3D · Platform ve kabul

Oyun sonuçları, aktif oyun süresi, XP, rekor ve gelişim mevcut oyuncu hesabı ve eşitleme kuyruğuna bağlansın. Çevrimdışı sonuçlar bağlantı geldiğinde eşitlensin. Tekrar gönderim, yeniden deneme ve çakışma çift XP veya çift kayıt üretmesin. Veli yalnız kendi çocuğunu, okul yöneticisi yetkili öğrencilerini, Platform Admin oyun bazında kullanım ve toplu istatistikleri görsün. Mevcut sunucu izinlerini, Auth’u ve veri saklama/geri yükleme davranışını koru. Aktif süre duraklatılan ve arka plandaki oyunu saymasın. Oyun puanını gerçek sportif yetenek ölçüsü olarak sunma. Ödül kutusu, kumar, reklam ve zorlayıcı ekran süresi mekanikleri ekleme.

Her oyunda başlangıçtan gerçek bitişe kadar oynanışı, başlat/duraklat/devam/yeniden oyna akışını, skor ve sonuç kaydını test et. Masaüstü klavye ve uygun telefon dokunma kontrollerini, yatay/dikey düzeni, ses, performans, tembel yükleme, PWA güncelleme, çevrimdışı açılış ve eşitlemeyi dene. Akademi, maç simülatörü, 537/110/74 envanteri, mevcut oyunlar ve rekorlar için regresyon çalıştır. Gerçek izin kanıtını yalıtılmış sentetik Supabase’de al. Kullanılan ortam ve çalıştırılamayan kontrolleri açıkça yaz. Sırf sayfa açıldığı için oyunu tamamlanmış sayma. Yarım kalan oyunu sayıya katmadan gerekçesiyle raporla.

### Teslim

3A, 3B, 3C ve 3D’yi ayrı kullanıcı onayı beklemeden sırayla ilerlet. İlgili proje belgelerini ve lisans/atıf kaydını güncelle. **Tam oyun listesi, her oyunun mekaniği ve kontrolleri, hazır entegrasyonların lisansı, özgün geliştirmeler, oyun içi ekran görüntüleri, mümkünse kısa oynanış kayıtları, testler, performans, bilinen eksikler, güvenli mobil önizleme, GitHub commit’i ve o commit’in CI sonucu** ile Türkçe teslim et. Önizleme mümkünse kendi ortamından HTTPS ile ve sentetik verilerle çalışsın. Adayı feature dalına commit/push et ve tam commit’in Actions sonucunu doğrula. Faz 3 yayın değerlendirmesinde dur. Faz 4 tam saha/5v5 ve Faz 5 MyPlayer/MyCareer geliştirmesine başlama.

Şimdi `claude/faz-3-game-center` üzerinden 3A ile başla.

## 4 Aralık 2026 · Codex · Faz 2C

- **Aday** `codex/faz-2c-akademi`. Canlı taban `4fda491`, önceki Claude dalı `85e968c`. 537 ders, 110 özgün taktik ve mevcut maç motorunda 74 senaryo. Önceki ders kimlikleri ve ilerleme biçimi korunuyor.
- **Yeni akışlar** Akademi ünite görünümü, Film Room, Maça Hazırlan, Kişisel Antrenman, Seviye Önerisi, ders içi sözlük, antrenör incelemesi ve Platform çalışma sayıları. [Teslim](RELEASE_PHASE_2C.md)
- **Kanıt** Yerelde 934 Vitest, 41 Playwright, 12 aile ve 9 Platform testi geçti. Beş Playwright koşulu karşı cihaz profilinde atlandı. Yerel Chrome’da güncelleme ve önceki PWA’ya dönüşle v1/v2 kayıtları korundu.
- **Sıradaki** Canlı yayın için adayın fiziksel telefon kontrolünü ve ayrı kullanıcı onayını kaydet. Üretim geçişi iki yeni migration gerektirir. İlk gerçek inceleyici yetkisi ve dersin antrenör onayı ayrı kayıtlardır. [Yayın işlemleri](RELEASE_PHASE_2C.md#main-yayını-için)

## 4 Aralık 2026 · Codex · Canlı yayın

- **Yayın** `4fda491` güvenli biçimde `7d6f69a` üzerinden `main` dalına ilerletildi. Pages dağıtımı ve canlı paketin açılışı doğrulandı. [Canlı uygulama](https://caniskeceli-svg.github.io/basketball-coaching/) · [Dağıtım](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47321613645)
- **Canlı veri** Dört migration tek işlemde uygulandı. Özel arşivde 366 eşitleme kaydı ve 168 günlük yedek, ayrı veritabanında geri yüklenen şifreli kopyayla içerik düzeyinde eşleşti. Eski dört RPC kaldırıldı. Canlı Data API eski okuma isteğini ve özel arşiv erişimini reddetti.
- **Kimlik ve panel** Onaylanan doğrulanmış hesap tek Platform Admin olarak etkinleştirildi. E-posta onayı açık ve davetli cihaz girişinde anonim oturum açık. Yetkisiz yönetici çağrısı reddedildi. Mevcut doğrulanmış oturumla canlı backend üzerinde genel bakış, münferit oyuncu ve okul oluşturma formları ve veli ekranı açıldı. Canlıya sentetik hesap veya kayıt eklenmedi. [Platform Admin](https://caniskeceli-svg.github.io/basketball-coaching/#/platform/admin)
- **Kanıt** Son adayın GitHub koşusunda 763 birim testi ve 35 tarayıcı testi geçti. Beş tarayıcı koşulu karşı cihaz profilinde atlandı. Önceki ayrı projede kayıt ve veli raporu uçtan uca geçti. Kullanıcı fiziksel telefonda internetsiz ders açılışını ve yenilemeyi doğruladı. Gerçek Pages adresinde eski sekme kapatılıp açıldığında yeni paket ve geçiş duyurusu yüklendi. [Aday kontrolleri](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47320558665)
- **Eski aileler** Geçiş duyurusu eski aile bağlantısında ve Ayarlar’da eski kaydı olan cihazlarda gösterilir. Yerel kayıtlar cihazda kullanılabilir. Yalnız bulut geçmişi bağımsız sahiplik doğrulanınca yeni aileye aktarılır. Açılmış aktarım vakası yok. [Güvenli aktarım ve geri dönüş](SECURITY_AND_PRIVACY.md#eski-ailelerin-aktarımı)
- **Sıradaki** Yalnız gerçek kayıt ve davetlerle ilk kullanımı izle. Kritik sorunda aile ve platform API’lerini kapat, Pages’i `local_only` girdisiyle yayınla ve özel arşivleri koru. Geçici telefon test bağlantıları artık erişilemiyor. Ücretsiz sentetik Supabase projesi ve test girişleri duraklatıldı.

## 4 Aralık 2026 · Codex · Telefonda ilk çevrimdışı açılış

- **Sorun** `a368387` adayında çevrimiçi ilk giriş çalıştı. Telefonda bağlantı kesilince ders açılmadı. Aynı HTTPS önizlemesinde etkin servis çalışanı ilk sekmeyi henüz denetlemiyordu. İlk çevrimdışı dokunuş başarısız oldu, yenilenen sekmede ders açıldı.
- **Düzeltme** Önbellek kurulumu bitince servis çalışanı ilk sekmenin isteklerini de karşılar. Hazır bildirimi denetim başladıktan sonra görünür. Bekleyen sürümün etkinleşmesi için güncelleme düğmesi korunur.
- **Doğrulama** Aynı HTTPS önizlemesinde temiz mobil Chrome profili, ilk sekmede internetsiz dersi açıp yeniledi. Önceki paketten güncellenen sentetik profil korundu ve internetsiz açıldı. `7d6f69a` ile yerel PWA güncellemesi, geri dönüş ve veri koruması geçti. Kullanıcı fiziksel telefonda uçak modunda ders açılışını ve sayfa yenilemeyi doğruladı. [Düzeltme CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47297852404)
- **Geçiş öncesi** Güncel şifreli kopya 366 eşitleme kaydı ve 168 günlük yedekle ayrı veritabanına geri yüklendi. İlk doğrulamadaki 167 yedeğin tamamı yeni kopyada aynı içerikle duruyor. Kullanıcı arşivi, eski eşitlemenin kapatılmasını, ilk yönetici yetkisini ve Pages yayınını onayladı. Eski bağlantı ve cihaz uyarıları, yedekleme ve kanıtlı bulut geçmişi aktarımını Türkçe ve İngilizce anlatır.

## 4 Aralık 2026 · Codex · Canlı giriş ve yedek doğrulaması

- **Aday** `a368387` ve geliştirme dalı `claude/basket-taktik-app-kme8nv`. Canlı Pages `7d6f69a`. [Adayın CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47125465828)
- **Yedek** Üretimden alınan şifreli kopya Windows'ta yalıtılmış veritabanına geri yüklendi. 366 aile, 167 yedek ve içerik özetleri kaynakla eşleşti. Geri yükleme kopyasında eski dört RPC'nin istemci izinleri kapalıydı. Geçici veritabanı durduruldu. Üretim bakımında son yazıları kapsayan yedek alınır.
- **Canlı e-posta girişi** İlk yönetici için onaylanan hesap yeni kodla giriş yaptı. Salt okunur sunucu kontrolü doğrulanmış e-postayı ve kod gönderiminden sonra açılan oturumu gösterdi. Panelin `platform_context` işlevi ve yönetici tablosu henüz kurulmadığı için giriş sonrasında genel kod uyarısı gösterildi.
- **Kalan** Kullanıcının fiziksel telefon denemesi bekleniyor. Ardından onay koşullarıyla canlı geçiş, doğrulanmış hesaba ilk yönetici yetkisi ve Pages yayını yapılacak. Eski aile koduyla eşitleme kapanır. Yalnız sunucudaki gelişim geçmişi, bağımsız sahiplik doğrulamasından sonra aktarılır. [Yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 3 Aralık 2026 · Codex · Canlı e-posta uyumu

- **Başlangıç** `c157ae7` ve geliştirme dalı `claude/basket-taktik-app-kme8nv`. Canlı Pages commit’i `7d6f69a`.
- **Canlı e-posta** Kullanıcı Brevo göndericisini doğruladı ve canlı SMTP’yi kaydetti. Kayıt ve tekrar giriş şablonları doğrulama kodu gönderiyor. İlk yöneticiye özel kodun e-posta sağlayıcısında teslimi görüldü. Yönetici oturumu ayrı doğrulanacak.
- **Düzeltme ve prova** Aile giriş ekranı mevcut sekiz haneli üretim kodunu ve altı haneli test kodunu kabul eder. Gerçek sekiz haneli Auth koduyla 12 sentetik aile sunucu ve Chrome testi geçti. Tip denetimi, lint ve 763 Vitest başarılı. Telefon önizlemesi ayrı test projesine bağlı güncel paketi sunuyor.
- **Kalan yayın koşulları** Canlı aile yedeğini ayrı yerel veritabanında doğrula. İlk yöneticinin doğrulanmış kimliğini ve fiziksel telefon sonucunu kaydet. Eski eşitleme kapanınca yalnız sunucuda kalan gelişim geçmişi bağımsız sahiplik kontrolünden sonra yeni aileye aktarılır. [Yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 3 Aralık 2026 · Codex · Ana yayın hazırlığı

- **Git** Başlangıç `0d7b300` ve geliştirme dalı `claude/basket-taktik-app-kme8nv`. Canlıda `7d6f69a` ve bu commit adayın atası. [Mevcut Pages yayını](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46509324004)
- **Aday doğrulaması** Tip denetimi, lint ve derleme başarılı. 763 Vitest, 33 Playwright, 12 aile servisi ve 7 platform servisi/tarayıcı testi geçti. Beş Playwright koşulu klavye ve dokunma ayrımı nedeniyle karşı profilde atlandı. 315 ders, 80 taktik ve 52 senaryo doğrulandı. Önceki PWA’dan güncelleme, çevrimdışı açılış ve geri dönüş sentetik yerel veriyi korudu.
- **Ayrı Supabase** Adayın HTTPS paketinde altı haneli test e-postasıyla yönetici, okul ve veli girişi geçti. Okul kapsamı, mobil veli gelişim raporu ve velinin yönetici ekranına erişiminin reddi doğrulandı. Üretim paketinde test hesabı, parolası ve test Supabase adresi bulunmadı.
- **Canlı ön inceleme** Salt okunur denetimde 366 eski aile kaydı, 167 yedek, açık dört eski RPC, sekiz haneli OTP ve kapalı anonim giriş bulundu. Özel SMTP ve yönetilen yedek yok. Aile ve platform şemaları henüz uygulanmamış.
- **Yayın kapısı** Canlı Supabase için özel onay, saklı yedek ve geri yükleme kontrolü, altı haneli canlı e-posta teslimi, ilk yönetici ve fiziksel telefon doğrulaması bekliyor. Kullanıcı bu oturumda koşullar sağlandığında `main` ve Pages yayınına onay verdi. Sorunda iki API kapatma betiği ve `local_only` Pages paketi hazır. [Yayın sırası](SECURITY_AND_PRIVACY.md#yayın-sırası-ve-geri-dönüş)

## 3 Aralık 2026 · Codex · Platform yönetimi test teslimi

- **Başlangıç** `0d7b300`, `claude/basket-taktik-app-kme8nv`. Platform uygulaması ve migration’lar çalışma ağacında. Uzak dalın bu başlangıçtaki [CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47054031625) başarılı.
- **Teslim** Platform Admin, münferit oyuncu, okul yöneticisi, kayıt ve cihaz daveti, çoklu veli, erişim iptali ve gelişim raporları. Ayrı sentetik Supabase projesine yalnız `platform` migration’ları uygulandı. Test parolası girişi sadece bu derlemenin `VITE_PLATFORM_TEST_LOGIN` ayarında etkin.
- **Doğrulama** Gerçek Auth ve PostgREST ile iki okul, okul değişimi, yedek cihaz, birden fazla veli, gerçek ders ilerlemesi ve salt okunur takip. Yerel Chrome testinde çevrimdışı ders daha sonra sunucuya ulaştı. HTTPS önizlemesinde yönetici, okul yöneticisi ve mobil boyutta veli raporu açıldı. [Test kapsamı](TEST_STRATEGY.md)
- **Sıradaki** Kullanıcının masaüstü ve fiziksel telefon denemesini kaydet. Eski bir yerel profili kalıcı hesaba bağlamak gerekirse sahipliği ve kapsamı doğrula. Koç ve yardımcı koç ekranları mevcut yol haritasında. Canlı yayın, veri geçişi ve `main` için ayrı onay gerekir.

## 3 Aralık 2026 · Codex · Yönetici paneli ve kayıt önceliği

- **Başlangıç** `0d7b300`, `claude/basket-taktik-app-kme8nv`.
- **Ürün kararı** Önce platform yöneticisi paneli, münferit oyuncu kaydı ve aile takibi. Aynı oyuncu hesabı modeliyle basketbol okulu kaydı, okulun tek kullanımlık oyuncu daveti, ayrı aile takibi ve yöneticiye okul bazında öğrenci sayısı. [Ürün önceliği](BACKLOG.md#ürün-önceliği--yönetici-paneli-ve-oyuncu-kaydı)
- **Doğrulanan mevcut kapsam** Faz 2B.2 daveti çocuğun cihazını veli tarafından açılmış aileye bağlar. Yerel ders, cevap ve oyun kayıtları var. Oyuncu ve okul hesabı, yönetici paneli, aileye özel takip ekranı ve aktif süre ölçümü açık. Ayrı test projesinin aile eşitlemesi provası tamamlandı. Canlı aile eşitlemesi için ayrı yayın onayı bekliyor.

## 3 Aralık 2026 · Codex · Faz 2B.2 yayın provası

- **Başlangıç** `0d7b300e2233c9ba0ade2ffbf687199e34b52d0e`, `claude/basket-taktik-app-kme8nv`. Yerel repo `C:/basket-taktik/basketball-coaching`. [Aday CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/47054031625)
- **Kapsam** Kullanıcı ayrı test projesini ve telefon önizlemesini onayladı. Ücretsiz `basket-taktik-2b2-test` projesinde sentetik kayıtlar, Ethereal test e-postası ve günlük saklama işi kullanıldı. Ürün kodu aynı adayda. Güncel değişiklikler prova ve backlog belgelerinde yerel çalışma ağacında.
- **Doğrulama** Her iki migration ve tekrar, arşiv ve sahiplik vakası, etkin veli ve anonim cihaz, erişim iptali, sürümlü yedek, günlük temizlik ve güvenli geri dönüş kanıtlandı. Yerel PostgreSQL yedeği bağımsız veritabanına geri yüklendi. İki eski paketle PWA geçişi ve geri dönüş sınandı. HTTPS önizlemesi mobil boyutta Chrome ile eşleştirme, çevrimdışı açılış, cihaz iptali ve arayüzden veli OTP girişini geçti. [Prova sonuçları](RELEASE_PHASE_2B_2.md#3-aralık-2026-ayrı-supabase-yayın-provası)
- **Sıradaki** Fiziksel cihaz kontrolünü kaydet. Canlı yayın için sağlayıcı SMTP teslimi, altı haneli OTP ve anonim giriş korumasını onayla. Gerçek sahiplik vakası süreci, saklama politikası, canlı yedek ve açık yayın onayı bekliyor. **Canlı yayın NO-GO.**

## 3 Aralık 2026 · Codex · Faz 2B.2 denetim takibi

- **Repo** `basketball-coaching`. Yerel klasör `C:/basket-taktik/basketball-coaching`.
- **Dal** `claude/basket-taktik-app-kme8nv`. Başlangıç ve Claude Code denetim tabanı `8fc1647`. Uzak `main` `7d6f69a`. [Denetlenen adayın CI koşusu](https://github.com/caniskeceli-svg/basketball-coaching/actions/runs/46896855217)
- **Değişiklikler** P1-1 aile içi veri doğrulaması ve sürümlü veli yedeği kurtarması. Önceki yayımlanmış PWA paketiyle geçiş ve çevrimdışı geri dönüş. Eski ve yeni aile API’leri için veri silmeyen kapatma betiği.
- **Doğrulama** 12 gerçek yerel Supabase/PostgreSQL ve Chrome sonucu, 757 Vitest, 33 Playwright geçti. Beş cihaza özel atlama. TypeScript, lint ve derleme başarılı. [Denetim takibi](RELEASE_PHASE_2B_2.md#3-aralık-2026-bağımsız-denetim-ve-takip)
- **Kalan işler** Düzeltmenin bağımsız incelemesi, staging Auth/SMTP, eski sahiplik kayıt süreci, staging geri dönüşü, fiziksel cihaz ve onay. Canlı yayın **NO-GO**.

## Sıradaki doğrulama

1. Güncel feature dalını ve GitHub Actions koşusunu doğrula. Önce `PROJECT_RULES.md`, bu devir kaydı, [teslim raporu](RELEASE_PHASE_2B_2.md), [güvenlik belgesi](SECURITY_AND_PRIVACY.md) ve [test stratejisini](TEST_STRATEGY.md) incele.
2. Yeni yazım doğrulamasını, bozuk veriden veli yedeğiyle kurtarmayı ve sürüm çakışmasını bağımsız denetle. `8fc1647` denetimini bu düzeltmenin kanıtıyla karıştırma.
3. Kullanıcı staging’e izin verdiğinde migration, Auth/SMTP, sahiplik vaka kaydı ve kapatma betiğini üretim benzeri sentetik ortamda doğrula. Sıradaki bulguları şiddet ve dosya konumuyla yaz.
4. 315 ders, 80 taktik, 52 senaryo, 19 IQ modu ve yerel/çevrimdışı davranış kontrol listesidir. Faz 2C ayrı karar bekler. Canlı şema, gerçek aile verisi, `main` birleştirmesi ve Pages yayını ayrı onay ister.
