# Mevcut Durum Analizi (Faz 0)

İnceleme tarihi: 2026-12-01 · Dal: `claude/basket-taktik-app-kme8nv` (main @ `7d6f69a` üzerinden).
Bu belge kaynak koddan doğrulanmıştır; tahmin içermez. Tahmin olan yerler açıkça belirtilir.

Bu Faz 0 anlık görüntüsüdür. Güncel envanter, araç sürümleri ve bağımsız sonuçlar için [Geliştirme Durumu](DEVELOPMENT_STATUS.md), mevcut güvenlik bulguları için [Güvenlik ve Gizlilik](SECURITY_AND_PRIVACY.md) belgesine bak.

## 1. Teknoloji altyapısı

| Konu | Durum (doğrulandı) |
|---|---|
| Dil / çatı | TypeScript (strict, `noUncheckedIndexedAccess`) + React 18, Vite 5 |
| Grafik | SVG (taktik saha, mini oyunlar), Canvas 2D (yeni maç prototipi B/C) |
| Test | Vitest 2 (node ortamı), 22 test dosyası, 339 test |
| Lint | **Yok.** Tip denetimi (`tsc --noEmit`) kapı görevi görüyor |
| PWA | `vite-plugin-pwa` (workbox), 15 dk'da bir güncelleme kontrolü, çevrimdışı çalışır |
| Bağımlılıklar | Çalışma zamanı: react, react-dom, zod, lz-string. Başka motor yok |
| CI/CD | GitHub Actions: `npm ci && npm test && npm run build` → GitHub Pages (main'e her push) |
| Eşitleme | Supabase (PostgreSQL + RPC), hesap yok, "aile kodu" |

## 2. Özellik envanteri

- **Taktik sahası** (`src/court/CourtView.tsx`): FIBA ölçülerinde tek SVG saha; dokunmatik sürükleme, en yakın oyuncu seçimi.
- **Oyunlar (taktik kitabı)**: 28 hazır oyun (`src/plays/*.json`, zod şeması, içerik kuralları `lint.ts`), adım animasyonu (`anim/timeline.ts`), pozisyona özel notlar.
- **Adam adama kural motoru** (`src/engine/manToMan.ts`): saf fonksiyon; top tarafı/yardım tarafı, rol atama.
- **Öğrenme yolu** (`src/learn/path.json`): 5 ünite, 17 ders. Her ders: izle → neden → dene → karar.
- **Top kimde?** (senaryo): 5 görev + canlı akışlar (4 akış) + "Sen savun" puanlı mod.
- **Quiz**: kural motorundan ve oyun adımlarından üretilen sorular + elle yazılmış 30 durum sorusu.
- **Pozisyon turu**: 8 sayfa, NBA yıldızlarıyla.
- **Mini oyunlar** (`src/games/`): Şut Merdiveni, Üçlük Yarışması, Smaç Uçuşu, Top Sürme Ritmi, Şut Ustası, Pas Yolu, Slalom, İki mi Üç mü, Hakem Ol + iki hikâye modu (Like {ad}, Funderstruck) ve "Sen savun".
- **Çizim/editör**: kendi oyununu çiz, kaydet, link ile paylaş (`share/link.ts`, lz-string, zod ile yeniden doğrulama).
- **Profiller**: çoklu profil, pozisyon, tema (çocuk/koç), favori NBA yıldızı/takımı.
- **Gelişim raporu** (`#/gelisim`): cevap kayıtları, haftalık grafik, zorlanılan konular.
- **Filmler, Sözlük (34 terim), Yıldızım**.
- **Koç modu**: Gerçek rol değil, sadece tema (`ThemeId = 'kid' | 'coach'`) — renk/sembol değişir. Yetki yok.
- **i18n**: `tr.json` ana dil; `en.json` büyük ölçüde "TODO" (İngilizce çevirilmemiş).

## 3. Veri saklama ve eşitleme

- Tek anahtar `basket-taktik.data.v2` (localStorage): profiller, çizilen oyunlar, oyun skorları, ders ilerlemesi, cevap kayıtları, damgalar ve silinme izleri.
- Bozuk veri asla üzerine yazılmaz (karantina + yedekten dönüş), günlük ve silme öncesi yedek.
- Supabase: `families(code, data jsonb, version)`, RLS açık + doğrudan erişim kapalı; sadece `get_family`/`put_family` (iyimser kilit) ve yedek RPC'leri `anon` rolüne açık. Sunucuda 30 günlük günlük yedek (tetikleyici).
- Birleştirme (`sync/merge.ts`): kayıt bazında son damga kazanır, silinme izi eski düzenlemeyi yener, skorlar en yükseği alır, cevaplar birleşim.

## 4. Güvenlik ve gizlilik bulguları

| # | Bulgu | Önem | Not |
|---|---|---|---|
| S1 | Aile kodu tek "taşıyıcı sır": kodu bilen herkes ailenin tüm verisini (çocuk adları dahil) okuyup **yazabilir**. Kimlik doğrulama yok. | Yüksek (SaaS için engel) | 12 karakter [A-Z0-9] ≈ 62 bit, `crypto.getRandomValues` ile üretiliyor; tahminle bulunması pratikte zor. Ama link paylaşılırsa (ekran görüntüsü, mesaj) erişim kalıcı ve geri alınamaz; kod değiştirme/iptal yok. |
| S2 | RPC'lerde hız sınırlama yok. | Orta | Supabase API kapısı genel sınırlar uygular; kod deneme saldırısına karşı ek sınır yok. |
| S3 | `put_family` tüm veriyi değiştirir; kötü niyetli kod sahibi veriyi bozabilir. | Orta | 30 günlük sunucu yedekleri ve istemci yedekleri telafi ediyor. |
| S4 | Denetim kaydı (audit log), rol, veli onayı yok. | SaaS için gerekli | Faz 6'nın konusu. |
| S5 | `npm audit`: üretim bağımlılığında 1 yüksek (zod <4.6.6 bellek tüketimi: aşırı büyük kısıtlı koleksiyonlar). Geliştirme araçlarında 2 kritik (vitest/tinypool), vite/esbuild orta-yüksek. | Orta | zod ile doğrulanan veri: paylaşım linki (boyut sınırlı) ve yerel/sunucu verisi. Zod 4'e geçiş kırıcı değişiklik; ayrı iş olarak planlandı. Geliştirme araçları üretime girmez. |
| S6 | XSS: `dangerouslySetInnerHTML`, `innerHTML`, `eval` kullanımı yok (grep ile doğrulandı). | — | İyi |
| S7 | `.env.production` sadece herkese açık Supabase URL'si ve publishable anahtar içeriyor; gizli anahtar depoda yok. | — | İyi |
| S8 | Çocuğun adı paylaşım linkine ve dışa aktarılan yedeğe girmez (testle korunuyor). Sunucuya (Supabase) girer — kullanıcının açık isteği. | Bilgi | KVKK değerlendirmesi pilot öncesi gerekli (bkz. SECURITY_AND_PRIVACY.md). |
| S9 | Depo herkese açık; içinde çocuk adı yok (kural CLAUDE.md'de). | — | İyi |

## 5. Testler (bu oturumda çalıştırıldı)

- `npx tsc --noEmit`: hatasız.
- `npx vitest run`: 22 dosya, **339 test geçti, 0 başarısız**.
- `npm run build`: başarılı.
- Uçtan uca: Playwright ile (depoya eklenmedi, `scripts/` içinde değil) maç ekranı telefon (360 px, Pixel 5 emülasyonu) ve masaüstünde (1280 px) denendi — bkz. DEVELOPMENT_STATUS.md.

## 6. Teknik borçlar

1. **Lint yok** (ESLint/Prettier). Kod tarzı tutarlı ama otomatik denetim yok.
2. **İngilizce çeviri eksik**: `en.json` çoğunlukla "TODO".
3. **Rol yok**: koç modu bir tema; gerçek yetkilendirme yok.
4. **Bileşen testleri yok**: Vitest node ortamında; React bileşenleri sadece elle/Playwright ile denendi.
5. **E2E testleri depoda değil**: Playwright betikleri oturum sırasında yazıldı ama CI'ya eklenmedi (Playwright paketi bağımlılıklarda yok).
6. **Mini oyunların ortak SDK'sı yok**: her oyun `onFinish(score)` alır; duraklatma, zorluk, XP, başarılar ortak değil.
7. **Tek localStorage anahtarı büyüyor**: cevap kayıtları (en fazla 3000/profil) ve yedekler aynı depoda; sınır yakın değil ama izlenmeli (yaklaşık 5 MB).
8. **Bağımlılık güvenlik güncellemeleri** (S5).
9. **`scripts/build-plays*.ts` JSON'ları yeniden üretir**: elle yapılan düzenlemeler betiğe de yansıtılmalı (bu oturumda kontrol edildi, tutarlı).

## 7. Korunması gerekenler

Kullanıcı verisi biçimi (`data.v2`), eşitleme protokolü, paylaşım linki biçimi, oyun JSON şeması, ders kimlikleri (ilerleme bunlara bağlı), oyun kimlikleri (`GAME_IDS`; skorlar bunlara bağlı). Yeni maç prototipi bunların hiçbirini değiştirmez; kalıcı veri yazmaz.
