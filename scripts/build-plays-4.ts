/**
 * Rising Star Akademi taktikleri (40–60). İki dilli; oyuncu perspektifi (roles, D notları) dahil.
 * Kullanım: npx vite-node scripts/build-plays-4.ts  (40–60 dosyalarının üzerine yazar)
 */
import { build, p, cut, dribble, pass, screen, T, BASE } from './playkit';

const OUT3 = { O1: p(7.5, 9), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(4.7, 2.4), O5: p(10.3, 2.4) };
const R = (task: [string, string], extra: { follow?: [string, string]; move?: [string, string]; receive?: [string, string]; decide?: [string, string] } = {}) => ({
  task: T(...task),
  ...(extra.follow ? { follow: T(...extra.follow) } : {}),
  ...(extra.move ? { move: T(...extra.move) } : {}),
  ...(extra.receive ? { receive: T(...extra.receive) } : {}),
  ...(extra.decide ? { decide: T(...extra.decide) } : {}),
});

// 40 Basket cut: pastan sonra savunmacının önünden kat
build('40-basket-cut', { id: 'basket-cut', academy: 'rising', title: T('Basket cut: önden kat', 'Basket cut: the front cut'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Pas verince savunmacın topa dönerse önünden potaya kat et.', 'After passing, if your defender turns to the ball, cut in front of them to the basket.'),
  roles: {
    O1: R(['Pas ver ve savunmacını oku: topa dönerse önünden kat et.', 'Pass and read your defender: if they turn to the ball, cut in front.'], { move: ['Savunmacının top tarafından, potaya düz.', 'Straight to the basket on your defender\'s ball side.'], receive: ['Potanın dibinde, elin hedef gibi.', 'Under the basket, hand up as a target.'] }),
    O2: R(['Topu al, kat edeni gör ve geri ver.', 'Catch, see the cutter and give it back.'], { decide: ['Kat eden boşsa hemen pas; kapalıysa topu tut.', 'If the cutter is open, pass right away; if not, hold it.'] }),
    D1: R(['Pas gidince topa değil adamına kay: kat yolunu kapat.', 'When the ball moves, slide toward the ball with your player: block the cut.'], { decide: ['Topa dönüp bakarsan adamın önünden geçer.', 'If you turn to watch the ball, your player cuts in front of you.'] }),
  },
}, [
  { o: OUT3, ball: 'O1', text: T('Üç dış oyuncu, iki uzun dipte. Top tepede 1\'de.', 'Three outside players, two bigs low. The ball is with 1 at the top.') },
  { ball: 'O2', arrows: [pass('O1', 'O2')], text: T('1 sağ kanada pas verir. Savunmacısı başını çevirip topa bakar.', '1 passes to the right wing. Their defender turns their head to watch the ball.'), focus: { '1': T('Savunmacın topa baktı: şimdi!', 'Your defender looked at the ball: now!'), D1: T('Topa bakma, adamınla birlikte kay.', 'Don\'t watch the ball, slide with your player.') } },
  { o: { O1: p(8.6, 3.2) }, d: { D1: p(8.4, 5.2) }, auto: false, ball: 'O2', arrows: [cut('O1'), cut('D1')], text: T('1 savunmacısının önünden, top tarafından potaya kat eder. Buna basket cut denir.', '1 cuts in front of the defender, on the ball side, to the basket. This is a basket cut.'), focus: { '1': T('Önünden geç, elini göster!', 'Go in front and show your hand!') } },
  { ball: 'O1', arrows: [pass('O2', 'O1')], text: T('2 kat eden 1\'e pas verir; 1 potanın dibinde.', '2 passes to 1 on the cut; 1 is right under the basket.'), focus: { '2': T('Kat edene hemen ver.', 'Hit the cutter right away.') } },
]);

// 41 3-out: cut and fill zinciri
build('41-cut-fill-3out', { id: 'cut-fill-3out', academy: 'rising', title: T('3-out: kat et ve doldur', '3-out: cut and fill'), category: 'set', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Üç dış oyuncu: pas veren kat eder, diğer ikisi bir yer kayar, kat eden boş köşeye çıkar.', 'Three outside players: the passer cuts, the other two shift one spot, the cutter fills the empty spot.'),
  roles: {
    O1: R(['Pas ver, kat et, boş kanada çık.', 'Pass, cut, fill the empty wing.'], { move: ['Tepe → pota → sol kanat.', 'Top → basket → left wing.'] }),
    O3: R(['Tepe boşalınca oraya kay.', 'When the top empties, slide there.'], { receive: ['Tepeye gelince topu iste: geri pas sana gelir.', 'At the top, ask for the ball: the swing pass comes to you.'] }),
    D3: R(['Adamın tepeye kayarsa onunla git; topa bir pas uzakta pas yolunu kapat.', 'If your player slides to the top, go with them; one pass away, deny the lane.']),
  },
}, [
  { o: OUT3, ball: 'O1', text: T('3-out dizilişi: tepe, iki kanat; iki uzun blokta.', 'The 3-out set: top and two wings; two bigs on the blocks.') },
  { ball: 'O2', arrows: [pass('O1', 'O2')], text: T('1 sağ kanada pas verir.', '1 passes to the right wing.') },
  { o: { O1: p(7.6, 3.4), O3: p(5.6, 8.8) }, auto: false, d: { D1: p(8.4, 4.6), D3: p(5.8, 7.6), D2: p(11.8, 5.2), D4: p(5.0, 3.2), D5: p(9.6, 2.6) }, ball: 'O2', arrows: [cut('O1'), cut('O3')], text: T('1 potaya kat eder; 3 boşalan tepeye doğru kayar.', '1 cuts to the basket; 3 slides toward the empty top.'), focus: { '3': T('Tepe boşaldı: kay!', 'The top is empty: slide!'), '1': T('Kat et, pas gelmezse çık.', 'Cut; if no pass, go out.') } },
  { o: { O1: p(2.2, 6.6) }, ball: 'O3', arrows: [cut('O1'), pass('O2', 'O3', 2)], text: T('1 pas gelmeyince sol kanada çıkar; top tepeye, 3\'e döner.', 'No pass, so 1 fills the left wing; the ball swings to 3 at the top.'), focus: { '1': T('Boş kanadı doldur.', 'Fill the empty wing.') } },
  { ball: 'O1', arrows: [pass('O3', 'O1')], text: T('Top öbür kanada geçti; herkes yeniden yerinde. Zincir sürer.', 'The ball reaches the other wing; everyone is back in place. The chain goes on.') },
]);

// 42 Penetre et, relocation
build('42-relocate', { id: 'relocate', academy: 'rising', title: T('Sürüşte yer değiştir (relocation)', 'Relocate on the drive'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Arkadaşın sürerken savunmacın sana bakmayı bırakır: görüş açısına kay, boş kal.', 'When a teammate drives, your defender stops watching you: slide into the passer\'s view and stay open.'),
  roles: {
    O2: R(['Sürüşte kanattan köşeye kay, ellerin hazır.', 'On the drive, slide from the wing to the corner with your hands ready.'], { receive: ['Savunmacın yardıma gidince.', 'When your defender goes to help.'] }),
    O1: R(['Sürüş yolunu kullan; yardım gelince boş kalan arkadaşa ver.', 'Use the driving lane; when help comes, pass to the open teammate.']),
    D2: R(['Yardım et ama adamının yer değiştirdiğini gör: hemen dön.', 'Help, but see your player relocating: recover right away.']),
  },
}, [
  { o: { ...OUT3, O1: p(9.8, 8.4) }, ball: 'O1', text: T('Top sağ tepede 1\'de. 2 sağ kanatta.', 'The ball is with 1 at the right slot. 2 is on the right wing.') },
  { o: { O1: p(9.4, 4.4), O2: p(14.0, 2.4) }, auto: false, d: { D1: p(9.0, 5.6), D2: p(11.0, 4.0), D3: p(5.2, 5.0), D4: p(5.4, 2.8), D5: p(9.6, 2.0) }, ball: 'O1', arrows: [dribble('O1'), cut('O2')], text: T('1 içeri sürer. 2\'nin savunmacısı yardıma döner; 2 köşeye kayar.', '1 drives inside. 2\'s defender turns to help; 2 slides to the corner.'), focus: { '2': T('Savunmacın döndü: köşeye kay!', 'Your defender turned: slide to the corner!'), D2: T('Yardım ederken adamını gözünden kaçırma.', 'While helping, keep your player in sight.') } },
  { ball: 'O2', arrows: [pass('O1', 'O2')], text: T('1 köşede boş kalan 2\'ye verir: yer değiştirmek boşluk yarattı.', '1 passes to 2, open in the corner: relocating created the space.') },
  { d: { D2: p(13.0, 2.6) }, auto: false, ball: 'O2', arrows: [cut('D2')], text: T('Savunmacı geç kalır; 2 rahat şut atar.', 'The defender is late; 2 gets an easy shot.') },
]);

// 43 Drive and dish: uzuna aşağı pas
build('43-drive-dish', { id: 'drive-dish', academy: 'rising', title: T('Sür ve pivota ver (drive and dish)', 'Drive and dish to the big'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Sürüşte pivotun savunmacısı yardıma çıkarsa topu pota dibindeki pivota bırak.', 'If the center\'s defender steps up on your drive, drop the ball to the center under the basket.'),
  roles: {
    O3: R(['Dip çizgiden sür; uzun savunmacı çıkarsa pivota bırak.', 'Drive the baseline; if the big defender steps up, drop it to the center.'], { decide: ['Kimse gelmezse turnike, uzun gelirse pas.', 'Nobody comes: layup. The big comes: pass.'] }),
    O5: R(['Sürüş gelince potanın öbür yanına kay, ellerin aşağıda hazır.', 'When the drive comes, slide to the other side of the basket, hands low and ready.']),
    D5: R(['Sürene çıkarsan pivotun boş kalır: kararını hızlı ver ve geri dön.', 'If you step up to the driver your center is open: decide fast and recover.']),
  },
}, [
  { o: { ...BASE, O3: p(2.0, 5.4), O5: p(4.9, 2.8) }, ball: 'O3', text: T('Top sol kanatta 3\'te. 5 sol blokta.', 'The ball is with 3 on the left wing. 5 is on the left block.') },
  { o: { O3: p(4.2, 1.4), O5: p(9.2, 1.4) }, auto: false, d: { D3: p(3.6, 2.4), D5: p(5.6, 1.8), D1: p(7.0, 7.0), D2: p(11.0, 5.0), D4: p(2.0, 2.2) }, ball: 'O3', arrows: [dribble('O3'), cut('O5')], text: T('3 dip çizgiden sürer; 5\'in savunmacısı önüne çıkar. 5 potanın öbür yanına kayar.', '3 drives the baseline; 5\'s defender steps up. 5 slides to the other side of the basket.'), focus: { '5': T('Öbür yana kay, ellerini aşağıda tut.', 'Slide across, hands low.'), D5: T('Sürene çıktın: pivotun arkanda kaldı.', 'You stepped up: your center is behind you.') } },
  { ball: 'O5', auto: false, arrows: [pass('O3', 'O5')], text: T('3 topu yerden 5\'e bırakır.', '3 drops a bounce pass to 5.'), focus: { '3': T('Uzun geldi: aşağıdan ver.', 'The big came: pass it low.') } },
  { o: { O5: p(8.4, 1.6) }, auto: false, ball: 'O5', arrows: [dribble('O5')], text: T('5 pota dibinden atar. Yardıma gelenin adamı her zaman bir seçenektir.', '5 scores at the rim. The helper\'s player is always an option.') },
]);

// 44 Extra pass
build('44-extra-pass', { id: 'extra-pass', academy: 'rising', title: T('Ekstra pas: iyi şuttan daha iyi şuta', 'The extra pass: from a good shot to a great one'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Savunmacı sana koşarak geliyorsa bir pas daha: yanındaki arkadaş daha boş.', 'If a defender is running at you, make one more pass: your teammate next to you is more open.'),
  roles: {
    O2: R(['Topu al, koşarak gelen savunmacıyı gör, köşeye ekstra pas ver.', 'Catch, see the defender rushing at you, make the extra pass to the corner.'], { decide: ['Savunmacı uzaksa at; koşarak geliyorsa pas.', 'Defender far: shoot. Defender rushing: pass.'] }),
    O4: R(['Köşede hazır bekle: ekstra pas sana gelir.', 'Wait ready in the corner: the extra pass comes to you.']),
  },
}, [
  { o: { ...BASE, O4: p(14.1, 1.6), O5: p(4.8, 2.4) }, ball: 'O1', text: T('Top 1\'de. 2 sağ kanatta, 4 sağ köşede.', 'The ball is with 1. 2 is on the right wing, 4 in the right corner.') },
  { o: { O1: p(9.2, 5.0) }, auto: false, d: { D1: p(8.6, 6.0), D2: p(10.4, 4.6), D4: p(12.6, 2.6), D3: p(5.2, 5.2), D5: p(5.6, 2.2) }, ball: 'O1', arrows: [dribble('O1')], text: T('1 içeri sürer; 2\'nin savunmacısı yardıma girer.', '1 drives; 2\'s defender helps inside.') },
  { d: { D2: p(12.0, 5.6) }, auto: false, ball: 'O2', arrows: [pass('O1', 'O2'), cut('D2')], text: T('1 kanada verir; savunmacı koşarak 2\'ye döner.', '1 kicks it to the wing; the defender sprints back to 2.'), focus: { '2': T('Savunmacın geliyor: köşeye bak!', 'Your defender is coming: look to the corner!') } },
  { d: { D4: p(13.2, 2.4) }, auto: false, ball: 'O4', arrows: [pass('O2', 'O4'), cut('D4')], text: T('2 bir pas daha verir: 4 köşede tamamen boş. Ekstra pas iyi şutu harika şut yapar.', '2 makes one more pass: 4 is wide open in the corner. The extra pass turns a good shot into a great one.') },
]);

// 45 Penetre et, ters kanada aç
build('45-penetrate-kick', { id: 'penetrate-kick', academy: 'rising', title: T('Penetre et ve dışarı aç', 'Penetrate and kick'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Ortadan sürüş savunmayı içeri çeker; dışarıda bekleyen kanat boşalır.', 'A drive through the middle pulls the defense inside; the wing waiting outside gets open.'),
  roles: {
    O1: R(['Ortadan sür, iki savunmacıyı kendine çek, dışarı ver.', 'Drive the middle, pull two defenders, kick it out.']),
    O3: R(['Kanatta kal, sürüşte ellerini hazırla.', 'Stay on the wing, get your hands ready on the drive.'], { receive: ['Senin savunmacın içeri çökünce.', 'When your defender collapses inside.'] }),
    D3: R(['İçeri çökersen kanadı kaybedersin: yarım adım yardım, sonra dön.', 'If you collapse fully you lose the wing: half-step help, then recover.']),
  },
}, [
  { o: OUT3, ball: 'O1', text: T('Top tepede 1\'de; iki kanat ve iki uzun yerinde.', 'The ball is with 1 at the top; both wings and both bigs are set.') },
  { o: { O1: p(7.4, 5.4) }, auto: false, d: { D1: p(7.4, 6.4), D3: p(4.8, 5.0), D2: p(10.4, 5.2), D4: p(5.4, 3.0), D5: p(9.6, 3.0) }, ball: 'O1', arrows: [dribble('O1')], text: T('1 ortadan potaya sürer; kanat savunmacıları içeri çöker.', '1 drives down the middle; the wing defenders collapse inside.'), focus: { D3: T('Fazla çöktün, kanat boş!', 'You sank too far, the wing is open!') } },
  { ball: 'O3', auto: false, arrows: [pass('O1', 'O3')], text: T('1 sol kanattaki 3\'e açar.', '1 kicks it to 3 on the left wing.') },
  { d: { D3: p(3.2, 5.8) }, auto: false, ball: 'O3', arrows: [cut('D3')], text: T('3 ya şut atar ya da koşarak gelen savunmacının yanından sürer.', '3 either shoots or drives past the defender running at them.') },
]);

// 46 Basit motion: pas ve uzak perde
build('46-motion-basit', { id: 'motion-basit', academy: 'rising', title: T('Basit motion: pas ver, uzağa perde', 'Simple motion: pass and screen away'), category: 'set', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Pas veren toptan uzaktaki arkadaşına perde yapar; perdeyi kullanan tepeye gelir.', 'The passer screens for a teammate away from the ball; the cutter comes to the top.'),
  roles: {
    O1: R(['Pas ver, sol kanattaki 3\'e perde yap.', 'Pass, then screen for 3 on the left wing.'], { move: ['Tepe → 3\'ün savunmacısının yanı.', 'Top → next to 3\'s defender.'] }),
    O3: R(['Perdeyi bekle, perdeye omuz omuza tepeye gel.', 'Wait for the screen, then come to the top shoulder to shoulder.'], { receive: ['Tepeye vardığında.', 'When you reach the top.'] }),
    D3: R(['Perde var diye bağır, adamının arkasından değil üstünden geç.', 'Shout "screen", go over the top of it, not behind.']),
  },
}, [
  { o: OUT3, ball: 'O1', text: T('Motion hücumu: kuralları basit, hareket sürekli.', 'Motion offense: simple rules, constant movement.') },
  { ball: 'O2', arrows: [pass('O1', 'O2')], text: T('1 sağ kanada pas verir.', '1 passes to the right wing.') },
  { o: { O1: p(3.6, 7.2) }, auto: false, d: { D1: p(4.6, 8.2), D3: p(3.0, 6.0), D2: p(11.8, 5.6), D4: p(5.2, 3.0), D5: p(9.6, 2.6) }, ball: 'O2', arrows: [screen('O1')], text: T('1 toptan uzaklaşır ve 3\'ün savunmacısına perde yapar.', '1 moves away from the ball and screens 3\'s defender.'), focus: { '1': T('Dur, kıpırdama: sağlam perde.', 'Stop, don\'t move: a solid screen.') } },
  { o: { O3: p(6.8, 9.2) }, ball: 'O3', arrows: [cut('O3'), pass('O2', 'O3', 2)], text: T('3 perdeden tepeye çıkar ve topu alır.', '3 comes off the screen to the top and catches the ball.'), focus: { '3': T('Omuz omuza geç, topu iste.', 'Go shoulder to shoulder, ask for the ball.') } },
  { o: { O1: p(2.1, 6.4) }, ball: 'O3', arrows: [cut('O1')], text: T('Perdeyi kuran 1 kanada açılır: yine üç dış oyuncu, hücum sürer.', 'The screener, 1, pops to the wing: three outside players again, the offense continues.') },
]);

// 47 Yan pick and roll 2v2
build('47-yan-pnr', { id: 'yan-pnr', academy: 'rising', title: T('Kanattan pick and roll', 'Pick and roll from the wing'), category: 'set', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Kanatta iki kişilik oyun: perde, ortaya sürüş, potaya dönen perdeciye pas.', 'A two-player game on the wing: screen, drive to the middle, pass to the rolling screener.'),
  roles: {
    O2: R(['Perde gelene kadar bekle; savunmacını perdeye çarptır, ortaya sür.', 'Wait for the screen; run your defender into it and drive to the middle.'], { decide: ['Uzun savunmacı sana gelirse dönen 5\'e ver.', 'If the big defender comes to you, pass to 5 on the roll.'] }),
    O5: R(['2\'nin savunmacısının üst tarafına perde kur, sonra potaya dön.', 'Set the screen on the top side of 2\'s defender, then roll.'], { receive: ['Dönerken, kendi savunmacın topa çıkınca.', 'On the roll, once your defender steps up to the ball.'] }),
    O4: R(['Köşede kal: alanı daraltma.', 'Stay in the corner: don\'t shrink the space.']),
    D2: R(['Perdenin üstünden geç, adamını ortada bırakma.', 'Go over the screen, don\'t give up the middle.']),
    D5: R(['Topa kısa çık, sonra hemen adamına dön.', 'Step up briefly to the ball, then get back to your player.']),
  },
}, [
  { o: { O1: p(2.4, 7.6), O2: p(12.6, 6.8), O3: p(1.0, 1.8), O4: p(14.1, 1.6), O5: p(8.6, 3.0) }, ball: 'O2', text: T('Top sağ kanatta 2\'de; 4 köşede, 5 dirsek altında.', 'The ball is with 2 on the right wing; 4 in the corner, 5 below the elbow.') },
  { o: { O5: p(11.6, 7.4) }, ball: 'O2', arrows: [screen('O5')], text: T('5 gelip 2\'nin savunmacısının üst tarafına perde kurar.', '5 sets a screen on the top side of 2\'s defender.'), focus: { '2': T('Bekle, savunmacını perdeye götür.', 'Wait, lead your defender into the screen.') } },
  { o: { O2: p(9.0, 6.2), O5: p(9.6, 3.0) }, auto: false, d: { D2: p(11.8, 6.6), D5: p(9.2, 5.4), D1: p(4.2, 6.6), D3: p(2.6, 3.0), D4: p(13.0, 2.4) }, ball: 'O2', arrows: [dribble('O2'), cut('O5')], text: T('2 ortaya sürer; 5\'in savunmacısı topa çıkar, 5 potaya döner.', '2 drives to the middle; 5\'s defender steps up, 5 rolls to the basket.'), focus: { D5: T('Topa çıktın: şimdi 5\'e dönmelisin.', 'You stepped up: now get back to 5.') } },
  { ball: 'O5', arrows: [pass('O2', 'O5')], text: T('2 dönen 5\'e verir. Köşedeki 4 yerinde kaldığı için yol açık.', '2 passes to 5 on the roll. The lane is open because 4 stayed in the corner.') },
]);

// 48 Perdeyi kur-kullan: yavaş başla hızlı çık
build('48-perde-zamanlama', { id: 'perde-zamanlama', academy: 'rising', title: T('Perdeyi kullanmak: yavaş başla, hızlı çık', 'Using a screen: start slow, come off fast'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Perdeden önce savunmacını ters yöne götür, perde kurulunca hızla çık.', 'Before the screen, take your defender the other way; once it is set, come off fast.'),
  roles: {
    O3: R(['Önce potaya yürü (savunmacını hazırla), perde kurulunca hızla tepeye çık.', 'First walk toward the basket to set up your defender; when the screen is set, burst to the top.']),
    O4: R(['Perdeyi kur ve dur: hareketli perde fauldür.', 'Set the screen and stop: a moving screen is a foul.']),
  },
}, [
  { o: { ...OUT3, O4: p(4.8, 4.8) }, ball: 'O1', text: T('Top 1\'de. 3 sol kanatta, 4 dirsek altında.', 'The ball is with 1. 3 is on the left wing, 4 below the elbow.') },
  { o: { O3: p(3.4, 3.4) }, ball: 'O1', arrows: [cut('O3')], text: T('3 önce yavaşça potaya iner; savunmacısı da iner.', '3 first walks slowly toward the basket; the defender follows.'), focus: { '3': T('Yavaş in: savunmacını götür.', 'Go down slowly: take your defender with you.') } },
  { o: { O4: p(3.8, 5.0) }, ball: 'O1', arrows: [screen('O4')], text: T('4 savunmacının yanına perde kurar ve durur.', '4 sets the screen next to the defender and stops.') },
  { o: { O3: p(4.4, 8.4) }, ball: 'O3', arrows: [cut('O3'), pass('O1', 'O3', 2)], text: T('3 perdeye omuz omuza hızla çıkar ve topu alır. Yavaş-hızlı fark yaratır.', '3 bursts off the screen shoulder to shoulder and catches. Slow-then-fast makes the difference.') },
]);

// 49 Ball-you-man: adamın kat ederken savunma
build('49-topsuz-savunma', { id: 'topsuz-savunma', academy: 'rising', team: 'defense', title: T('Topsuz oyuncuyu savunmak', 'Guarding a player without the ball'), category: 'savunma', court: 'half', difficulty: 2, defense: 'manual',
  summary: T('Top–sen–adam üçgeni: adamın kat edince topla arasına gir, sonra yeniden aç.', 'The ball–you–man triangle: when your player cuts, step between them and the ball, then open up again.'),
  roles: {
    D3: R(['Adamın kat ederken pas yolunda kal, sonra üçgene dön.', 'When your player cuts, stay in the passing lane, then go back to the triangle.'], { follow: ['3 numarayı.', 'Number 3.'], decide: ['Adamın topun tarafına geçerse pas yolunu kapat.', 'If your player moves to the ball side, deny the lane.'] }),
    D1: R(['Topa baskı: pas zor olsun.', 'Pressure the ball: make the pass hard.']),
  },
}, [
  { o: OUT3, d: { D1: p(7.5, 8.0), D2: p(11.6, 5.8), D3: p(4.0, 5.6), D4: p(5.4, 2.0), D5: p(9.6, 2.0) }, ball: 'O1', text: T('Top tepede. 3\'ün savunmacısı top–ben–adam üçgeninde.', 'The ball is at the top. 3\'s defender is in the ball–you–man triangle.'), focus: { D3: T('Hem topu hem 3\'ü gör.', 'See both the ball and 3.') } },
  { o: { O3: p(6.0, 4.2) }, d: { D3: p(6.6, 5.2), D1: p(7.5, 8.0), D2: p(11.6, 5.8), D4: p(5.4, 2.0), D5: p(9.6, 2.0) }, ball: 'O1', arrows: [cut('O3'), cut('D3')], text: T('3 topa doğru kat eder; savunmacısı topla 3\'ün arasına girer.', '3 cuts toward the ball; the defender steps between 3 and the ball.'), focus: { D3: T('Pas yoluna gir, elin yolda.', 'Step into the lane, hand in the path.') } },
  { o: { O3: p(12.8, 1.8) }, d: { D3: p(10.8, 3.4), D1: p(7.5, 8.0), D2: p(11.6, 5.8), D4: p(5.4, 2.0), D5: p(9.4, 1.8) }, ball: 'O1', arrows: [cut('O3'), cut('D3')], text: T('3 karşı köşeye geçer; savunmacı yeniden üçgene, potaya yakın açılır.', '3 runs to the far corner; the defender opens up into the triangle again, near the basket.') },
  { ball: 'O2', arrows: [pass('O1', 'O2')], d: { D3: p(12.6, 3.0), D1: p(8.6, 7.0), D2: p(12.0, 6.0), D4: p(5.4, 2.2), D5: p(9.4, 2.0) }, text: T('Top 2\'ye gidince 3 artık bir pas uzakta: savunmacı yaklaşıp pas yolunu kapatır.', 'When the ball goes to 2, 3 is one pass away: the defender closes in and denies.') },
]);

// 50 Yardım tarafı rotasyonu: dip çizgi sürüşü
build('50-dip-yardim', { id: 'dip-yardim', academy: 'rising', team: 'defense', title: T('Dip çizgi sürüşüne yardım', 'Helping on a baseline drive'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Dip çizgiden sürüşte en yakın uzun yardım eder; bir başkası onun adamına kayar.', 'On a baseline drive the nearest big helps; another defender slides to the helper\'s player.'),
  roles: {
    D5: R(['Sürüşün önüne dip çizgide çık.', 'Step in front of the drive on the baseline.']),
    D3: R(['5\'in adamı boş kaldı: boyalıya kay, pası kes.', '5\'s player is open: sink to the paint and cut off the pass.'], { decide: ['Önce pota, sonra uzak şutçu.', 'First the basket, then the far shooter.'] }),
    D2: R(['Kanadı yardım tarafından gözle, gerekirse koş.', 'Watch the wing from the help side; run if needed.']),
  },
}, [
  { o: { O1: p(7.5, 9.0), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.9, 1.6), O5: p(10.0, 2.4) }, d: { D1: p(7.5, 7.8), D2: p(11.2, 4.8), D3: p(4.0, 5.2), D4: p(1.9, 2.4), D5: p(9.0, 2.2) }, ball: 'O4', text: T('Top sol köşede 4\'te. 4 dip çizgiden sürmeye hazırlanıyor.', 'The ball is with 4 in the left corner, ready to drive the baseline.') },
  { o: { O4: p(4.2, 0.9) }, d: { D4: p(3.4, 1.8), D5: p(5.6, 1.2), D3: p(7.6, 2.8), D1: p(6.8, 6.6), D2: p(11.4, 4.6) }, ball: 'O4', arrows: [dribble('O4'), cut('D5'), cut('D3')], text: T('4 dipten sürer. 5\'in savunmacısı önüne çıkar; 3\'ün savunmacısı boyalıya, 5\'e kayar.', '4 drives the baseline. 5\'s defender steps in front; 3\'s defender sinks to the paint toward 5.'), focus: { D3: T('5 boş kaldı: kay!', '5 is open: slide!') } },
  { ball: 'O3', arrows: [pass('O4', 'O3')], d: { D3: p(3.6, 5.4), D5: p(8.8, 2.2), D4: p(3.4, 2.0), D1: p(6.6, 7.0), D2: p(11.6, 5.0) }, text: T('4 dışarıya 3\'e açar; 3\'ün savunmacısı hızla döner, 5\'in savunmacısı adamına geçer.', '4 kicks it to 3; 3\'s defender recovers fast and 5\'s defender gets back to 5.') },
]);

// 51 Takımca ribaund kapatma
build('51-takim-kutu', { id: 'takim-kutu', academy: 'rising', team: 'defense', title: T('Takımca ribaund kapatma', 'Team box out'), category: 'savunma', court: 'half', difficulty: 2, defense: 'manual',
  summary: T('Şut gidince beş savunmacı da adamını bulur ve kapatır; topu en yakın oyuncu alır.', 'When a shot goes up, all five defenders find and box out their players; the nearest one grabs the ball.'),
  roles: {
    D1: R(['Şutu atanı kapat: şutçular kendi şutlarının peşinden gider.', 'Box out the shooter: shooters chase their own miss.']),
    D5: R(['Pivotu potanın önünden uzaklaştır, sonra topa git.', 'Push the center away from the front of the basket, then go for the ball.']),
  },
}, [
  { o: OUT3, d: { D1: p(7.5, 8.0), D2: p(11.4, 5.4), D3: p(3.6, 5.4), D4: p(5.4, 2.0), D5: p(9.6, 2.0) }, ball: 'O1', text: T('1 tepeden şut atmaya hazırlanıyor.', '1 is getting ready to shoot from the top.') },
  { ball: p(7.5, 1.6), d: { D1: p(7.5, 8.2), D2: p(11.2, 5.2), D3: p(3.8, 5.2), D4: p(5.4, 1.8), D5: p(9.6, 2.2) }, text: T('Şut havada! Her savunmacı önce adamına döner.', 'The shot is up! Every defender turns to their player first.'), focus: { D1: T('Şutçunun önüne geç.', 'Get in front of the shooter.') } },
  { o: { O1: p(7.5, 7.0), O2: p(12.2, 4.6), O3: p(2.8, 4.6), O4: p(5.2, 3.4), O5: p(9.8, 3.4) }, d: { D1: p(7.5, 6.0), D2: p(11.4, 3.8), D3: p(3.6, 3.8), D4: p(5.6, 2.4), D5: p(9.2, 2.4) }, ball: p(8.4, 2.6), arrows: [cut('O1'), cut('O2'), cut('O3'), cut('O4'), cut('O5'), cut('D1'), cut('D2'), cut('D3'), cut('D4'), cut('D5')], text: T('Beşi de sırtını adamına yasladı; hücumcular potaya ulaşamıyor.', 'All five put their backs on their players; the attackers can\'t reach the basket.') },
  { ball: 'D5', text: T('Top yere düşmeden 5\'in savunmacısı kapar. Ribaund takım işidir.', '5\'s defender grabs it before it hits the floor. Rebounding is a team job.') },
]);

// 52 Hızlı hücum 1v0 ve ilk koşu
build('52-bire-sifir', { id: 'bire-sifir', academy: 'rising', title: T('Hızlı hücum 1\'e 0: en hızlı yol', 'Fast break 1-on-0: the fastest route'), category: 'hizli-hucum', court: 'full', difficulty: 1, defense: 'manual',
  summary: T('Top çalındı, önün boş: en az sektirme, düz çizgi, kontrollü turnike.', 'You stole the ball and nobody is ahead: few dribbles, a straight line, a controlled layup.'),
  roles: { O1: R(['Uzun sektirmelerle düz git, son adımlarda yavaşla, turnike.', 'Go straight with long dribbles, slow down on the last steps, lay it in.']) },
}, [
  { o: { O1: p(7.0, 15.0), O2: p(11.0, 17.0), O3: p(3.0, 18.0), O4: p(6.0, 21.0), O5: p(9.0, 22.0) }, d: { D1: p(8.4, 16.4), D2: p(12.0, 18.6), D3: p(4.2, 19.4), D4: p(6.6, 22.6), D5: p(9.6, 23.6) }, ball: 'O1', text: T('1 orta sahada topu çaldı. Önünde kimse yok!', '1 stole the ball at half court. Nobody is ahead!'), focus: { '1': T('Önün boş: git!', 'The way is clear: go!') } },
  { o: { O1: p(7.2, 7.0) }, d: { D1: p(7.6, 11.0), D2: p(11.0, 13.0), D3: p(4.4, 14.0), D4: p(6.4, 17.0), D5: p(9.4, 18.0) }, ball: 'O1', arrows: [dribble('O1'), cut('D1'), cut('D2'), cut('D3'), cut('D4'), cut('D5')], text: T('Uzun sektirmelerle düz bir çizgide potaya sürer.', 'Long dribbles in a straight line to the basket.') },
  { o: { O1: p(7.4, 2.4) }, d: { D1: p(7.6, 6.2) }, ball: 'O1', arrows: [dribble('O1'), cut('D1')], text: T('Son adımlarda yavaşlar, dengeli turnike atar. Hızlı ama kontrollü.', 'Slows on the last steps and makes a balanced layup. Fast but under control.') },
]);

// 53 Trailer: geriden gelen uzun
build('53-trailer', { id: 'trailer', academy: 'rising', title: T('Geriden gelen uzun (trailer)', 'The trailing big'), category: 'hizli-hucum', court: 'full', difficulty: 2, defense: 'manual',
  summary: T('Hızlı hücum bitmeden geriden gelen uzun tepede topu alır, ters tarafa çevirir.', 'Before the break is over, the trailing big catches at the top and swings it.'),
  roles: {
    O5: R(['Ribauddan sonra geriden koş, tepeye gel, topu ters tarafa çevir.', 'After the rebound, trail the play, come to the top and swing the ball.'], { receive: ['Öndeki üç kişi kapanınca.', 'When the three runners ahead are covered.'] }),
    O1: R(['Sürüş yoksa topu geriye, trailer\'a ver.', 'If there is no drive, pass back to the trailer.']),
  },
}, [
  { o: { O1: p(9.0, 13.0), O2: p(13.0, 9.0), O3: p(2.0, 9.0), O4: p(5.0, 18.0), O5: p(8.0, 21.0) }, d: { D1: p(8.4, 10.6), D2: p(11.8, 7.0), D3: p(3.2, 7.0), D4: p(6.0, 5.0), D5: p(8.8, 3.0) }, ball: 'O1', text: T('Hızlı hücum: üç koşucu önde, savunma geri döndü.', 'Fast break: three runners ahead, the defense got back.') },
  { o: { O1: p(11.4, 8.0), O5: p(7.5, 11.4) }, d: { D1: p(10.6, 7.0) }, ball: 'O1', arrows: [dribble('O1'), cut('O5')], text: T('1 kanada sürer; 5 geriden koşup tepeye gelir.', '1 dribbles to the wing; 5 trails and comes to the top.'), focus: { '5': T('Tepeye gel, ellerini göster.', 'Come to the top, show your hands.') } },
  { ball: 'O5', arrows: [pass('O1', 'O5')], text: T('1 geriye, 5\'e verir.', '1 passes back to 5.') },
  { ball: 'O3', arrows: [pass('O5', 'O3')], d: { D3: p(4.2, 6.6) }, text: T('5 topu hemen ters kanada çevirir; savunma yeni yerleşirken 3 boş kalır.', '5 swings it straight to the far wing; 3 is open while the defense is still setting up.') },
]);

// 54 3'e 2 savunması: tandem
build('54-tandem-savunma', { id: 'tandem-savunma', academy: 'rising', team: 'defense', title: T('3\'e 2 savunması: önde-arkada', 'Defending 3-on-2: the tandem'), category: 'pres-geri-donus', court: 'full', difficulty: 3, defense: 'manual',
  summary: T('İki savunmacı üst üste: öndeki topu durdurur, arkadaki ilk pası alır, öndeki potaya döner.', 'Two defenders in tandem: the top one stops the ball, the back one takes the first pass, the top one drops to the basket.'),
  roles: {
    D1: R(['Önde dur: topu yavaşlat, sürüşü kanada it.', 'Stay on top: slow the ball, push the drive to the wing.']),
    D5: R(['Arkada, pota önünde: ilk pası alan oyuncuya çık.', 'Stay back in front of the basket: take the first pass receiver.']),
  },
}, [
  { o: { O1: p(7.5, 15.0), O2: p(12.5, 15.5), O3: p(2.5, 15.5), O4: p(5.0, 24.0), O5: p(10.0, 25.0) }, d: { D1: p(7.5, 10.0), D5: p(7.5, 4.0), D2: p(11.0, 21.0), D3: p(4.0, 20.5), D4: p(6.0, 23.0) }, ball: 'O1', text: T('Üç hücumcu geliyor, iki savunmacı geri döndü. Önde biri, arkada biri.', 'Three attackers are coming and two defenders got back. One on top, one in back.') },
  { o: { O1: p(7.5, 10.4), O2: p(12.4, 8.0), O3: p(2.6, 8.0) }, d: { D1: p(7.5, 9.0), D5: p(7.5, 4.0) }, ball: 'O1', arrows: [dribble('O1'), cut('O2'), cut('O3')], text: T('Öndeki savunmacı topu yavaşlatır; arkadaki pota önünde bekler.', 'The top defender slows the ball; the back one waits in front of the basket.'), focus: { D1: T('Topu durdur, sürüşü kanada it.', 'Stop the ball, push the drive wide.') } },
  { o: { O2: p(12.0, 5.6) }, d: { D5: p(11.0, 4.6), D1: p(7.4, 3.6) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O2'), cut('D5'), cut('D1')], text: T('Pas kanada gider: arkadaki savunmacı ona çıkar, öndeki potaya geri koşar.', 'The pass goes to the wing: the back defender takes it, the top one drops to the basket.'), focus: { D5: T('İlk pası alana sen çık.', 'You take the first pass.'), D1: T('Potaya koş, karşı tarafı kapat.', 'Run to the basket, cover the far side.') } },
]);

// 55 Dip çizgiden: çizgi (line) dizilişi
build('55-blob-cizgi', { id: 'blob-cizgi', academy: 'rising', title: T('Dip çizgiden: çizgi dizilişi', 'Baseline out of bounds: line set'), category: 'cizgi-disi', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Dört oyuncu serbest atış hattında yan yana; işaretle dağılır, en yakın köşe ve pota açılır.', 'Four players line up along the lane; on a signal they scatter to open the corner and the basket.'),
  roles: {
    O1: R(['Topu sok: önce potaya kat edeni, sonra köşeyi, en son tepeyi gör.', 'Inbound: look first to the cutter, then the corner, last the top.']),
    O5: R(['İşaretle potaya dön, elini göster.', 'On the signal, spin to the basket and show your hand.']),
    O2: R(['Köşeye koş: güvenli seçenek sensin.', 'Run to the corner: you are the safe option.']),
  },
}, [
  { o: { O1: p(9.4, -0.6), O2: p(6.6, 5.6), O3: p(7.5, 5.6), O4: p(8.4, 5.6), O5: p(5.7, 5.6) }, ball: 'O1', text: T('Dip çizgiden top çıkarma. Dört oyuncu serbest atış çizgisinde yan yana.', 'A baseline inbound. Four players stand side by side at the free-throw line.') },
  { o: { O5: p(6.2, 2.2), O2: p(13.8, 1.6), O3: p(7.5, 9.6), O4: p(1.2, 1.8) }, ball: 'O1', arrows: [cut('O5'), cut('O2'), cut('O3'), cut('O4')], text: T('İşaretle dağılırlar: 5 potaya, 2 sağ köşeye, 4 sol köşeye, 3 tepeye.', 'On the signal they scatter: 5 to the basket, 2 to the right corner, 4 to the left corner, 3 to the top.'), focus: { '5': T('Potaya dön, elini göster.', 'Spin to the basket, show your hand.') } },
  { ball: 'O2', auto: false, d: { D1: p(9.0, 0.8), D2: p(12.8, 2.6), D3: p(7.5, 8.4), D4: p(2.2, 2.6), D5: p(6.8, 3.4) }, arrows: [pass('O1', 'O2')], text: T('5 kapalıysa top sağ köşeye, 2\'ye gider.', 'If 5 is covered, the ball goes to 2 in the right corner.') },
  { o: { O1: p(10.4, 2.6) }, auto: false, ball: 'O2', arrows: [cut('O1')], text: T('Topu sokan 1 hemen sahaya girer; boşluk korunur.', 'The inbounder, 1, steps in right away; spacing stays intact.') },
]);

// 56 Pres kırma: kenar ve ters çevirme
build('56-pres-kenar', { id: 'pres-kenar', academy: 'rising', title: T('Pres kırma: kenar ve geri pas', 'Breaking the press: sideline and reverse'), category: 'pres-geri-donus', court: 'full', difficulty: 3, defense: 'manual',
  summary: T('Kenarda sıkışınca geri pas: topu sokan oyuncu arkada güvenlik olur, top ters tarafa geçer.', 'When trapped on the side, pass back: the inbounder becomes the safety and the ball goes to the other side.'),
  roles: {
    O4: R(['Topu sokunca arkada kal: güvenlik pası sensin.', 'After inbounding, stay behind: you are the safety pass.'], { receive: ['Top kenarda sıkışınca.', 'When the ball gets trapped on the side.'] }),
    O1: R(['Kenarda iki savunmacı gelince başını kaldır, geriye ver.', 'When two defenders trap you on the side, look up and pass back.']),
  },
}, [
  { o: { O4: p(9.0, 28.6), O1: p(12.0, 24.0), O2: p(3.0, 22.0), O3: p(7.5, 17.0), O5: p(4.0, 12.0) }, d: { D4: p(9.0, 27.0), D1: p(12.0, 22.8), D2: p(3.8, 21.0), D3: p(7.5, 16.0), D5: p(5.0, 10.0) }, ball: 'O4', text: T('Rakip tam saha pres yapıyor. 4 topu dip çizgiden sokacak.', 'They are pressing full court. 4 will inbound from the baseline.') },
  { o: { O1: p(13.4, 21.0), O4: p(9.6, 26.0) }, d: { D1: p(12.8, 20.0), D4: p(13.0, 22.6) }, ball: 'O1', arrows: [pass('O4', 'O1'), cut('O4'), cut('D4')], text: T('1 kenarda topu alır; iki savunmacı onu kenara sıkıştırır.', '1 catches on the sideline; two defenders trap them against it.'), focus: { '1': T('Sıkıştın: başını kaldır.', 'You are trapped: look up.') } },
  { ball: 'O4', arrows: [pass('O1', 'O4')], text: T('1 arkadaki güvenlik oyuncusu 4\'e geri verir.', '1 passes back to 4, the safety.') },
  { o: { O2: p(2.4, 19.0) }, ball: 'O2', arrows: [cut('O2'), pass('O4', 'O2', 2)], text: T('4 topu ters kenara, 2\'ye çevirir: o taraf boş, pres kırıldı.', '4 swings it to the other side, to 2: that side is open and the press is broken.') },
]);

// 57 Sıkışan top sürücüsüne destek
build('57-sikisana-destek', { id: 'sikisana-destek', academy: 'rising', title: T('Sıkışan arkadaşa destek', 'Supporting a trapped teammate'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Arkadaşın sıkışınca yanına değil, 4–5 adım uzağa, görüş açısına gel.', 'When a teammate is trapped, don\'t go next to them: come 4–5 steps away, into their line of sight.'),
  roles: {
    O1: R(['Sıkışan 2\'ye kısa, açık bir pas yolu yarat: yanına değil, çaprazına.', 'Give trapped 2 a short open lane: not beside them, diagonal to them.']),
    O2: R(['Topu koru, pivot yap, destek gelince ver.', 'Protect the ball, pivot, pass when support arrives.']),
  },
}, [
  { o: { O1: p(7.5, 10.4), O2: p(13.6, 4.4), O3: p(2.1, 6.4), O4: p(0.9, 1.6), O5: p(10.3, 2.4) }, d: { D2: p(13.0, 5.4), D1: p(7.5, 9.4), D3: p(3.6, 5.6), D4: p(2.0, 2.4), D5: p(9.6, 2.0) }, auto: false, ball: 'O2', text: T('2 kanatta sıkıştı; savunmacı yapışık, pas yolu yok.', '2 is trapped on the wing; the defender is tight and there is no lane.') },
  { o: { O1: p(11.2, 8.0) }, d: { D1: p(9.8, 8.6) }, auto: false, ball: 'O2', arrows: [cut('O1'), cut('D1')], text: T('1 yanına değil, çapraz yukarıya, 4–5 adım uzağa gelir ve elini gösterir.', '1 comes diagonally up, 4–5 steps away, not next to 2, and shows a hand.'), focus: { '1': T('Görüş açısına gel, yapışma.', 'Get in their line of sight, don\'t crowd.') } },
  { ball: 'O1', arrows: [pass('O2', 'O1')], text: T('2 pivot yapıp 1\'e verir. Top kurtuldu, hücum devam ediyor.', '2 pivots and passes to 1. The ball is safe and the offense goes on.') },
]);

// 58 Savunmacının vücut yönünü oku
build('58-vucut-yonu', { id: 'vucut-yonu', academy: 'rising', title: T('Savunmacının vücut yönünü oku', 'Read the defender\'s body'), category: 'temel', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Savunmacı bir tarafı kapatıyorsa açık taraf diğeridir: ayaklarına bak, o yöne git.', 'If the defender is shading one side, the other side is open: look at their feet and go that way.'),
  roles: { O3: R(['Topu al, savunmacının ayaklarına bak: ortayı kapatıyorsa dipten git.', 'Catch, look at the defender\'s feet: if they shade the middle, go baseline.']) },
}, [
  { o: { ...BASE, O3: p(2.2, 6.2) }, d: { D3: p(3.6, 6.4) }, ball: 'O3', text: T('3 kanatta topu aldı. Savunmacısı ortaya doğru dönük duruyor.', '3 caught on the wing. The defender is turned toward the middle.'), focus: { '3': T('Ayaklarına bak: ortayı kapatıyor.', 'Look at the feet: they are taking away the middle.') } },
  { o: { O3: p(3.6, 1.6) }, auto: false, d: { D3: p(3.2, 3.4) }, ball: 'O3', arrows: [dribble('O3'), cut('D3')], text: T('3 açık taraftan, dip çizgiden sürer; savunmacı geç kalır.', '3 drives the open side, the baseline; the defender is late.') },
  { o: { O3: p(6.0, 1.4) }, auto: false, ball: 'O3', arrows: [dribble('O3')], text: T('Savunmacının kapattığı yöne değil, açık bıraktığı yöne gitmek kolay sayı demek.', 'Going where the defender leaves room, not where they block, means an easy basket.') },
]);

// 59 Hızlı hücum yoksa organize ol
build('59-erken-organize', { id: 'erken-organize', academy: 'rising', title: T('Hızlı hücum yoksa organize ol', 'No fast break? Get organized'), category: 'hizli-hucum', court: 'full', difficulty: 2, defense: 'manual',
  summary: T('Savunma geri döndüyse zorlamayız: herkes yerine geçer, hücum düzenli başlar.', 'If the defense is back, we don\'t force it: everyone goes to their spot and the offense starts in order.'),
  roles: { O1: R(['Sayıca üstünlük yoksa dur, tepede bekle, herkesin yerine gitmesini izle.', 'No advantage? Pull up, wait at the top and watch everyone get to their spots.']) },
}, [
  { o: { O1: p(7.5, 15.0), O2: p(12.0, 13.0), O3: p(3.0, 13.0), O4: p(5.0, 19.0), O5: p(9.0, 20.0) }, d: { D1: p(7.5, 10.0), D2: p(11.0, 7.0), D3: p(4.0, 7.0), D4: p(5.4, 4.0), D5: p(9.0, 3.0) }, ball: 'O1', text: T('Top bizde ama beş savunmacı da geri dönmüş.', 'We have the ball but all five defenders are back.') },
  { o: { O1: p(7.5, 10.0), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.9, 1.6), O5: p(10.3, 2.4) }, d: { D1: p(7.5, 8.8), D2: p(11.6, 5.6), D3: p(3.6, 5.6), D4: p(2.0, 2.4), D5: p(9.6, 2.0) }, ball: 'O1', arrows: [dribble('O1'), cut('O2'), cut('O3'), cut('O4'), cut('O5')], text: T('1 tepede durur; herkes yerine geçer. Acele edip sıkışık şut atmayız.', '1 pulls up at the top; everyone goes to their spot. We don\'t rush into a contested shot.') },
  { ball: 'O2', arrows: [pass('O1', 'O2')], text: T('Hücum düzenli başlar: ilk pas kanada.', 'The offense starts in order: first pass to the wing.') },
]);

// 60 Takım arkadaşının hareketini tahmin et: kat ederken pas zamanlaması
build('60-pas-zamanlama', { id: 'pas-zamanlama', academy: 'rising', title: T('Pas zamanlaması: arkadaşın nereye gidecek?', 'Pass timing: where is your teammate going?'), category: 'temel', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Pası arkadaşının olduğu yere değil, gideceği yere ver: kat edenin önüne.', 'Pass to where your teammate is going, not where they are: in front of the cutter.'),
  roles: { O1: R(['Kat edenin hızını gör, topu bir adım önüne at.', 'See the cutter\'s speed, throw the ball a step ahead.']), O3: R(['Kat ederken elini göster, topu koşarken yakala.', 'Show your hand on the cut, catch on the move.']) },
}, [
  { o: OUT3, ball: 'O1', text: T('Top 1\'de. 3 kanattan kat etmeye hazırlanıyor.', 'The ball is with 1. 3 is about to cut from the wing.') },
  { o: { O3: p(4.6, 4.6) }, ball: 'O1', arrows: [cut('O3')], text: T('3 hızla potaya kat ediyor.', '3 cuts hard to the basket.'), focus: { '1': T('Nereye gidiyor? Önüne at.', 'Where are they going? Lead them.') } },
  { o: { O3: p(6.4, 2.8) }, ball: 'O3', arrows: [cut('O3'), pass('O1', 'O3', 2)], text: T('1 pası 3\'ün bir adım önüne atar; 3 koşarken yakalar ve potaya gider.', '1 throws a step ahead of 3; 3 catches on the move and goes to the basket.') },
]);
