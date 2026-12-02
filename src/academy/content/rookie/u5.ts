import { br, learn, no, ok, sit, tx, unit } from '../kit';

/** Ünite 5 — Pas verdikten sonra nereye gitmeliyim? */
export default unit('rookie', 'r5', [
  {
    id: 'r-pas-ver-durma', cat: 'offball', diff: 1, min: 3, tags: ['afterPass'],
    title: tx('Pas verdin: durma!', 'You passed: don\'t stand still!'),
    goal: tx('Pas verdikten sonra yerinde durmanın takıma zarar verdiğini bilir ve hareket eder.', 'Knows standing after a pass hurts the team and moves instead.'),
    blocks: [
      learn('Pas veren oyuncu çoğu zaman durur ve izler. Bu, savunmacısına dinlenme fırsatı verir.', 'Players often stand and watch after passing. That lets their defender rest.'),
      learn('Pastan sonra üç seçeneğin var: potaya kat et, boş yeri doldur ya da arkadaşına perde yap.', 'After passing you have three options: cut to the basket, fill an empty spot, or set a screen.'),
      { t: 'place', from: { situation: 'pas-ver-kac' } },
      { t: 'choice', q: tx('Pas verdin. Hangileri iyi seçimdir?', 'You passed. Which are good choices?'),
        options: [ok('Potaya kat etmek', 'Cut to the basket', 'Savunmacın topa bakarsa boşa çıkarsın.', 'If your defender watches the ball, you get open.'), ok('Boş kalan yeri doldurmak', 'Fill an empty spot', 'Boşluk korunur, top geri gelecek yer olur.', 'Spacing is kept and the ball has a place to come back to.'), no('Elimi belime koyup izlemek', 'Put my hands on my hips and watch', 'İzleyen oyuncu takıma yardım edemez.', 'A watcher cannot help the team.')], multi: true, assess: true },
    ],
    recap: tx('Pas ver ve hareket et: kat et, doldur ya da perde.', 'Pass and move: cut, fill or screen.'),
    src: ['player-dev'],
  },
  {
    id: 'r-ver-kac', cat: 'offense', diff: 1, min: 4, tags: ['afterPass', 'cutting'], plays: ['ver-kac'],
    title: tx('Ver-kaç', 'Give and go'),
    goal: tx('Pas verip savunmacısının önünden potaya kat eder ve geri pası ister.', 'Passes, cuts in front of the defender to the basket and asks for the return pass.'),
    blocks: [
      learn('Ver-kaç: pası ver, savunmacın topa bakarken potaya koş ve topu geri iste.', 'Give and go: pass, sprint to the basket while your defender watches the ball, and ask for it back.'),
      { t: 'watch', play: 'ver-kac', you: 'O1', pause: { step: 1, q: tx('1 pası verdi. Şimdi ne yapmalı?', '1 has passed. What now?'), options: [br(ok('Potaya koşmalı', 'Sprint to the basket', 'Savunmacı topa bakarken koşan oyuncu öne geçer.', 'A player who sprints while the defender watches the ball gets ahead.'), [{ do: 'move', who: 'O1', to: { x: 6.6, y: 3.0 } }]), no('Yerinde beklemeli', 'Wait where they are', 'Beklersen savunmacın seni kolayca tutar.', 'If you wait, your defender guards you easily.')] } },
      { t: 'scenario', id: 'ver-kac' },
      { t: 'order', q: tx('Ver-kaçı sırala.', 'Order the give and go.'), items: [tx('Arkadaşıma pas veririm', 'I pass to a teammate'), tx('Savunmacım topa bakar', 'My defender looks at the ball'), tx('Potaya koşarım', 'I sprint to the basket'), tx('Topu geri alıp turnike atarım', 'I get it back and lay it in')], why: tx('Pas, koşu, geri pas: en eski ve en etkili hücum hareketlerinden biri.', 'Pass, cut, return pass: one of the oldest and best moves in basketball.'), assess: true },
    ],
    recap: tx('Ver ve kaç: savunmacın topa bakınca koş.', 'Give and go: when your defender looks at the ball, run.'),
    src: ['player-dev'],
  },
  {
    id: 'r-pas-yer-degistir', cat: 'offense', diff: 1, min: 4, tags: ['afterPass', 'spacing'], plays: ['pas-yer-degistir'],
    title: tx('Pas ver, yer değiştir', 'Pass and replace'),
    goal: tx('Pas verdikten sonra uzaklaşıp arkadaşının boşalttığı yere gider.', 'After passing, moves away into the spot a teammate has left.'),
    blocks: [
      learn('Bazen kat etmek yerine pas verip uzaklaşırsın. Arkadaşın senin yerine gelir, hücum dönmeye başlar.', 'Sometimes instead of cutting you pass and move away. A teammate takes your old spot and the offense flows.'),
      { t: 'watch', play: 'pas-yer-degistir', you: 'O1' },
      { t: 'place', from: { play: 'pas-yer-degistir', step: 2 }, assess: true },
      { t: 'scenario', id: 'pas-yer' },
    ],
    recap: tx('Pas, uzaklaş, yer değiştir: hücum döner.', 'Pass, move away, swap spots: the offense flows.'),
  },
  {
    id: 'r-uzak-perde', cat: 'offense', diff: 2, min: 4, tags: ['afterPass', 'screens'], plays: ['topsuz-perde'],
    title: tx('Pas ver, uzak perde yap', 'Pass and screen away'),
    goal: tx('Pas verdikten sonra toptan uzaktaki arkadaşına perde yapmayı tanır.', 'Recognizes screening for a teammate away from the ball after passing.'),
    blocks: [
      learn('Perde, arkadaşının savunmacısının yolunda durmaktır. Pas verip toptan uzaktaki arkadaşına perde yaparsan o boşa çıkar.', 'A screen means standing in your teammate\'s defender\'s path. Pass, then screen for a teammate away from the ball to free them.'),
      { t: 'watch', play: 'topsuz-perde', note: tx('Perdeyi kuranın durup kıpırdamadığına dikkat et.', 'Notice that the screener stands still.') },
      { t: 'choice', q: tx('Perde yaparken hangisi doğru?', 'When setting a screen, which is right?'),
        options: [ok('Durur, ayaklarımı açar, kollarımı göğsüme alırım', 'Stop, spread my feet, arms across my chest', 'Hareket eden perde fauldür. Sabit dur.', 'A moving screen is a foul. Stand still.'), no('Savunmacıya doğru yürüyüp onu iterim', 'Walk into the defender and push', 'İtmek fauldür; perde sabit durarak yapılır.', 'Pushing is a foul; a screen is set by standing still.')], assess: true },
    ],
    recap: tx('Perde sabit durur; arkadaşın senin omzunun yanından geçer.', 'A screen stands still; your teammate runs off your shoulder.'),
    src: ['fiba-rules', 'player-dev'],
  },
  {
    id: 'r-bosluk-doldur', cat: 'offball', diff: 1, min: 3, tags: ['spacing', 'afterPass'],
    title: tx('Arkadaşın kat edince boşluğu doldur', 'Fill the spot when a teammate cuts'),
    goal: tx('Arkadaşı kat edince onun boşalttığı dış noktaya geçer.', 'Moves into the outside spot a cutting teammate has left.'),
    blocks: [
      learn('Bir arkadaş potaya kat edince onun yeri boş kalır. En yakındaki oyuncu o yeri doldurur.', 'When a teammate cuts, their spot is left empty. The nearest player fills it.'),
      { t: 'place', from: { situation: 'kanadi-doldur' } },
      { t: 'place', from: { play: 'pas-ver-bosluk-doldur', step: 3 }, assess: true },
      { t: 'scenario', id: 'bosluk-doldur' },
    ],
    recap: tx('Boş yer kalmasın: en yakın oyuncu doldurur.', 'No empty spots: the nearest player fills.'),
  },
  {
    id: 'r-kat-ettin', cat: 'offball', diff: 1, min: 3, tags: ['cutting', 'spacing'],
    title: tx('Kat ettin, pas gelmedi', 'You cut and no pass came'),
    goal: tx('Kat ettikten sonra pas gelmezse boyalıda kalmadan boş bir dış noktaya çıkar.', 'If no pass comes after a cut, leaves the paint for an open outside spot.'),
    blocks: [
      learn('Kat ettin ama top gelmedi. Boyalıda bekleme: öbür taraftaki boş noktaya çık.', 'You cut but no pass came. Don\'t wait in the paint: go out to the open spot on the other side.'),
      { t: 'place', from: { situation: 'kesip-cik' }, assess: true },
      { t: 'choice', q: tx('Kat ettikten sonra boyalıda beklersen ne olur?', 'What happens if you wait in the paint after a cut?'), scene: sit('kesip-cik'), you: 'O3',
        options: [ok('Arkadaşlarımın sürüş yolunu kapatırım', 'I block my teammates\' driving lane', 'Boyalıda bekleyen oyuncu hem yer kapatır hem üç saniye riskine girer.', 'A player waiting in the paint clogs it and risks three seconds.'), no('Top bana daha kolay gelir', 'The ball comes to me more easily', 'Savunmacılar boyalıda yoğundur; orada pas almak zordur.', 'The paint is crowded with defenders; getting a pass there is hard.')], assess: true },
    ],
    recap: tx('Kat et, gelmezse çık: boyalı boş kalsın.', 'Cut, and if nothing comes, get out: keep the paint clear.'),
  },
  {
    id: 'r-pas-sonrasi-secim', cat: 'iq', diff: 2, min: 4, tags: ['afterPass', 'reading'],
    title: tx('Pastan sonra hangisi?', 'After the pass: which one?'),
    goal: tx('Savunmacının davranışına göre kat etme ya da boşluk doldurma kararı verir.', 'Decides between cutting and filling based on what the defender does.'),
    blocks: [
      learn('Savunmacın topa döndüyse kat et. Seni yakından takip ediyorsa uzaklaş ve yeri doldur.', 'If your defender turns to the ball, cut. If they stay right on you, move away and fill a spot.'),
      { t: 'choice', q: tx('Pas verdin, savunmacın topa döndü ve seni görmüyor. Ne yaparsın?', 'You passed; your defender turned to the ball and can\'t see you. What do you do?'),
        options: [ok('Potaya kat ederim', 'Cut to the basket', 'Seni görmeyen savunmacının önünden geçersin.', 'You get past a defender who cannot see you.'), no('Uzaklaşıp beklerim', 'Move away and wait', 'Bu da olur ama savunmacın seni görmüyorken kat etmek daha iyi bir fırsat.', 'That works too, but cutting while they can\'t see you is a better chance.')], assess: true },
      { t: 'choice', q: tx('Pas verdin, savunmacın yapıştı ve potaya giden yolu kapattı. Ne yaparsın?', 'You passed; your defender is glued to you, blocking the way to the basket. What do you do?'),
        options: [ok('Uzaklaşıp boş yeri doldururum', 'Move away and fill a spot', 'Yol kapalıysa yer değiştir; savunmacın da seninle uzaklaşır ve ortada boşluk açılır.', 'If the way is blocked, relocate; your defender follows and space opens in the middle.'), ok('Savunmacım öndeyse arkasından kat ederim', 'If my defender is ahead of me, cut behind', 'Önden kapatan savunmacının arkası boştur.', 'A defender who overplays leaves space behind.'), no('Olduğum yerde dururum', 'Stand where I am', 'Durmak hiçbir şey yaratmaz.', 'Standing creates nothing.')], multi: true, assess: true },
    ],
    recap: tx('Savunmacın bakmıyorsa kat; yapışıyorsa uzaklaş.', 'Defender not looking: cut. Defender glued to you: move away.'),
  },
  {
    id: 'r-ver-kac-senaryo', cat: 'offense', diff: 2, min: 4, tags: ['afterPass', 'cutting'],
    title: tx('Senaryo: ver ve potaya kat et', 'Scenario: give and cut'),
    goal: tx('Canlı maç anında pas verdikten sonra potaya kat edip geri pası alır.', 'In a live moment, passes, cuts to the basket and receives the return pass.'),
    blocks: [
      learn('Şimdi sıra sende: pası ver, hemen potaya koş. Arkadaşın topu geri verecek.', 'Your turn: pass, then sprint to the basket. Your teammate will give it back.'),
      { t: 'scenario', id: 'ver-kac' },
      { t: 'place', from: { play: 'ver-kac', step: 2 }, assess: true },
    ],
    recap: tx('Pas, koş, geri pas, sayı.', 'Pass, sprint, return pass, score.'),
  },
]);
