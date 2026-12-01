import { learn, no, ok, P, scene, S, tx, unit } from '../kit';

// Sahneler: savunmacının pas yolunda durduğu (kapalı) ve uzak durduğu (açık) arkadaşlar.
const A = scene({ O1: S.top, D1: P(7.5, 7.9), O2: S.rWing, D2: P(10.6, 5.0), O3: S.lWing, D3: P(3.4, 7.0), O4: S.lCorner, D4: P(1.6, 2.9), O5: S.rBlock, D5: P(9.6, 3.4) }, 'O1');
const B = scene({ O2: S.rWing, D2: P(12.2, 5.6), O1: S.top, D1: P(8.0, 7.0), O4: S.rCorner, D4: P(12.6, 2.4), O5: P(10.2, 2.6), D5: P(10.1, 3.6), O3: S.lWing, D3: P(5.0, 5.6) }, 'O2');
const C = scene({ O3: S.lWing, D3: P(2.7, 5.6), O5: P(4.6, 2.6), D5: P(4.9, 1.6), O1: S.top, D1: P(6.0, 6.4), O4: S.lCorner, D4: P(1.4, 2.6), O2: S.rWing, D2: P(10.4, 5.4) }, 'O3');
const C2 = scene({ O3: S.lWing, D3: P(2.7, 5.6), O5: P(4.6, 2.6), D5: P(4.0, 3.4), O1: S.top, D1: P(6.0, 6.4), O4: S.lCorner, D4: P(1.4, 2.6), O2: S.rWing, D2: P(10.4, 5.4) }, 'O3');

