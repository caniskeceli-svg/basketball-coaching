import { learn, no, ok, tx, unit } from '../kit';

const SAFE = tx('Bir yetişkinle, kaygan olmayan zeminde çalış. Ağrı olursa dur.', 'Practice with an adult on a non-slippery floor. Stop if anything hurts.');

/** Ünite 11 — Beden ve takım: oyun temelli fiziksel gelişim ve takım ruhu. */
export default unit('rookie', 'r11', [
  {
    id: 'r-isinma', cat: 'physical', diff: 1, min: 4, tags: ['fitness'], minAge: 6,
    title: tx('Oyunla ısınma', 'Warm up with games'),
    goal: tx('Antrenmandan önce oyunla ısınmanın neden önemli olduğunu söyler ve bir ısınma oyunu oynar.', 'Explains why warming up matters and plays a warm-up game.'),
    blocks: [
      learn('Isınma kaslarını ve kalbini oyuna hazırlar. Küçük yaşta en iyi ısınma koşu ve yakalamaca gibi oyunlardır.', 'A warm-up gets your muscles and heart ready. At a young age, the best warm-ups are running and tag games.'),
      { t: 'drill', title: tx('Top sürerek yakalamaca', 'Dribble tag'), steps: [tx('Herkes topunu sürer, biri ebe olur.', 'Everyone dribbles; one player is "it".'), tx('Ebe, topunu sürerken başkasına dokunmaya çalışır.', '"It" tries to tag others while dribbling.'), tx('Dokunulan yeni ebe olur. Topunu kaybeden 3 kez yerinde sürer.', 'Whoever is tagged becomes "it". Lose your ball: 3 dribbles in place.')], reps: tx('5 dakika', '5 minutes'), safety: SAFE },
      { t: 'choice', q: tx('Isınmanın faydası nedir?', 'What does warming up do?'),
        options: [ok('Vücudumu oyuna hazırlar, sakatlık riskini azaltır', 'It gets my body ready and lowers injury risk', 'Isınmış kaslar daha rahat hareket eder.', 'Warm muscles move more easily.'), no('Beni yorar, gereksizdir', 'It just tires me out', 'Kısa ve oyunlu ısınma yormaz, hazırlar.', 'A short, playful warm-up does not tire you out; it prepares you.')], assess: true },
    ],
    recap: tx('Önce oyunla ısın, sonra basketbol.', 'Warm up with a game first, then basketball.'),
    src: ['youth-guidelines', 'player-dev'],
  },
  {
    id: 'r-denge', cat: 'physical', diff: 1, min: 4, tags: ['fitness', 'footwork'], minAge: 6,
    title: tx('Denge oyunları', 'Balance games'),
    goal: tx('Tek ayak üstünde denge çalışmasını güvenle yapar ve dengenin basketboldaki yerini söyler.', 'Does a safe one-foot balance exercise and says where balance matters in basketball.'),
    blocks: [
      learn('Şut atarken, dururken ve savunmada dengeli olan oyuncu daha iyi oynar. Denge oyunlarla gelişir.', 'Balanced players shoot, stop and defend better. Balance improves through play.'),
      { t: 'drill', title: tx('Flamingo', 'Flamingo'), steps: [tx('Tek ayağının üstünde dur, kollarını yana aç.', 'Stand on one foot with your arms out.'), tx('10 saniye say, sonra ayak değiştir.', 'Count to 10, then switch feet.'), tx('Kolaysa gözlerini bir saniye kapat ya da topu elden ele geçir.', 'If it is easy, close your eyes for a second or pass the ball hand to hand.')], reps: tx('Her ayakla 3 kez', '3 times each foot'), safety: SAFE },
      { t: 'choice', q: tx('Basketbolda denge en çok nerede işe yarar?', 'Where does balance help most in basketball?'),
        options: [ok('Şut atarken ve iki ayakla dururken', 'When shooting and jump-stopping', 'Dengeli şut daha isabetlidir, dengeli duruş adımlamayı önler.', 'A balanced shot is more accurate and a balanced stop avoids travelling.'), ok('Savunmada yön değiştirirken', 'When changing direction on defense', 'Dengeni kaybetmezsen top süreni takip edersin.', 'Staying balanced lets you stay with the dribbler.'), no('Hiçbir yerde', 'Nowhere', 'Denge her harekette önemlidir.', 'Balance matters in every move.')], multi: true, assess: true },
    ],
    recap: tx('Dengeli oyuncu daha iyi şut atar ve savunur.', 'Balanced players shoot and defend better.'),
    src: ['player-dev'],
  },
  {
    id: 'r-ayak-cabukluk', cat: 'physical', diff: 1, min: 4, tags: ['fitness', 'footwork'], minAge: 6,
    title: tx('Hızlı ayaklar', 'Quick feet'),
    goal: tx('Çizgi üstünde hızlı ayak oyunlarını güvenle yapar.', 'Does quick-feet games on a line safely.'),
    blocks: [
      learn('Hızlı ayaklar savunmada yetişmeni, hücumda boşa çıkmanı sağlar. Kısa ve eğlenceli çalış.', 'Quick feet help you keep up on defense and get open on offense. Keep practice short and fun.'),
      { t: 'drill', title: tx('Çizgi zıplamaca', 'Line hops'), steps: [tx('Yerdeki bir çizginin yanında dur.', 'Stand beside a line on the floor.'), tx('İki ayakla çizginin bir yanına bir öbür yanına zıpla.', 'Hop on two feet from one side of the line to the other.'), tx('Sonra önden arkaya zıpla.', 'Then hop forward and back.')], reps: tx('15 saniye, 3 tur, aralarda dinlen', '15 seconds, 3 rounds, rest between'), safety: SAFE },
      { t: 'choice', q: tx('Hızlı ayak çalışmasında en önemli şey hangisi?', 'What matters most in quick-feet practice?'),
        options: [ok('Kısa süre, iyi teknik, aralarda dinlenme', 'Short sets, good form, rest in between', 'Yorgunken teknik bozulur; kısa ve kaliteli çalış.', 'Form breaks down when tired; keep it short and sharp.'), no('Yorulana kadar durmadan zıplamak', 'Hop non-stop until exhausted', 'Aşırı yorgunluk sakatlık riskini artırır.', 'Getting exhausted raises the risk of injury.')], assess: true },
    ],
    recap: tx('Kısa, hızlı, dinlenerek.', 'Short, quick, with rest.'),
    src: ['youth-guidelines'],
  },
  {
    id: 'r-top-hakimiyeti', cat: 'physical', diff: 1, min: 4, tags: ['dribble', 'fitness'], minAge: 6,
    title: tx('Evde top hâkimiyeti', 'Ball handling at home'),
    goal: tx('Topu bel, bacak ve baş çevresinde dolaştırarak top hissini geliştirir.', 'Builds ball feel by circling the ball around the waist, legs and head.'),
    blocks: [
      learn('Topu vücudunun etrafında dolaştırmak ellerini topa alıştırır. Evde, sessizce yapılabilir.', 'Moving the ball around your body gets your hands used to it. You can do it quietly at home.'),
      { t: 'drill', title: tx('Gezegen turu', 'Planet orbits'), steps: [tx('Topu belinin etrafında 5 kez döndür.', 'Circle the ball around your waist 5 times.'), tx('Başının etrafında 5 kez döndür.', 'Circle it around your head 5 times.'), tx('Dizlerinin etrafında 5 kez, sonra ters yöne.', 'Around your knees 5 times, then the other way.')], reps: tx('2 tur', '2 rounds'), safety: tx('Etrafta kırılacak eşya olmasın.', 'Keep breakable things out of the way.') },
      { t: 'choice', q: tx('Bu çalışma maçta neye yardım eder?', 'How does this help in a game?'),
        options: [ok('Topa bakmadan sürmeme ve yakalamama', 'Dribbling and catching without looking at the ball', 'Ellerin topu tanıdıkça gözlerin sahada kalır.', 'As your hands learn the ball, your eyes stay on the court.'), no('Daha uzun boylu olmama', 'Growing taller', 'Top çalışması boyu değil becerini geliştirir.', 'Ball work improves skill, not height.')], assess: true },
    ],
    recap: tx('Eller topu tanırsa gözler sahada kalır.', 'When your hands know the ball, your eyes stay up.'),
    src: ['player-dev'],
  },
  {
    id: 'r-dinlenme', cat: 'physical', diff: 1, min: 3, tags: ['fitness'], minAge: 6,
    title: tx('Su, uyku ve dinlenme', 'Water, sleep and rest'),
    goal: tx('Antrenmanda su içmenin, uykunun ve dinlenmenin gelişimin parçası olduğunu bilir.', 'Knows that drinking water, sleep and rest are part of getting better.'),
    blocks: [
      learn('Kaslar dinlenirken güçlenir. Antrenmanda su iç, gece iyi uyu ve bir yerin ağrırsa büyüğüne söyle.', 'Muscles get stronger while resting. Drink water at practice, sleep well and tell an adult if something hurts.'),
      { t: 'choice', q: tx('Antrenmanda dizin ağrımaya başladı. Ne yaparsın?', 'Your knee starts to hurt at practice. What do you do?'),
        options: [ok('Durur ve koçuma ya da aileme söylerim', 'Stop and tell my coach or parent', 'Ağrı vücudun "dur" deme şeklidir. Büyükler ne yapacağına karar verir.', 'Pain is your body saying "stop". The adults decide what to do.'), no('Kimseye söylemeden devam ederim', 'Keep going without telling anyone', 'Ağrıyla devam etmek sakatlığı büyütebilir.', 'Playing through pain can make an injury worse.')], assess: true },
      { t: 'choice', q: tx('Hangileri iyi alışkanlıktır?', 'Which are good habits?'),
        options: [ok('Antrenmanda su içmek', 'Drinking water at practice', 'Susuz kalmak yorgunluğu artırır.', 'Getting dehydrated makes you more tired.'), ok('Maçtan önceki gece erken uyumak', 'Going to bed early before a game', 'Dinlenmiş vücut daha hızlı ve dikkatli olur.', 'A rested body is quicker and more focused.'), no('Her gün hiç ara vermeden saatlerce çalışmak', 'Practicing for hours every day without breaks', 'Dinlenme günleri de gelişimin parçasıdır.', 'Rest days are part of improving too.')], multi: true, assess: true },
    ],
    recap: tx('Su iç, iyi uyu, ağrı varsa söyle.', 'Drink water, sleep well, speak up if it hurts.'),
    src: ['youth-guidelines'],
  },
  {
    id: 'r-hata-sonrasi', cat: 'mental', diff: 1, min: 3, tags: ['mindset'],
    title: tx('Hatadan sonra: sıradaki oyun', 'After a mistake: next play'),
    goal: tx('Hata yaptıktan sonra hemen bir sonraki oyuna odaklanmayı seçer.', 'Chooses to focus on the next play right after a mistake.'),
    blocks: [
      learn('En iyi oyuncular da hata yapar. Fark şu: hemen "sıradaki oyun" der ve geri koşarlar.', 'The best players make mistakes too. The difference: they say "next play" and sprint back.'),
      { t: 'choice', q: tx('Kolay bir turnikeyi kaçırdın. Ne yaparsın?', 'You missed an easy layup. What do you do?'),
        options: [ok('"Sıradaki oyun" deyip savunmaya koşarım', 'Say "next play" and run back on defense', 'Geçmişi düzeltemezsin; şimdiki oyunu kazanabilirsin.', 'You can\'t fix the past, but you can win the next play.'), no('Başımı eğip yürürüm', 'Hang my head and walk', 'Üzgün yürürken rakip hızlı hücumla sayı atar.', 'While you walk sadly, the other team scores on the break.')], assess: true },
      { t: 'order', q: tx('Hatadan sonraki adımları sırala.', 'Order the steps after a mistake.'), items: [tx('Hata oldu', 'A mistake happens'), tx('Derin bir nefes alırım', 'I take a deep breath'), tx('"Sıradaki oyun" derim', 'I say "next play"'), tx('Hemen görevime dönerim', 'I go right back to my job')], why: tx('Nefes, söz, hareket: hata seni yavaşlatmaz.', 'Breath, word, action: the mistake doesn\'t slow you down.'), assess: true },
    ],
    recap: tx('Hata olur. Nefes al, "sıradaki oyun" de, koş.', 'Mistakes happen. Breathe, say "next play", run.'),
    src: ['youth-guidelines'],
  },
  {
    id: 'r-tesvik', cat: 'mental', diff: 1, min: 3, tags: ['teamwork', 'mindset'],
    title: tx('Arkadaşını cesaretlendir', 'Encourage your teammates'),
    goal: tx('Takım arkadaşı hata yapınca ya da iyi oynayınca destekleyici bir söz seçer.', 'Picks a supportive word when a teammate makes a mistake or plays well.'),
    blocks: [
      learn('İyi takım arkadaşı asisti alkışlar, hata yapanı cesaretlendirir. "Güzel pas!" ve "Sorun yok, sıradaki!" sihirli sözlerdir.', 'A good teammate cheers assists and encourages after mistakes. "Great pass!" and "No worries, next one!" are magic words.'),
      { t: 'choice', q: tx('Arkadaşın pası kaçırdı ve üzgün. Ne dersin?', 'A teammate missed a pass and looks sad. What do you say?'),
        options: [ok('"Sorun yok, sıradaki bizim!"', '"No worries, the next one\'s ours!"', 'Cesaretlendirilen oyuncu daha hızlı toparlanır.', 'Encouraged players bounce back faster.'), no('"Hep kaçırıyorsun!"', '"You always miss!"', 'Kırıcı söz takımı zayıflatır.', 'Hurtful words make the team weaker.')], assess: true },
      { t: 'choice', q: tx('Arkadaşın sana güzel bir pas verdi, sayı attın. Ne yaparsın?', 'A teammate gave you a great pass and you scored. What do you do?'),
        options: [ok('Ona işaret edip teşekkür ederim', 'Point to them and say thanks', 'Asisti fark etmek paylaşmayı artırır.', 'Noticing the assist makes everyone share more.'), no('Sadece kendi sayımı kutlarım', 'Celebrate only my own basket', 'Sayıyı ikiniz birlikte yaptınız.', 'You made that basket together.')], assess: true },
    ],
    recap: tx('Asisti alkışla, hata yapanı kaldır.', 'Cheer the assist, lift up the teammate who erred.'),
    src: ['youth-guidelines'],
  },
  {
    id: 'r-koc-dinle', cat: 'mental', diff: 1, min: 3, tags: ['teamwork', 'setplay'],
    title: tx('Koçu dinlemek', 'Listening to the coach'),
    goal: tx('Koç konuşurken göz teması kurar, anlamadığını sorar ve talimatı tekrar eder.', 'Makes eye contact when the coach talks, asks when unsure and repeats the instruction.'),
    blocks: [
      learn('Koç konuşurken topu bırak, gözlerine bak. Anlamadıysan sor; anladıysan kısaca tekrar et.', 'When the coach talks, hold the ball still and look at them. If you don\'t understand, ask; if you do, repeat it briefly.'),
      { t: 'choice', q: tx('Koç yeni bir oyun anlattı ama bir yerini anlamadın. Ne yaparsın?', 'The coach explained a new play but you missed a part. What do you do?'),
        options: [ok('Elimi kaldırıp sorarım', 'Raise my hand and ask', 'Sormak cesaret ister ve oyunu doğru oynamanı sağlar.', 'Asking takes courage and helps you run the play right.'), no('Anlamış gibi yaparım', 'Pretend I understood', 'Maçta yanlış yere gidersin; sormak daha iyi.', 'You\'d go to the wrong spot in the game; asking is better.')], assess: true },
      { t: 'order', q: tx('Koçun talimatını uygulamayı sırala.', 'Order how to follow the coach\'s instruction.'), items: [tx('Topu bırakıp koça bakarım', 'I hold the ball still and look at the coach'), tx('Dinlerim', 'I listen'), tx('Anlamadığımı sorarım', 'I ask about anything unclear'), tx('Sahada uygularım', 'I do it on the court')], why: tx('Bak, dinle, sor, uygula.', 'Look, listen, ask, do.'), assess: true },
    ],
    recap: tx('Bak, dinle, sor, uygula.', 'Look, listen, ask, do.'),
    src: ['youth-guidelines'],
  },
  {
    id: 'r-saygi', cat: 'mental', diff: 1, min: 3, tags: ['teamwork', 'mindset', 'rules'],
    title: tx('Hakeme ve rakibe saygı', 'Respect for referees and opponents'),
    goal: tx('Hakem kararına ve rakibe saygılı davranmayı seçer.', 'Chooses to respect referee decisions and opponents.'),
    blocks: [
      learn('Hakem de hata yapabilir ama kararını değiştirmez. Saygılı ol, oyuna devam et. Maç sonunda rakibinle tokalaş.', 'Referees can make mistakes, but arguing won\'t change the call. Stay respectful and keep playing. Shake hands after the game.'),
      { t: 'choice', q: tx('Hakem sana faul çaldı, sen faul yapmadığını düşünüyorsun. Ne yaparsın?', 'The referee called a foul on you and you think it wasn\'t one. What do you do?'),
        options: [ok('Elimi kaldırıp oyuna devam ederim', 'Raise my hand and keep playing', 'Faul çalınan oyuncu elini kaldırır; tartışma işi koçundur.', 'The player raises a hand; talking to officials is the coach\'s job.'), no('Hakemle tartışırım', 'Argue with the referee', 'Tartışmak teknik faule yol açabilir ve takımına zarar verir.', 'Arguing can lead to a technical foul and hurts your team.')], assess: true },
      { t: 'choice', q: tx('Rakip yere düştü. Ne yaparsın?', 'An opponent fell down. What do you do?'),
        options: [ok('Elimi uzatıp kalkmasına yardım ederim', 'Offer a hand to help them up', 'Rakip de basketbol seven biri; saygı oyunun parçası.', 'Opponents love the game too; respect is part of it.'), no('Görmezden gelirim', 'Ignore them', 'Küçük bir yardım büyük bir saygı göstergesidir.', 'A small gesture shows a lot of respect.')], assess: true },
    ],
    recap: tx('Hakeme saygı, rakibe saygı, oyuna saygı.', 'Respect the referee, the opponent and the game.'),
    src: ['youth-guidelines', 'fiba-rules'],
  },
]);
