import { br, learn, no, ok, step, tx, unit } from '../kit';

/** Alan savunması ve pres için kural notu (bazı yaş gruplarında kısıtlı ya da yasak). */
const ZONE_NOTE_TR = 'Bazı yaş gruplarında ve organizasyonlarda alan savunması ve tam saha pres kısıtlı ya da yasaktır.';
const ZONE_NOTE_EN = 'Some age groups and organizations restrict or ban zone defense and full-court press.';

/** AS5 — Pick and roll ailesi. */
export const as5 = unit('allstar', 'as5', [
  {
    id: 'as-pnr-uc-secenek', cat: 'offense', diff: 3, min: 6, tags: ['pnr', 'reading', 'passTarget'], plays: ['yan-pnr'], prereq: ['rs-set-yan-pnr'],
    title: tx('Pick and roll: üç seçenek', 'Pick and roll: three options'),
    goal: tx('Perdeden sonra sürüş, dönen perdeci ve yardımcının bıraktığı köşe arasından savunmaya göre seçer.', 'After the screen, chooses between the drive, the rolling screener and the corner the helper left, by reading the defense.'),
    blocks: [
      learn('Perdeden sonra üç seçenek var: yol açıksa sür, iki savunmacı sana geldiyse dönen perdeciye ver, köşeden yardım geldiyse köşeye ver.', 'After the screen there are three options: drive if the lane is open, hit the rolling screener if two defenders come to you, and kick to the corner if help comes from there.'),
      { t: 'scenario', id: 'as-pnr-oku' },
      { t: 'choice', q: tx('Perdeden çıktın; iki savunmacı da sana geldi. Kim boş?', 'You came off the screen and both defenders came to you. Who is open?'),
        options: [ok('Potaya dönen perdeci', 'The screener rolling to the rim', 'İki savunmacı sende: perdecinin adamı yok.', 'Both defenders on you: the screener is unguarded.'), no('Hiç kimse, şut atarım', 'Nobody, so I shoot', 'İki kişiye karşı şut kötü bir şuttur.', 'A shot over two defenders is a bad shot.')], assess: true },
    ],
    recap: tx('Sürüş, perdeci, köşe: savunma seçtirir.', 'Drive, roller, corner: the defense chooses.'),
    src: ['player-dev'],
  },
  {
    id: 'as-pick-pop', cat: 'offense', diff: 2, min: 5, tags: ['pnr', 'shooting', 'spacing'], plays: ['pick-pop'],
    title: tx('Pick and pop', 'Pick and pop'),
    goal: tx('Perdeci olarak savunmacı topa çıkınca potaya dönmek yerine dışarı açılıp şuta hazırlanır.', 'As the screener, pops out to shoot instead of rolling when their defender steps up to the ball.'),
    blocks: [
      learn('Perdecinin savunmacısı top sürene çıkarsa perdecinin önünde boş alan vardır. Şut atabilen perdeci dışarı açılır; savunmacısının dönüş yolu uzundur.', 'If the screener\'s defender steps up to the ball handler, there is open space for the screener. A screener who can shoot pops out; their defender has a long way back.'),
      { t: 'watch', play: 'pick-pop', you: 'O4', pause: { step: 2, q: tx('4\'ün savunmacısı topa çıktı. 1 kime vermeli?', '4\'s defender stepped up to the ball. Who should 1 pass to?'), options: [br(ok('Açılan 4\'e', 'To 4 on the pop', 'Savunmacısı topta, 4 boş.', 'Their defender is on the ball; 4 is open.'), [{ do: 'pass', from: 'O1', to: 'O4' }]), no('Köşedeki 3\'e uzun pas', 'A long pass to 3 in the corner', 'Uzun pas yavaş; 4 hemen yanında boş.', 'A long pass is slow; 4 is open right next to you.')] } },
      { t: 'choice', q: tx('Perdecisin ve iyi şut atıyorsun. Savunmacın top sürene çıktı. Ne yaparsın?', 'You are the screener and a good shooter. Your defender stepped up to the ball. What do you do?'),
        options: [ok('Dışarı açılıp şuta hazırlanırım', 'Pop out and get ready to shoot', 'Savunmacının dönüş yolu uzun.', 'Your defender has a long way back.'), no('Perdede beklerim', 'Stay at the screen', 'Hareketsiz perdeci kolay savunulur.', 'A screener standing still is easy to guard.')], assess: true },
    ],
    recap: tx('Savunmacı topa çıktı: aç.', 'Defender stepped up: pop.'),
    src: ['player-dev'],
  },
  {
    id: 'as-slip', cat: 'offense', diff: 3, min: 5, tags: ['pnr', 'timing', 'reading'], plays: ['slip'],
    title: tx('Slip: perdeyi kurmadan kaç', 'The slip: go before the screen'),
    goal: tx('İki savunmacı perdeden önce topa dönerse perdeyi kurmadan potaya kaçar.', 'If both defenders turn to the ball before the screen, slips to the basket without setting it.'),
    blocks: [
      learn('Savunma perdeyi erken görüp topa yüklenirse perdecinin arkası boşalır. Perdeci perdeyi kurmaz, hemen potaya kaçar: bu bir zamanlama oyunudur.', 'If the defense sees the screen early and loads up on the ball, the space behind the screener empties. The screener skips the screen and slips to the rim: it is a timing play.'),
      { t: 'watch', play: 'slip', you: 'O5' },
      { t: 'persp', scene: step('slip', 1),
        asks: [
          { you: 'O5', q: tx('Perde kurmaya gidiyorsun; iki savunmacı da topa döndü. Ne yaparsın?', 'You are going to screen; both defenders turned to the ball. What do you do?'), options: [ok('Perdeyi kurmadan potaya kaçarım', 'Slip to the basket without screening', 'Arkan boş, kimse seni izlemiyor.', 'Behind you is empty and nobody is watching you.'), no('Perdeyi yine de kurarım', 'Set the screen anyway', 'İki savunmacı topu sıkıştırır.', 'Two defenders trap the ball.')] },
          { you: 'D5', q: tx('Perdecinin savunmacısısın. Topa erken çıkmanın riski ne?', 'You guard the screener. What is the risk of jumping to the ball early?'), options: [ok('Perdeci arkamdan potaya kaçabilir', 'The screener can slip behind me', 'Erken çıkış arkayı boşaltır.', 'Leaving early empties the space behind you.'), no('Hiçbir risk yok', 'There is no risk', 'Slip tam bu hatayı cezalandırır.', 'The slip punishes exactly that mistake.')] },
        ], assess: true },
    ],
    recap: tx('Savunma erken geldiyse perdesiz kaç.', 'Defense jumped early? Slip without screening.'),
    src: ['player-dev'],
  },
  {
    id: 'as-pnr-ucuncu-oyuncu', cat: 'offball', diff: 3, min: 5, tags: ['pnr', 'relocation', 'help'], plays: ['yan-pnr'],
    title: tx('Pick and roll\'da köşedeki oyuncu', 'The corner player in the pick and roll'),
    goal: tx('Pick and roll sırasında köşede kalarak kendi savunmacısının yardıma gitmesini cezalandırır.', 'Stays spaced in the corner during the pick and roll to punish their defender for helping.'),
    blocks: [
      learn('Pick and roll iki kişiyle oynanır ama üç kişiyle kazanılır. Köşedeki oyuncu yerinde kalır; savunmacısı dönen perdeciyi durdurmaya giderse köşe boş kalır.', 'The pick and roll is played by two but won by three. The corner player stays put; if their defender leaves to stop the roller, the corner is open.'),
      { t: 'choice', q: tx('Pick and roll oynanıyor; köşedesin ve savunmacın perdeciye yardıma döndü. Ne yaparsın?', 'A pick and roll is on; you are in the corner and your defender turned to help on the roller. What do you do?'),
        options: [ok('Köşede kalıp ellerimi hazırlarım', 'Stay in the corner with hands ready', 'Top sürene boş bir pas seçeneği olursun.', 'You become an open option for the ball handler.'), no('Topa doğru koşarım', 'Run toward the ball', 'Yardım eden savunmacının işini kolaylaştırırsın.', 'You make the helper\'s job easy.')], assess: true },
      { t: 'persp', scene: step('yan-pnr', 2),
        asks: [
          { you: 'O1', q: tx('Perdeden çıktın. Önce nereye bakarsın?', 'You came off the screen. Where do you look first?'), options: [ok('Potaya ve dönen perdeciye, sonra köşeye', 'At the rim and the roller, then the corner', 'Önce en yakın tehdit, sonra yardımın bıraktığı yer.', 'The nearest threat first, then where the help came from.'), no('Yalnızca yere, topa', 'Only down at the ball', 'Başın yerdeyse kimseyi göremezsin.', 'With your head down you see nobody.')] },
          { you: 'O5', q: tx('Perdeci olarak döndün. Elini ne zaman gösterirsin?', 'You rolled as the screener. When do you show your hand?'), options: [ok('Savunmacının önüne geçtiğim anda', 'As soon as I get in front of my defender', 'Top süren seni o an görür.', 'The handler sees you at that moment.'), no('Hiç göstermem, top gelirse gelir', 'Never, the ball will come if it comes', 'Hedef göstermezsen pas riskli olur.', 'Without a target the pass is risky.')] },
        ] },
    ],
    recap: tx('Köşede kal: yardım ederlerse boşsun.', 'Stay in the corner: if they help, you are open.'),
    src: ['player-dev'],
  },
  {
    id: 'as-pnr-reddet', cat: 'offense', diff: 3, min: 4, tags: ['pnr', 'reading', 'dribble'],
    title: tx('Top süren perdeyi reddeder', 'The ball handler rejects the screen'),
    goal: tx('Savunmacı perdenin tarafını önceden kapatırsa perdeyi kullanmadan ters yöne sürer.', 'If the defender closes the screen side in advance, drives the other way without using it.'),
    blocks: [
      learn('Savunmacın perdenin tarafına geçip seni perdeden uzağa itmeye çalışabilir. O zaman perdeyi kullanma: ters yöne sür; perdecinin savunmacısı da yanlış yerde kalır.', 'Your defender may jump to the screen side to push you away from it. Then don\'t use it: drive the other way; the screener\'s defender is out of position too.'),
      { t: 'choice', q: tx('Perde sağında; savunmacın sağına geçip perde tarafını kapattı. Ne yaparsın?', 'The screen is on your right; your defender jumped to your right side. What do you do?'),
        options: [ok('Sola, perdenin tersine sürerim', 'Drive left, away from the screen', 'Savunmacın yanlış tarafta: yol açık.', 'Your defender is on the wrong side: the lane is open.'), no('Yine sağa, perdeye sürerim', 'Drive right into the screen anyway', 'Savunmacı orada bekliyor.', 'The defender is waiting there.')], assess: true },
    ],
    recap: tx('Perde tarafı kapalıysa öbür taraf açık.', 'Screen side closed? The other side is open.'),
    src: ['player-dev'],
  },
  {
    id: 'as-perdeci-zit-hareket', cat: 'offball', diff: 3, min: 4, tags: ['screens', 'spacing', 'reading'],
    title: tx('Perdeci, kullananın tersine gider', 'The screener goes opposite the cutter'),
    goal: tx('Perdeyi kullanan potaya kıvrılırsa dışarı açılır, dışarı açılırsa potaya döner.', 'Pops out when the cutter curls to the basket, and rolls or seals when the cutter pops.'),
    blocks: [
      learn('İki oyuncu aynı yere gitmez. Kullanan potaya kıvrılırsa perdeci dışarı açılır; kullanan dışarı açılırsa perdeci potaya döner. Savunma ikisini birden tutamaz.', 'Two players never go to the same spot. If the cutter curls to the rim, the screener pops; if the cutter pops, the screener rolls. The defense can\'t cover both.'),
      { t: 'choice', q: tx('Perdeyi kullanan arkadaşın potaya kıvrıldı. Perdeci olarak sen ne yaparsın?', 'The teammate using your screen curled to the basket. As the screener, what do you do?'),
        options: [ok('Dışarı, topa doğru açılırım', 'Pop out toward the ball', 'İki seçenek oluşur: biri içeride, biri dışarıda.', 'That makes two options: one inside, one outside.'), no('Ben de potaya giderim', 'Go to the basket too', 'İkiniz aynı yerde olur, bir savunmacı ikinizi tutar.', 'You end up together and one defender guards you both.')], assess: true },
    ],
    recap: tx('O içeri, sen dışarı; o dışarı, sen içeri.', 'They go in, you go out; they go out, you go in.'),
    src: ['player-dev'],
  },
  {
    id: 'as-yeniden-perde', cat: 'offense', diff: 2, min: 4, tags: ['pnr', 'screens', 'timing'],
    title: tx('Perdeyi yeniden kur', 'Re-screen'),
    goal: tx('Savunmacı perdenin üstünden geçip yolu kapatırsa perdeci açıyı değiştirip yeniden perde kurar.', 'If the defender gets over the screen and cuts off the path, the screener changes angle and screens again.'),
    blocks: [
      learn('İlk perde işe yaramadıysa oyun bitmez. Perdeci dönüp savunmacının yeni yoluna ikinci perdeyi kurar; top süren yönünü değiştirir.', 'If the first screen didn\'t work, the play isn\'t over. The screener turns and sets a second screen in the defender\'s new path; the handler changes direction.'),
      { t: 'order', q: tx('Yeniden perde: sırala', 'Re-screen: put in order'), items: [tx('İlk perde kurulur, savunmacı üstünden geçer', 'The first screen is set and the defender gets over'), tx('Top süren bir adım geri çekilir', 'The handler takes a step back'), tx('Perdeci döner, ters tarafa yeni perde kurar', 'The screener turns and screens the other side'), tx('Top süren yeni yöne sürer', 'The handler drives the new way')], why: tx('Geri adım ikinci perdeye zaman kazandırır.', 'The step back gives time for the second screen.'), assess: true },
    ],
    recap: tx('Olmadıysa dön, yeniden perde.', 'Didn\'t work? Turn and screen again.'),
    src: ['player-dev'],
  },
  {
    id: 'as-pnr-perspektif', cat: 'iq', diff: 3, min: 6, tags: ['pnr', 'reading', 'help'], plays: ['pick-pop'],
    title: tx('Aynı perde, dört göz', 'One screen, four sets of eyes'),
    goal: tx('Aynı perde anını top süren, perdeci, ters kanat ve perdecinin savunmacısı gözünden değerlendirir.', 'Reads the same screen through the ball handler, screener, weak-side wing and screener’s defender.'),
    blocks: [
      learn('Bir pick and roll\'da herkesin görevi farklıdır. Aynı anı dört oyuncunun gözünden düşün: kim ne görüyor, kim nereye gidiyor?', 'In a pick and roll everyone has a different job. Look at the same moment through four players\' eyes: who sees what, and who goes where?'),
      { t: 'persp', scene: step('pick-pop', 2),
        asks: [
          { you: 'O1', q: tx('Top sende, perdeden çıktın. 4\'ün savunmacısı sana geldi. Ne yaparsın?', 'You have the ball off the screen. 4\'s defender came to you. What do you do?'), options: [ok('Açılan 4\'e pas', 'Pass to 4 on the pop', 'Savunmacısı sende: 4 boş.', 'Their defender is on you: 4 is open.'), no('İki savunmacının arasından sürüş', 'Drive between the two defenders', 'Aradan geçmek top kaybettirir.', 'Splitting them loses the ball.')] },
          { you: 'O4', q: tx('Perdecisin, savunmacın topa çıktı. Ne yaparsın?', 'You screened and your defender stepped up. What do you do?'), options: [ok('Dışarı açılıp şuta hazırlanırım', 'Pop out and get ready to shoot', 'Savunmacın uzakta.', 'Your defender is far away.'), no('Top sürene yaklaşırım', 'Move closer to the ball handler', 'Aynı yere gidince alan daralır.', 'Moving to the same spot shrinks the space.')] },
          { you: 'O2', q: tx('Ters kanattasın. 4 dışarı açılıyor, X2 seni izliyor. Boşluğu nasıl korursun?', 'You are on the weak-side wing. 4 pops out and X2 watches you. How do you preserve spacing?'), options: [
            { ...ok('Kanatta geniş kalıp pas açısını korurum', 'Stay wide on the wing and keep a passing angle', 'Kanatta kalınca X2 hem seni hem 4’ü aynı anda kapatamaz.', 'Staying wide makes it harder for X2 to cover both you and 4.'), id: 'stay-wide' },
            { ...no('4’ün yanına koşarım', 'Run to stand beside 4', 'Aynı yerde durunca X2 iki pas seçeneğini birlikte kapatabilir.', 'Standing together lets X2 cover both passing options.'), id: 'crowd-screener' },
          ] },
          { you: 'D4', q: tx('4\'ün savunmacısısın ve topa çıktın. 4 açılıyor. Ne yaparsın?', 'You guard 4 and stepped up to the ball. 4 is popping. What do you do?'), options: [ok('1\'in savunmacısı yetişince hızla 4\'e dönerim', 'Sprint back to 4 once 1\'s defender recovers', 'Uzun dönüş: erken başlamalısın.', 'A long recovery: you must start early.'), no('Topta kalırım', 'Stay on the ball', '4 boş şut atar.', '4 gets an open shot.')] },
        ], assess: true },
    ],
    recap: tx('Bir perde, her oyuncuya ayrı görev.', 'One screen, a different job for everyone.'),
    src: ['player-dev', 'man-to-man'],
  },
  {
    id: 'as-perde-cagir', cat: 'mental', diff: 1, min: 3, tags: ['communication', 'screens', 'teamwork'],
    title: tx('Perdeyi isteyen konuşur', 'Ask for the screen out loud'),
    goal: tx('Hücumda perde istemek ve perdeyi bildirmek için kısa işaret ve sözler kullanır.', 'Uses short calls and signals on offense to ask for and announce screens.'),
    blocks: [
      learn('Perde iki kişinin aynı anda hazır olmasıdır. Top süren yumruğunu kaldırır ya da adını söyler, perdeci "Geliyorum!" der. Sessiz perde çoğu zaman yanlış zamanda kurulur.', 'A screen means two players ready at the same moment. The handler raises a fist or calls a name, and the screener says "Coming!". A silent screen is often set at the wrong time.'),
      { t: 'choice', q: tx('Perde istiyorsun. En açık yol hangisi?', 'You want a screen. What is the clearest way?'),
        options: [ok('Arkadaşımın adını söyleyip işaret yapmak', 'Call my teammate\'s name and signal', 'Ses ve işaret birlikte en net olanıdır.', 'Voice plus a signal is the clearest.'), no('Hiçbir şey demeden beklemek', 'Wait without saying anything', 'Arkadaşın ne zaman geleceğini bilemez.', 'Your teammate doesn\'t know when to come.')], assess: true },
    ],
    recap: tx('İsim, işaret, "Geliyorum!"', 'Name, signal, "Coming!"'),
    src: ['player-dev'],
  },
]);

