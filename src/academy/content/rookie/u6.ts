import { br, learn, no, ok, P, scene, S, sit, step, tx, unit } from '../kit';

/** Ünite 6 — Nasıl boş alan bulabilirim? Hücumda boşluğu kullanmak. */
export default unit('rookie', 'r6', [
  {
    id: 'r-surus-kose-kay', cat: 'offball', diff: 2, min: 4, tags: ['spacing', 'reading'], plays: ['surus-kose-kay'],
    title: tx('Arkadaşın sürünce köşeye kay', 'Drift to the corner on a drive'),
    goal: tx('Arkadaşı potaya sürerken pas alabileceği köşeye ya da kanada kayar.', 'Drifts to the corner or wing where they can get a pass when a teammate drives.'),
    blocks: [
      learn('Arkadaşın potaya sürerken senin savunmacın yardıma gidebilir. Sen sürüşün yönünde köşeye kay, pas sana gelsin.', 'When a teammate drives, your defender may help. Drift toward the corner in the direction of the drive and be ready for the pass.'),
      { t: 'watch', play: 'surus-kose-kay', you: 'O3' },
      { t: 'place', from: { situation: 'kose-kay' }, assess: true },
      { t: 'choice', q: tx('Arkadaşın senin tarafına sürüyor. Ne yaparsın?', 'A teammate is driving toward your side. What do you do?'), scene: sit('kose-kay'), you: 'O2',
        options: [ok('Köşeye kayıp elimi gösteririm', 'Drift to the corner and show a hand', 'Savunmacın yardıma giderse köşede boş kalırsın.', 'If your defender helps, you are open in the corner.'), no('Sürene doğru koşarım', 'Run toward the driver', 'Sürene yaklaşırsan onun yolunu ve pas açısını kapatırsın.', 'Moving toward the driver blocks their path and passing angle.')], assess: true },
    ],
    recap: tx('Sürüş gelince kay: köşe en boş yerdir.', 'When a drive comes, drift: the corner is the emptiest spot.'),
  },
  {
    id: 'r-potaya-sur', cat: 'offense', diff: 1, min: 3, tags: ['dribble', 'reading'],
    title: tx('Yol açıksa potaya sür', 'Drive when the lane is open'),
    goal: tx('Savunmacısı uzaktayken ya da yanlış taraftayken potaya sürmeyi seçer.', 'Chooses to drive when the defender is far away or on the wrong side.'),
    blocks: [
      learn('Savunmacın uzakta ya da yanında kaldıysa potaya giden yol açıktır. Başın yukarıda sür.', 'If your defender is far away or beside you, the path to the basket is open. Drive with your head up.'),
      { t: 'choice', q: tx('Topu aldın, savunmacın koşarak geliyor ve potaya yol açık. Ne yaparsın?', 'You caught it; your defender is running at you and the lane is open. What do you do?'), scene: scene({ O2: S.rWing, D2: P(11.4, 7.8), O1: S.top, D1: P(7.4, 7.9), O3: S.lWing, D3: P(3.6, 5.8), O4: S.lCorner, D4: P(2.0, 2.4), O5: P(4.7, 2.4), D5: P(5.6, 2.4) }, 'O2'), you: 'O2',
        options: [br(ok('Savunmacımın yanından potaya sürerim', 'Drive past my defender to the basket', 'Hızla gelen savunmacı geri dönemez; yanından geçersin.', 'A defender rushing at you cannot stop quickly; you get by.'), [{ do: 'drive', who: 'O2', to: P(9.4, 3.0) }]), no('Topu tutup beklerim', 'Hold the ball and wait', 'Beklersen savunmacın yerini alır ve yol kapanır.', 'If you wait, your defender recovers and the lane closes.')], assess: true },
      { t: 'choice', q: tx('Sürdün ve boyalının önünde iki savunmacı var. Şimdi?', 'You drove and two defenders are waiting in front of the paint. Now what?'),
        options: [ok('Durup boştaki arkadaşa pas', 'Stop and pass to the open teammate', 'İki kişi sana geldiyse biri boş kalmıştır.', 'If two came to you, someone is open.'), no('İkisinin arasından atarım', 'Shoot between them', 'İki savunmacıya karşı şut çok zordur.', 'A shot against two defenders is very hard.')], assess: true },
    ],
    recap: tx('Yol açık: sür. Yol kapalı: pas.', 'Lane open: drive. Lane closed: pass.'),
    src: ['player-dev'],
  },
  {
    id: 'r-sut-zamani', cat: 'offense', diff: 2, min: 4, tags: ['shooting', 'reading'],
    title: tx('Ne zaman şut atmalıyım?', 'When should I shoot?'),
    goal: tx('Boş ve menzilindeyken şut atar, sıkışıkken pas ya da sürüş seçer.', 'Shoots when open and in range; passes or drives when contested.'),
    blocks: [
      learn('İyi şut: boşsun, dengedesin ve potaya yeterince yakınsın. Bu üçü yoksa başka seçenek ara.', 'A good shot: you are open, balanced and close enough. If one of the three is missing, look for another option.'),
      { t: 'choice', q: tx('Hangileri iyi şut?', 'Which are good shots?'),
        options: [ok('Boştayım ve rahat atabileceğim yerdeyim', 'I am open and in my comfortable range', 'Boş ve menzilde: at!', 'Open and in range: shoot!'), no('İki savunmacı önümde', 'Two defenders in front of me', 'Sıkışık şut kaçar; pas daha iyi.', 'A contested shot usually misses; a pass is better.'), no('Çok uzaktayım, top potaya zor yetişir', 'I am so far that the ball barely reaches', 'Menzil dışından şut çoğu zaman kısa kalır.', 'Shots from out of range usually fall short.'), ok('Boştayım ve turnike yolu açık', 'I am open with a clear layup path', 'Turnike en yüksek yüzdeli şutlardandır.', 'A layup is one of the highest-percentage shots.')], multi: true, assess: true },
      { t: 'scenario', id: 'sut-zamani' },
    ],
    recap: tx('Boş + dengede + menzilde = şut.', 'Open + balanced + in range = shoot.'),
    src: ['player-dev'],
  },
  {
    id: 'r-perde-nedir', cat: 'offense', diff: 2, min: 4, tags: ['screens'], plays: ['perdele-don'],
    title: tx('Top sürene perde', 'A screen for the ball handler'),
    goal: tx('Perdenin, arkadaşının savunmacısını bir an durdurmak için yapıldığını anlatır.', 'Explains that a screen briefly stops a teammate\'s defender.'),
    blocks: [
      learn('Perdeci, top sürenin savunmacısının yanında sabit durur. Top süren perdeye çok yakın geçer, savunmacısı takılır.', 'The screener stands still next to the ball handler\'s defender. The ball handler runs shoulder to shoulder past the screen and the defender gets stuck.'),
      { t: 'watch', play: 'perdele-don', pause: { step: 2, q: tx('Perde kuruldu. Top süren nereden geçmeli?', 'The screen is set. Where should the ball handler go?'), options: [ok('Perdeye omuz omuza, yakından', 'Shoulder to shoulder, close to the screen', 'Arada boşluk kalmazsa savunmacı geçemez.', 'If there is no gap, the defender cannot get through.'), no('Perdeden uzaktan', 'Far from the screen', 'Uzaktan geçersen savunmacı aradan seni takip eder.', 'Going wide lets the defender follow through the gap.')] } },
      { t: 'choice', q: tx('Perdeyi kim kurar, kim kullanır?', 'Who sets the screen and who uses it?'),
        options: [ok('Topsuz arkadaş kurar, top süren kullanır', 'A teammate without the ball sets it; the ball handler uses it', 'Bu, top sürene perdedir (pick).', 'That is an on-ball screen (pick).'), no('Savunmacı kurar', 'A defender sets it', 'Perdeyi hücum oyuncusu kurar.', 'Screens are set by offensive players.')], assess: true },
    ],
    recap: tx('Perdeci sabit, top süren omuz omuza.', 'Screener still, ball handler shoulder to shoulder.'),
    src: ['player-dev', 'fiba-rules'],
  },
  {
    id: 'r-perde-kullan', cat: 'offense', diff: 2, min: 5, tags: ['screens', 'reading'],
    title: tx('Senaryo: perdeyi kullan', 'Scenario: use the screen'),
    goal: tx('Canlı maç anında perde ister, perde kurulunca kullanıp potaya yönelir.', 'In a live moment, calls for a screen, waits for it and uses it to attack.'),
    blocks: [
      learn('Perde iste, arkadaşın gelip kurana kadar bekle. Sonra perdenin yanından sür.', 'Call for a screen and wait until your teammate sets it. Then drive off it.'),
      { t: 'scenario', id: 'perde' },
      { t: 'choice', q: tx('Perde kurulmadan sürmeye başlarsan ne olur?', 'What happens if you go before the screen is set?'),
        options: [ok('Savunmacım perdeye takılmaz', 'My defender does not get caught', 'Erken gidersen perde işe yaramaz; bekle, sonra git.', 'Going early wastes the screen; wait, then go.'), no('Daha hızlı sayı atarım', 'I score faster', 'Perde kurulmadan savunmacın yine önünde olur.', 'Without the screen, your defender is still in front.')], assess: true },
    ],
    recap: tx('Bekle, perde kurulsun, omuz omuza geç.', 'Wait for the screen, then go shoulder to shoulder.'),
  },
  {
    id: 'r-hucum-ribaund', cat: 'offense', diff: 1, min: 4, tags: ['rebound'], plays: ['hucum-ribaund'],
    title: tx('Şut gidince potaya git', 'Crash the glass when a shot goes up'),
    goal: tx('Şut atılınca potaya yönelip kaçan topa hazırlanır.', 'Heads toward the basket when a shot goes up, ready for a miss.'),
    blocks: [
      learn('Şutların bir kısmı kaçar. Şut atılınca potaya doğru git, top yere düşmeden yakala.', 'Many shots miss. When a shot goes up, move toward the basket and grab the ball before it hits the floor.'),
      { t: 'watch', play: 'hucum-ribaund' },
      { t: 'place', from: { situation: 'zayif-ribaund' }, assess: true },
      { t: 'scenario', id: 'ribaund' },
    ],
    recap: tx('Şut gitti mi? Potaya!', 'Shot up? Go to the basket!'),
  },
  {
    id: 'r-dip-surus', cat: 'offense', diff: 2, min: 4, tags: ['dribble', 'spacing'], plays: ['dip-surus'],
    title: tx('Dip çizgiden sürüş', 'The baseline drive'),
    goal: tx('Savunmacı dip çizgiyi açık bırakınca oradan sürer; arkadaşları da yer değiştirir.', 'Drives the baseline when it is left open; teammates relocate.'),
    blocks: [
      learn('Savunmacın seni ortaya doğru itiyorsa dip çizgi tarafı boştur. Oradan sür ama çizgiye basma.', 'If your defender pushes you to the middle, the baseline side is open. Drive there without stepping on the line.'),
      { t: 'watch', play: 'dip-surus', you: 'O3' },
      { t: 'place', from: { situation: 'dip-cizgi' }, assess: true },
    ],
    recap: tx('Dip çizgi açıksa git; arkadaşların köşeye ve dirseğe kayar.', 'Baseline open? Go; teammates drift to the corner and elbow.'),
  },
  {
    id: 'r-sur-ver-senaryo', cat: 'offense', diff: 2, min: 5, tags: ['passTarget', 'dribble'],
    title: tx('Senaryo: sür ve boştakine ver', 'Scenario: drive and kick'),
    goal: tx('Canlı maç anında potaya sürer, yardım gelince boştaki arkadaşa pas verir.', 'In a live moment, drives, and when help comes, passes to the open teammate.'),
    blocks: [
      learn('Potaya sür. Bir savunmacı sana yardıma gelirse onun adamı boştur.', 'Drive to the basket. If a defender comes to help, their player is open.'),
      { t: 'scenario', id: 'sur-ver' },
      { t: 'choice', q: tx('Sürerken 3\'ün savunmacısı önüne çıktı. Kime pas?', 'While driving, 3\'s defender steps in front of you. Pass to whom?'), scene: step('sur-ve-ver', 1), you: 'O1',
        options: [ok('3\'e', 'To 3', 'Seni durdurmaya gelen savunmacı 3\'ü bıraktı.', 'The defender who came to stop you left 3.'), no('5\'e', 'To 5', '5\'in savunmacısı hâlâ yanında.', '5\'s defender is still with them.')], assess: true },
    ],
    recap: tx('Sür; yardım gelirse, yardımcının adamına ver.', 'Drive; if help comes, pass to the helper\'s player.'),
  },
  {
    id: 'r-bos-alan-oku', cat: 'iq', diff: 2, min: 4, tags: ['spacing', 'reading'],
    title: tx('Boş alanı oku', 'Read the open space'),
    goal: tx('Sahadaki oyuncu yerleşimine bakıp en boş bölgeyi bulur.', 'Looks at where players are and finds the emptiest area.'),
    blocks: [
      learn('Boş alan, en yakın oyuncunun bile uzakta olduğu yerdir. Oraya gidersen hem pas alırsın hem arkadaşlarına yer açarsın.', 'Open space is where even the nearest player is far away. Go there and you get the ball and make room for teammates.'),
      { t: 'zone', zone: 'helpSide', q: tx('Top sağ kanatta. Toptan uzak, daha boş tarafa dokun.', 'The ball is on the right wing. Tap the side away from the ball, where there is more space.'), scene: scene({ O2: S.rWing, D2: P(12.0, 5.6), O1: P(10.6, 8.6), D1: P(9.8, 7.6), O5: S.rBlock, D5: P(9.6, 3.2), O4: P(9.0, 5.6), D4: P(8.4, 4.8), O3: P(8.4, 10.2), D3: P(8.0, 8.8) }, 'O2'), why: tx('Herkes topun tarafına yığılmış; öbür taraf bomboş.', 'Everyone crowded the ball side; the other side is empty.') },
      { t: 'draw', q: tx('3\'ü boş alana götür.', 'Take 3 to the open space.'), scene: scene({ O2: S.rWing, D2: P(12.0, 5.6), O1: P(10.6, 8.6), D1: P(9.8, 7.6), O5: S.rBlock, D5: P(9.6, 3.2), O4: P(9.0, 5.6), D4: P(8.4, 4.8), O3: P(8.4, 10.2), D3: P(8.0, 8.8) }, 'O2'), you: 'O3', to: S.lWing, radius: 2.2, why: tx('Sol kanat herkesten uzak: savunmacın seninle gelirse sağ taraf da açılır.', 'The left wing is far from everyone: if your defender follows, the right side opens too.'), assess: true },
      { t: 'scenario', id: 'bosluk' },
    ],
    recap: tx('Kalabalıktan uzaklaş: boş alan seni bekliyor.', 'Move away from the crowd: open space is waiting.'),
  },
]);
