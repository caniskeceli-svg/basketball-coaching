# Müfredat Tasarımı

[Akademi Müfredatı](ACADEMY_CURRICULUM.md) beş akademinin yaş önerilerini, kapsamını, sayısal dağılımını ve ders listesini taşır. Hedef en az 525 özgün derstir. Mevcut 17 öğrenme yolu dersi Rookie içinde özgün kimlikleriyle korunur.

## Öğrenme döngüsü

Derse sahadaki bir soruyla başla. Öğrencinin göreceği ipucunu göster, güvenli kararları uygulat ve sonucu açıklat. Öğren → izle → karar → uygula → değerlendir → tekrar döngüsünde dersin hedefi için gerekli blokları seç. Sahadaki durum birden fazla doğru karar içeriyorsa koşulları belirterek bunları kabul et. Sonraki akademide aynı kavram daha zor bağlam, daha az ipucu ve yeni karar kanıtı içermelidir.

`src/academy/types.ts` ve `src/academy/content/kit.ts` ders modeli ve yazım yardımcılarıdır. Her derste kimlik, akademi, ünite, kategori, kazanım, zorluk, süre, beceri, iki dilde içerik, kaynak ve içerik sürümü bulunur. Ön ders, yaş ve çalışma önerileri yol gösterir. Öğrenme kimlikleri mevcut kayıtları koruyacak şekilde evrilir.

## İçerik kanıtı

- Seçenekler öğretici gerekçeyle birlikte yazılır. Doğru cevabın konumu ipucu vermemelidir. İpuçları, ilk deneme, alternatif başarı ve sonradan verilen doğru cevap ayrı kanıtlar üretir.
- Fiziksel çalışmanın amacı, tekrar sayısı, yaşa uygunluk ve gerektiğinde güvenlik/gözetim bilgisi görünürdür. Tamamlama kaydı, gerçek saha becerisinin koçça onayı yerine geçmez.
- Kaynağa kural yılı, organizasyon, bölüm ve mümkünse madde numarası eklenir. FIBA, mini basketbol, yerel lig ve oyun kuralları bağlamlarıyla anlatılır.
- Otomatik doğrulama çeviri, bağlantı, sahne ve başlık/kazanım benzerliği kontrolleri sağlar. Uzman incelemesinde basketbol doğruluğu, yaşa uygunluk, uygulama, seçenek dengesi ve iki dilde anlam eşitliği kontrol edilir. Güncel modelde `review: internal` kullanılır. Uzman etiketi için onay kaydı ve içerik sürümü bağlanmalıdır.

## Uyarlama ve tekrar

`src/academy/progress.ts` ile beceri durumu, hata kayıtları, aralıklı tekrar, XP ve ders önerileri mevcut cihaz verisinden türetilir. `src/academy/skills.ts` akademiler arası temel beceri ilişkilerini tanımlar. Gelecekteki seviye belirleme ve antrenman planı birbirinden bağımsız durumlarda üretilen kanıtlara dayanmalı, sanal koç önerileriyle aynı beceri etiketlerini kullanmalıdır. Programın işe yarayıp yaramadığı yeni bir saha durumu veya gerçek koç gözlemiyle ölçülebilir.