/** Ünite 4 — Nereye pas vermeliyim? */
export default unit('rookie', 'r4', [
  {
    id: 'r-acik-pas-yolu', cat: 'passing', diff: 1, min: 3, tags: ['passTarget', 'passing'],
    title: tx('Açık pas yolu', 'An open passing lane'),
    goal: tx('Arada savunmacı olmayan pas yolunu seçer.', 'Picks the passing lane with no defender in it.'),
    blocks: [
      learn('Pas yolu, topla arkadaşın arasındaki düz çizgidir. O çizgide savunmacı varsa pas kapılır.', 'A passing lane is the straight line between the ball and your teammate. A defender on that line can steal the pass.'),
      { t: 'pass', q: tx('Top sende (1). Kime güvenle pas verirsin? Dokun.', 'You have the ball (1). Who can you pass to safely? Tap them.'), scene: A, you: 'O1', open: ['O2'], why: tx('2 ile aranda kimse yok. 3\'ün savunmacısı pas yolunun tam üstünde.', 'Nobody is between you and 2. 3\'s defender is right in the lane.'), wrong: { O3: tx('3\'ün savunmacısı pas yolunda; top kapılır.', '3\'s defender is in the lane; the ball would be stolen.') } },
      { t: 'pass', q: tx('Top 2\'de. Açık pas yolu hangisi?', 'The ball is with 2. Which lane is open?'), scene: B, you: 'O2', open: ['O1', 'O4'], why: tx('1 ve 4\'e giden yollar açık. 5\'in savunmacısı önünde duruyor.', 'The lanes to 1 and 4 are open. 5\'s defender is in front.'), wrong: { O5: tx('5\'in savunmacısı önünde: pas savunmacıya gider.', '5\'s defender is in front: the pass would go to the defender.') }, assess: true },
    ],
    recap: tx('Pas vermeden önce çizgiye bak: arada savunmacı var mı?', 'Before you pass, check the line: is a defender in it?'),
    src: ['player-dev'],
  },
  {
    id: 'r-bos-arkadas', cat: 'passing', diff: 1, min: 4, tags: ['passTarget', 'reading'],
    title: tx('Boştaki arkadaşı bul', 'Find the open teammate'),
    goal: tx('Savunmacısı uzakta olan arkadaşını görür ve ona pas verir.', 'Spots the teammate whose defender is far away and passes to them.'),
    blocks: [
      learn('Boştaki arkadaş, savunmacısı uzakta olandır. Ona pas verirsen rahat şut ya da sürüş olur.', 'An open teammate is one whose defender is far away. Pass to them and they get an easy shot or drive.'),
      { t: 'pass', q: tx('Top 3\'te. Hangi arkadaş boş?', 'The ball is with 3. Which teammate is open?'), scene: C2, you: 'O3', open: ['O1'], why: tx('1\'in savunmacısı yardıma kaydı, 1 boş kaldı.', '1\'s defender slid over to help, so 1 is open.'), wrong: { O5: tx('5\'in savunmacısı önünde, pas yolunda.', '5\'s defender is in front, in the lane.'), O4: tx('4\'ün savunmacısı pas yolunu kapatıyor.', '4\'s defender is blocking the lane.') }, assess: true },
      { t: 'scenario', id: 'bos-arkadas' },
    ],
    recap: tx('Savunmacısı en uzaktaki arkadaş en boştadır.', 'The teammate whose defender is farthest is the most open.'),
    src: ['player-dev'],
  },
  {
    id: 'r-kisa-pas', cat: 'passing', diff: 1, min: 3, tags: ['passing', 'reading'],
    title: tx('Kısa pas güvenlidir', 'Short passes are safe'),
    goal: tx('Uzun ve havadan pas yerine kısa ve hızlı pası seçmenin nedenini açıklar.', 'Explains why a short, quick pass beats a long, lofted one.'),
    blocks: [
      learn('Top havada ne kadar uzun kalırsa savunma o kadar çok yetişir. Kısa ve hızlı pas en güvenlisidir.', 'The longer the ball is in the air, the more time the defense has. Short, quick passes are safest.'),
      { t: 'choice', q: tx('Sahanın öbür ucundaki arkadaşın boş, ama arada üç savunmacı var. Ne yaparsın?', 'A teammate at the far end is open, but three defenders are in between. What do you do?'),
        options: [ok('Yakındaki açık arkadaşa kısa pas veririm', 'Make a short pass to a nearby open teammate', 'Top kısa paslarla daha güvenle ilerler.', 'Short passes move the ball more safely.'), no('Uzun, yüksek bir pas atarım', 'Throw a long, high pass', 'Uzun pas havadayken savunmacılar araya girebilir.', 'Defenders can get to a long pass while it hangs in the air.')], assess: true },
    ],
    recap: tx('Kısa, hızlı, göğüs hizasında.', 'Short, quick, chest high.'),
    src: ['player-dev'],
  },
  {
    id: 'r-dis-el', cat: 'passing', diff: 2, min: 3, tags: ['passing'],
    title: tx('Pası savunmacıdan uzak tarafa ver', 'Pass away from the defender'),
    goal: tx('Pası arkadaşının savunmacıdan uzak eline verir.', 'Passes to the teammate\'s hand away from the defender.'),
    blocks: [
      learn('Arkadaşının bir tarafında savunmacı varsa pası öbür eline ver. Savunmacı topa uzanamaz.', 'If a defender is on one side of your teammate, pass to the other hand. The defender cannot reach it.'),
      { t: 'choice', q: tx('2\'nin savunmacısı onun sol tarafında. Pası nereye atarsın?', '2\'s defender is on their left. Where do you aim the pass?'),
        options: [ok('2\'nin sağ eline', 'To 2\'s right hand', 'Savunmacıdan uzak el güvenlidir.', 'The hand away from the defender is safe.'), no('2\'nin sol eline', 'To 2\'s left hand', 'Savunmacının olduğu tarafa giden pas kapılabilir.', 'A pass toward the defender\'s side can be tipped.'), no('Başının üstüne', 'Over their head', 'Yüksek pası yakalamak zordur ve zaman kaybettirir.', 'A high pass is hard to catch and costs time.')], assess: true },
    ],
    recap: tx('Pası savunmacıdan uzak ele ver.', 'Pass to the hand away from the defender.'),
    src: ['player-dev'],
  },
  {
    id: 'r-pivota-pas', cat: 'passing', diff: 2, min: 4, tags: ['passTarget', 'reading'],
    title: tx('Pivota pas', 'Passing into the post'),
    goal: tx('Pivotun savunmacısı arkadaysa ona pas verir, öndeyse vermez.', 'Passes into the post when the defender is behind, not when the defender is in front.'),
    blocks: [
      learn('Pivot potanın yanında topu ister. Savunmacısı arkasındaysa pas verilir; önündeyse verilmez.', 'The post player asks for the ball near the basket. Pass if their defender is behind; not if the defender is in front.'),
      { t: 'pass', q: tx('Top 3\'te. 5\'e pas verebilir misin? Kime verirsin?', 'The ball is with 3. Can you pass to 5? Who do you pass to?'), scene: C, you: 'O3', open: ['O5'], why: tx('5\'in savunmacısı arkasında; pası 5\'in önüne, savunmacıdan uzak tarafa ver.', '5\'s defender is behind; pass in front of 5, away from the defender.'), wrong: { O4: tx('4\'ün savunmacısı pas yolunda.', '4\'s defender is in the lane.'), O1: tx('1 de boş ama pota dibindeki 5 daha kolay sayı demek.', '1 is open too, but 5 near the basket means an easier score.') } },
      { t: 'place', from: { situation: 'blokta-iste' } },
      { t: 'choice', q: tx('Pivotun savunmacısı önüne geçti. Ne yaparsın?', 'The post defender is in front. What do you do?'),
        options: [ok('Pası başka bir arkadaşa veririm', 'Pass to another teammate', 'Önden savunulan pivota pas, savunmacıya gider.', 'A pass to a fronted post goes to the defender.'), no('Yine de pivota veririm', 'Pass to the post anyway', 'Savunmacı önünde; pas kapılır.', 'The defender is in front; the pass would be stolen.')], assess: true },
    ],
    recap: tx('Savunmacı arkadaysa içeri, öndeyse dışarı.', 'Defender behind: pass in. Defender in front: swing it.'),
    src: ['player-dev'],
  },
  {
    id: 'r-riskli-pas', cat: 'passing', diff: 2, min: 3, tags: ['passing', 'reading'],
    title: tx('Riskli pası tanı', 'Spot the risky pass'),
    goal: tx('İki savunmacının arasından ya da sırtını dönmüş arkadaşa verilen pasın riskli olduğunu tanır.', 'Recognizes passes through two defenders or to a teammate who isn\'t looking as risky.'),
    blocks: [
      learn('İki savunmacının arasından atılan ya da sana bakmayan arkadaşa giden pas çoğu zaman kaybedilir.', 'A pass between two defenders, or to a teammate who isn\'t looking, is often lost.'),
      { t: 'choice', q: tx('Hangileri riskli pastır?', 'Which passes are risky?'),
        options: [ok('İki savunmacının arasından', 'Between two defenders', 'Savunmacılardan biri araya girer.', 'One of the defenders will get a hand on it.'), ok('Sırtı dönük arkadaşa', 'To a teammate with their back turned', 'Arkadaşın topu görmezse yakalayamaz.', 'If your teammate cannot see the ball, they cannot catch it.'), no('Elini gösteren boş arkadaşa', 'To an open teammate showing a hand', 'Bu en güvenli pastır.', 'That is the safest pass.')], multi: true, assess: true },
    ],
    recap: tx('Arada savunmacı varsa ya da arkadaşın bakmıyorsa bekle ve başka yol bul.', 'If a defender is in the way or your teammate isn\'t looking, wait and find another option.'),
    src: ['player-dev'],
  },
  {
    id: 'r-sesle-pas', cat: 'passing', diff: 1, min: 2, tags: ['passing', 'teamwork'],
    title: tx('Göz teması ve isim', 'Eye contact and names'),
    goal: tx('Pas vermeden önce göz teması kurar, pas isterken arkadaşına seslenir.', 'Makes eye contact before passing and calls out when asking for the ball.'),
    blocks: [
      learn('Pas istiyorsan arkadaşının adını söyle ve elini göster. Pas vermeden önce göz göze gel.', 'If you want the ball, call your teammate\'s name and show your hand. Make eye contact before you pass.'),
      { t: 'order', q: tx('İyi bir pası sırala.', 'Order a good pass.'), items: [tx('Arkadaşım boşa çıkıp seslenir', 'My teammate gets open and calls out'), tx('Göz göze geliriz', 'We make eye contact'), tx('Pas veririm', 'I pass'), tx('Arkadaşım yakalayıp potaya bakar', 'My teammate catches and faces the basket')], why: tx('Önce iletişim, sonra pas: top kaybolmaz.', 'Communication first, then the pass: no turnovers.'), assess: true },
    ],
    recap: tx('Seslen, göz göze gel, pas ver.', 'Call out, make eye contact, pass.'),
  },
  {
    id: 'r-sut-yerine-pas', cat: 'passing', diff: 2, min: 4, tags: ['passTarget', 'reading', 'shooting'],
    title: tx('Riskli şut yerine pas', 'Pass instead of a forced shot'),
    goal: tx('Savunmacı yüzündeyken boştaki arkadaşa pas vermeyi seçer.', 'Chooses to pass to an open teammate when a defender is in their face.'),
    blocks: [
      learn('Savunmacı elini yüzüne koymuşsa şutun girme şansı düşer. Boş bir arkadaşın varsa ona ver.', 'With a hand in your face, your shot is less likely to go in. If a teammate is open, give it to them.'),
      { t: 'scenario', id: 'pas-ver' },
      { t: 'choice', q: tx('Savunmacın tam önünde, 2 köşede boş. En iyi karar?', 'Your defender is right in front and 2 is open in the corner. Best decision?'),
        options: [ok('2\'ye pas', 'Pass to 2', 'Boş arkadaşın daha iyi şut demek.', 'An open teammate means a better shot.'), no('Yine de şut', 'Shoot anyway', 'Savunmacı önündeyken şut zorlaşır. Bu sefer pas daha iyi.', 'A contested shot is harder. This time a pass is better.')], assess: true },
    ],
    recap: tx('Sıkışık şut değil, boş arkadaş.', 'Not a contested shot: the open teammate.'),
  },
  {
    id: 'r-pas-yolu-oyun', cat: 'passing', diff: 1, min: 4, tags: ['passTarget'], games: ['pas-yolu'],
    title: tx('Pas yolu avcısı', 'Passing-lane hunter'),
    goal: tx('Farklı dizilişlerde açık pas yolunu hızlıca bulur.', 'Quickly finds the open lane in different setups.'),
    blocks: [
      learn('Her pozisyonda iki şeye bak: savunmacılar nerede, hangi çizgi temiz?', 'In every situation look at two things: where are the defenders, and which line is clear?'),
      { t: 'pass', q: tx('Top 1\'de. Açık arkadaş kim?', 'The ball is with 1. Who is open?'), scene: A, you: 'O1', open: ['O2'], why: tx('2\'nin savunmacısı içeri kaydı, pas yolu temiz.', '2\'s defender sagged inside; the lane is clear.') },
      { t: 'pass', q: tx('Top 2\'de. Bu sefer kim açık?', 'Ball with 2. Who is open this time?'), scene: B, you: 'O2', open: ['O1', 'O4'], why: tx('Tepe ve köşe açık, 5 önden savunuluyor.', 'Top and corner are open; 5 is fronted.'), assess: true },
      { t: 'game', id: 'pas-yolu', task: tx('Pas Yolu oyununda açık yolları bul.', 'Find the open lanes in the Passing Lane game.') },
    ],
    recap: tx('Savunmacılara bak, temiz çizgiyi seç.', 'Look at defenders, pick the clean line.'),
  },
]);
