# Geliştirme Yol Haritası

[Geliştirme durumu](DEVELOPMENT_STATUS.md) gerçekleşen teslimleri, [backlog](BACKLOG.md) açık işleri ve önerilen öncelikleri tutar. Yayımlanma kararı ayrı kullanıcı onayıyla alınır.

Güncel ürün önceliği platform yönetimidir. Platform yöneticisi paneli, münferit oyuncu kaydı, basketbol okulu davetleri, veli takibi ve kullanım raporları ayrı test projesinde kullanıma hazır. Fiziksel cihaz ve pilot kullanıcı geri bildirimi sırada. Takım, koç ve görev yönetimi mevcut koçluk kapsamında bekliyor. [Kabul ölçütleri](BACKLOG.md#ürün-önceliği--yönetici-paneli-ve-oyuncu-kaydı)

| Faz | Hedef | Durum |
|---|---|---|
| 0 | Depo incelemesi, güvenlik, rekabet ve teknik tasarım | Tamamlandı |
| 1 | Grafikten bağımsız yarım saha maç prototipi, 1'e 1/2'ye 2/3'e 3, A/B/C, giriş ve koç | Prototip hazır |
| 1b | Retro sanat yönü denemesi, ses, kolay/gelişmiş kontrol, tarayıcıda yatay düzen, kurallar ve CI | Prototip iyileştirmeleri hazır. Nihai sanat kararı ve gerçek cihaz kontrolü açık. |
| 2A | Ortak ders motoru, Rookie, gelişim ve içerik doğrulama | Kaynak ve otomasyonla doğrulandı |
| 2B | Rising Star, All-Star, IQ Merkezi, çoklu perspektif ve Taktik Laboratuvarı | Kaynak ve otomasyonla doğrulandı. Eğitim ve gerçek cihaz incelemesi açık. |
| 2B.1 | Mevcut ürünün veri bütünlüğü, eğitim kalitesi, performans, erişilebilirlik ve yayın hazırlığı | Yerel teslim. Aile erişimi P0 açık, canlı yayın NO-GO. [Teslim raporu](RELEASE_PHASE_2B_1.md) |
| 2B.2 | Veli ve çocuk cihazları arasında güvenli aile eşitlemesi, eski kayıt aktarımı ve yayın provası | Bağımsız denetim ve ayrı sentetik Supabase provası tamamlandı. Fiziksel cihaz, canlı ayarlar ve yayın onayı açık. [Teslim raporu](RELEASE_PHASE_2B_2.md) |
| 2C | Pro ve Elite, All-Star dengesi, akademi ve eğitim deneyiminin tamamlanması | Onay bekliyor |
| 3 | Game Center ve Game SDK | Planlandı |
| 4 | Gelişmiş maç motoru | Planlandı |
| 5 | Oyuncu, takım ve kariyer modları | Planlandı |
| 6 | Dijital koçluk iş akışları | Planlandı |
| 7 | Çok kiracılı, güvenli ve çevrimdışı çalışabilen pilot altyapısı | Planlandı |

## Faz 2B.1 — Kalite, güvenlik ve güvenli yayın hazırlığı

- **A — Veri bütünlüğü ve gizlilik.** Güvenli v1/v2 açılışı, kişisel yedek, paylaşım, geri yükleme ve aile istemcisi.
- **B — Öğrenme kalitesi.** Soru sırası ve beceri kanıtı, 2026 kural kaynakları, mevcut ders etkileşimi ve senaryo değerlendirmesi.
- **C — Performans ve deneyim.** Rota ve içerik yükleme, PWA, erişilebilirlik ve mobil/masaüstü kontrolleri.
- **D — Yayın hazırlığı.** Regresyon, önceki sürümden geçiş/geri dönüş, CI ve yayına geçiş kararı. Açık P0 varken canlı yayın için NO-GO.

Faz 2B.1, 315 ders, 80 taktik ve 52 senaryonun kalitesine odaklanır. Sonraki görev aile erişiminin ayrı test projesinde doğrulanması ve yayın ön koşullarının yeniden değerlendirilmesidir. Faz 2C içerik üretimi ayrı onaya tabidir. [Güvenlik planı](SECURITY_AND_PRIVACY.md)

## Faz 2B.2 — Güvenli aile erişimi

- Veli e-posta doğrulaması, anonim çocuk cihazı, aile üyeliği, davet/iptal ve yetkili yedekler.
- Sentetik yerel Supabase testi, özel eski veri arşivi, doğrulanmış aktarım ve güvenli geri dönüş.
- Bağımsız Claude Code incelemesi, staging ve cihaz doğrulaması sonrası ayrı yayın kararı. [Faz 2B.2 teslimi](RELEASE_PHASE_2B_2.md)

## Faz 2C — Akademi

- Pro ve Elite için ayrı ayrı en az 105 özgün ve tamamlanabilir ders. Önceki akademilerle en az 525 gerçek ders. Toplam en az 110 özgün taktik animasyonu. All-Star temel beceri ve set kapsamının iyileştirilmesi.
- Gelişmiş sahne kararları ve desteklenen maç senaryoları, Film Room, Match Day, kişiselleştirilmiş çalışma planı, seviye belirleme, etkileşimli sözlük ve uzman içerik incelemesi.
- Önerilen sıra, önce değerlendirme güvenilirliği, güncel kural kaynakları, içerik inceleme kaydı ve offline yükleme bütçesi üzerinde anlaşmak, sonra Pro ve Elite ünitelerini küçük dikey dilimler halinde doğrulamaktır. Film Room, Match Day, seviye belirleme ve öneriler için ortak beceri ve içerik referansları kullanılmalıdır. Tam saha ve 5'e 5 konuları taktik ve karar sahneleriyle öğretilebilir. Bunların canlı oynanabilirliği Faz 4 kabiliyetine bağlıdır.

## Faz 3–5 — Oyun ve kariyer

- **Faz 3** ortak oyun yaşam döngüsü, kontroller, skor/rekor, XP, başarı ve görev entegrasyonu üzerine kurulur. Taktik, beceri ve özgün arcade kategorilerinde en az 30 gerçekten oynanabilir oyun hedeflenir. Lisanslar doğrulanarak mevcut oyunlar ve uygun üçüncü taraf katkıları değerlendirilir.
- **Faz 4** tam saha, 5'e 5, geçiş, gelişmiş savunma/hücum organizasyonu, topsuz perdeler, setler, doğru kural profilleri, Replay Center, Virtual Coach, özgün sanat ve ses getirir. İlk genişleme dilimi saha/pota yönü ve giriş tekrarıyla deterministik bir maç olmalıdır.
- **Faz 5** MyPlayer ve MyCareer, oyuncu özellikleri ve görünüm, takımlar, transfer, lig, sezon, turnuva ve başarı sistemlerini içerir. MyTeam, Street Basketball, Legends Mode, Hall of Fame, Local Multiplayer, Practice Arena, Challenge Mode ve Court Designer oynanış kalitesine göre sıralanır.

## Faz 6–7 — Koçluk ve SaaS hazırlığı

- **Faz 6** oyuncu, veli, koç, yardımcı koç, kulüp yöneticisi ve platform yöneticisi için hesapları ve sunucu yetkisini temellendirir. Takım yönetimi, atamalar, antrenman ve maç planı, takım takvimi, değerlendirme ve raporlar bu yetki modelini kullanır.
- **Faz 7** veli–çocuk ilişkileri ve veri minimizasyonu, kulüp/takım izolasyonu, denetim, izin testleri, erişilebilirlik, performans, yedek/geri dönüş ve çevrimdışı öncelikli pilotu kapsar. Aile kodu riski için yayın öncesi bir dilim gerekir. Kimlik ve veri göçü, çok kullanıcılı pilotun ön koşuludur.

Oyun içi kariyer, dijital öğrenme ve gerçek saha performansı ayrı veri ve kanıt alanlarıdır. Ticari özellikler ayrı onay gerektirir. Her fazın kapanışında [test stratejisi](TEST_STRATEGY.md) ve [kapanış prosedürü](../PROJECT_RULES.md#oturum-bitişi-ve-doküman-sorumluluğu) uygulanır.
