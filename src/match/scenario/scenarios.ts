import type { Tx } from '../../academy/types';
import type { Point } from '../../lib/geom';
import type { MatchScenario } from './index';
import { PRO_SCENARIOS } from './pro';
import { ELITE_SCENARIOS } from './elite';

const T = (tr: string, en: string): Tx => ({ tr, en });
const P = (x: number, y: number): Point => ({ x, y });
const TOP = P(7.5, 9.0), RW = P(12.9, 6.4), LW = P(2.1, 6.4), LC = P(0.9, 1.6), RC = P(14.1, 1.6);

/** Rookie için 21 maç motoru eğitim senaryosu. Kullanıcı hep h1 (kırmızı 7 numara). */
const ROOKIE_SCENARIOS: MatchScenario[] = [
  {
    id: 'bos-arkadas', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: RW, a2: P(9.4, 3.6) },
    title: T('Boştaki arkadaşı bul', 'Find the open teammate'), goal: T('Savunmacısı uzakta olan arkadaşına pas ver.', 'Pass to the teammate whose defender is far away.'),
    coach: { start: T('Savunmacın tam önünde. Arkadaşın boş mu, bak!', 'Your defender is right in front of you. Is your teammate open?'), hint: T('Pas düğmesine bas: yeşil ok boştaki arkadaşı gösterir.', 'Press pass: the green arrow shows the open teammate.'), success: T('Harika! Boştaki arkadaşı buldun.', 'Great! You found the open teammate.') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }, { k: 'contestedShot' }],
  },
  {
    id: 'ver-kac', format: '2v2', seconds: 12, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 7.9), h2: RW, a2: P(12.0, 5.4) },
    title: T('Ver ve potaya kat et', 'Give and go'), goal: T('Pas ver, potaya koş, topu geri al.', 'Pass, cut to the basket, get it back.'),
    coach: { start: T('Arkadaşına pas ver, sonra hemen potaya koş!', 'Pass to your teammate, then sprint to the basket!'), hint: T('Pastan sonra joystick\'i potaya doğru it.', 'After the pass, push the stick toward the basket.'), success: T('Ver-kaç! Topu potanın dibinde aldın.', 'Give and go! You got it near the basket.') },
    success: [{ k: 'catch', near: 3.2 }, { k: 'score', by: 'user' }], alt: [{ k: 'score', by: 'team' }, { k: 'movedAfterPass' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'bosa-cik', format: '2v2', seconds: 12, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: TOP, a2: P(7.5, 7.9), h1: P(3.0, 5.2), a1: P(3.6, 6.2) },
    title: T('Boşa çık, topu al', 'Get open, get the ball'), goal: T('Savunmacından kurtul ve arkadaşından pas al.', 'Lose your defender and get a pass from your teammate.'),
    coach: { start: T('Savunmacın yakın. Önce içeri yürü, sonra hızla dışarı çık.', 'Your defender is close. Walk in first, then burst out.'), hint: T('Savunmacından uzak, boş bir yere koş.', 'Run to an open spot away from your defender.'), success: T('Boşa çıktın ve topu aldın!', 'You got open and got the ball!') },
    success: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'bosluk', format: '3v3', seconds: 12, offense: 'home', ball: 'h2', opp: 'easy', anchors: ['h2', 'h3'],
    start: { h2: TOP, h1: P(6.2, 8.8), h3: RW, a2: P(7.5, 6.8), a1: P(6.0, 6.0), a3: P(11.9, 5.6) },
    title: T('Boşlukta kal', 'Keep your spacing'), goal: T('Topa yığılma: arkadaşlarından uzak, boş bir dış noktada dur.', 'Don\'t crowd: stand in an open outside spot away from teammates.'),
    coach: { start: T('Arkadaşının dibindesin! Boş bir dış noktaya git.', 'You\'re right next to your teammate! Go to an open outside spot.'), hint: T('Sol kanat bomboş.', 'The left wing is empty.'), success: T('Güzel boşluk! Savunma iki kişiyi birden tutamaz.', 'Nice spacing! One defender can\'t guard two.') },
    success: [{ k: 'spaced', secs: 2.5 }], alt: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'pas-ver', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(8.6, 7.4), a1: P(8.2, 6.4), h2: LC, a2: P(5.6, 4.6) },
    title: T('Riskli şut yerine pas', 'Pass instead of a forced shot'), goal: T('Savunmacı yüzündeyken boştaki arkadaşına ver.', 'With a defender in your face, give it to the open teammate.'),
    coach: { start: T('Savunmacın yüzünde. Şut zor; köşedeki arkadaşın boş!', 'Your defender is in your face. The shot is hard; your teammate in the corner is open!'), hint: T('Köşeye doğru pas ver.', 'Pass toward the corner.'), success: T('Akıllı karar: boş arkadaş daha iyi şut demek.', 'Smart decision: the open teammate means a better shot.') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'contestedShot' }, { k: 'turnover' }],
  },
  {
    id: 'adam-pota', format: '1v1', seconds: 10, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(7.5, 9.4), h1: P(7.5, 8.0) },
    title: T('Adamınla pota arasında kal', 'Stay between your player and the basket'), goal: T('10 saniye boyunca adamınla pota arasında kal, sayı yeme.', 'For 10 seconds stay between your player and the basket; don\'t give up a score.'),
    coach: { start: T('Adamın topu sürüyor. Onunla pota arasında kal!', 'Your player is dribbling. Stay between them and the basket!'), hint: T('Yeşil halka doğru yeri gösterir.', 'The green ring shows the right spot.'), success: T('Harika savunma! Potaya giden yolu kapattın.', 'Great defense! You closed the way to the basket.') },
    success: [{ k: 'stop' }, { k: 'hold', min: 0.55 }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'yardim', format: '2v2', seconds: 9, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(11.6, 6.2), h2: P(12.8, 7.6), a2: P(2.4, 6.4), h1: P(5.4, 5.2) },
    title: T('Arkadaşın geçildi: yardım et', 'Your teammate is beaten: help'), goal: T('Top sürenin önüne çık, sonra adamına dön.', 'Step in front of the ball, then recover to your player.'),
    coach: { start: T('Arkadaşın geçildi! Potayı korumak için topun önüne çık.', 'Your teammate is beaten! Step in front of the ball to protect the basket.'), hint: T('Top süren potaya geliyor: önünü kes.', 'The dribbler is coming: cut them off.'), success: T('Yardım ettin! Pota güvende.', 'You helped! The basket is safe.') },
    success: [{ k: 'helped' }, { k: 'stop' }], alt: [{ k: 'hold' }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'kenardan', format: '2v2', seconds: 9, offense: 'home', ball: 'h1', opp: 'normal', inbound: P(15.4, 7.0),
    start: { h1: P(15.4, 7.0), h2: P(9.6, 9.6), a2: P(10.8, 7.8), a1: P(14.2, 8.2) },
    title: T('Kenardan topu oyuna sok', 'Inbound from the sideline'), goal: T('Topu boştaki arkadaşına güvenle ver.', 'Get the ball safely to the open teammate.'),
    coach: { start: T('Top sende, kenardasın. 5 saniyen var: boştakine ver.', 'You have the ball on the sideline. Five seconds: find the open player.'), hint: T('Joystick ile arkadaşını seç, pas düğmesine bas.', 'Aim at your teammate with the stick and press pass.'), success: T('Top güvenle oyunda!', 'The ball is safely in!') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'perde', format: '2v2', seconds: 14, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: P(7.5, 9.4), a1: P(7.5, 8.4), h2: P(4.9, 5.8), a2: P(5.6, 4.8) },
    title: T('Perdeyi kullan', 'Use the screen'), goal: T('Perde iste, kurulmasını bekle, perdenin yanından potaya sür.', 'Call for a screen, wait for it, drive off it.'),
    coach: { start: T('Savunmacın önünde. Perde iste (Perde düğmesi ya da X).', 'Your defender is in front. Call for a screen (Screen button or X).'), hint: T('Arkadaşın perdeyi kurunca yanından omuz omuza geç.', 'When the screen is set, go shoulder to shoulder past it.'), success: T('Perdeyi kullandın, yol açıldı!', 'You used the screen and the lane opened!') },
    success: [{ k: 'screenThen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'ribaund', format: '2v2', seconds: 6, offense: 'home', ball: 'h2', opp: 'normal', missedShot: 'h2',
    start: { h2: RW, a2: P(12.0, 5.6), h1: P(4.8, 4.2), a1: P(5.6, 3.4) },
    title: T('Şut gitti: ribaunda!', 'Shot up: crash the glass!'), goal: T('Kaçan şutu sen ya da takımın alsın.', 'Get the missed shot for you or your team.'),
    coach: { start: T('Arkadaşın şut attı! Potaya koş.', 'Your teammate shot! Go to the basket.'), hint: T('Topun düşeceği yere git.', 'Go where the ball will come down.'), success: T('Ribaund senin!', 'Your rebound!') },
    success: [{ k: 'rebound', by: 'user' }], alt: [{ k: 'rebound', by: 'team' }], fail: [{ k: 'oppRebound' }],
  },
  {
    id: 'kutu-ribaund', format: '2v2', seconds: 6, offense: 'away', ball: 'a2', opp: 'normal', missedShot: 'a2',
    start: { a2: LW, h2: P(3.0, 5.8), a1: P(9.8, 3.6), h1: P(9.0, 2.8) },
    title: T('Kutula ve ribaundu al', 'Box out and rebound'), goal: T('Adamını kapat, ribaundu takımın alsın.', 'Box out your player and let your team get the rebound.'),
    coach: { start: T('Şut atıldı! Adamının önünde kal, onu kapat.', 'Shot is up! Stay in front of your player and box them out.'), hint: T('Önce adam, sonra top.', 'Player first, then the ball.'), success: T('Kutuladın, top bizde!', 'You boxed out and we have the ball!') },
    success: [{ k: 'rebound', by: 'team' }], fail: [{ k: 'oppRebound' }, { k: 'oppScore' }],
  },
  {
    id: 'kayip-adam', format: '2v2', seconds: 10, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(7.5, 11.6), h1: P(13.4, 12.6), a2: P(2.4, 7.2), h2: P(3.6, 6.0) },
    title: T('Top kaybettik: adamını bul', 'Turnover: find your player'), goal: T('Hızla geri gelip adamınla pota arasına gir.', 'Get back quickly between your player and the basket.'),
    coach: { start: T('Top kaybettik ve sen uzaktasın! Önce potaya, sonra adamına.', 'Turnover and you\'re far away! Basket first, then your player.'), hint: T('Senin adamın topu süren oyuncu.', 'Your player is the one dribbling.'), success: T('Geri döndün ve yerini aldın!', 'You got back and into position!') },
    success: [{ k: 'stop' }, { k: 'hold', min: 0.4 }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'pas-yer', format: '3v3', seconds: 12, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: LW, a2: P(3.2, 5.8), h3: RW, a3: P(11.8, 5.8) },
    title: T('Pas ver, yer değiştir', 'Pass and replace'), goal: T('Pas verdikten sonra durma: başka bir boş yere git.', 'Don\'t stand after the pass: move to another open spot.'),
    coach: { start: T('Bir arkadaşına pas ver, sonra yerini değiştir.', 'Pass to a teammate, then move to a new spot.'), hint: T('Pastan sonra toptan uzaklaş.', 'After the pass, move away from the ball.'), success: T('Pas ver ve hareket et: işte bu!', 'Pass and move: that\'s it!') },
    success: [{ k: 'movedAfterPass' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'bosluk-doldur', format: '3v3', seconds: 10, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: LW, a2: P(3.2, 5.8), h1: RW, a1: P(11.8, 5.8), h3: P(7.0, 3.0), a3: P(7.6, 3.8) },
    title: T('Boş kalan tepeyi doldur', 'Fill the empty top'), goal: T('Tepe boş kaldı: oraya geç ve topu iste.', 'The top is empty: move there and ask for the ball.'),
    coach: { start: T('Tepede kimse yok! Boş yeri doldur.', 'Nobody is at the top! Fill the empty spot.'), hint: T('Üç sayı çizgisinin tepesine git.', 'Go to the top of the three-point line.'), success: T('Boşluğu doldurdun, top geri dönebilir.', 'You filled the spot; the ball can swing back.') },
    success: [{ k: 'reach', at: P(7.5, 9.0), r: 1.6, secs: 0.8 }], alt: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'yardim-tarafi', format: '3v3', seconds: 9, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: LW, h2: P(3.0, 5.8), a1: RW, h1: P(12.0, 6.0), a3: TOP, h3: P(7.5, 8.0) },
    title: T('Yardım tarafında ortaya kay', 'Sag to the middle on the help side'), goal: T('Adamın toptan uzaktayken ortaya kay: topu ve adamını gör.', 'When your player is far from the ball, sag to the middle and see both.'),
    coach: { start: T('Top öbür kanatta. Adamına yapışma, ortaya kay.', 'The ball is on the other wing. Don\'t hug your player; sag to the middle.'), hint: T('Yeşil halka yardım yerini gösterir.', 'The green ring shows the help spot.'), success: T('Doğru yerdesin: hem topu hem adamını görüyorsun.', 'Right spot: you see both the ball and your player.') },
    success: [{ k: 'stop' }, { k: 'hold', min: 0.5 }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'arka-kapi', format: '2v2', seconds: 12, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: TOP, a2: P(7.5, 7.9), h1: P(12.6, 6.6), a1: P(11.6, 7.4) },
    title: T('Arka kapı kat', 'Backdoor cut'), goal: T('Savunmacın pas yolunu kapattıysa arkasından potaya koş.', 'If your defender denies the lane, cut behind to the basket.'),
    coach: { start: T('Savunmacın pas yolunda, önüne geçmiş. Arkası boş!', 'Your defender is in the passing lane, in front of you. Behind them is open!'), hint: T('Potaya doğru koş, pası potanın dibinde al.', 'Run to the basket and catch it near the rim.'), success: T('Arka kapı! Savunmacın seni göremedi.', 'Backdoor! Your defender never saw you.') },
    success: [{ k: 'catch', near: 3.2 }, { k: 'score', by: 'user' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'sur-ver', format: '3v3', seconds: 14, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: P(5.0, 8.6), a1: P(5.4, 7.6), h2: RC, a2: P(12.6, 2.8), h3: LC, a3: P(2.0, 2.8) },
    title: T('Sür ve boştakine ver', 'Drive and kick'), goal: T('Potaya sür; yardım gelince boştaki arkadaşa ver.', 'Drive; when help comes, pass to the open teammate.'),
    coach: { start: T('Potaya sür. Bir savunmacı sana gelirse onun adamı boştur.', 'Drive to the basket. If a defender comes to you, their player is open.'), hint: T('Boyalıya yaklaşınca kimin boş kaldığına bak.', 'Near the paint, look for who is left open.'), success: T('Sür ve ver! Savunmayı çöktürdün.', 'Drive and kick! You collapsed the defense.') },
    success: [{ k: 'driveKick' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'sut-zamani', format: '2v2', seconds: 8, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: P(4.6, 4.2), a1: P(6.8, 3.0), h2: RW, a2: P(11.8, 5.8) },
    title: T('Boşken şut', 'Shoot when open'), goal: T('Boştasın ve menzilindesin: şutunu at.', 'You\'re open and in range: take the shot.'),
    coach: { start: T('Savunmacın uzakta ve potaya yakınsın. Şut zamanı!', 'Your defender is far and you\'re close. Shot time!'), hint: T('Şut düğmesine bas (ya da boşluk tuşu).', 'Press shoot (or the space bar).'), success: T('Doğru karar: boş şut!', 'Right decision: an open shot!') },
    success: [{ k: 'openShot' }], alt: [{ k: 'passOpen' }], fail: [{ k: 'contestedShot' }, { k: 'turnover' }],
  },
  {
    id: 'iki-bir', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(6.4, 10.4), h2: P(11.2, 9.6), a1: P(7.5, 4.2), a2: P(14.0, 13.6) },
    title: T('2\'ye 1', 'Two on one'), goal: T('Savunmacı sana gelirse pas, gelmezse turnike.', 'If the defender comes to you, pass; if not, lay it up.'),
    coach: { start: T('İkiniz, tek savunmacı! Ona bak ve karar ver.', 'Two of you, one defender! Watch them and decide.'), hint: T('Savunmacı kime gidiyor?', 'Which of you is the defender going to?'), success: T('Sayı! 2\'ye 1\'i bitirdiniz.', 'Basket! You finished the two-on-one.') },
    success: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'topu-koru', format: '1v1', seconds: 7, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 10.2), a1: P(7.5, 9.2) },
    title: T('Topu koru', 'Protect the ball'), goal: T('7 saniye topu kaptırma: vücudunla koru, uzak elle sür.', 'Don\'t lose the ball for 7 seconds: shield it, dribble with the far hand.'),
    coach: { start: T('Sıkı savunma! Topu savunmacıdan uzak tut.', 'Tight defense! Keep the ball away from the defender.'), hint: T('Savunmacına dönük değil, yan dur ve hareket et.', 'Turn sideways and keep moving.'), success: T('Topu korudun!', 'You protected the ball!') },
    success: [{ k: 'hold' }], alt: [{ k: 'score', by: 'user' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'set-pas-perde', format: '3v3', seconds: 14, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: P(4.9, 5.8), a2: P(5.6, 4.8), h3: RW, a3: P(11.8, 5.8) },
    title: T('Koçun çağrısı: perde iste, boştakine ver', 'Coach\'s call: get a screen, hit the open player'), goal: T('Perde iste, perdeden çık ve boştaki arkadaşa pas ver.', 'Call for a screen, come off it and pass to the open teammate.'),
    coach: { start: T('Koç diyor ki: perde iste, perdeden çıkınca boştakine ver!', 'Coach says: call for a screen, then pass to the open player!'), hint: T('Önce Perde düğmesi (X), sonra pas.', 'Screen button (X) first, then pass.'), success: T('Koçun çağrısını uyguladın!', 'You ran the coach\'s call!') },
    success: [{ k: 'screenThen' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
];


/** Rising Star (9–10 yaş): 15 senaryo. Yalnızca motorun gerçekten desteklediği davranışlar. */
export const RISING_SCENARIOS: MatchScenario[] = [
  {
    id: 'rs-ver-kac-zaman', academy: 'rising', format: '2v2', seconds: 12, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: TOP, a1: P(7.5, 7.9), h2: RW, a2: P(11.8, 5.8) },
    title: T('Ver-kaç için doğru zaman', 'Timing the give and go'), goal: T('Pas ver, savunmacın topa bakınca kat et ve topu 4 saniye içinde geri al.', 'Pass, cut when your defender watches the ball, and get it back within 4 seconds.'),
    coach: { start: T('Pası ver ve savunmacına bak: topa döndüğü an kaç!', 'Pass and watch your defender: the moment they turn to the ball, go!'), hint: T('Pas verdikten hemen sonra potaya koş.', 'Sprint to the basket right after the pass.'), success: T('Zamanlama harika: ver-kaç!', 'Great timing: give and go!') },
    success: [{ k: 'giveGo' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-pas-doldur', academy: 'rising', format: '3v3', seconds: 12, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 8.0), h2: LW, a2: P(3.2, 5.8), h3: RW, a3: P(11.8, 5.8) },
    title: T('Pas ver, boşluğu doldur', 'Pass, then fill the space'), goal: T('Pas ver, hareket et ve arkadaşlarından uzak bir yerde dur.', 'Pass, move, and settle somewhere away from your teammates.'),
    coach: { start: T('Pas ver ve yer değiştir: boşluğu koru.', 'Pass and relocate: keep the spacing.'), hint: T('Pastan sonra boş kalan yere git.', 'After passing, go to the empty spot.'), success: T('Pas ve hareket, iyi boşluk!', 'Pass and move, good spacing!') },
    success: [{ k: 'all', of: [{ k: 'movedAfterPass' }, { k: 'spaced', secs: 1.5 }] }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-relocate', academy: 'rising', format: '3v3', seconds: 10, offense: 'home', ball: 'h2', opp: 'normal',
    start: { h2: P(9.8, 8.6), a2: P(9.4, 7.6), h1: P(12.8, 6.2), a1: P(11.6, 5.6), h3: LW, a3: P(3.2, 5.8) },
    title: T('Sürüşte köşeye kay', 'Relocate to the corner'), goal: T('Arkadaşın topla sürerken sağ köşeye kay ve orada kal.', 'While your teammate has the ball, drift to the right corner and stay there.'),
    coach: { start: T('Arkadaşın sürecek: sen köşeye kay.', 'Your teammate will drive: drift to the corner.'), hint: T('Sağ köşe: yan çizgi ile dip çizginin buluştuğu yer.', 'Right corner: where the sideline meets the baseline.'), success: T('Köşedesin: savunmacın yardıma giderse boşsun!', 'You are in the corner: if your defender helps, you are open!') },
    success: [{ k: 'reach', at: RC, r: 1.6, secs: 0.6 }], alt: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-destek', academy: 'rising', format: '3v3', seconds: 10, offense: 'home', ball: 'h2', opp: 'hard',
    start: { h2: P(13.6, 4.6), a2: P(12.8, 5.4), h1: P(4.6, 11.6), a1: P(5.4, 10.8), h3: LW, a3: P(3.2, 5.8) },
    title: T('Sıkışan arkadaşına destek', 'Help a trapped teammate'), goal: T('Arkadaşına 4–5 adım uzakta, açık bir pas yolu yarat ve topu al.', 'Give your teammate an open lane 4–5 steps away and get the ball.'),
    coach: { start: T('Arkadaşın kenarda sıkıştı! Ona yardım et ama yanına yapışma.', 'Your teammate is trapped on the side! Help, but don\'t crowd them.'), hint: T('Çapraz yukarıya gel, elini göster.', 'Come diagonally up and show your hand.'), success: T('Destek oldun, top kurtuldu!', 'You gave support and the ball is safe!') },
    success: [{ k: 'catch', short: true }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-ucgen-pas', academy: 'rising', format: '3v3', seconds: 14, offense: 'home', ball: 'h1', opp: 'easy', anchors: ['h2', 'h3'],
    start: { h1: TOP, a1: P(6.0, 7.4), h2: RW, a2: P(9.8, 5.2), h3: RC, a3: P(10.4, 2.1) },
    title: T('Pas üçgeni: üç pas', 'Passing triangle: three passes'), goal: T('Takım olarak top kaybetmeden üç pas yapın.', 'As a team, make three passes without losing the ball.'),
    coach: { start: T('Tepe, kanat, köşe: üçgeni kullan, topu döndür.', 'Top, wing, corner: use the triangle and move the ball.'), hint: T('Pas verince yeniden açıl ki top geri gelsin.', 'After passing, get open again so the ball comes back.'), success: T('Üç pas, sıfır kayıp!', 'Three passes, zero turnovers!') },
    success: [{ k: 'teamPasses', n: 3 }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-ekstra-pas', academy: 'rising', format: '3v3', seconds: 8, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: RW, a1: P(9.6, 5.6), h3: RC, a3: P(10.6, 3.6), h2: LW, a2: P(4.2, 5.6) },
    title: T('Ekstra pas', 'The extra pass'), goal: T('Savunmacın koşarak geliyor: köşedeki boş arkadaşa bir pas daha ver.', 'Your defender is running at you: make one more pass to the open teammate in the corner.'),
    coach: { start: T('Savunmacın sana koşuyor, köşe boş!', 'Your defender is running at you and the corner is open!'), hint: T('Köşeye bak: bir pas daha.', 'Look to the corner: one more pass.'), success: T('Ekstra pas: iyi şuttan harika şuta!', 'Extra pass: from a good shot to a great one!') },
    success: [{ k: 'passOpen' }], alt: [{ k: 'openShot' }], fail: [{ k: 'turnover' }, { k: 'contestedShot' }],
  },
  {
    id: 'rs-dip-surus', academy: 'rising', format: '2v2', seconds: 8, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(2.2, 6.0), a1: P(3.4, 6.6), h2: RW, a2: P(11.8, 5.8) },
    title: T('Açık tarafı oku: dip çizgi', 'Read the open side: baseline'), goal: T('Savunmacın ortayı kapatıyor: dip çizgiden potaya sür.', 'Your defender takes away the middle: drive the baseline to the basket.'),
    coach: { start: T('Savunmacının ayaklarına bak: ortayı kapatıyor.', 'Look at your defender\'s feet: they are taking the middle.'), hint: T('Dip çizgi tarafından, çizgiye basmadan.', 'Along the baseline, without stepping on the line.'), success: T('Açık tarafı okudun!', 'You read the open side!') },
    success: [{ k: 'driveTo', at: P(5.6, 1.4), r: 1.3 }], alt: [{ k: 'score', by: 'user' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-pnr-pas', academy: 'rising', format: '2v2', seconds: 14, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 9.4), a1: P(7.5, 8.4), h2: P(10.1, 5.8), a2: P(9.6, 4.8) },
    title: T('Perde sonrası doğru pas', 'The right pass after the screen'), goal: T('Perde iste; perdeci potaya dönünce ona pas ver.', 'Call for a screen; when the screener rolls, pass to them.'),
    coach: { start: T('Perde iste (X ya da Perde düğmesi), sonra perdeciyi izle.', 'Call for a screen (X or the Screen button), then watch the screener.'), hint: T('Perdeci potaya dönüyor: ona ver.', 'The screener is rolling: give it to them.'), success: T('Perdeciye harika pas!', 'Great pass to the screener!') },
    success: [{ k: 'screenPass' }], alt: [{ k: 'screenThen' }, { k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-topsuz-savunma', academy: 'rising', format: '2v2', seconds: 9, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: TOP, h2: P(7.5, 8.0), a1: RW, h1: P(11.6, 6.0) },
    title: T('Topsuz adamını savun', 'Guard your player off the ball'), goal: T('Adamın topa bir pas uzakta: 9 saniye pas almasına izin verme.', 'Your player is one pass away: don\'t let them catch it for 9 seconds.'),
    coach: { start: T('Adamınla top arasına gir, elin pas yolunda.', 'Get between your player and the ball, hand in the lane.'), hint: T('Adamın potaya koşarsa onunla git.', 'If your player cuts to the basket, go with them.'), success: T('Pas yolunu kapattın!', 'You shut the passing lane!') },
    success: [{ k: 'denyCatch' }, { k: 'stealUser' }], fail: [{ k: 'manCatch' }, { k: 'oppScore' }],
  },
  {
    id: 'rs-yardim-don', academy: 'rising', format: '2v2', seconds: 10, offense: 'away', ball: 'a1', opp: 'normal',
    start: { a1: P(11.2, 5.4), h2: P(12.4, 7.0), a2: P(2.4, 6.4), h1: P(5.2, 5.0) },
    title: T('Yardım et ve dön', 'Help and recover'), goal: T('Topun önüne çık, sonra 2,5 saniye içinde kendi adamına dön.', 'Step in front of the ball, then get back to your own player within 2.5 seconds.'),
    coach: { start: T('Arkadaşın geçildi: önce yardım, sonra dön!', 'Your teammate got beaten: help first, then recover!'), hint: T('Top adamına giderse hemen dön.', 'If the ball goes to your player, recover right away.'), success: T('Yardım et ve dön: tam zamanında!', 'Help and recover: right on time!') },
    success: [{ k: 'recovered' }], alt: [{ k: 'hold', min: 0.5 }, { k: 'stop' }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'rs-closeout', academy: 'rising', format: '3v3', seconds: 10, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: RW, h2: P(11.8, 5.8), a3: TOP, h3: P(7.5, 8.0), a1: LW, h1: P(5.4, 5.0) },
    title: T('Yaklaş: kısa adımlar', 'Close out: short steps'), goal: T('Yardım tarafındasın; top adamına gelince 1,6 saniyede ona yaklaş.', 'You are on the help side; when the ball reaches your player, close out within 1.6 seconds.'),
    coach: { start: T('Ortada bekle, top adamına gelince koş.', 'Wait in the middle; sprint when the ball reaches your player.'), hint: T('Hızlı koş, son adımlar kısa, el yukarı.', 'Sprint, short last steps, hand up.'), success: T('Harika yaklaşma!', 'Great closeout!') },
    success: [{ k: 'closeout' }], alt: [{ k: 'hold', min: 0.6 }, { k: 'stop' }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'rs-kutu-takim', academy: 'rising', format: '3v3', seconds: 6, offense: 'away', ball: 'a3', opp: 'normal', missedShot: 'a3',
    start: { a3: P(12.6, 6.8), h3: P(11.8, 6.0), a1: P(4.6, 3.6), h1: P(5.4, 2.8), a2: P(9.8, 3.4), h2: P(9.2, 2.6) },
    title: T('Takımca kutula', 'Box out as a team'), goal: T('Şut öbür kanattan geldi: adamını kapat, ribaund takımın olsun.', 'The shot came from the far wing: box out your player so your team gets the rebound.'),
    coach: { start: T('Kaçan şutlar çoğu zaman öbür tarafa düşer: adamını kapat!', 'Misses often fall to the far side: box out!'), hint: T('Önce adam, sonra top.', 'Player first, then the ball.'), success: T('Takımca kutuladınız, top bizde!', 'You boxed out as a team, our ball!') },
    success: [{ k: 'rebound', by: 'team' }], fail: [{ k: 'oppRebound' }, { k: 'oppScore' }],
  },
  {
    id: 'rs-pres-cikis', academy: 'rising', format: '3v3', seconds: 8, offense: 'home', ball: 'h1', opp: 'hard', inbound: P(9.4, -0.6),
    start: { h1: P(9.4, -0.6), h2: P(5.0, 5.6), a2: P(5.6, 4.8), h3: P(11.6, 6.4), a3: P(11.2, 5.4), a1: P(8.6, 0.8) },
    title: T('Baskı altında top çıkar', 'Inbound under pressure'), goal: T('Sıkı savunmaya karşı topu boştaki arkadaşa güvenle sok.', 'Against tight defense, inbound safely to the open teammate.'),
    coach: { start: T('Savunma sıkı: acele etme, kim boş bak.', 'Tight defense: don\'t rush, see who is open.'), hint: T('Savunmacısı arkada kalanı seç.', 'Choose the one whose defender is behind.'), success: T('Baskıya rağmen top içeride!', 'The ball is in despite the pressure!') },
    success: [{ k: 'passOpen' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-bire-sifir', academy: 'rising', format: '1v1', seconds: 6, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 12.4), a1: P(7.5, 13.8) },
    title: T('1\'e 0: hızlı ve kontrollü', '1-on-0: fast and controlled'), goal: T('Önün boş: 6 saniye içinde sayı at.', 'The way is open: score within 6 seconds.'),
    coach: { start: T('Önünde kimse yok: düz git!', 'Nobody ahead: go straight!'), hint: T('Potaya yaklaşınca şut düğmesine bas.', 'Close to the basket, press shoot.'), success: T('Hızlı ve kontrollü sayı!', 'A fast, controlled basket!') },
    success: [{ k: 'score', by: 'user', within: 6 }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'rs-uce-iki', academy: 'rising', format: '3v3', seconds: 10, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 11.0), h2: P(12.0, 10.4), h3: P(3.0, 10.4), a1: P(7.5, 6.4), a2: P(7.5, 3.2), a3: P(7.5, 13.8) },
    title: T('3\'e 2: biri hep boş', '3-on-2: someone is always open'), goal: T('Sayı üstünlüğünü kullan: 10 saniyede sayı.', 'Use the advantage: score within 10 seconds.'),
    coach: { start: T('Üç kişiyiz, onlar iki: paslaş, boştakini bul.', 'There are three of us and two of them: pass and find the open player.'), hint: T('Savunmacı sana gelirse yanındakine ver.', 'If a defender comes to you, pass to the next one.'), success: T('Üstünlüğü sayıya çevirdiniz!', 'You turned the advantage into a basket!') },
    success: [{ k: 'score', by: 'team', within: 10 }], fail: [{ k: 'turnover' }],
  },
];

/** All-Star: takım hücumu, okuma, çizgi dışı, oyun yönetimi ve takım savunması (16 senaryo). */
export const ALLSTAR_SCENARIOS: MatchScenario[] = [
  {
    id: 'as-ters-taraf', academy: 'allstar', format: '3v3', seconds: 12, offense: 'home', ball: 'h2', opp: 'normal', roles: ['h1', 'h3'],
    start: { h2: RW, a2: P(11.8, 5.8), h1: TOP, a1: P(7.5, 8.0), h3: LW, a3: P(4.0, 5.4) },
    title: T('Topu ters tarafa çevir', 'Reverse the ball'), goal: T('Top sağ kanatta: topa dokunarak onu sol kanada taşıyın.', 'The ball is on the right wing: touch it and help get it to the left wing.'),
    coach: { start: T('Savunma sağa kaydı: topu öbür tarafa çevirin!', 'The defense shifted right: swing the ball to the other side!'), hint: T('Tepeye gel, al ve hemen öbür kanada ver.', 'Come to the top, catch and swing it to the other wing right away.'), success: T('Top ters tarafa geçti: savunma yeniden kaymak zorunda!', 'The ball reversed: the defense has to shift all over again!') },
    success: [{ k: 'swing' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-skip', academy: 'allstar', format: '3v3', seconds: 9, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(13.4, 4.8), a1: P(12.6, 5.6), h2: P(9.6, 8.4), a2: P(9.0, 7.4), h3: LC, a3: P(5.6, 4.6) },
    title: T('Skip pas: ters köşe', 'Skip pass to the far corner'), goal: T('Ters köşenin savunmacısı yardımda: uzun, açık bir pasla köşeye ver.', 'The far corner\'s defender is helping: hit the corner with a long, open pass.'),
    coach: { start: T('Sol köşeye bak: savunmacısı boyalıda!', 'Look at the left corner: their defender is in the paint!'), hint: T('Pas düğmesini köşedeki arkadaşına doğru it.', 'Aim the pass at the teammate in the corner.'), success: T('Savunmanın üstünden harika skip pas!', 'A great skip pass over the defense!') },
    success: [{ k: 'longPass', min: 9 }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }, { k: 'contestedShot' }],
  },
  {
    id: 'as-high-low', academy: 'allstar', format: '3v3', seconds: 8, offense: 'home', ball: 'h1', opp: 'normal', anchors: ['h2'],
    start: { h1: P(9.6, 6.4), a1: P(10.4, 5.6), h2: P(5.6, 2.2), a2: P(4.0, 1.2), h3: LW, a3: P(3.2, 5.8) },
    title: T('High-low: aşağıya pas', 'High-low: pass it low'), goal: T('Dirsektesin; pivottaki arkadaşın savunmacısını sırtıyla dip çizgi tarafında kilitledi. Ona potanın dibinde pas ver.', 'You are at the elbow; your post teammate sealed the defender on the baseline side. Feed them by the rim.'),
    coach: { start: T('Aşağı bak: arkadaşın savunmacısını sırtına aldı.', 'Look low: your teammate has the defender sealed.'), hint: T('Savunmacının ulaşamadığı tarafa, potaya yakın pas.', 'Pass to the side the defender can\'t reach, near the rim.'), success: T('Yukarıdan aşağıya mükemmel pas!', 'A perfect high-low pass!') },
    success: [{ k: 'feedPost' }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }, { k: 'contestedShot' }],
  },
  {
    id: 'as-pnr-oku', academy: 'allstar', format: '3v3', seconds: 14, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 9.4), a1: P(7.5, 8.4), h2: P(10.1, 5.8), a2: P(9.6, 4.8), h3: LC, a3: P(2.4, 2.8) },
    title: T('Pick and roll 3\'e 3: yardımı oku', 'Pick and roll 3-on-3: read the help'), goal: T('Perde iste ve perdeden sonra açık pas ver: perdeciye ya da yardım gelirse köşeye.', 'Call a screen, then make an open pass: to the screener, or to the corner if help comes.'),
    coach: { start: T('Perde iste, sonra üç kişiye de bak.', 'Call for the screen, then read all three.'), hint: T('Kimin savunmacısı sana geldi? O boştur.', 'Whose defender came to you? That player is open.'), success: T('Perdeyi okudun, boştakini buldun!', 'You read the screen and found the open player!') },
    success: [{ k: 'screenPass' }, { k: 'driveKick' }], alt: [{ k: 'screenThen' }, { k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-ikinci-dalga', academy: 'allstar', format: '3v3', seconds: 9, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 12.8), h2: P(12.4, 11.4), h3: P(3.0, 12.6), a1: P(7.2, 9.4), a2: P(9.8, 4.6), a3: P(4.4, 6.8) },
    title: T('Savunma yerleşmeden hücum', 'Attack before the defense is set'), goal: T('Savunma geri dönüyor ama dağınık: 9 saniye içinde sayı bulun.', 'The defense is getting back but scattered: score within 9 seconds.'),
    coach: { start: T('Durma! Savunma yerleşmeden boşluğu bul.', 'Don\'t stop! Find the gap before the defense settles.'), hint: T('Kimin savunmacısı uzakta? Ona ver ya da kendin git.', 'Whose defender is far away? Pass to them or go yourself.'), success: T('Geçişte sayı: savunma yetişemedi!', 'A basket in transition: the defense couldn\'t keep up!') },
    success: [{ k: 'score', by: 'team', within: 9 }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-hucum-saati', academy: 'allstar', format: '3v3', seconds: 8, offense: 'home', ball: 'h1', opp: 'normal', shotClock: 6,
    start: { h1: TOP, a1: P(7.5, 8.0), h2: RW, a2: P(11.8, 5.8), h3: LW, a3: P(3.2, 5.8) },
    title: T('Hücum süresi azaldı', 'The shot clock is running down'), goal: T('6 saniye kaldı: süre bitmeden iyi bir şut bulun.', '6 seconds left: find a good shot before the clock runs out.'),
    coach: { start: T('Saate bak: 6 saniye! Hemen hücuma geç.', 'Look at the clock: 6 seconds! Attack now.'), hint: T('Boşsan at, değilsen boştakine ver.', 'If you are open, shoot; if not, pass to the open player.'), success: T('Süre bitmeden iyi şut!', 'A good shot before the buzzer!') },
    success: [{ k: 'score', by: 'team' }, { k: 'openShot' }], fail: [{ k: 'turnover' }, { k: 'contestedShot' }],
  },
  {
    id: 'as-son-hucum', academy: 'allstar', format: '2v2', seconds: 10, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: P(7.5, 10.4), a1: P(7.5, 9.2), h2: RC, a2: P(12.6, 2.8) },
    title: T('Skor eşit: son hücum', 'Tied game: the last possession'), goal: T('Son 10 saniye, skor eşit. Rakibe süre bırakmamak için son 4 saniyede sayı atın.', 'Last 10 seconds, tied game. Score in the final 4 seconds so the other team has no time left.'),
    coach: { start: T('Acele etme: saati izle, 4–5 saniye kala git.', 'Don\'t rush: watch the clock and go with 4–5 seconds left.'), hint: T('Şimdi! Sür, yardım gelirse pas.', 'Now! Drive, and pass if help comes.'), success: T('Son saniye sayısı, rakibe süre kalmadı!', 'A last-second basket, no time left for them!') },
    success: [{ k: 'score', by: 'team', after: 6 }], alt: [{ k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-skoru-koru', academy: 'allstar', format: '3v3', seconds: 8, offense: 'home', ball: 'h1', opp: 'normal',
    start: { h1: TOP, a1: P(7.5, 8.2), h2: RW, a2: P(11.8, 5.8), h3: LW, a3: P(3.2, 5.8) },
    title: T('Öndeyken topu koru', 'Protect the lead'), goal: T('3 sayı öndesiniz, 8 saniye kaldı: topu kaybetmeyin, acele şut atmayın.', 'You are up by 3 with 8 seconds left: don\'t lose the ball and don\'t rush a shot.'),
    coach: { start: T('Öndeyiz: sakin ol, topu koru.', 'We are ahead: stay calm and protect the ball.'), hint: T('Savunmacıdan uzaklaş; sıkışırsan boştakine ver.', 'Move away from your defender; if trapped, pass to the open player.'), success: T('Süre bitti, maç bizim!', 'Time is up, the game is ours!') },
    success: [{ k: 'keep' }], fail: [{ k: 'turnover' }, { k: 'oppRebound' }],
  },
  {
    id: 'as-yan-cizgi', academy: 'allstar', format: '3v3', seconds: 8, offense: 'home', ball: 'h2', opp: 'hard', inbound: P(15.45, 7.2), inbounder: 'h2', roles: ['h1', 'h3'],
    start: { h2: P(15.45, 7.2), h1: P(10.4, 4.0), a1: P(10.9, 4.8), h3: P(7.5, 10.2), a3: P(7.6, 9.2), a2: P(14.0, 6.6) },
    title: T('Yan çizgiden topu al', 'Get open on a sideline inbound'), goal: T('Arkadaşın yan çizgiden topu sokacak: savunmacından kurtul ve topu al.', 'Your teammate will inbound from the sideline: lose your defender and catch it.'),
    coach: { start: T('Önce potaya yürü, sonra hızla topa gel.', 'Walk toward the basket first, then burst to the ball.'), hint: T('Topa doğru gel, elini göster.', 'Come to the ball and show your hand.'), success: T('Topu güvenle aldın!', 'You caught it safely!') },
    success: [{ k: 'catch' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-dip-cizgi', academy: 'allstar', format: '3v3', seconds: 8, offense: 'home', ball: 'h1', opp: 'normal', inbound: P(5.0, -0.45), anchors: ['h2', 'a1'],
    start: { h1: P(5.0, -0.45), h2: P(6.4, 1.8), a2: P(9.8, 4.4), h3: P(11.6, 4.6), a3: P(11.0, 5.6), a1: P(4.2, 0.6) },
    title: T('Dip çizgiden potaya pas', 'Baseline inbound to the rim'), goal: T('Perde arkadaşını potanın dibinde boş bıraktı: ona açık pas ver.', 'The screen left your teammate open by the rim: give them an open pass.'),
    coach: { start: T('Potanın dibine bak: arkadaşın boş mu?', 'Look by the rim: is your teammate open?'), hint: T('Pota dibindeki arkadaşına hemen ver.', 'Give it right away to the teammate by the rim.'), success: T('Çizgi dışından kolay sayı pası!', 'An easy scoring pass from out of bounds!') },
    success: [{ k: 'feedPost' }], alt: [{ k: 'passOpen' }, { k: 'score', by: 'team' }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-pres-kir', academy: 'allstar', format: '3v3', seconds: 12, offense: 'home', ball: 'h2', opp: 'hard', inbound: P(9.4, -0.45), inbounder: 'h2',
    start: { h2: P(9.4, -0.45), h1: P(5.0, 3.2), a1: P(5.6, 2.4), h3: P(12.0, 8.6), a3: P(11.4, 7.6), a2: P(8.6, 0.8) },
    title: T('Baskıdan çık, topu yukarı taşı', 'Beat the pressure, bring it up'), goal: T('Topu al ve sürerek serbest atış çizgisinin üstüne, ortaya çıkar.', 'Catch it and dribble up to the middle, above the free-throw line.'),
    coach: { start: T('Kenara sıkışma: topu al, ortaya çık.', 'Don\'t get stuck on the side: catch it and get to the middle.'), hint: T('Ortadan yukarı sür; sıkıştırırlarsa boştakine ver.', 'Dribble up the middle; if they trap, pass to the open player.'), success: T('Baskı kırıldı!', 'Pressure broken!') },
    success: [{ k: 'driveTo', at: P(7.5, 10.4), r: 1.8 }], alt: [{ k: 'teamPasses', n: 3 }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-uclik-lazim', academy: 'allstar', format: '3v3', seconds: 10, offense: 'home', ball: 'h1', opp: 'easy',
    start: { h1: TOP, a1: P(7.5, 7.6), h2: RW, a2: P(11.2, 5.6), h3: LC, a3: P(3.0, 3.0) },
    title: T('3 sayı gerideyken', 'Down by three'), goal: T('3 sayı gerideyiz, 10 saniye kaldı: ikilik yetmez, boş bir üçlük bulun.', 'Down by 3 with 10 seconds left: a two won\'t do, find an open three.'),
    coach: { start: T('İkilik yetmez: üç sayı çizgisinin dışında boş biri lazım.', 'A two won\'t do: we need someone open behind the arc.'), hint: T('Köşeye ya da kanada bak: kim boş?', 'Look at the corner or the wing: who is open?'), success: T('Üçlük! Maç uzadı!', 'A three! Overtime!') },
    success: [{ k: 'score', by: 'team', pts: 3 }], fail: [{ k: 'turnover' }],
  },
  {
    id: 'as-takim-savunma', academy: 'allstar', format: '3v3', seconds: 10, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: RW, h2: P(11.8, 5.8), a3: TOP, h3: P(7.5, 8.0), a1: LW, h1: P(5.2, 5.2) },
    title: T('Takım savunması: doğru yerde kal', 'Team defense: stay in the right spot'), goal: T('Yardım tarafındasın: top her yer değiştirdiğinde sen de yerini değiştir.', 'You are on the help side: move every time the ball moves.'),
    coach: { start: T('Top uzakta: boyalıya yakın, hem topu hem adamını gör.', 'The ball is far: stay near the paint, see ball and player.'), hint: T('Top sana yaklaşırsa adamına yaklaş.', 'If the ball comes closer, get closer to your player.'), success: T('Hep doğru yerdeydin!', 'You were always in the right spot!') },
    success: [{ k: 'hold', min: 0.65 }, { k: 'stealUser' }], alt: [{ k: 'stop' }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'as-kose-closeout', academy: 'allstar', format: '3v3', seconds: 9, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: P(13.4, 4.8), h2: P(12.6, 5.6), a3: TOP, h3: P(7.8, 7.6), a1: LC, h1: P(4.6, 3.0) },
    title: T('Skip pasa karşı uzun yaklaşma', 'A long closeout against the skip pass'), goal: T('Adamın ters köşede. Top ona uçarsa 1,6 saniyede yanında ol.', 'Your player is in the far corner. If the ball flies there, be next to them within 1.6 seconds.'),
    coach: { start: T('Boyalıdasın ama köşe uzak: topu izle!', 'You are in the paint but the corner is far: watch the ball!'), hint: T('Top havadayken koşmaya başla.', 'Start running while the ball is in the air.'), success: T('Uzun yoldan zamanında geldin!', 'You got there in time from far away!') },
    success: [{ k: 'closeout' }], alt: [{ k: 'hold', min: 0.6 }, { k: 'stop' }], fail: [{ k: 'oppScore' }],
  },
  {
    id: 'as-pivot-savunma', academy: 'allstar', format: '3v3', seconds: 9, offense: 'away', ball: 'a2', opp: 'normal',
    start: { a2: RW, h2: P(11.8, 5.8), a1: P(9.6, 2.4), h1: P(9.2, 3.2), a3: LW, h3: P(4.4, 5.4) },
    title: T('Pivota pası engelle', 'Keep the ball out of the post'), goal: T('Adamın blokta: 9 saniye pas almasına izin verme.', 'Your player is on the block: don\'t let them catch it for 9 seconds.'),
    coach: { start: T('Top tarafındasın: pivotun önüne yarım geç.', 'You are on the ball side: get half in front of the post.'), hint: T('Elin pas yolunda, adamına yakın kal.', 'Hand in the lane, stay close to your player.'), success: T('Pivot topu hiç alamadı!', 'The post never got the ball!') },
    success: [{ k: 'denyCatch' }, { k: 'stealUser' }], fail: [{ k: 'manCatch' }, { k: 'oppScore' }],
  },
  {
    id: 'as-hucum-ribaund', academy: 'allstar', format: '3v3', seconds: 6, offense: 'home', ball: 'h2', opp: 'normal', missedShot: 'h2',
    start: { h2: P(12.6, 6.8), a2: P(11.8, 6.0), h1: P(3.6, 3.6), a1: P(4.4, 2.8), h3: TOP, a3: P(7.5, 8.0) },
    title: T('Ters taraftan hücum ribaundu', 'Offensive rebound from the weak side'), goal: T('Şut öbür kanattan geldi: kaçan şutlar çoğu zaman senin tarafına düşer. Ribaundu al.', 'The shot came from the far wing: misses often fall to your side. Get the rebound.'),
    coach: { start: T('Şut havada: savunmacının önüne geç, potaya git!', 'The shot is up: get past your defender, crash the boards!'), hint: T('Savunmacının yanından dolaş, topa git.', 'Go around your defender, chase the ball.'), success: T('İkinci şans senden!', 'A second chance, thanks to you!') },
    success: [{ k: 'rebound', by: 'user' }], alt: [{ k: 'rebound', by: 'team' }], fail: [{ k: 'oppRebound' }],
  },
];

export const SCENARIOS: MatchScenario[] = [
  ...ROOKIE_SCENARIOS.map((s) => ({ ...s, academy: s.academy ?? ('rookie' as const) })),
  ...RISING_SCENARIOS, ...ALLSTAR_SCENARIOS, ...PRO_SCENARIOS, ...ELITE_SCENARIOS,
];
export const findScenario = (id: string) => SCENARIOS.find((s) => s.id === id);
