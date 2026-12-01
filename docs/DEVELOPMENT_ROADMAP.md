# Geliştirme Yol Haritası

| Faz | Kapsam | Durum |
|---|---|---|
| 0 | Depo incelemesi, güvenlik, testler, rakip/açık kaynak araştırması, mimari kararlar, backlog | **Tamamlandı** (2026-12-01) |
| 1 | Maç motoru prototipi (1v1/2v2/3v3 yarım saha), A/B/C görünümleri, klavye + dokunmatik, sanal koç, istatistikler, dokümanlar | **Prototip tamamlandı**, grafik yönü kararı bekleniyor |
| 1b | Kullanıcı kararına göre seçilen görünümün sanatı; ses efektleri (Web Audio); yatay düzen; E2E testlerinin depoya eklenmesi; ESLint | Sırada |
| 2 | Lesson Engine, 5 akademi (mevcut 17 ders Rookie'ye taşınır), adaptif öğrenme, animasyonda karar noktaları, Progression Engine (XP/seri) | Planlandı |
| 3 | Game SDK (duraklat, zorluk, XP, başarılar), mevcut oyunların SDK'ya bağlanması, hoops88 entegrasyonu, 30 oyun hedefi | Planlandı |
| 4 | Maç motoru: perde, pick and roll AI, faul/serbest atış, 5v5 tam saha, geçiş oyunu, replay, koç senaryoları | Planlandı |
| 5 | MyPlayer, MyCareer, Street, Legends (kurgusal takımlar), turnuva, yerel 2 kişilik | Planlandı |
| 6 | Auth, roller, veli-çocuk, koç paneli, görev atama, fiziksel antrenman, kulüp | Planlandı (hukuki değerlendirme ön koşul) |
| 7 | Performans, güvenlik testleri, erişilebilirlik, çoklu dil, tenant izolasyon testleri, pilot hazırlığı | Planlandı |

Her faz sonunda: build, tip denetimi, testler, E2E, mobil/masaüstü kontrolü, dokümantasyon, gerçek test sonuçlarının raporu. Ticari özellikler ayrı onaysız yapılmaz.
