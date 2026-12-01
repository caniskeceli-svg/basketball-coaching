# Güvenlik ve Gizlilik

## Mevcut durum ve bulgular
Ayrıntılı tablo: CURRENT_STATE_ANALYSIS.md §4. Özet:
- Aile kodu bir taşıyıcı sırdır (≈62 bit rastgele). Kodu bilen okur ve yazar; iptal/yenileme yok. **Tek aile için kabul edilebilir, çok kullanıcılı pilot için yeterli değildir.**
- RLS ile tablolara doğrudan erişim kapalı; sadece `security definer` RPC'ler açık.
- Hız sınırlama ve denetim kaydı yok.
- XSS yüzeyi düşük (innerHTML/eval yok). Paylaşım linki zod ile yeniden doğrulanır; çocuğun adı linke ve dışa aktarılan yedeğe girmez (testli).
- Bağımlılıklar: zod <4.6.6 yüksek (bellek tüketimi), geliştirme araçlarında kritik/yüksek uyarılar (`npm audit`, 2026-12-01).

## Kısa vadeli iyileştirmeler (öneri, yapılmadı)
1. Ayarlara "aile kodunu yenile" (yeni kod üret, eski kodu sunucuda geçersiz kıl) — RPC + SQL değişikliği, kullanıcı SQL'i elle çalıştırır.
2. `put_family` / `get_family` için basit hız sınırı (IP ya da kod başına) — Supabase Edge Function ya da tablo tabanlı sayaç.
3. zod 4'e geçiş ve vite/vitest güncellemeleri (ayrı dal, testlerle).

## SaaS öncesi zorunlular (Faz 6–7)
- Supabase Auth + rol tabanlı yetki (RBAC) + RLS ile kurum/takım izolasyonu; yetki yalnızca ön yüzde kontrol edilmez.
- Veli-çocuk bağlantısı ve veli onayı; çocuk hesabı veli tarafından yönetilir.
- Denetim kaydı, veri dışa aktarma, hesap ve veri silme.
- Veri en aza indirme (doğum yılı, takma ad), çocuk fotoğrafı/konumu yok.
- **Hukuki not:** Gerçek kullanıcıların (özellikle çocukların) katılacağı pilot çalışmadan önce **KVKK** (Türkiye) ve hedef pazarlardaki çocuk gizliliği düzenlemelerinin (ör. AB'de GDPR'ın çocuklara ilişkin hükümleri, ABD'de COPPA) bir uzman tarafından değerlendirilmesi gerekir. Bu belge hukuki görüş değildir.

## Bu fazda değişen
Maç simülatörü kalıcı veri yazmaz, ağ isteği yapmaz, yeni bağımlılık eklemez. Güvenlik yüzeyi değişmedi.
