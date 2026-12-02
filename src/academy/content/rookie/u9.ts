import { learn, no, ok, step, tx, unit } from '../kit';

/** Ünite 9 — Top oyuna nasıl sokulur? */
export default unit('rookie', 'r9', [
  {
    id: 'r-bes-saniye', cat: 'inbound', diff: 1, min: 3, tags: ['inbound', 'rules'], ruleArticles: '17.2.10, 17.3.1', v: 2,
    title: tx('Top çıkarırken 5 saniye', 'Five seconds to inbound'),
    goal: tx('Top çıkaranın topu 5 saniye içinde oyuna sokması gerektiğini bilir.', 'Knows the inbounder must pass the ball in within five seconds.'),
    blocks: [
      learn('FIBA’da top kullanıma hazır olduğunda 5 saniye başlar. Bu süre içinde topu elinden çıkar. Sahadaki arkadaşların hızla boşa çıksın.', 'In FIBA, the five seconds start when the ball is at your disposal. Release it within that time. Your on-court teammates should get open quickly.'),
      learn('Topu elinde tutarken saha içine basma veya top başka bir oyuncuya dokunmadan topa tekrar dokunma.', 'Stay outside the court while holding the ball and wait for it to touch another player before touching it again.'),
      { t: 'choice', q: tx('Top çıkarıyorsun, herkes kapalı ve 4 saniye oldu. En iyi seçenek?', 'You are inbounding, everyone is covered and four seconds have passed. Best option?'),
        options: [ok('En az riskli arkadaşa hemen pas', 'Pass right away to the least risky teammate', '5 saniye dolarsa top zaten rakibe geçer.', 'If five seconds pass, the ball goes to the other team anyway.'), no('Beklemeye devam ederim', 'Keep waiting', 'Süre dolar ve top rakibe geçer.', 'Time runs out and the ball goes to the other team.')], assess: true },
      { t: 'choice', q: tx('Arkadaşın top çıkarıyor. İçerideki oyuncular ne yapmalı?', 'A teammate is inbounding. What should the players inside do?'),
        options: [ok('Boşa çıkıp topa doğru gelmeli', 'Get open and come toward the ball', 'Topa doğru gelen oyuncuya pas kısa ve güvenli olur.', 'A pass to a player coming toward the ball is short and safe.'), ok('Biri uzağa koşup savunmayı genişletmeli', 'Someone should run long to stretch the defense', 'Uzağa koşan oyuncu savunmacısını götürür, yakında yer açılır.', 'A player running long takes a defender along, opening room near the ball.'), no('Hepsi yerinde durmalı', 'Everyone should stand still', 'Duran oyuncuyu savunmak kolaydır; top sokulamaz.', 'Standing players are easy to guard; the ball cannot get in.')], multi: true, assess: true },
    ],
    recap: tx('5 saniye: içeridekiler hızla boşa çıkar.', 'Five seconds: teammates get open fast.'),
    src: ['fiba-rules'],
  },
  {
    id: 'r-dip-cizgi-kutu', cat: 'inbound', diff: 2, min: 4, tags: ['inbound', 'setplay', 'screens'], plays: ['dip-cizgi-kutu'],
    title: tx('Dip çizgiden: Kutu', 'Baseline inbound: Box'),
    goal: tx('Kutu dizilişinde kendi yerini ve görevini bilir.', 'Knows their spot and job in the box set.'),
    blocks: [
      learn('Kutu: dört oyuncu boyalı alanın köşelerinde dikdörtgen kurar. Perdelerle biri boşa çıkar ve top ona gelir.', 'Box: four players form a rectangle at the corners of the paint. Screens free someone and the ball goes to them.'),
      { t: 'watch', play: 'dip-cizgi-kutu' },
      { t: 'place', from: { play: 'dip-cizgi-kutu', step: 1 } },
      { t: 'choice', q: tx('Kutu dizilişinde dört oyuncu nerede durur?', 'Where do the four players stand in the box?'), scene: step('dip-cizgi-kutu', 0),
        options: [ok('Boyalı alanın dört köşesinde', 'At the four corners of the paint', 'Bu dikdörtgen bir kutu gibi görünür.', 'That rectangle looks like a box.'), no('Hepsi köşelerde', 'All in the corners', 'Köşeler topa uzak; kutu potanın önünde kurulur.', 'The corners are far from the ball; the box is set in front of the basket.')], assess: true },
    ],
    recap: tx('Kutu: dört köşe, perde, boşa çık, topu al.', 'Box: four corners, screen, get open, catch.'),
  },
  {
    id: 'r-yan-cizgi', cat: 'inbound', diff: 1, min: 4, tags: ['inbound', 'offball'], plays: ['yan-cizgi-basit'],
    title: tx('Yan çizgiden top çıkarma: topa gel', 'Sideline inbound: come to the ball'),
    goal: tx('Yan çizgiden top sokulurken savunmacısından uzaklaşıp topa doğru gelir.', 'On a sideline inbound, steps away from the defender and comes toward the ball.'),
    blocks: [
      learn('Yan çizgiden top sokulurken önce uzaklaş, sonra hızla topa doğru gel ve elini göster.', 'On a sideline inbound, first step away, then come hard toward the ball with a hand out.'),
      { t: 'watch', play: 'yan-cizgi-basit', you: 'O1' },
      { t: 'place', from: { play: 'yan-cizgi-basit', step: 1 }, assess: true },
    ],
    recap: tx('Uzaklaş, topa gel, el göster.', 'Step away, come to the ball, show a hand.'),
  },
  {
    id: 'r-kenardan-senaryo', cat: 'inbound', diff: 2, min: 5, tags: ['inbound', 'passTarget'],
    title: tx('Senaryo: kenardan doğru oyuncuya çıkar', 'Scenario: inbound to the right player'),
    goal: tx('Canlı maç anında kenardan top çıkarırken boştaki arkadaşı seçer.', 'In a live moment, picks the open teammate when inbounding.'),
    blocks: [
      learn('Top sende, kenardasın. Hangi arkadaşın savunmacısı uzaktaysa ona ver. Yön tuşuyla seç, pas düğmesine bas.', 'You have the ball on the sideline. Pass to the teammate whose defender is farthest. Aim with the stick and press pass.'),
      { t: 'scenario', id: 'kenardan' },
      { t: 'choice', q: tx('İki arkadaşın da kapalı görünüyor. Ne yapabilirsin?', 'Both teammates look covered. What can you do?'),
        options: [ok('Pas fintiyle savunmacıyı oynatırım', 'Fake a pass to move the defender', 'Pas fintiyle savunmacı kıpırdar ve bir yol açılır.', 'A pass fake moves the defender and opens a lane.'), no('Topla sahaya girerim', 'Step onto the court with the ball', 'Top çıkaran topla sahaya giremez.', 'The inbounder cannot step in with the ball.')], assess: true },
    ],
    recap: tx('Boştakine ver; yoksa finte et, yol açılsın.', 'Pass to the open player; if none, fake to open a lane.'),
  },
]);
