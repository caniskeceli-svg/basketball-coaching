import type { Tx } from '../../academy/types';
import type { Point } from '../../lib/geom';
import type { MatchScenario } from './index';

const T = (tr: string, en: string): Tx => ({ tr, en });
const P = (x: number, y: number): Point => ({ x, y });
const TOP = P(7.5, 9.0), RW = P(12.9, 6.4), LW = P(2.1, 6.4), LC = P(0.9, 1.6), RC = P(14.1, 1.6);

/** Rookie için 21 maç motoru eğitim senaryosu. Kullanıcı hep h1 (kırmızı 7 numara). */
export const SCENARIOS: MatchScenario[] = [
  {
    id: 'bos-arkadas', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: RW, a2: P(9.4, 3.6) },
    title: T('Boştaki arkadaşı bul', 'Find the open teammate'), goal: T('Savunmacısı uzakta olan arkadaşına pas ver.', 'Pass to the teammate whose defender is far away.'),
    coach: { start: T('Savunmacın tam önünde. Arkadaşın boş mu, bak!', 'Your defender is right in front of you. Is your teammate open?'), hint: T('Pas düğmesine bas: yeşil ok boştaki arkadaşı gösterir.', 'Press pass: the green arrow shows the open teammate.'), success: T('Harika! Boştaki arkadaşı buldun.', 'Great! You found the open teammate.'), fail: T('Top kaybettik. Pas yolunda savunmacı olmayan arkadaşı seç.', 'We lost the ball. Pick the teammate with no defender in the lane.') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }, { k: 'contestedShot' }],
  },
  {
    id: 'ver-kac', format: '2v2', seconds: 12, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 7.9), h2: RW, a2: P(12.0, 5.4) },
    title: T('Ver ve potaya kat et', 'Give and go'), goal: T('Pas ver, potaya koş, topu geri al.', 'Pass, cut to the basket, get it back.'),
    coach: { start: T('Arkadaşına pas ver, sonra hemen potaya koş!', 'Pass to your teammate, then sprint to the basket!'), hint: T('Pastan sonra joystick\'i potaya doğru it.', 'After the pass, push the stick toward the basket.'), success: T('Ver-kaç! Topu potanın dibinde aldın.', 'Give and go! You got it near the basket.'), fail: T('Tekrar dene: pastan sonra durma.', 'Try again: don\'t stand after the pass.') },
    success: [{ k: 'catch', near: 3.2 }, { k: 'score', by: 'user' }], alt: [{ k: 'score', by: 'team' }, { k: 'movedAfterPass' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'bosa-cik', format: '2v2', seconds: 12, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: TOP, a2: P(7.5, 7.9), h1: P(3.0, 5.2), a1: P(3.6, 6.2) },
    title: T('Boşa çık, topu al', 'Get open, get the ball'), goal: T('Savunmacından kurtul ve arkadaşından pas al.', 'Lose your defender and get a pass from your teammate.'),
    coach: { start: T('Savunmacın yakın. Önce içeri yürü, sonra hızla dışarı çık.', 'Your defender is close. Walk in first, then burst out.'), hint: T('Savunmacından uzak, boş bir yere koş.', 'Run to an open spot away from your defender.'), success: T('Boşa çıktın ve topu aldın!', 'You got open and got the ball!'), fail: T('Top kaybettik. Arkadaşına görünür ol.', 'We lost it. Make yourself visible.') },
    success: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'bosluk', format: '3v3', seconds: 12, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: TOP, h1: P(8.8, 8.2), h3: RW, a2: P(7.5, 7.9), a1: P(8.8, 7.0), a3: P(11.9, 5.6) },
    title: T('Boşlukta kal', 'Keep your spacing'), goal: T('Topa yığılma: arkadaşlarından uzak, boş bir dış noktada dur.', 'Don\'t crowd: stand in an open outside spot away from teammates.'),
    coach: { start: T('Arkadaşının dibindesin! Boş bir dış noktaya git.', 'You\'re right next to your teammate! Go to an open outside spot.'), hint: T('Sol kanat bomboş.', 'The left wing is empty.'), success: T('Güzel boşluk! Savunma iki kişiyi birden tutamaz.', 'Nice spacing! One defender can\'t guard two.'), fail: T('Tekrar dene: arkadaşlarından 4–5 adım uzak dur.', 'Try again: stay 4–5 steps from teammates.') },
    success: [{ k: 'spaced', secs: 2.5 }], alt: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'pas-ver', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(8.6, 7.4), a1: P(8.2, 6.4), h2: LC, a2: P(5.6, 4.6) },
    title: T('Riskli şut yerine pas', 'Pass instead of a forced shot'), goal: T('Savunmacı yüzündeyken boştaki arkadaşına ver.', 'With a defender in your face, give it to the open teammate.'),
    coach: { start: T('Savunmacın yüzünde. Şut zor; köşedeki arkadaşın boş!', 'Your defender is in your face. The shot is hard; your teammate in the corner is open!'), hint: T('Köşeye doğru pas ver.', 'Pass toward the corner.'), success: T('Akıllı karar: boş arkadaş daha iyi şut demek.', 'Smart decision: the open teammate means a better shot.'), fail: T('Sıkışık şut ya da top kaybı. Boştaki arkadaşı ara.', 'Forced shot or turnover. Look for the open teammate.') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'contestedShot' }, { k: 'turnover' }],
  },
  {
    id: 'adam-pota', format: '1v1', seconds: 10, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(7.5, 9.4), h1: P(7.5, 8.0) },
    title: T('Adamınla pota arasında kal', 'Stay between your player and the basket'), goal: T('10 saniye boyunca adamınla pota arasında kal, sayı yeme.', 'For 10 seconds stay between your player and the basket; don\'t give up a score.'),
    coach: { start: T('Adamın topu sürüyor. Onunla pota arasında kal!', 'Your player is dribbling. Stay between them and the basket!'), hint: T('Yeşil halka doğru yeri gösterir.', 'The green ring shows the right spot.'), success: T('Harika savunma! Potaya giden yolu kapattın.', 'Great defense! You closed the way to the basket.'), fail: T('Sayı yedik. Önce pota, sonra adam.', 'They scored. Basket first, then your player.') },
    success: [{ k: 'stop' }, { k: 'hold', min: 0.55 }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'yardim', format: '2v2', seconds: 9, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(11.6, 6.2), h2: P(12.8, 7.6), a2: P(2.4, 6.4), h1: P(5.4, 5.2) },
    title: T('Arkadaşın geçildi: yardım et', 'Your teammate is beaten: help'), goal: T('Top sürenin önüne çık, sonra adamına dön.', 'Step in front of the ball, then recover to your player.'),
    coach: { start: T('Arkadaşın geçildi! Potayı korumak için topun önüne çık.', 'Your teammate is beaten! Step in front of the ball to protect the basket.'), hint: T('Top süren potaya geliyor: önünü kes.', 'The dribbler is coming: cut them off.'), success: T('Yardım ettin! Pota güvende.', 'You helped! The basket is safe.'), fail: T('Sayı yedik. Arkadaşın geçilince topun önüne çık.', 'They scored. When a teammate is beaten, step in front of the ball.') },
    success: [{ k: 'helped' }, { k: 'stop' }], alt: [{ k: 'hold' }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'kenardan', format: '2v2', seconds: 9, offense: 'home', ball: 'h1', opp: 'normal', inbound: P(15.4, 7.0),
    start: { h1: P(15.4, 7.0), h2: P(9.6, 9.6), a2: P(10.8, 7.8), a1: P(14.2, 8.2) },
    title: T('Kenardan topu oyuna sok', 'Inbound from the sideline'), goal: T('Topu boştaki arkadaşına güvenle ver.', 'Get the ball safely to the open teammate.'),
    coach: { start: T('Top sende, kenardasın. 5 saniyen var: boştakine ver.', 'You have the ball on the sideline. Five seconds: find the open player.'), hint: T('Joystick ile arkadaşını seç, pas düğmesine bas.', 'Aim at your teammate with the stick and press pass.'), success: T('Top güvenle oyunda!', 'The ball is safely in!'), fail: T('Pas kesildi. Savunmacısı uzak olanı seç.', 'The pass was stolen. Choose the one whose defender is far.') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'perde', format: '2v2', seconds: 14, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: P(7.5, 9.4), a1: P(7.5, 8.4), h2: P(4.9, 5.8), a2: P(5.6, 4.8) },
    title: T('Perdeyi kullan', 'Use the screen'), goal: T('Perde iste, kurulmasını bekle, perdenin yanından potaya sür.', 'Call for a screen, wait for it, drive off it.'),
    coach: { start: T('Savunmacın önünde. Perde iste (Perde düğmesi ya da X).', 'Your defender is in front. Call for a screen (Screen button or X).'), hint: T('Arkadaşın perdeyi kurunca yanından omuz omuza geç.', 'When the screen is set, go shoulder to shoulder past it.'), success: T('Perdeyi kullandın, yol açıldı!', 'You used the screen and the lane opened!'), fail: T('Top kaybettik. Perde kurulana kadar bekle.', 'We lost the ball. Wait until the screen is set.') },
    success: [{ k: 'screenThen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'ribaund', format: '2v2', seconds: 6, offense: 'home', ball: 'h2', opp: 'normal', missedShot: 'h2',
    start: { h2: RW, a2: P(12.0, 5.6), h1: P(4.8, 4.2), a1: P(5.6, 3.4) },
    title: T('Şut gitti: ribaunda!', 'Shot up: crash the glass!'), goal: T('Kaçan şutu sen ya da takımın alsın.', 'Get the missed shot for you or your team.'),
    coach: { start: T('Arkadaşın şut attı! Potaya koş.', 'Your teammate shot! Go to the basket.'), hint: T('Topun düşeceği yere git.', 'Go where the ball will come down.'), success: T('Ribaund senin!', 'Your rebound!'), fail: T('Rakip aldı. Şut gidince hemen potaya.', 'They got it. When the shot goes up, go to the basket.') },
    success: [{ k: 'rebound', by: 'user' }], alt: [{ k: 'rebound', by: 'team' }], fail: [{ k: 'oppRebound' }],
  },
  {
    id: 'kutu-ribaund', format: '2v2', seconds: 6, offense: 'away', ball: 'a2', opp: 'normal', missedShot: 'a2',
    start: { a2: LW, h2: P(3.0, 5.8), a1: P(9.8, 3.6), h1: P(9.0, 2.8) },
    title: T('Kutula ve ribaundu al', 'Box out and rebound'), goal: T('Adamını kapat, ribaundu takımın alsın.', 'Box out your player and let your team get the rebound.'),
    coach: { start: T('Şut atıldı! Adamının önünde kal, onu kapat.', 'Shot is up! Stay in front of your player and box them out.'), hint: T('Önce adam, sonra top.', 'Player first, then the ball.'), success: T('Kutuladın, top bizde!', 'You boxed out and we have the ball!'), fail: T('Rakip ribaundu aldı. Önce adamını kapat.', 'They got the rebound. Box out first.') },
    success: [{ k: 'rebound', by: 'team' }], fail: [{ k: 'oppRebound' }, { k: 'oppScore' }],
  },
  {
    id: 'kayip-adam', format: '2v2', seconds: 10, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(7.5, 11.6), h1: P(13.4, 12.6), a2: P(2.4, 7.2), h2: P(3.6, 6.0) },
    title: T('Top kaybettik: adamını bul', 'Turnover: find your player'), goal: T('Hızla geri gelip adamınla pota arasına gir.', 'Get back quickly between your player and the basket.'),
    coach: { start: T('Top kaybettik ve sen uzaktasın! Önce potaya, sonra adamına.', 'Turnover and you\'re far away! Basket first, then your player.'), hint: T('Senin adamın topu süren oyuncu.', 'Your player is the one dribbling.'), success: T('Geri döndün ve yerini aldın!', 'You got back and into position!'), fail: T('Sayı yedik. Top gidince önce koş.', 'They scored. After a turnover, run first.') },
    success: [{ k: 'stop' }, { k: 'hold', min: 0.4 }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'pas-yer', format: '3v3', seconds: 12, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: LW, a2: P(3.2, 5.8), h3: RW, a3: P(11.8, 5.8) },
    title: T('Pas ver, yer değiştir', 'Pass and replace'), goal: T('Pas verdikten sonra durma: başka bir boş yere git.', 'Don\'t stand after the pass: move to another open spot.'),
    coach: { start: T('Bir arkadaşına pas ver, sonra yerini değiştir.', 'Pass to a teammate, then move to a new spot.'), hint: T('Pastan sonra toptan uzaklaş.', 'After the pass, move away from the ball.'), success: T('Pas ver ve hareket et: işte bu!', 'Pass and move: that\'s it!'), fail: T('Top kaybettik. Kısa ve açık pas ver.', 'We lost it. Make a short, open pass.') },
    success: [{ k: 'movedAfterPass' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'bosluk-doldur', format: '3v3', seconds: 10, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: LW, a2: P(3.2, 5.8), h1: RW, a1: P(11.8, 5.8), h3: P(7.0, 3.0), a3: P(7.6, 3.8) },
    title: T('Boş kalan tepeyi doldur', 'Fill the empty top'), goal: T('Tepe boş kaldı: oraya geç ve topu iste.', 'The top is empty: move there and ask for the ball.'),
    coach: { start: T('Tepede kimse yok! Boş yeri doldur.', 'Nobody is at the top! Fill the empty spot.'), hint: T('Üç sayı çizgisinin tepesine git.', 'Go to the top of the three-point line.'), success: T('Boşluğu doldurdun, top geri dönebilir.', 'You filled the spot; the ball can swing back.'), fail: T('Top kaybettik. Boş yeri doldurmayı unutma.', 'We lost the ball. Remember to fill the empty spot.') },
    success: [{ k: 'reach', at: P(7.5, 9.0), r: 1.6, secs: 0.8 }], alt: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'yardim-tarafi', format: '3v3', seconds: 9, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: LW, h2: P(3.0, 5.8), a1: RW, h1: P(12.0, 6.0), a3: TOP, h3: P(7.5, 8.0) },
    title: T('Yardım tarafında ortaya kay', 'Sag to the middle on the help side'), goal: T('Adamın toptan uzaktayken ortaya kay: topu ve adamını gör.', 'When your player is far from the ball, sag to the middle and see both.'),
    coach: { start: T('Top öbür kanatta. Adamına yapışma, ortaya kay.', 'The ball is on the other wing. Don\'t hug your player; sag to the middle.'), hint: T('Yeşil halka yardım yerini gösterir.', 'The green ring shows the help spot.'), success: T('Doğru yerdesin: hem topu hem adamını görüyorsun.', 'Right spot: you see both the ball and your player.'), fail: T('Sayı yedik. Yardım tarafında ortada dur.', 'They scored. On the help side, stay in the middle.') },
    success: [{ k: 'stop' }, { k: 'hold', min: 0.5 }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'arka-kapi', format: '2v2', seconds: 12, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: TOP, a2: P(7.5, 7.9), h1: P(12.6, 6.6), a1: P(11.6, 7.4) },
    title: T('Arka kapı kat', 'Backdoor cut'), goal: T('Savunmacın pas yolunu kapattıysa arkasından potaya koş.', 'If your defender denies the lane, cut behind to the basket.'),
    coach: { start: T('Savunmacın pas yolunda, önüne geçmiş. Arkası boş!', 'Your defender is in the passing lane, in front of you. Behind them is open!'), hint: T('Potaya doğru koş, pası potanın dibinde al.', 'Run to the basket and catch it near the rim.'), success: T('Arka kapı! Savunmacın seni göremedi.', 'Backdoor! Your defender never saw you.'), fail: T('Top kaybettik. Kapalıysan arkadan git.', 'We lost the ball. If denied, go behind.') },
    success: [{ k: 'catch', near: 3.2 }, { k: 'score', by: 'user' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'sur-ver', format: '3v3', seconds: 14, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: P(5.0, 8.6), a1: P(5.4, 7.6), h2: RC, a2: P(12.6, 2.8), h3: LC, a3: P(2.0, 2.8) },
    title: T('Sür ve boştakine ver', 'Drive and kick'), goal: T('Potaya sür; yardım gelince boştaki arkadaşa ver.', 'Drive; when help comes, pass to the open teammate.'),
    coach: { start: T('Potaya sür. Bir savunmacı sana gelirse onun adamı boştur.', 'Drive to the basket. If a defender comes to you, their player is open.'), hint: T('Boyalıya yaklaşınca kimin boş kaldığına bak.', 'Near the paint, look for who is left open.'), success: T('Sür ve ver! Savunmayı çöktürdün.', 'Drive and kick! You collapsed the defense.'), fail: T('Top kaybettik. Kalabalığa girme, boştakine ver.', 'We lost it. Don\'t force it into the crowd; pass to the open player.') },
    success: [{ k: 'driveKick' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'sut-zamani', format: '2v2', seconds: 8, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: P(4.6, 4.2), a1: P(6.8, 3.0), h2: RW, a2: P(11.8, 5.8) },
    title: T('Boşken şut', 'Shoot when open'), goal: T('Boştasın ve menzilindesin: şutunu at.', 'You\'re open and in range: take the shot.'),
    coach: { start: T('Savunmacın uzakta ve potaya yakınsın. Şut zamanı!', 'Your defender is far and you\'re close. Shot time!'), hint: T('Şut düğmesine bas (ya da boşluk tuşu).', 'Press shoot (or the space bar).'), success: T('Doğru karar: boş şut!', 'Right decision: an open shot!'), fail: T('Savunmacı geldi. Boşken beklemeden at.', 'The defender got there. When open, don\'t wait.') },
    success: [{ k: 'openShot' }], alt: [{ k: 'passOpen' }], fail: [{ k: 'contestedShot' }, { k: 'turnover' }],
  },
  {
    id: 'iki-bir', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(6.4, 10.4), h2: P(11.2, 9.6), a1: P(7.5, 4.2), a2: P(14.0, 13.6) },
    title: T('2\'ye 1', 'Two on one'), goal: T('Savunmacı sana gelirse pas, gelmezse turnike.', 'If the defender comes to you, pass; if not, lay it up.'),
    coach: { start: T('İkiniz, tek savunmacı! Ona bak ve karar ver.', 'Two of you, one defender! Watch them and decide.'), hint: T('Savunmacı kime gidiyor?', 'Which of you is the defender going to?'), success: T('Sayı! 2\'ye 1\'i bitirdiniz.', 'Basket! You finished the two-on-one.'), fail: T('Top kaybettik. Gelirse pas, gelmezse turnike.', 'We lost it. Defender comes: pass. Doesn\'t: layup.') },
    success: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'topu-koru', format: '1v1', seconds: 7, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 10.2), a1: P(7.5, 9.2) },
    title: T('Topu koru', 'Protect the ball'), goal: T('7 saniye topu kaptırma: vücudunla koru, uzak elle sür.', 'Don\'t lose the ball for 7 seconds: shield it, dribble with the far hand.'),
    coach: { start: T('Sıkı savunma! Topu savunmacıdan uzak tut.', 'Tight defense! Keep the ball away from the defender.'), hint: T('Savunmacına dönük değil, yan dur ve hareket et.', 'Turn sideways and keep moving.'), success: T('Topu korudun!', 'You protected the ball!'), fail: T('Top çalındı. Savunmacıdan uzak dur ve hareket et.', 'It got stolen. Keep it away from the defender and keep moving.') },
    success: [{ k: 'hold' }], alt: [{ k: 'score', by: 'user' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'set-pas-perde', format: '3v3', seconds: 14, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: P(4.9, 5.8), a2: P(5.6, 4.8), h3: RW, a3: P(11.8, 5.8) },
    title: T('Koçun çağrısı: perde iste, boştakine ver', 'Coach\'s call: get a screen, hit the open player'), goal: T('Perde iste, perdeden çık ve boştaki arkadaşa pas ver.', 'Call for a screen, come off it and pass to the open teammate.'),
    coach: { start: T('Koç diyor ki: perde iste, perdeden çıkınca boştakine ver!', 'Coach says: call for a screen, then pass to the open player!'), hint: T('Önce Perde düğmesi (X), sonra pas.', 'Screen button (X) first, then pass.'), success: T('Koçun çağrısını uyguladın!', 'You ran the coach\'s call!'), fail: T('Top kaybettik. Perde kurulsun, sonra karar ver.', 'We lost it. Let the screen be set, then decide.') },
    success: [{ k: 'screenThen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
];

export const findScenario = (id: string) => SCENARIOS.find((s) => s.id === id);
