# Test Stratejisi

Son koşumun sayıları ve ortamı [Geliştirme Durumu](DEVELOPMENT_STATUS.md) ve [Devir Kaydı](HANDOVER.md) belgelerinde tutulur.

## Kontrol katmanları

| Katman | Araç ve kapsam |
|---|---|
| Tip denetimi | `npm run typecheck`. TypeScript strict ve `noUncheckedIndexedAccess`. |
| Lint | `npm run lint`. ESLint ve React Hooks, uyarılar da çıkış kodunu etkiler. |
| Birim ve modül entegrasyonu | `npm test`. Vitest Node ortamı, `src/**/*.test.ts`. Motor, kurallar, ilerleme, i18n, eski veri, yedekleme, paylaşım ve sahte RPC yanıtıyla eşitleme. |
| Aile güvenliği | `npm run test:family-server`. Yerel Supabase Auth, PostgREST, Mailpit ve gerçek PostgreSQL. İsteğe bağlı Chromium aile akışı. |
| Platform yönetimi | `npm run test:platform-server`. Native Supabase ile panel yetkisi, oyuncu ve okul kaydı, davetler, veli kapsamı, zaman birleştirme, uzman incelemesi, Game Center sonuçlarının tekilliği ve kapsamı, ilerleme korunumu. `PLATFORM_BROWSER=1` ile yönetici ve antrenör girişleri, çevrimdışı ders ve film analizi ve veli raporu. |
| Oyunlar | Vitest `src/gamecenter/games.test.ts` her SDK oyununu iki tohumla botla sonuna kadar oynatır, boşta oynamanın düşük puan aldığını ve 2 kişilik modların bittiğini denetler. `progress.test.ts` kayıt tekilliğini ve cihazlar arası birleştirmeyi sınar. `e2e/gamecenter.spec.ts` salonu, her oyunun açılışını, duraklatmayı ve Playwright saatiyle oyunu sonuna kadar oynatmayı çalıştırır. Yeni oyunun botu ve katalog kaydı olmadan sayıma girmez. |
| İçerik | `npm run academy:report` ve Vitest. Ders, senaryo, taktik, dil ve bağlantı kuralları. Taktik şeması ve zaman çizelgesi her adımın sonunu kontrol eder. |
| Üretim derlemesi | `npm run build`. Tip denetimi, Vite paketi, manifest ve Workbox çıktısı. Boyut ve precache uyarılarını kaydet. |
| Tarayıcı | `npm run test:e2e`. Playwright, üretim önizlemesinde Pixel 5 emülasyonu ve 1280 px masaüstü. Cihaza özel tekrarlar yapılandırmada atlanır. |
| Bağımlılıklar | `npm audit` ve gerekirse `npm audit --omit=dev`. Tarih, kapsam ve sonuç birlikte kaydedilir. |

Bileşen düzeyinde ayrı React DOM test paketi kullanılmaz. Yerel Chrome, service worker etkinleşmesi, bekleyen güncelleme, eski sürümle ileri/geçiş ve çevrimdışı rotaları çalıştırır. Gerçek iOS/Android kurulumu, gerçek cihaz ses çıkışı, uzman antrenör ve genel yerel veri yazım yarışları kendi doğrulamalarını gerektirir.

## Yerel koşum

`npm ci` ile kilitli bağımlılıkları kur. `.nvmrc` Node.js 22’yi gösterir ve GitHub Actions aynı dosyayı okur. Kurulu Chromium türevinin yolu `PW_CHROMIUM` ile verilebilir. Aksi durumda `npx playwright install chromium` çalıştırılır. Akademi ve taktik raporları kilitli Vite sürümünü kullanır.

Sentetik, temiz tarayıcı profili kullan. Vite üretim kipinde izlenen üretim yapılandırmasını okur. Yerel derleme ve önizlemede iki Supabase değişkenini boş değerle geç ve pakette üretim değerlerinin bulunmadığını doğrula. PowerShell 7.5 ve üstünde aşağıdaki komutlar boş değerleri süreç ortamına aktarır.

```powershell
$env:VITE_SUPABASE_URL = ''
$env:VITE_SUPABASE_ANON_KEY = ''
node -e "if (process.env.VITE_SUPABASE_URL !== '' || process.env.VITE_SUPABASE_ANON_KEY !== '') process.exit(1)"
npm.cmd run build
npm.cmd run test:e2e
```

Kabukta boş ortam değişkeni korunuyorsa doğrulamaya devam et. POSIX kabuğunda `VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= npm run build` kullanılır. `vite preview` varsayılan Playwright ayarında `localhost:4173/basketball-coaching/` adresini sunar. Yerelde yeniden kullanılan sunucunun bu derlemeyi sunduğunu doğrula.

## İzole aile güvenlik testi

