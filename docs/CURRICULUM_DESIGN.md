# Müfredat Tasarımı

## Bugün
5 ünite, 17 ders (`src/learn/path.json`), her ders: İzle → Neden? → Kendin dene → Karar. 28 hazır oyun, 30 durum sorusu, 34 sözlük terimi. Uzman (koç) incelemesi yapılmadı; içerik ailenin geri bildirimleriyle düzeltildi (ör. "kendi sahasından" top getirme, "kat etmek" terimi).

## Hedef yapı (Faz 2)
| Akademi | Önerilen yaş | Hedef ders | Odak |
|---|---|---|---|
| Rookie | 6–8 | 100+ | Kurallar (mini basketbol), saha, pozisyonlar, temel pas, boşluk, temel savunma, topsuz hareket, takım oyunu |
| Rising Star | 9–10 | 100+ | Pas açıları, yardımlaşma, hızlı hücum, geçiş, temel perde, organizasyon |
| All-Star | 11–12 | 100+ | Set oyunları, rotasyonlar, pick and roll / pop, motion, spacing, pres, okuma |
| Pro | 13–15 | 100+ | İleri sistemler, rakip analizi, maç yönetimi, tempo |
| Elite | 16+ | 100+ | Profesyonel taktikler, maç analizi, takım stratejileri |
Yaş bir öneridir, kilit değildir.

## Ders veri modeli (Lesson Engine, taslak)
`id, academy, unit, category, objective, prerequisites[], difficulty, minutes, title{tr,en}, steps[] (learn|watch|practice|play|assess|review), play ref, decision points, quiz, mini game ref, real-court task, success criteria, xp, contentVersion, review{status: draft|coach_reviewed, reviewer, date}, sources[]`.
Mevcut `path.json` bu modelin alt kümesidir; göç: mevcut 17 ders Rookie Academy'nin ilk üniteleri olur (ders kimlikleri korunur → ilerleme kaybolmaz).

## Kalite kuralları
- 500+ hedefi sahte/tekrarlı içerikle doldurulmaz: her dersin ayrı bir öğrenme kazanımı olmalı; test, kazanımların benzersizliğini denetler.
- `review.status` uzman incelemesi olmadan `coach_reviewed` yapılamaz.
- Kurallar: FIBA ve FIBA mini basketbol esas; lig/yaşa göre değişen kurallar "kural seti" olarak işaretlenir.
- Fiziksel egzersizlerde yaşa uygun güvenlik notu zorunlu.

## Adaptif öğrenme (taslak)
Mevcut cevap kayıtları (`stats/answers.ts`) soru anahtarı bazında doğruluk tutuyor. Adaptif motor: yanlış yapılan anahtarlara benzer (aynı kategori/rol) yeni senaryolar üretir; maç motorunun koç ölçüleri (ör. "pas sonrası durma") ilgili derse yönlendirir.
