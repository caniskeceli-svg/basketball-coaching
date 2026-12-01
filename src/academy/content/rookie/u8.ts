import { learn, no, ok, step, tx, unit } from '../kit';

/** Ünite 8 — Top kaybedilince ne yapmalıyım? Geçiş oyunu. */
export default unit('rookie', 'r8', [
  {
    id: 'r-top-kaybi', cat: 'transition', diff: 1, min: 4, tags: ['transition'], plays: ['top-kaybettik'],
    title: tx('Top kaybettik: geri koş!', 'We lost the ball: sprint back!'),
    goal: tx('Top kaybedilince durmadan kendi potasına doğru geri koşar.', 'Sprints back toward their own basket right after a turnover.'),
    blocks: [
      learn('Top kaybedilince üzülmeye vakit yok. Hemen kendi potana koş: rakip hızlı hücum yapmasın.', 'No time to be sad after a turnover. Sprint to your own basket so the other team can\'t fast break.'),
      { t: 'watch', play: 'top-kaybettik', you: 'D1' },
      { t: 'choice', q: tx('Pasın kesildi. İlk ne yaparsın?', 'Your pass was stolen. What do you do first?'),
        options: [ok('Kendi potama koşarım', 'Sprint to my basket', 'Önce pota: kolay sayı vermeyiz.', 'Basket first: no easy points.'), no('Hakeme itiraz ederim', 'Complain to the referee', 'İtiraz ederken rakip sayı atar.', 'While you complain, the other team scores.'), no('Topu kapanın peşinden yavaşça yürürüm', 'Walk slowly after the player with the ball', 'Yavaş yürürsen rakip seni geçer.', 'Walking lets the other team run past you.')], assess: true },
    ],
    recap: tx('Top gitti mi? Önce koş, sonra düşün.', 'Lost the ball? Run first, think later.'),
    src: ['player-dev'],
  },
  {
    id: 'r-geri-donus', cat: 'transition', diff: 2, min: 4, tags: ['transition', 'manDefense'], plays: ['geri-donus'],
    title: tx('Geri dönüş: önce pota, sonra adam', 'Getting back: basket first, then your player'),
    goal: tx('Geri dönerken önce potayı korur, sonra kendi adamını bulur.', 'On the way back, protects the basket first, then finds their player.'),
    blocks: [
      learn('Geri koşarken önce potanın önüne gel. Herkes geldikten sonra kendi adamını bul.', 'Running back, get in front of the basket first. Once everyone is back, find your player.'),
      { t: 'watch', play: 'geri-donus' },
      { t: 'order', q: tx('Geri dönüşü sırala.', 'Order getting back.'), items: [tx('Top kaybedildi', 'The ball is lost'), tx('Kendi potama koşarım', 'I sprint to my basket'), tx('Topu durdururum ya da potayı korurum', 'I stop the ball or protect the basket'), tx('Adamımı bulurum', 'I find my player')], why: tx('Önce pota, sonra top, sonra adam.', 'Basket, then ball, then your player.'), assess: true },
      { t: 'place', from: { play: 'geri-donus', step: 2 } },
    ],
    recap: tx('Önce pota, sonra top, sonra adam.', 'Basket, ball, then your player.'),
    src: ['player-dev'],
  },
  {
    id: 'r-ilk-pas', cat: 'transition', diff: 2, min: 4, tags: ['transition', 'passTarget'],
    title: tx('Ribaunddan sonra ilk pas', 'The outlet pass after a rebound'),
    goal: tx('Takımı ribaund alınca kenara açılıp ilk pası almaya hazırlanır.', 'When the team rebounds, gets wide to the side for the outlet pass.'),
    blocks: [
      learn('Ribaund bizdeyse oyun kurucu hemen kenara, serbest atış hizasına açılır. Ribaundu alan ona ilk pası verir.', 'When we rebound, the point guard gets wide to the side at free-throw level. The rebounder gives them the first pass.'),
      { t: 'place', from: { situation: 'ilk-pas' }, assess: true },
      { t: 'choice', q: tx('Ribaundu aldın. Neden önce sürmek yerine pas?', 'You got the rebound. Why pass first instead of dribbling?'),
        options: [ok('Pas, topu sürüşten çok daha hızlı taşır', 'A pass moves the ball much faster than a dribble', 'Hızlı hücumda top ne kadar hızlı ilerlerse o kadar iyi.', 'In a fast break, the faster the ball moves, the better.'), no('Uzunlar hiç top süremez', 'Big players can never dribble', 'Sürebilirler ama ilk pas daha hızlıdır.', 'They can, but the outlet pass is faster.')], assess: true },
    ],
    recap: tx('Ribaund → kenara ilk pas → hızlı hücum.', 'Rebound → outlet to the side → fast break.'),
    src: ['player-dev'],
  },
  {
    id: 'r-hizli-mi', cat: 'iq', diff: 2, min: 3, tags: ['transition', 'reading'],
    title: tx('Hızlı hücum mu, yerleşik hücum mu?', 'Fast break or set offense?'),
    goal: tx('Hücumcu sayısı savunmacıdan fazlaysa hızlı hücuma, değilse yerleşik hücuma karar verir.', 'Pushes the break when attackers outnumber defenders, sets up otherwise.'),
    blocks: [
      learn('Bizim oyuncular rakipten fazlaysa (2\'ye 1, 3\'e 2) hemen hücum et. Sayı eşitse acele etme, yerleş.', 'If we outnumber them (2 on 1, 3 on 2), attack right away. If it is even, don\'t rush: set up.'),
      { t: 'choice', q: tx('Önde 2 arkadaşın var, karşıda 1 savunmacı. Ne yaparsın?', 'Two teammates ahead of you and one defender back. What do you do?'), scene: step('ikiye-bir', 0), you: 'O1',
        options: [ok('Hızla hücum ederim', 'Attack quickly', 'Sayıca üstünüz: savunma yerleşmeden bitir.', 'You outnumber them: finish before the defense sets.'), no('Durup herkesi beklerim', 'Stop and wait for everyone', 'Beklersen rakip geri döner ve üstünlük kaybolur.', 'If you wait, the defense gets back and the advantage is gone.')], assess: true },
      { t: 'choice', q: tx('Rakibin beş oyuncusu da geri döndü. Şimdi?', 'All five defenders are back. Now?'),
        options: [ok('Topu getirip yerimizi alırız', 'Bring it up and take our spots', 'Sayı eşitse yerleşik hücum daha iyi şut yaratır.', 'When it is even, a set offense creates a better shot.'), no('Yine hızla potaya sürerim', 'Drive to the basket fast anyway', 'Beş savunmacının arasına tek başına sürmek top kaybettirir.', 'Driving alone into five defenders leads to turnovers.')], assess: true },
    ],
    recap: tx('Fazlaysak koş, eşitsek yerleş.', 'More of us: run. Even: set up.'),
  },
  {
    id: 'r-kayip-adam-senaryo', cat: 'transition', diff: 2, min: 5, tags: ['transition', 'manDefense'],
    title: tx('Senaryo: top kaybettik, adamını bul', 'Scenario: turnover, find your player'),
    goal: tx('Canlı maç anında top kaybından sonra hızla adamını bulup savunma yerine geçer.', 'In a live moment, finds their player quickly after a turnover and gets into position.'),
    blocks: [
      learn('Top kaybettin ve sahada dağınıksın. Önce potaya doğru koş, sonra adamını bul.', 'You lost the ball and you are out of position. Run toward the basket, then find your player.'),
      { t: 'scenario', id: 'kayip-adam' },
      { t: 'place', from: { defense: 4 }, assess: true },
    ],
    recap: tx('Koş, bak, bul: adamın kim?', 'Run, look, find: who is your player?'),
  },
]);