Platform testi aynı native ve loopback kontrolünü kullanır. Ayrı bir yığın başlat ve `FAMILY_SUPABASE_STACK` ile seç. Platform komutunu çalıştırınca yalnız test yığınına platform migration’ları uygulanır. `PLATFORM_BROWSER=1` üretim biçimindeki paketi ortam dosyalarını yüklemeden yerel test adresiyle hazırlar. Ekran görüntüleri için `PLATFORM_SCREENSHOT_DIR` isteğe bağlıdır.

Supabase CLI 3.5.0 ve `supabase/config.toml` için doğrulanan çalıştırıcı **native**. Windows’ta Başlat menüsünden Ubuntu (WSL2) açılır. Gerekirse Windows Özellikleri’nden Linux Alt Sistemi ve Sanal Makine Platformu etkinleştirilir ve Ubuntu Microsoft Store’dan yüklenir. Supabase CLI’nin sabitlenmiş Linux arşivi ve sağlama toplamı resmi sürüm sayfasındadır. Windows Docker denemesinde konteyner portu veya CLI yönlendiricisi yerel adres sınırlamasını aşabildi. `--runtime native` seç ve yığını yerel dinleyici kontrolünden sonra kullan. [CLI 3.5.0](https://github.com/supabase/cli/releases/tag/v3.5.0) · [Windows WSL](https://learn.microsoft.com/windows/wsl/install) · [Native çalıştırıcı](https://supabase.com/docs/guides/local-development/docker-and-native-runtimes)

Projeyi Ubuntu terminalinde aç ve sentetik yığını başlat.

```bash
cd /mnt/c/basket-taktik/basketball-coaching
supabase start --stack family-release --runtime native
ss -ltnp
```

Supabase ve PostgreSQL dinleyicilerinin yerel adresi `127.0.0.1` olmalı. Terminalde listelenen Studio ve Mailpit URL’leri Windows tarayıcısında açılabilir. Mailpit yalnız bu testte kullanılan sentetik e-postaları yakalar. CLI çıktısındaki anahtarları ve e-posta kodlarını test raporuna kopyalama.

Windows’ta mevcut Chromium ile gerçek Auth/API ve tarayıcı testi.

```powershell
$env:FAMILY_SUPABASE_WSL = 'Ubuntu'
$env:FAMILY_SUPABASE_STACK = 'family-release'
$env:FAMILY_SUPABASE_CLI = 'supabase'
$env:FAMILY_BROWSER = '1'
$env:PW_CHROMIUM = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
npm.cmd run test:family-server
```

Supabase WSL içinde PATH dışında kurulduysa `FAMILY_SUPABASE_CLI` için Linux yolu verilir. Linux ve desteklenen macOS ortamında WSL değişkeni boş bırakılır. Yönetilen testin açtığı DB, API ve Mailpit adresleri loopback olmalıdır. Test birimi üretim yapılandırmasını yüklemez. `FAMILY_BROWSER=1` ile Türkçe/İngilizce doğrulama, iki sekme, yerel arşiv ve cihaz iptali de çalışır. İş bitince Ubuntu terminalinde `supabase stop --stack family-release` ile yığını durdur.

Test gerçek e-posta OTP ve anonim Auth oturumlarını alır. Aile ve rol sınırını HTTP üzerinden dener. Yarış testlerinde PostgreSQL kilidi altında iki isteğin beklediğini denetler. Geçiş provası aynı sentetik yığın içinde ayrılmış bir veritabanında eski şemayı kurar, yarım işlemi geri alır, migration’ı iki kez çalıştırır, arşiv eşitliğini ve operatör aktarımını doğrular. [Test kodu](../scripts/test-family-server.mjs) · [Supabase veritabanı testi](https://supabase.com/docs/guides/database/testing)

P1-1 regresyonunda geçersiz iç kaydın sunucu sürümünü değiştiremediği, önceden bozulmuş bir sentetik aile kaydının gerçek tarayıcıda veli yedeğiyle kurtarıldığı ve diğer cihazın yeniden eşitlendiği sınanır. Operatör kapatma betiği hem eski şema hem güncel şema üzerinde veri korunarak doğrulanır. [Aile testi](../scripts/test-family-server.mjs) · [Kapatma betiği](../supabase/operations/disable_family_api.sql)

## Tarayıcı ve insan doğrulaması

1. Sentetik profil ile onboarding, başlangıç sayfası ve ders haritasını aç. İlgili bir dersi tamamla. Yeniden yükleme sonrası ilerlemeyi kontrol et. Hem yanlış cevap hem alternatif geçerli karar ve yeniden deneme kullan.
2. Desteklenen maç akışında klavye hareket/pas/şut ve dokunmatik joystick/pas/şut dene. Görünümü değiştirince skor ve saat devam etmeli. Maç sonu, koç geri bildirimi ve tekrar açılabilmeli.
3. Telefon dikey/yatay ve masaüstünde ilk eylem, gezinme, kaydırma, kontrol yerleşimi, hedef boyutu, odak sırası ve dil ayarını gözle kontrol et. Pixel 5 profilinin genişliği 393 px. Proje standardı olan 360 px ayrıca kontrol edilir. Gerçek telefonda kurulum, ses ve dokunma gözlemi ayrı yazılır.
4. PWA'yı önce çevrimiçi başlat. Service worker sayfayı kontrol ettikten sonra çevrimdışı yeniden yükle, ilgili rota/varlıkları aç, sentetik ilerleme kaydet ve yeniden yükle. İlk açılış, sürüm güncellemesi, önbellek sınırı ve offline'dan online'a dönüşü değişen özellik gerektirdiğinde denetle.
5. İçerik doğrulayıcısı yapısal hataları bulur. Bir yetişkin/uzman incelemesinde kurala, yaş düzeyine, dile, başarı koşuluna ve sahadaki alternatiflere bak. Çocukla yapılmış kullanım testini emülasyon çalışmasından ayrı kaydet.

## Mevcut testlerin kapsamı

- `e2e/helpers.ts` içindeki `onboard(page)` sentetik profil oluşturur. `academy.spec.ts` üç ders haritası, tek bir tam ders akışı, senaryo sonucu, perspektif, Taktik Laboratuvarı ve IQ örneklerini çalıştırır. `smoke.spec.ts` rotaların açılışını ve yatay taşmayı kontrol eder.
- `e2e/match.spec.ts` görünüm geçişi, klavye/dokunmatik girdi, yatay düzen, ses ayarı ve maç sonunu kapsar. Maç durumu yalnız temiz test bağlamında `localStorage['basket-taktik.debug']='1'` ile açılır. Bazı testler başlangıç veya bitiş koşulunu durum üzerinden kurar. Ses tercihi testi ses çıktısının işitildiğini ölçmez.
- `src/match/engine/match.test.ts` deterministik koşum, skor, süre, oyuncu davranışı ve koç için otomatik kontroller içerir. `src/match/scenario/scenario.test.ts` her senaryoda botun altı tohumdan en az birinde ana veya alternatif başarıya ulaştığını denetler. İnsan, varsayılan dışı rol ve her alternatif hedef için ayrıca test gerekir. Yeni bir başarı koşulu türü eklendiğinde bota karşılık gelen davranış eklenmezse "oynanabilir" testi başarısız olur; ayrıca hiçbir şey yapmayan girişin hücum senaryolarını çözmediği denetlenir.
- `src/state/store.test.ts` v1 göçü, bozuk veri, karantina, yedek, eski/yeni profil ve sıfırlama davranışını sınar. `src/sync/sync.test.ts` bellek ve sahte ağ yanıtıyla istemciyi sınar. SQL/RLS ve gerçek tarayıcı aile yarışları izole aile koşusundadır.
- `e2e/accessibility.spec.ts` modal açılış ve geri dönüş odağını, klavyeyle konumlandırmayı, sahaya dokunmayı ve 360 × 640 ile 640 × 360 düzenini sınar. `academy.spec.ts` seçenek sırası, ipucu, yeni başlatma ve derse dönüş akışlarını çalıştırır.
- Aynı koşullarda ölçüm ve SW geçişi için eski eşitlemesiz `dist` kopyasını ayır. Yeni eşitlemesiz derlemeden sonra `node scripts/verify-release.mjs <eski-dist> dist test-results/release-2b1` çalıştır. Temiz, sentetik Chrome profilleri kullanılır ve ağ döngüsel yerel adrese sınırlandırılır. Sonuçlar, ölçüm JSON’u ve dikey/yatay/masaüstü/tablet ekranları çıktı klasöründedir.
- Eski sürümün aynı ürün rotalarını içermediği yayın geçişi için `node scripts/verify-release.mjs <7d6f69a-dist> dist test-results/release-2b2-audit-7d6f69a --pwa-only` çalıştır. Her iki pakette de eşitleme kapalı olmalıdır. Önceki paketi kendi kilitli bağımlılıklarıyla derle. Test yeni paket, geri dönüş ve geri dönülen paketin çevrimdışı açılışında veri kopyalarını karşılaştırır.

## CI

`ci.yml` feature push, PR ve elle çalıştırmada tip, lint, Vitest, build ve Playwright çalıştırır. Test işinde Supabase yapılandırması boş değerle geçilir. `deploy.yml` test ve derlemeyi yapar, Pages yayını koşula uyan `main` çalışmasına bağlıdır. `local_only` ile elle derlenen geri dönüş paketi boş Supabase ayarı kullanır. Her iki Pages derlemesinde test parolası girişi kapalıdır. CI sonucunu değişikliklerin ait olduğu commit ile eşleştir.