/** AS6 — Takım savunması: rotasyon. */
export const as6 = unit('allstar', 'as6', [
  {
    id: 'as-rotasyon', cat: 'defense', diff: 3, min: 6, tags: ['rotation', 'closeout', 'help'], plays: ['rotasyon'], prereq: ['rs-yardim-zamani'],
    title: tx('Skip pasa karşı rotasyon', 'Rotating on the skip pass'),
    goal: tx('Top ters tarafa uçarken en yakın savunmacının koştuğunu, diğerlerinin bir yer kaydığını sırasıyla uygular.', 'Applies the rotation as the ball flies to the far side: the nearest defender sprints and the others slide one spot.'),
    blocks: [
      learn('Top havada uçarken savunma da hareket eder. En yakın savunmacı top alana koşar, onun bıraktığını bir arkadaşı alır: herkes bir yer kayar, kimse boş kalmaz.', 'While the ball is in the air, the defense moves too. The nearest defender sprints to the catch and a teammate takes the player they left: everyone slides one spot and nobody is open.'),
      { t: 'watch', play: 'rotasyon', you: 'D5' },
      { t: 'scenario', id: 'as-kose-closeout' },
      { t: 'order', q: tx('Skip pas rotasyonu: sırala', 'Skip-pass rotation: put in order'), items: [tx('Top havaya kalkar: herkes koşmaya başlar', 'The ball goes up: everyone starts moving'), tx('En yakın savunmacı top alana kısa adımlarla yaklaşır', 'The nearest defender closes out with short steps'), tx('Bir arkadaş boşalan adamı alır', 'A teammate picks up the player left open'), tx('Herkes yeni adamını söyler', 'Everyone calls out their new player')], why: tx('Rotasyon topla birlikte başlar ve konuşmayla biter.', 'Rotation starts with the ball and ends with talking.'), assess: true },
    ],
    recap: tx('Top uçarken koş, herkes bir yer.', 'Run while the ball flies; everyone one spot.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-yardimciya-yardim', cat: 'defense', diff: 3, min: 5, tags: ['rotation', 'help'],
    title: tx('Yardım edene yardım', 'Helping the helper'),
    goal: tx('Arkadaşı sürüşe yardıma gittiğinde onun bıraktığı oyuncuyu geçici olarak almak için aşağı iner.', 'When a teammate helps on a drive, drops down to cover the player they left for a moment.'),
    blocks: [
      learn('Yardım eden savunmacı birini boş bırakır. Arkasındaki arkadaş aşağı inip o oyuncuya yaklaşır: zincir böyle kurulur, sürücü pas verse de top boş adama gitmez.', 'A helper always leaves someone open. The teammate behind drops down toward that player: that is how the chain works, so even if the driver passes, it doesn\'t reach an open man.'),
      { t: 'persp', scene: step('dip-yardim', 1),
        asks: [
          { you: 'D5', q: tx('Dip çizgiden sürüş geldi, yardım ettin. Adamın boş kaldı. Ne olacağını umarsın?', 'A baseline drive came and you helped. Your player is open. What do you expect?'), options: [ok('Bir arkadaşımın adamıma ineceğini', 'A teammate drops down to my player', 'Yardımcıya yardım zinciri.', 'The help-the-helper chain.'), no('Kimsenin gelmeyeceğini', 'Nobody will come', 'Takım savunmasında her yardımın bir yardımcısı olur.', 'In team defense every helper has a helper.')] },
          { you: 'D3', q: tx('Ters taraftasın; 5\'in savunmacısı yardıma gitti. Ne yaparsın?', 'You are on the far side; 5\'s defender went to help. What do you do?'), options: [ok('Aşağı inip 5\'e yaklaşırım', 'Drop down toward 5', 'Boşalan adamı sen alırsın.', 'You pick up the open player.'), no('Kendi adamımın yanında kalırım', 'Stay next to my own player', '5 potanın dibinde boş kalır.', '5 is wide open at the rim.')] },
        ], assess: true },
    ],
    recap: tx('Yardım edenin adamını al.', 'Take the helper\'s player.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-iki-adam-tut', cat: 'defense', diff: 3, min: 4, tags: ['help', 'rotation', 'reading'], plays: ['top-tarafi-yardim-tarafi'],
    title: tx('Ters tarafta iki kişiyi gör', 'Seeing two players on the weak side'),
    goal: tx('Ters taraftaki en alt savunmacı olarak iki oyuncunun ortasında durup pasa göre birine gider.', 'As the lowest weak-side defender, stands between two players and goes to one depending on the pass.'),
    blocks: [
      learn('Ters taraftaki en alttaki savunmacı bazen iki oyuncuyu birden izler: aralarında durur, pas hangisine giderse ona koşar. Elini iki tarafa açmak ikisini de gösterir.', 'The lowest weak-side defender sometimes watches two players at once: standing between them and sprinting to whichever gets the pass. Pointing both ways shows you see both.'),
      { t: 'choice', q: tx('Ters taraftasın, kanat ve köşe ikisi de sana yakın. Nerede durursun?', 'You are on the weak side; the wing and the corner are both near you. Where do you stand?'),
        options: [ok('İkisinin arasında, boyalıya yakın', 'Between them, near the paint', 'Pas hangisine giderse ona yetişirsin.', 'You can reach whichever one gets the pass.'), no('Köşedekinin hemen yanında', 'Right next to the corner player', 'Kanat ve pota tamamen boş kalır.', 'The wing and the rim are left wide open.')], assess: true },
    ],
    recap: tx('Ortada dur, pasla koş.', 'Stand in the middle, go with the pass.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-pivot-onunden', cat: 'defense', diff: 3, min: 5, tags: ['postPlay', 'manDefense', 'help'], prereq: ['rs-pivot-savunma'],
    title: tx('Pivotun önüne geç', 'Fronting the post'),
    goal: tx('Pivot savunmasında pas yolunu kapatmak için yarım ya da tam önden savunur ve arkada yardım olduğunu bilir.', 'Defends the post from half or full front to cut off the pass, knowing there is help behind.'),
    blocks: [
      learn('Pivot topu alırsa savunmak zordur; en iyisi almamasıdır. Top tarafındaysan yarım önden savun, elin pas yolunda olsun; havadan pası ters taraftaki yardımcı alır.', 'If the post catches it, they are hard to guard; best is that they never get it. On the ball side, defend from a half front with a hand in the lane; the weak-side helper takes any lob.'),
      { t: 'scenario', id: 'as-pivot-savunma' },
      { t: 'choice', q: tx('Pivotun önündesin. Havadan pas gelirse kim yardım eder?', 'You are fronting the post. If a lob comes, who helps?'),
        options: [ok('Ters taraftaki savunmacı', 'The weak-side defender', 'Önden savunma, arkadaki yardımla çalışır.', 'Fronting works with help behind.'), no('Kimse, ben dönerim', 'Nobody, I turn around', 'Dönünce geç kalırsın.', 'By the time you turn, it is too late.')], assess: true },
    ],
    recap: tx('Önden savun, arkada yardım var.', 'Front it; help is behind you.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-takim-savunma-yer', cat: 'defense', diff: 2, min: 5, tags: ['manDefense', 'help', 'rotation'],
    title: tx('Top her yer değiştirdiğinde', 'Every time the ball moves'),
    goal: tx('Takım savunmasında top her hareket ettiğinde kendi yerini topa ve adamına göre yeniden ayarlar.', 'In team defense, adjusts position to the ball and their player every time the ball moves.'),
    blocks: [
      learn('Takım savunmasında beş kişi bir ip gibi bağlıdır: top hareket edince herkes hareket eder. Top yaklaştıkça adamına, uzaklaştıkça boyalıya.', 'In team defense the five are tied together like a rope: when the ball moves, everyone moves. Ball closer: closer to your player. Ball farther: toward the paint.'),
      { t: 'scenario', id: 'as-takim-savunma' },
      { t: 'place', from: { defense: 3 }, assess: true },
    ],
    recap: tx('Top hareket eder, savunma hareket eder.', 'The ball moves, the defense moves.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-kisa-adim-closeout', cat: 'defense', diff: 2, min: 5, tags: ['closeout', 'footwork'], plays: ['closeout'], prereq: ['rs-closeout-oku'], minAge: 10,
    title: tx('Uzun yaklaşmada kısa adımlar', 'Short steps on a long closeout'),
    goal: tx('Uzaktan koşarken son metrelerde kısa adımlarla yavaşlayıp dengeli ve eli yukarıda varır.', 'Sprinting from far away, slows down with short steps in the last meters and arrives balanced with a hand up.'),
    blocks: [
      learn('Uzaktan koşan savunmacı hızla varırsa şutçu sürüp geçer. Yolun ilk yarısı koşu, son metreler kısa ve hızlı adımlar: kalça aşağı, bir el yukarı.', 'A defender who arrives at full speed gets driven past. First half of the way: sprint. Last meters: short, quick steps, hips down, one hand up.'),
      { t: 'drill', title: tx('Koş, kısa adım, dur', 'Sprint, chop, stop'), steps: [tx('Boyalıdan köşedeki koniye koş.', 'Sprint from the paint toward a cone in the corner.'), tx('Son 2 metrede kısa ve hızlı adımlar at.', 'Chop your steps over the last 2 meters.'), tx('Dengeli dur, bir el yukarıda; 2 saniye bekle.', 'Stop balanced, one hand high; hold for 2 seconds.')], reps: tx('Her köşeye 5 tekrar', '5 reps to each corner'), safety: tx('Ani duruşlarda dizlerin ayak uçlarıyla aynı yöne baksın.', 'On sudden stops, keep your knees pointing over your toes.') },
      { t: 'choice', q: tx('Köşedeki şutçuya uzaktan koşuyorsun. Son adımlar nasıl olmalı?', 'You are running at a corner shooter from far away. How should the last steps be?'),
        options: [ok('Kısa ve hızlı, kalça aşağı', 'Short and quick, hips down', 'Dengede kalır, sürüşe de hazır olursun.', 'You stay balanced and ready for the drive.'), no('Uzun adımlarla tam hızda', 'Long strides at full speed', 'Şutçu bir fintle yanından geçer.', 'The shooter fakes and drives right past.')], assess: true },
    ],
    recap: tx('Koş, kısalt, eli kaldır.', 'Sprint, chop, hand up.'),
    src: ['man-to-man', 'player-dev'],
  },
  {
    id: 'as-sayi-sonrasi-esles', cat: 'defense', diff: 2, min: 4, tags: ['transitionD', 'communication', 'manDefense'],
    title: tx('Geçişte en yakını al', 'In transition, take the nearest'),
    goal: tx('Hızlı geri dönüşte kendi adamını aramak yerine en tehlikeli yakın oyuncuyu alıp sonra eşleşmeyi düzeltir.', 'Getting back fast, takes the most dangerous nearby player instead of hunting for their own, then fixes matchups.'),
    blocks: [
      learn('Geri dönüşte kendi adamını aramak için sahanın öbür ucuna koşma. Potaya en yakın tehlikeli oyuncuyu al, "Bende!" de; top durunca adamlarınızı konuşarak değiştirin.', 'Getting back, don\'t run across the court looking for your own player. Take the most dangerous player near the basket and call "Got him!"; once the ball stops, swap back by talking.'),
      { t: 'choice', q: tx('Geri dönüyorsun; kendi adamın öbür tarafta, potaya koşan bir rakip ise yanında. Ne yaparsın?', 'You are sprinting back; your own player is on the far side and an opponent running to the rim is right next to you. What do you do?'),
        options: [ok('Potaya koşanı alıp "Bende!" derim', 'Take the rim runner and call "Got him!"', 'Önce tehlike, sonra eşleşme.', 'Danger first, matchups later.'), no('Kendi adamıma koşarım', 'Run to my own player', 'Potaya koşan rakip kolay sayı atar.', 'The rim runner scores easily.')], assess: true },
    ],
    recap: tx('Önce tehlike, sonra eşleşme.', 'Danger first, then matchups.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-savunma-ribaund-takim', cat: 'defense', diff: 2, min: 4, tags: ['boxOut', 'rebound', 'teamwork'], plays: ['takim-kutu'], prereq: ['rs-takim-kutu'],
    title: tx('Rotasyondan sonra kutula', 'Box out after a rotation'),
    goal: tx('Rotasyon sonrası farklı bir oyuncuyu tutarken de şut atılınca en yakın rakibi kutular.', 'After rotating onto a different player, still boxes out the nearest opponent when the shot goes up.'),
    blocks: [
      learn('Rotasyondan sonra herkes başka birini tutar. Şut atılınca "benim adamım kim" diye arama: en yakın rakibi bul, sırtını ver, sonra topa git.', 'After a rotation everyone is guarding someone new. When the shot goes up, don\'t search for "your" player: find the nearest opponent, put your back into them, then go get the ball.'),
      { t: 'choice', q: tx('Rotasyonla yer değiştirdin ve şut atıldı. Kimi kutularsın?', 'You rotated to a new spot and the shot goes up. Who do you box out?'),
        options: [ok('Bana en yakın rakibi', 'The opponent nearest to me', 'Hızlı karar ribaundu kazandırır.', 'A quick decision wins the rebound.'), no('Maç başında tuttuğum oyuncuyu', 'The player I guarded at the start', 'O sahanın öbür tarafında olabilir.', 'They may be on the other side of the court.')], assess: true },
    ],
    recap: tx('Şut havada: en yakını kutula.', 'Shot is up: box out the nearest.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-yardim-sonrasi-kim', cat: 'iq', diff: 3, min: 5, tags: ['rotation', 'reading', 'help'], plays: ['rotasyon'],
    title: tx('Kim kimi alacak? Rotasyonu oku', 'Who takes whom? Read the rotation'),
    goal: tx('Bir sahnede kimin yardıma gittiğini ve kimin boş kalan oyuncuyu alması gerektiğini belirler.', 'Identifies in a scene who went to help and who should pick up the open player.'),
    blocks: [
      learn('Rotasyon sorusu hep aynıdır: top kimde, kim ona gitti, onun adamını kim alıyor? Bu soruyu hızlı soran takım boş adam bırakmaz.', 'The rotation question is always the same: who has the ball, who went to it, and who takes their player? Teams that ask it fast leave nobody open.'),
      { t: 'persp', scene: step('rotasyon', 1),
        asks: [
          { you: 'D5', q: tx('Skip pas köşeye gitti, sen en yakınsın. Ne yaparsın?', 'The skip pass went to the corner and you are nearest. What do you do?'), options: [ok('Köşeye koşup kısa adımlarla yaklaşırım', 'Sprint to the corner and close out with short steps', 'En yakın savunmacı topa gider.', 'The nearest defender goes to the ball.'), no('Boyalıda kalırım', 'Stay in the paint', 'Köşe boş şut atar.', 'The corner gets an open shot.')] },
          { you: 'D3', q: tx('5\'in savunmacısı köşeye koştu. Sen ne yaparsın?', '5\'s defender sprinted to the corner. What do you do?'), options: [ok('Aşağı inip boyalıyı korurum', 'Drop down and protect the paint', 'Boşalan iç alanı sen kapatırsın.', 'You cover the space left inside.'), no('Ben de köşeye koşarım', 'Run to the corner too', 'İki kişi köşede, bir kişi boş.', 'Two in the corner, someone left open.')] },
          { you: 'D1', q: tx('Arkadaşların kaydı. Tepede sen ne yaparsın?', 'Your teammates rotated. What do you do at the top?'), options: [ok('Ortaya kayıp iki oyuncuyu birden görürüm', 'Slide to the middle and see two players', 'Bir yer kaymak zinciri tamamlar.', 'Sliding one spot completes the chain.'), no('Yerimde kalırım', 'Stay where I am', 'Zincirde bir halka eksik kalır.', 'A link in the chain is missing.')] },
        ], assess: true },
    ],
    recap: tx('Top kimde, kim gitti, kim aldı?', 'Who has the ball, who went, who took over?'),
    src: ['man-to-man'],
  },
]);

/** AS7 — Perde savunması. */
export const as7 = unit('allstar', 'as7', [
  {
    id: 'as-hedge', cat: 'defense', diff: 3, min: 6, tags: ['pnr', 'manDefense', 'communication'], plays: ['hedge'], prereq: ['rs-perde-kurali'],
    title: tx('Hedge: kısa süre öne çık', 'Hedge: jump out briefly'),
    goal: tx('Perdecinin savunmacısı olarak top sürenin önüne kısa süre çıkıp onu yana iter ve arkadaşı yetişince kendi adamına döner.', 'As the screener\'s defender, jumps in front of the ball handler briefly, pushes them wide and recovers once the teammate catches up.'),
    blocks: [
      learn('Hedge\'de perdecinin savunmacısı top sürenin önüne bir iki adım çıkar ve onu yana iter. Amaç zaman kazanmak: arkadaşı perdenin üstünden geçince hızla perdeciye döner.', 'In a hedge, the screener\'s defender jumps one or two steps in front of the dribbler and pushes them wide. The aim is to buy time: once the teammate gets over the screen, they sprint back to the screener.'),
      { t: 'watch', play: 'hedge', you: 'D5' },
      { t: 'order', q: tx('Hedge: sırala', 'Hedge: put in order'), items: [tx('"Perde!" diye bağır', 'Call "Screen!"'), tx('Top sürenin önüne bir iki adım çık', 'Jump one or two steps in front of the dribbler'), tx('Arkadaşın perdenin üstünden yetişir', 'Your teammate gets over the screen'), tx('Hızla dönen perdeciye geri koş', 'Sprint back to the rolling screener')], why: tx('Hedge kısa sürer; geç dönmek perdeciyi boş bırakır.', 'A hedge is short; recovering late leaves the screener open.'), assess: true },
    ],
    recap: tx('Çık, it, dön.', 'Jump out, push, recover.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-drop', cat: 'defense', diff: 3, min: 5, tags: ['pnr', 'manDefense', 'help'], plays: ['drop'],
    title: tx('Drop: geride kal, potayı koru', 'Drop: sit back, protect the rim'),
    goal: tx('Drop savunmasında perdecinin savunmacısı olarak geride kalıp sürüşü ve dönen perdeciyi önünde tutar.', 'In drop coverage, sits back as the screener\'s defender and keeps both the drive and the roller in front.'),
    blocks: [
      learn('Drop\'ta perdecinin savunmacısı potanın önünde bekler, sürücüyü ve dönen perdeciyi önünde tutar. Bedeli: top süren orta mesafeden şut atabilir.', 'In drop coverage, the screener\'s defender waits in front of the basket, keeping the driver and the roller in front. The cost: the handler may get a mid-range shot.'),
      { t: 'watch', play: 'drop', you: 'D5' },
      { t: 'persp', scene: step('drop', 1),
        asks: [
          { you: 'D5', q: tx('Drop yapıyorsun; 1 sürüyor, 5 dönüyor. Ne yaparsın?', 'You are in drop; 1 drives and 5 rolls. What do you do?'), options: [ok('Geri çekilip ikisini de önümde tutarım', 'Back up and keep both in front', 'Potayı korursun, arkadaşın arkadan yetişir.', 'You protect the rim while your teammate catches up.'), no('Top sürene yukarı çıkarım', 'Step up high to the dribbler', 'Dönen perdeci arkanda boş kalır.', 'The roller is open behind you.')] },
          { you: 'D1', q: tx('Perdeye takıldın, 5\'in savunmacısı geride. Ne yaparsın?', 'You got screened and 5\'s defender is back. What do you do?'), options: [ok('Perdenin üstünden geçip top süreni arkadan takip ederim', 'Get over the screen and chase from behind', 'Şutu arkadan rahatsız edersin.', 'You bother the shot from behind.'), no('Takip etmeyi bırakırım', 'Stop chasing', 'Top süren rahat şut atar.', 'The dribbler shoots freely.')] },
        ], assess: true },
    ],
    recap: tx('Geride kal, ikisini önünde tut.', 'Sit back, keep both in front.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-switch', cat: 'defense', diff: 3, min: 5, tags: ['pnr', 'communication', 'help'], plays: ['switch'],
    title: tx('Switch: adam değiştir', 'Switch: change players'),
    goal: tx('Perdede "Değiş!" diye bağırarak adam değiştirir ve uyumsuz eşleşmede takımın yardım ettiğini bilir.', 'Switches on the screen with a loud "Switch!" and knows the team helps against the mismatch.'),
    blocks: [
      learn('Switch\'te iki savunmacı adamlarını değiştirir: biri topu, öbürü perdeciyi alır. Bu hızlıdır ama küçük oyuncu uzunu tutabilir; o zaman ters taraftan yardım gelir.', 'On a switch, two defenders trade players: one takes the ball, the other the screener. It is quick, but a small player may end up on a big; then help comes from the weak side.'),
      { t: 'watch', play: 'switch', you: 'D1' },
      { t: 'choice', q: tx('Değiştiniz; küçük savunmacı uzunu pivotta tutuyor. Ne olmalı?', 'You switched; a small defender is guarding a big in the post. What should happen?'),
        options: [ok('Küçük önden savunur, ters taraf yardıma kayar', 'The small defender fronts, the weak side sinks to help', 'Uyumsuzluk takımca kapatılır.', 'The mismatch is covered as a team.'), no('Herkes kendi adamında kalır', 'Everyone stays with their own player', 'Uzun pivotta kolay sayı atar.', 'The big scores easily in the post.')], assess: true },
    ],
    recap: tx('Değiş, bağır, uyumsuzluğa yardım.', 'Switch, shout, help on the mismatch.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-show-recover', cat: 'defense', diff: 3, min: 4, tags: ['pnr', 'manDefense', 'timing'],
    title: tx('Show and recover: görün ve dön', 'Show and recover'),
    goal: tx('Perdecinin savunmacısı olarak perdenin yanında kısa görünüp top süreni yavaşlatır ve hemen adamına döner.', 'As the screener\'s defender, shows briefly beside the screen to slow the dribbler, then recovers right away.'),
    blocks: [
      learn('Show, hedge\'den daha kısadır: perdecinin savunmacısı perdenin yanında bir an görünür, top süren yön değiştirirken o çoktan adamına dönmüştür.', 'A show is shorter than a hedge: the screener\'s defender appears beside the screen for a moment; by the time the dribbler adjusts, they are already back on their player.'),
      { t: 'choice', q: tx('Show ile hedge arasındaki fark ne?', 'What is the difference between a show and a hedge?'),
        options: [ok('Show daha kısa: görün ve hemen dön', 'A show is shorter: appear and get right back', 'Show sadece yavaşlatır, itmez.', 'A show only slows, it doesn\'t push wide.'), no('Hiç fark yok', 'There is no difference', 'Show daha kısa ve geride kalır.', 'A show is shorter and stays closer to the screener.')], assess: true },
      { t: 'choice', q: tx('Show yaptın, top süren yavaşladı. Sonra?', 'You showed and the dribbler slowed down. Then?'),
        options: [ok('Hemen perdeciye dönerim', 'Get right back to the screener', 'Perdeci boş kalmasın.', 'Don\'t leave the screener open.'), no('Top sürenin önünde kalırım', 'Stay in front of the dribbler', 'Perdeci potaya rahat döner.', 'The screener rolls in freely.')] },
    ],
    recap: tx('Bir an görün, hemen dön.', 'Show for a moment, recover right away.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-ustten-alttan', cat: 'defense', diff: 3, min: 5, tags: ['screens', 'manDefense', 'reading'], plays: ['perdeye-karsi'],
    title: tx('Perdenin üstünden mi, altından mı?', 'Over or under the screen?'),
    goal: tx('İyi şutçuya karşı perdenin üstünden, şutu zayıf sürücüye karşı altından geçmeyi seçer.', 'Goes over the screen against a good shooter and under it against a weak-shooting driver.'),
    blocks: [
      learn('Şutçuyu savunuyorsan perdenin üstünden, ona yapışarak geç: altından geçersen boş şut atar. Şutu zayıf bir sürücüyse altından geçip önünü kesebilirsin.', 'Guarding a shooter, go over the screen glued to them: going under gives an open shot. Against a driver who can\'t shoot, you can go under and cut them off.'),
      { t: 'choice', q: tx('Takımın en iyi şutçusunu tutuyorsun ve perdeye geliyor. Nasıl geçersin?', 'You guard their best shooter and they come off a screen. How do you get through?'),
        options: [ok('Üstünden, ona yapışarak', 'Over, glued to them', 'Şutçuya boşluk bırakmazsın.', 'You give the shooter no space.'), no('Perdenin altından', 'Under the screen', 'Şutçu perdenin arkasından boş şut atar.', 'The shooter fires over the screen.')], assess: true },
      { t: 'choice', q: tx('Şutu zayıf ama hızlı bir sürücü perdeye geliyor. Hangisi daha akıllıca?', 'A quick driver who can\'t shoot well comes off a screen. Which is smarter?'),
        options: [ok('Altından geçip önünü kesmek', 'Go under and cut them off', 'Şut atmayacağı için sürüş yolunu kapatırsın.', 'They won\'t shoot, so you close the driving lane.'), no('Üstünden geçip arkadan kovalamak', 'Go over and chase from behind', 'Hızlı sürücü seni geride bırakır.', 'A quick driver leaves you behind.')] },
    ],
    recap: tx('Şutçu: üstünden. Sürücü: altından.', 'Shooter: over. Driver: under.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-topsuz-perde-savunma', cat: 'defense', diff: 3, min: 5, tags: ['offballScreen', 'communication', 'manDefense'], plays: ['down-screen'],
    title: tx('Topsuz perdede adamını takip et', 'Chasing through off-ball screens'),
    goal: tx('Topsuz perdede adamını arkadan takip eder ve perdecinin savunmacısının yardımıyla perdeden geçer.', 'Trails their player through off-ball screens, with help from the screener\'s defender.'),
    blocks: [
      learn('Topsuz perdede savunmacı adamının kalçasına yapışır ve onunla perdeden geçer. Perdecinin savunmacısı "Perde sol!" diye uyarır ve bir an yolu tıkayıp yardım eder.', 'Against off-ball screens, the defender sticks to their player\'s hip and follows them through. The screener\'s defender calls "Screen left!" and briefly gets in the cutter\'s way to help.'),
      { t: 'persp', scene: step('down-screen', 1),
        asks: [
          { you: 'D3', q: tx('Adamına aşağı perde geliyor. Ne yaparsın?', 'A down screen is coming for your player. What do you do?'), options: [ok('Adamıma yapışıp perdeden onunla geçerim', 'Stick to my player and go through with them', 'Arkada kalmazsın.', 'You don\'t get left behind.'), no('Perdenin önünde durup beklerim', 'Stop in front of the screen and wait', 'Adamın kanatta boş kalır.', 'Your player is open on the wing.')] },
          { you: 'D1', q: tx('Perdecinin savunmacısısın. Nasıl yardım edersin?', 'You guard the screener. How do you help?'), options: [ok('"Perde!" der, kullananın yoluna bir an girerim', 'Call "Screen!" and step into the cutter\'s path for a moment', 'Arkadaşına geçmesi için zaman kazandırırsın.', 'You buy your teammate time to get through.'), no('Sessizce perdecinin arkasında beklerim', 'Wait quietly behind the screener', 'Arkadaşın perdeyi görmez.', 'Your teammate never sees the screen.')] },
        ], assess: true },
    ],
    recap: tx('Kalçaya yapış, arkadaşın bağırsın.', 'Stick to the hip; your teammate calls it.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-uyumsuzluk-yardim', cat: 'defense', diff: 3, min: 4, tags: ['help', 'postPlay', 'rotation'], plays: ['switch'],
    title: tx('Uyumsuz eşleşmeye yardım', 'Helping on a mismatch'),
    goal: tx('Değiştikten sonra uzun oyuncu küçük savunmacıyı pivotta sırtına alırsa ters taraftan yardıma kayar.', 'After a switch, sinks from the weak side when a big posts up a small defender.'),
    blocks: [
      learn('Switch sonrası uzun oyuncu küçük savunmacıyı potanın yanında sırtına alırsa tek başına durduramaz. Ters taraftaki savunmacı boyalıya kayar ve pası ya da hamleyi zorlaştırır.', 'After a switch, if a big posts up a small defender near the rim, the small one can\'t stop it alone. The weak-side defender sinks into the paint to make the pass or the move harder.'),
      { t: 'watch', play: 'switch', you: 'D3', pause: { step: 2, q: tx('Küçük savunmacı uzunu tutuyor. 3\'ün savunmacısı ne yapmalı?', 'A small defender is on a big. What should 3\'s defender do?'), options: [ok('Boyalıya kayıp yardıma hazır olmalı', 'Sink to the paint, ready to help', 'Uyumsuzluk takımca kapatılır.', 'The mismatch is covered as a team.'), no('Adamının yanında kalmalı', 'Stay next to their own player', 'Uzun pivotta rahat sayı atar.', 'The big scores easily inside.')] } },
      { t: 'choice', q: tx('Yardıma kaydın, kendi adamın kanatta. Top ona giderse?', 'You sank to help; your own player is on the wing. If the ball goes to them?'),
        options: [ok('Kısa adımlarla adamıma dönerim', 'Close out to my player with short steps', 'Yardım geçici: pas gelince dön.', 'Help is temporary: recover when the pass comes.'), no('Boyalıda kalırım', 'Stay in the paint', 'Adamın boş şut atar.', 'Your player gets an open shot.')], assess: true },
    ],
    recap: tx('Uyumsuzluk: ters taraf kayar.', 'Mismatch: the weak side sinks.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-perde-savunma-konusma', cat: 'mental', diff: 2, min: 3, tags: ['communication', 'screens'],
    title: tx('Perde savunmasında üç söz', 'Three calls in screen defense'),
    goal: tx('Perde savunmasında "Perde sağ/sol", "Değiş" ve "Üstten" gibi kısa sözleri doğru anda kullanır.', 'Uses short calls like "Screen right/left", "Switch" and "Over" at the right moment in screen defense.'),
    blocks: [
      learn('Perde savunmasını konuşan takım kazanır. Perdecinin savunmacısı erken uyarır: "Perde sağ!", sonra plan söylenir: "Değiş!" ya da "Üstten!". Geç söylenen söz söylenmemiş sayılır.', 'Teams that talk win against screens. The screener\'s defender warns early: "Screen right!", then the plan: "Switch!" or "Over!". A late call is as good as no call.'),
      { t: 'order', q: tx('Perde gelirken sözler: sırala', 'Calls as the screen comes: put in order'), items: [tx('"Perde sağ!" (perde gelmeden)', '"Screen right!" (before it arrives)'), tx('"Değiş!" ya da "Üstten!" (plan)', '"Switch!" or "Over!" (the plan)'), tx('"Bende!" (yeni adamı aldım)', '"Got him!" (I have my new player)')], why: tx('Önce uyarı, sonra plan, en son onay.', 'Warning first, then the plan, then confirmation.'), assess: true },
    ],
    recap: tx('Uyar, planı söyle, onayla.', 'Warn, call the plan, confirm.'),
    src: ['man-to-man'],
  },
  {
    id: 'as-perde-savunma-sec', cat: 'iq', diff: 3, min: 5, tags: ['pnr', 'reading', 'manDefense'],
    title: tx('Hangi perde savunması?', 'Which screen defense?'),
    goal: tx('Top sürenin ve perdecinin özelliklerine göre hedge, drop ve switch arasından uygun olanı seçer.', 'Picks hedge, drop or switch to fit the ball handler and the screener.'),
    blocks: [
      learn('Doğru perde savunması rakibe göre değişir. Şutçu perdeci varsa drop riskli; çok hızlı top süren varsa hedge onu yavaşlatır; boyları benzer oyuncularda switch kolaydır.', 'The right screen defense depends on the opponent. A screener who shoots makes drop risky; a lightning-fast handler gets slowed by a hedge; players of similar size can simply switch.'),
      { t: 'choice', q: tx('Perdeci iyi bir şutçu. Hangisi riskli?', 'The screener is a good shooter. Which coverage is risky?'),
        options: [ok('Drop, çünkü perdeci açılınca boş kalır', 'Drop, because the screener is open on the pop', 'Geride bekleyen savunmacı şutçuya yetişemez.', 'A defender sitting back can\'t reach the shooter.'), no('Switch', 'Switch', 'Switch\'te perdeciye hemen biri gelir.', 'On a switch someone picks up the screener right away.')], assess: true },
      { t: 'choice', q: tx('İki oyuncu da aynı boyda ve hızda. En basit seçim?', 'Both players are the same size and speed. The simplest choice?'),
        options: [ok('Switch', 'Switch', 'Uyumsuzluk olmadığı için değişmek güvenli.', 'No mismatch, so switching is safe.'), no('Hedge', 'Hedge', 'Hedge daha çok koşu ister; burada gerek yok.', 'A hedge needs more running; no need here.')] },
    ],
    recap: tx('Rakibe göre seç: hedge, drop, switch.', 'Choose by opponent: hedge, drop, switch.'),
    src: ['man-to-man'],
  },
]);

/** AS8 — Alan savunması ve pres (kural notu her derste). */
export const as8 = unit('allstar', 'as8', [
  {
    id: 'as-zon-23', cat: 'defense', diff: 3, min: 6, tags: ['zone', 'rotation', 'communication'], plays: ['zon-23'],
    title: tx('2-3 alan savunması', 'The 2-3 zone'),
    goal: tx('2-3 alan savunmasında her oyuncunun bölgesini ve top hareket edince alanın nasıl kaydığını açıklar.', 'Explains each player\'s area in a 2-3 zone and how the zone shifts with the ball.'),
    blocks: [
      learn('2-3 alanda iki oyuncu önde, üçü arkada bölge korur; top gidince bölgeler kayar. ' + ZONE_NOTE_TR, 'In a 2-3 zone, two guard areas up front and three in back; the areas shift as the ball moves. ' + ZONE_NOTE_EN),
      { t: 'watch', play: 'zon-23', you: 'D4' },
      { t: 'choice', q: tx('Top köşeye gitti. 2-3 alanda köşeye kim çıkar?', 'The ball went to the corner. Who steps out to the corner in a 2-3 zone?'),
        options: [ok('O taraftaki arka oyuncu', 'The back player on that side', 'Arkadaki köşeye, ortadaki bloğa kayar.', 'The back one steps out and the middle slides to the block.'), no('Öndeki oyuncu', 'A front player', 'Öndekiler köşeye çok uzaktır.', 'The front players are too far from the corner.')], assess: true },
    ],
    recap: tx('İki önde, üç arkada; topla kay.', 'Two up, three back; shift with the ball.'),
    src: ['fiba-mini', 'youth-guidelines'],
  },
  {
    id: 'as-zon-32', cat: 'defense', diff: 3, min: 5, tags: ['zone', 'rotation'], plays: ['zon-32'],
    title: tx('3-2 alan savunması', 'The 3-2 zone'),
    goal: tx('3-2 alan savunmasının dış şutlara güçlü, köşelere ve ortaya karşı zayıf olduğunu açıklar.', 'Explains that a 3-2 zone is strong against outside shots but weak in the corners and the middle.'),
    blocks: [
      learn('3-2 alanda üç oyuncu önde dış şutlara baskı yapar, ikisi arkada. Köşeler ve boyalının ortası zayıf noktalardır. ' + ZONE_NOTE_TR, 'In a 3-2 zone, three up front pressure outside shots and two stay back. The corners and the middle of the paint are the weak spots. ' + ZONE_NOTE_EN),
      { t: 'watch', play: 'zon-32', you: 'D4' },
      { t: 'choice', q: tx('3-2 alanın en zayıf yeri neresi?', 'Where is a 3-2 zone weakest?'),
        options: [ok('Köşeler ve boyalının ortası', 'The corners and the middle of the paint', 'Arkada yalnızca iki oyuncu var.', 'Only two players are in back.'), no('Tepe', 'The top', 'Tepede üç oyuncu baskı yapar.', 'Three players pressure the top.')], assess: true },
    ],
    recap: tx('Üç önde, iki arkada; köşeler zayıf.', 'Three up, two back; corners are weak.'),
    src: ['fiba-mini', 'youth-guidelines'],
  },
  {
    id: 'as-zona-karsi-bosluk', cat: 'offense', diff: 3, min: 5, tags: ['zone', 'spacing', 'reading'],
    title: tx('Alana karşı: iki savunmacının arası', 'Against a zone: between two defenders'),
    goal: tx('Alan savunmasına karşı iki savunmacının arasındaki boşlukta durup topu alarak ikisini birden kendine çeker.', 'Against a zone, stands in the gap between two defenders and catches there to draw both of them.'),
    blocks: [
      learn('Alan savunmasında savunmacılar bölgeye bakar. İki savunmacının arasında dur: topu alınca ikisi de gelir, bir arkadaşın boş kalır. Not: bazı yaş liglerinde alan savunması kısıtlı ya da yasaktır.', 'In a zone, defenders watch areas. Stand between two defenders: when you catch, both come and a teammate is open. Note: some youth leagues restrict or ban zone defense.'),
      { t: 'choice', q: tx('2-3 alana karşı tepede nerede durursun?', 'Against a 2-3 zone, where do you stand at the top?'),
        options: [ok('İki ön savunmacının tam ortasında', 'Right between the two front defenders', 'İkisini birden kendine çekersin.', 'You draw both of them.'), no('Bir savunmacının tam önünde', 'Directly in front of one defender', 'Tek savunmacı seni rahat tutar.', 'One defender guards you easily.')], assess: true },
      { t: 'choice', q: tx('Alana karşı oynarken neden ' + '"' + 'dirsek' + '"' + ' önemli?', 'Why is the elbow area important against a zone?'),
        options: [ok('Dirsekte topu alan oyuncu birkaç savunmacıyı aynı anda düşündürür', 'A player catching at the elbow makes several defenders react at once', 'Alanın ortası kalabalık ama savunmacılar arasıdır.', 'The middle of the zone sits between defenders.'), no('Dirsekten şut atmak yasak', 'Shooting from the elbow is illegal', 'Böyle bir kural yok.', 'There is no such rule.')] },
    ],
    recap: tx('Alanı bölmek için arada dur.', 'Split the zone: stand in the gaps.'),
    src: ['player-dev', 'youth-guidelines'],
  },
  {
    id: 'as-zona-karsi-cevir', cat: 'offense', diff: 2, min: 4, tags: ['zone', 'ballReversal', 'passing'], plays: ['skip-pass'],
    title: tx('Alana karşı topu hızlı çevir', 'Against a zone, move the ball fast'),
    goal: tx('Alan savunmasında topu sürmek yerine hızlı paslarla bir taraftan öbürüne taşır.', 'Against a zone, moves the ball side to side with quick passes instead of dribbling.'),
    blocks: [
      learn('Alan savunması top kadar hızlı kayamaz: topu paslarla bir yandan öbür yana taşı, skip pas ters tarafı boş yakalar. Not: bazı yaş liglerinde alan savunması kısıtlı ya da yasaktır.', 'A zone can\'t shift as fast as the ball: pass it side to side; a skip pass catches the far side open. Note: some youth leagues restrict or ban zone defense.'),
      { t: 'choice', q: tx('Alana karşı hangisi daha etkili?', 'Against a zone, which is more effective?'),
        options: [ok('Hızlı pasla taraf değiştirmek', 'Switching sides with quick passes', 'Pas, savunmanın kaymasından hızlıdır.', 'The pass is faster than the zone can shift.'), no('Tek kişinin uzun süre top sürmesi', 'One player dribbling for a long time', 'Alan rahatça yerleşir.', 'The zone settles comfortably.')], assess: true },
      { t: 'pass', q: tx('2\'yle sen: alan sağa kaydı. Kime verirsin?', 'You are 2: the zone shifted right. Who do you pass to?'), scene: step('skip-pass', 1), you: 'O2', open: ['O5'], why: tx('Skip pas alanın üstünden ters köşeye.', 'A skip pass over the zone to the far corner.') },
    ],
    recap: tx('Alan topu kovalar: topu hızlı taşı.', 'The zone chases the ball: move it faster.'),
    src: ['player-dev'],
  },
  {
    id: 'as-pres-tani', cat: 'inbound', diff: 2, min: 4, tags: ['press', 'pressBreak', 'reading'], plays: ['tam-saha-pres'],
    title: tx('Tam saha presi tanı', 'Recognizing a full-court press'),
    goal: tx('Sayıdan sonra savunmacıların tüm sahaya yayıldığını görüp presi tanır ve takıma bildirir.', 'Recognizes a full-court press when defenders spread over the whole court after a score and tells the team.'),
    blocks: [
      learn('Sayıdan sonra rakipler geri koşmuyorsa tam saha pres gelir: "Pres!" diye bağır. ' + ZONE_NOTE_TR, 'A press means the defense pressures the ball over the whole court. If the opponents don\'t run back after a score, a press is coming: shout "Press!" so the inbounder starts the plan. ' + ZONE_NOTE_EN),
      { t: 'watch', play: 'tam-saha-pres' },
      { t: 'choice', q: tx('Sayı attınız ama rakipler kendi sahalarında bekliyor. Ne anlarsın?', 'You scored but the opponents are waiting in their own backcourt. What does that tell you?'),
        options: [ok('Pres gelecek, takımı uyarırım', 'A press is coming; I warn the team', 'Erken fark etmek panik yapmamayı sağlar.', 'Spotting it early keeps everyone calm.'), no('Rakipler yoruldu', 'The opponents are tired', 'Bekleyen savunmacı baskıya hazırlanıyordur.', 'Waiting defenders are getting ready to press.')], assess: true },
    ],
    recap: tx('Geri koşmuyorlarsa: "Pres!"', 'Not running back? "Press!"'),
    src: ['youth-guidelines', 'player-dev'],
  },
  {
    id: 'as-tuzaktan-pas', cat: 'passing', diff: 3, min: 5, tags: ['press', 'pressBreak', 'passing'], plays: ['pres-kenar'], prereq: ['rs-pres-kenar'],
    title: tx('Tuzaktan çıkış pası', 'Passing out of a trap'),
    goal: tx('Pres tuzağında topu baş üstünde tutup tuzakçıların ellerinin üstünden ya da yanından pas verir.', 'In a press trap, keeps the ball overhead and passes over or around the trappers\' hands.'),
    blocks: [
      learn('Tuzakta iki savunmacının elleri aşağıdaysa üstten, yukarıdaysa yandan ya da yerden pas ver. Topu baş üstünde tutmak, iki kişiye karşı en iyi korumadır.', 'In a trap, if the two defenders\' hands are low, pass over them; if high, pass around or bounce it. Holding the ball overhead is the best protection against two players.'),
      { t: 'choice', q: tx('İki savunmacı sıkıştırdı, elleri yukarıda. Nasıl pas verirsin?', 'Two defenders trapped you with their hands up. How do you pass?'),
        options: [ok('Bir adım çıkıp yandan ya da yerden', 'Step through and pass around or bounce it', 'Eller yukarıdaysa alttan ve yandan yol açık.', 'Hands up means the low and side lanes are open.'), no('Ellerin üstünden lob', 'A lob over their hands', 'Yukarıdaki eller lobu yakalar.', 'Raised hands catch the lob.')], assess: true },
      { t: 'watch', play: 'pres-kenar' },
    ],
    recap: tx('Eller aşağı: üstten. Eller yukarı: yandan.', 'Hands low: over. Hands high: around.'),
    src: ['player-dev'],
  },
  {
    id: 'as-pres-kir', cat: 'inbound', diff: 3, min: 5, tags: ['pressBreak', 'press', 'dribble'], plays: ['pres-kirma'],
    title: tx('Presi kır: ortaya çık', 'Break the press: get to the middle'),
    goal: tx('Pres karşısında topu aldıktan sonra kenara sıkışmadan ortaya sürer ya da ters tarafa çevirir.', 'Against the press, after the catch, avoids the sideline and dribbles to the middle or reverses the ball.'),
    blocks: [
      learn('Pres topu kenara iter, çünkü kenar çizgi de bir savunmacıdır. Topu alınca ortaya doğru sür; orta kapalıysa geri ver, top ters tarafa geçsin. ' + ZONE_NOTE_TR, 'A press pushes the ball to the sideline, because the line is like an extra defender. After the catch, dribble toward the middle; if it is closed, pass back so the ball can swing. ' + ZONE_NOTE_EN),
      { t: 'scenario', id: 'as-pres-kir' },
      { t: 'choice', q: tx('Topu aldın; iki savunmacı seni kenara itiyor. Ne yaparsın?', 'You caught it; two defenders are pushing you to the sideline. What do you do?'),
        options: [ok('Ortaya döner ya da geri pasla ters tarafa çeviririm', 'Turn to the middle or reverse it with a pass back', 'Orta ve ters taraf presin zayıf yeridir.', 'The middle and the far side are the press\'s weak spots.'), no('Kenar boyunca hızla sürerim', 'Speed dribble down the sideline', 'Köşede tuzağa düşersin.', 'You get trapped in the corner.')], assess: true },
    ],
    recap: tx('Kenardan kaç, ortaya ya da ters tarafa.', 'Escape the sideline: middle or reverse.'),
    src: ['player-dev', 'youth-guidelines'],
  },
  {
    id: 'as-pres-ters-cevir', cat: 'inbound', diff: 3, min: 4, tags: ['pressBreak', 'ballReversal'], plays: ['pres-kirma'],
    title: tx('Preste ters çevirme pası', 'Reversing the ball against the press'),
    goal: tx('Pres kenarı kapattığında top çıkaran oyuncuya ya da arkadaki arkadaşa geri vererek topu ters tarafa taşır.', 'When the press closes the sideline, passes back to the inbounder or a trailing teammate to move the ball to the other side.'),
    blocks: [
      learn('Preste geri pas kötü değildir. Top çıkaran oyuncu oyuna girdikten sonra arkada kalır; kenarda sıkışan ona verir, o da ters taraftaki boş arkadaşa çevirir.', 'Against a press, a pass back is not a bad thing. After inbounding, the inbounder stays behind the ball; a trapped teammate gives it back and they swing it to the open side.'),
      { t: 'watch', play: 'pres-kirma', pause: { step: 2, q: tx('Kenarda sıkışma var. Top nereye gitmeli?', 'The sideline is trapped. Where should the ball go?'), options: [ok('Geriye, sonra ters tarafa', 'Back, then to the other side', 'Pres ters tarafta boşluk bırakır.', 'The press leaves space on the other side.'), no('İleri, kalabalığın içine', 'Forward, into the crowd', 'Tuzağın içine pas top kaybıdır.', 'A pass into the trap is a turnover.')] } },
      { t: 'order', q: tx('Ters çevirme: sırala', 'Reversing: put in order'), items: [tx('Top çıkaran oyuna girip topun arkasında kalır', 'The inbounder steps in and stays behind the ball'), tx('Kenarda sıkışan ona geri verir', 'The trapped player passes it back'), tx('Top ters taraftaki boş arkadaşa çevrilir', 'The ball is swung to the open teammate on the far side')], why: tx('Geri pas, ileri gitmenin en güvenli yolu olabilir.', 'A pass back can be the safest way forward.'), assess: true },
    ],
    recap: tx('Geri ver, ters taraftan ilerle.', 'Pass back, advance on the other side.'),
    src: ['player-dev'],
  },
  {
    id: 'as-alan-mi-adam-mi', cat: 'iq', diff: 2, min: 4, tags: ['zone', 'manDefense', 'reading'],
    title: tx('Alan mı, adam adama mı?', 'Zone or man-to-man?'),
    goal: tx('Kat eden bir oyuncuyu savunmacının takip edip etmediğine bakarak savunmanın alan mı adam adama mı olduğunu anlar.', 'Tells zone from man-to-man by checking whether a defender follows a cutter.'),
    blocks: [
      learn('Bir oyuncu karşıya kat etsin: savunmacısı takip ederse adam adama, devrederse alandır. ' + ZONE_NOTE_TR, 'An easy test: send a player cutting across. If their defender follows, it is man-to-man; if the defender stays in their area and hands them off, it is a zone. ' + ZONE_NOTE_EN),
      { t: 'choice', q: tx('Arkadaşın boyalıdan karşı köşeye kat etti; savunmacısı yerinde kaldı, başka bir savunmacı onu aldı. Savunma ne?', 'Your teammate cut through the paint to the far corner; their defender stayed put and another defender picked them up. What defense is it?'),
        options: [ok('Alan savunması', 'A zone', 'Bölgesinde kalıp oyuncuyu devretti.', 'They stayed in their area and handed the player off.'), no('Adam adama', 'Man-to-man', 'Adam adamada savunmacı kat edeni takip ederdi.', 'In man-to-man the defender would follow the cutter.')], assess: true },
    ],
    recap: tx('Takip ediyorsa adam, devrediyorsa alan.', 'Follows: man. Hands off: zone.'),
    src: ['player-dev', 'youth-guidelines'],
  },
]);
