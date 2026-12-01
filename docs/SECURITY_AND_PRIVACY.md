# Güvenlik ve Gizlilik

## Mevcut durum ve bulgular
Ayrıntılı tablo: CURRENT_STATE_ANALYSIS.md §4. Özet:
- Aile kodu bir taşıyıcı sırdır (≈62 bit rastgele). Kodu bilen okur ve yazar; iptal/yenileme yok. **Tek aile için kabul edilebilir, çok kullanıcılı pilot için yeterli değildir.**
- RLS ile tablolara doğrudan erişim kapalı; sadece `security definer` RPC'ler açık.
- Hız sınırlama ve denetim kaydı yok.
- XSS yüzeyi düşük (innerHTML/eval yok). Paylaşım linki zod ile yeniden doğrulanır; çocuğun adı linke ve dışa aktarılan yedeğe girmez (testli).
- Bağımlılıklar (Faz 1b, 2026-12-01): zod 3.25 → **4.6.7**, vite 5 → **6.4.6**, vitest 2 → **4.1.12**, vite-plugin-pwa 0.20 → **1.3.0**, @vitejs/plugin-react 4 → 5.2.0; workbox-build'in kullandığı glob için `overrides` ile **14.0.7**. Sonuç: `npm audit` **0 açık**. Her adımdan sonra tip denetimi, 339+ test ve derleme çalıştırıldı. Not: npm 10.9'daki bir hata ("edgesOut") yüzünden kilit dosyası npm 11 ile üretildi; CI'daki `npm ci` (npm 10) bu kilit dosyasıyla sorunsuz.

## Kısa vadeli iyileştirmeler (öneri, yapılmadı)
1. Ayarlara "aile kodunu yenile" (yeni kod üret, eski kodu sunucuda geçersiz kıl) — RPC + SQL değişikliği, kullanıcı SQL'i elle çalıştırır.
2. `put_family` / `get_family` için basit hız sınırı (IP ya da kod başına) — Supabase Edge Function ya da tablo tabanlı sayaç.
3. ~~zod 4'e geçiş ve vite/vitest güncellemeleri~~ — Faz 1b'de yapıldı.

## SaaS öncesi zorunlular (Faz 6–7)
- Supabase Auth + rol tabanlı yetki (RBAC) + RLS ile kurum/takım izolasyonu; yetki yalnızca ön yüzde kontrol edilmez.
- Veli-çocuk bağlantısı ve veli onayı; çocuk hesabı veli tarafından yönetilir.
- Denetim kaydı, veri dışa aktarma, hesap ve veri silme.
- Veri en aza indirme (doğum yılı, takma ad), çocuk fotoğrafı/konumu yok.
- **Hukuki not:** Gerçek kullanıcıların (özellikle çocukların) katılacağı pilot çalışmadan önce **KVKK** (Türkiye) ve hedef pazarlardaki çocuk gizliliği düzenlemelerinin (ör. AB'de GDPR'ın çocuklara ilişkin hükümleri, ABD'de COPPA) bir uzman tarafından değerlendirilmesi gerekir. Bu belge hukuki görüş değildir.

## Bu fazda değişen
Maç simülatörü kalıcı veri yazmaz ve ağ isteği yapmaz. Ses ayarı ve hata ayıklama bayrağı (`basket-taktik.debug`, sadece testlerde) cihazın localStorage'ında durur; kişisel veri değildir. Önizleme sayfası eşitleme kapalı derlenir (Supabase adresi pakette yok), gerçek veriye yazamaz. Aile kodu sorunu (S1) değişmedi, belgelenmeye devam ediyor.
