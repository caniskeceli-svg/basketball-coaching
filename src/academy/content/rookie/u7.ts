import { learn, no, ok, tx, unit } from '../kit';

const SAFE = tx('Kaygan olmayan zeminde çalış; dizlerin ayak uçlarını geçmesin.', 'Practice on a non-slippery floor; keep your knees behind your toes.');

/** Ünite 7 — Kimi savunmalıyım? Adam adama savunmanın temeli. */
export default unit('rookie', 'r7', [
  {
    id: 'r-adamini-bil', cat: 'defense', diff: 1, min: 4, tags: ['manDefense'], plays: ['adam-takibi'],
    title: tx('Kimi tutuyorum?', 'Who am I guarding?'),
    goal: tx('Adam adama savunmada kendi adamını bilir ve onu takip eder.', 'Knows their own player in man-to-man and stays with them.'),
    blocks: [
      learn('Adam adama savunmada herkesin bir adamı vardır. Koç kimi tutacağını söyler; o oyuncu nereye giderse sen de oraya.', 'In man-to-man, everyone has a player. Your coach tells you who; wherever that player goes, you go.'),
      { t: 'watch', play: 'adam-takibi', you: 'D3', note: tx('3 nereye koşarsa savunmacısı da onunla gider.', 'Wherever 3 runs, its defender goes too.') },
      { t: 'choice', q: tx('Sen 3\'ün savunmacısısın. 3 köşeye koştu. Ne yaparsın?', 'You guard 3. Number 3 ran to the corner. What do you do?'),
        options: [ok('Onunla köşeye giderim', 'Go to the corner with them', 'Adamını bırakırsan o boş kalır.', 'If you leave your player, they are open.'), no('Topa giderim', 'Go to the ball', 'Topu tutan oyuncunun zaten bir savunmacısı var.', 'The ball handler already has a defender.'), no('Potanın altında beklerim', 'Wait under the basket', 'Adamın köşede boş kalır ve rahat şut atar.', 'Your player is left open in the corner for an easy shot.')], assess: true },
      { t: 'place', from: { defense: 3 }, assess: true },
    ],
    recap: tx('Adamını bil, adamını takip et.', 'Know your player, follow your player.'),
    src: ['man-to-man'],
  },
  {
    id: 'r-savunma-durusu', cat: 'defense', diff: 1, min: 3, tags: ['manDefense', 'footwork'],
    title: tx('Savunma duruşu', 'The defensive stance'),
    goal: tx('Dizleri bükük, ayaklar omuzdan geniş, eller hazır savunma duruşu alır.', 'Gets into a stance with bent knees, feet wider than shoulders and active hands.'),
    blocks: [
      learn('Ayaklarını omuzlarından biraz geniş aç, dizlerini bük, sırtın dik. Bir elin topa, öbürü pas yoluna.', 'Feet a bit wider than your shoulders, knees bent, back straight. One hand toward the ball, the other in the passing lane.'),
      { t: 'choice', q: tx('Hangisi iyi savunma duruşudur?', 'Which is a good defensive stance?'),
        options: [ok('Dizler bükük, ağırlık ayak ön kısmında', 'Knees bent, weight on the balls of the feet', 'Böyle durunca iki yöne de hızlı çıkarsın.', 'Standing like this lets you move quickly either way.'), no('Dik ve ayaklar bitişik', 'Upright with feet together', 'Dik durursan top süren yanından kolayca geçer.', 'Standing tall lets the dribbler go past you easily.')], assess: true },
      { t: 'drill', title: tx('Duruş tutma', 'Stance hold'), steps: [tx('Savunma duruşuna geç.', 'Get into your stance.'), tx('Elleri çırp ve 10 saniye duruşu koru.', 'Clap and hold the stance for 10 seconds.'), tx('Ayakta dinlen, tekrarla.', 'Stand up to rest, repeat.')], reps: tx('5 kez', '5 times'), safety: SAFE },
    ],
    recap: tx('Alçak, geniş, eller hazır.', 'Low, wide, hands ready.'),
    src: ['player-dev'],
  },
  {
    id: 'r-kayma-adim', cat: 'defense', diff: 1, min: 3, tags: ['footwork', 'onball'],
    title: tx('Yan kayma adımı', 'Defensive slides'),
    goal: tx('Top süreni takip ederken ayaklarını çaprazlamadan yana kayar.', 'Slides sideways without crossing the feet while staying with a dribbler.'),
    blocks: [
      learn('Top süren yana giderse ayaklarını çaprazlamadan kay: önce gideceğin yöndeki ayak, sonra öbürü.', 'When the dribbler goes sideways, slide without crossing your feet: lead foot first, then the other.'),
      { t: 'choice', q: tx('Kayarken ayaklarını çaprazlarsan ne olur?', 'What happens if you cross your feet while sliding?'),
        options: [ok('Dengem bozulur, top süren yön değiştirince geçer', 'I lose balance and the dribbler gets by with a change of direction', 'Çaprazlanmış ayaklarla geri dönemezsin.', 'With crossed feet you cannot change direction.'), no('Daha hızlı olurum, sorun yok', 'I get faster, no problem', 'Kısa mesafede kayma daha dengelidir; uzun mesafede koşabilirsin.', 'For short distances sliding is more balanced; for long ones you can run.')], assess: true },
      { t: 'drill', title: tx('Çizgiden çizgiye kayma', 'Line-to-line slides'), steps: [tx('İki çizgi ya da iki ayakkabı arasında dur (4 adım).', 'Stand between two lines or two shoes (4 steps apart).'), tx('Duruşu bozmadan sağa kay, çizgiye dokun.', 'Slide right in your stance and touch the line.'), tx('Sola kay, öbür çizgiye dokun.', 'Slide left and touch the other line.')], reps: tx('20 saniye, 3 tur', '20 seconds, 3 rounds'), safety: SAFE },
    ],
    recap: tx('Kay, çaprazlama, alçak kal.', 'Slide, don\'t cross, stay low.'),
    src: ['player-dev'],
  },
  {
    id: 'r-topa-baski', cat: 'defense', diff: 2, min: 4, tags: ['onball', 'manDefense'],
    title: tx('Top süreni tut', 'Guarding the ball handler'),
    goal: tx('Top sürenle pota arasında, bir kol boyu mesafede durur.', 'Stays between the ball handler and the basket, about an arm\'s length away.'),
    blocks: [
      learn('Adamında top varsa onunla pota arasında, bir kol boyu uzakta dur. Çok yakınsan geçer, çok uzaksan şut atar.', 'If your player has the ball, stay between them and the basket, an arm\'s length away. Too close and they go by; too far and they shoot.'),
      { t: 'place', from: { situation: 'd1-topa-bas' }, assess: true },
      { t: 'choice', q: tx('Adamın topu aldı ve sen 4 adım uzaktasın. Ne yaparsın?', 'Your player caught the ball and you are 4 steps away. What do you do?'),
        options: [ok('Hızla yaklaşır, son adımları kısa ve kontrollü atarım', 'Close out fast with short, controlled last steps', 'Kontrollü yaklaşırsan hem şutu hem sürüşü durdurursun.', 'Closing out under control stops both the shot and the drive.'), no('Koşarak üstüne atlarım', 'Sprint and jump at them', 'Havada kalırsan yanından geçer.', 'If you are in the air, they drive past you.')], assess: true },
    ],
    recap: tx('Top süren: pota ile onun arasında, bir kol boyu.', 'Ball handler: between them and the basket, an arm\'s length.'),
    src: ['man-to-man'],
  },
  {
    id: 'r-pas-yolunu-kapat', cat: 'defense', diff: 2, min: 4, tags: ['manDefense', 'help'],
    title: tx('Pas yolunu kapat', 'Deny the passing lane'),
    goal: tx('Adamı topa bir pas uzaktayken eli pas yolunda durur.', 'When their player is one pass from the ball, keeps a hand in the passing lane.'),
    blocks: [
      learn('Adamın topa bir pas uzaktaysa ona yakın dur ve bir elini pas yoluna koy. Pas gelirse kaparsın.', 'If your player is one pass from the ball, stay close with a hand in the passing lane. If the pass comes, you can steal it.'),
      { t: 'place', from: { situation: 'd2-pas-yolu' }, assess: true },
      { t: 'place', from: { defense: 2 } },
    ],
    recap: tx('Bir pas uzakta: el pas yolunda.', 'One pass away: hand in the lane.'),
    src: ['man-to-man'],
  },
  {
    id: 'r-closeout', cat: 'defense', diff: 2, min: 4, tags: ['onball', 'footwork'], plays: ['closeout'],
    title: tx('Yaklaşma: kısa adımlar, eller yukarı', 'Closeouts: short steps, hands up'),
    goal: tx('Toplu oyuncuya hızlı koşup son adımlarda yavaşlayarak, eli yukarıda yaklaşır.', 'Sprints toward the ball handler, then slows down with short steps and a hand up.'),
    blocks: [
      learn('Yardımdan adamına dönerken önce hızlı koş, son iki üç adımı kısa at ve bir elini kaldır.', 'Coming back from help, sprint first, then take two or three short steps with a hand up.'),
      { t: 'watch', play: 'closeout', you: 'D3', pause: { step: 1, q: tx('3\'ün savunmacısı adamına yaklaşıyor. Son adımları nasıl olmalı?', '3\'s defender is closing out. How should the last steps be?'), options: [ok('Kısa ve kontrollü, el yukarıda', 'Short and controlled, hand up', 'Böylece hem şuta hem sürüşe hazırsın.', 'That way you are ready for both the shot and the drive.'), no('Hızlı ve uzun, havaya zıplayarak', 'Fast and long, jumping in the air', 'Havadaki savunmacının yanından kolayca geçilir.', 'It is easy to drive past a defender in the air.')] } },
      { t: 'choice', q: tx('Yaklaşırken neden eli kaldırırsın?', 'Why do you raise a hand on a closeout?'),
        options: [ok('Şutu zorlaştırmak için', 'To make the shot harder', 'Yüzdeki el şutçunun görüşünü kapatır.', 'A hand in the face blocks the shooter\'s view.'), no('Hakeme işaret vermek için', 'To signal the referee', 'Eli kaldırmanın amacı şutu zorlaştırmaktır.', 'The point of the hand is to bother the shot.')], assess: true },
    ],
    recap: tx('Hızlı koş, kısa adım, el yukarı.', 'Sprint, short steps, hand up.'),
    src: ['player-dev'],
  },
  {
    id: 'r-adam-pota-senaryo', cat: 'defense', diff: 2, min: 5, tags: ['onball', 'manDefense'],
    title: tx('Senaryo: adamınla pota arasında kal', 'Scenario: stay between your player and the basket'),
    goal: tx('Canlı maç anında adamıyla pota arasında kalarak sayı yemeden savunur.', 'In a live moment, stays between their player and the basket without giving up a score.'),
    blocks: [
      learn('Adamın topu sürüyor. Onunla pota arasında kal, kayma adımlarıyla takip et.', 'Your player is dribbling. Stay between them and the basket and follow with slides.'),
      { t: 'scenario', id: 'adam-pota' },
      { t: 'place', from: { defense: 1 }, assess: true },
    ],
    recap: tx('Önce pota, sonra adam.', 'Basket first, then your player.'),
    src: ['man-to-man'],
  },
  {
    id: 'r-yardim-senaryo', cat: 'defense', diff: 3, min: 5, tags: ['help'],
    title: tx('Senaryo: arkadaşın geçilince yardım et', 'Scenario: help when a teammate is beaten'),
    goal: tx('Canlı maç anında arkadaşı geçilince topun önüne çıkar, sonra adamına döner.', 'In a live moment, steps in front of the ball when a teammate is beaten, then recovers.'),
    blocks: [
      learn('Arkadaşın geçilirse pota açık kalır. Topun önüne çık; top senin adamına giderse hızla dön.', 'If your teammate is beaten, the basket is open. Step in front of the ball; if it goes to your player, recover fast.'),
      { t: 'scenario', id: 'yardim' },
      { t: 'choice', q: tx('Yardım ettin ve top senin adamına gitti. Ne yaparsın?', 'You helped and the ball went to your player. What do you do?'),
        options: [ok('Hızla adamıma dönüp kısa adımlarla yaklaşırım', 'Sprint back to my player and close out with short steps', 'Buna yardım et ve dön denir.', 'That is called help and recover.'), no('Potanın altında kalırım', 'Stay under the basket', 'Adamın boş kalır ve rahat şut atar.', 'Your player is left open for an easy shot.')], assess: true },
    ],
    recap: tx('Yardım et ve dön.', 'Help and recover.'),
    src: ['man-to-man'],
  },
]);
