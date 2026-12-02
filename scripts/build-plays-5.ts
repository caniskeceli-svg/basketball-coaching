/**
 * All-Star Akademi taktikleri (61–80). İki dilli; oyuncu görevleri ve savunmacı notları dahil.
 * Kullanım: npx vite-node scripts/build-plays-5.ts  (61–80 dosyalarının üzerine yazar)
 */
import { build, p, cut, dribble, pass, screen, T } from './playkit';

const R = (task: [string, string], extra: { follow?: [string, string]; move?: [string, string]; receive?: [string, string]; decide?: [string, string] } = {}) => ({
  task: T(...task),
  ...(extra.follow ? { follow: T(...extra.follow) } : {}),
  ...(extra.move ? { move: T(...extra.move) } : {}),
  ...(extra.receive ? { receive: T(...extra.receive) } : {}),
  ...(extra.decide ? { decide: T(...extra.decide) } : {}),
});
const OUT4 = { O1: p(7.5, 9.2), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(14.1, 1.6), O5: p(4.8, 2.6) };
const OUT5 = { O1: p(7.5, 9.4), O2: p(12.6, 7.4), O3: p(2.4, 7.4), O4: p(14.1, 1.6), O5: p(0.9, 1.6) };

// 61 4-out 1-in
build('61-4out-1in', { id: '4out-1in', academy: 'allstar', title: T('4-out 1-in', '4-out 1-in'), category: 'set', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Dört oyuncu dışarıda, bir pivot içeride: sürüş yolları açık, pivot hep bir seçenek.', 'Four players outside, one post inside: driving lanes stay open and the post is always an option.'),
  roles: {
    O5: R(['Topun tarafındaki blokta kal; sürüş gelirse öbür bloğa kay.', 'Stay on the ball-side block; on a drive, slide to the other block.'], { receive: ['Savunmacın arkadaysa ya da sürüşe yardıma çıkarsa.', 'When your defender is behind you or steps up to help on a drive.'] }),
    O1: R(['Tepeden sür ya da kanada pas; köşeler hazır.', 'Drive from the top or pass to a wing; the corners are ready.']),
    D5: R(['Pivotu tut ama sürüşe yardım hazır ol: ikisini birden yapamazsın, önceliği bil.', 'Guard the post but be ready to help on drives: you can\'t do both, know the priority.']),
  },
}, [
  { o: OUT4, ball: 'O1', text: T('4-out 1-in: 1 tepede, 2 ve 3 kanatlarda, 4 köşede, 5 sol blokta.', '4-out 1-in: 1 at the top, 2 and 3 on the wings, 4 in the corner, 5 on the left block.') },
  { ball: 'O3', arrows: [pass('O1', 'O3')], text: T('Top sol kanada gider; 5 topun tarafındaki blokta pas ister.', 'The ball goes to the left wing; 5 posts up on the ball-side block.'), focus: { '5': T('Top senin tarafında: sırtını potaya ver, iste.', 'The ball is on your side: back to the basket, ask for it.') } },
  { o: { O3: p(4.6, 3.6), O5: p(9.4, 2.2) }, auto: false, d: { D3: p(4.4, 4.6), D5: p(6.0, 2.8), D1: p(6.8, 7.6), D2: p(11.0, 5.4), D4: p(12.6, 2.4) }, ball: 'O3', arrows: [dribble('O3'), cut('O5')], text: T('3 içeri sürer; 5\'in savunmacısı yardıma döner, 5 öbür bloğa kayar.', '3 drives inside; 5\'s defender turns to help and 5 slides to the other block.'), focus: { D5: T('Yardım ettin: 5 arkanda boş kaldı.', 'You helped: 5 is open behind you.') } },
  { ball: 'O5', arrows: [pass('O3', 'O5')], text: T('3 boş kalan 5\'e verir. Dört dış oyuncu yardımı uzakta tuttu.', '3 finds 5, left open. The four outside players kept the help far away.') },
]);

// 62 5-out
build('62-5out', { id: '5out', academy: 'allstar', title: T('5-out: herkes dışarıda', '5-out: everyone outside'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Beş oyuncu dışarıda, boyalı alan bomboş: savunmacı önüne geçerse arkasından kat et.', 'Five players outside and an empty paint: if a defender overplays, cut behind them.'),
  roles: {
    O2: R(['Savunmacın pas yolunu kapatırsa arka kapı kat et, sonra boş köşeye çık.', 'If your defender denies, go backdoor, then fill an empty corner.']),
    O1: R(['Kat eden arkadaşı gör: boş boyalıya yerden pas.', 'See the cutter: a bounce pass into the empty paint.']),
    D2: R(['Boyalı boş olduğu için yardım az: önce arkanı koru.', 'With an empty paint there is little help: protect behind you first.']),
  },
}, [
  { o: OUT5, ball: 'O1', text: T('5-out: beş oyuncu da üç sayı çizgisinin dışında; boyalı alan boş.', '5-out: all five players outside the arc; the paint is empty.') },
  { d: { D2: p(11.0, 7.8) }, ball: 'O1', text: T('2\'nin savunmacısı pas yolunu kapatmak için öne çıkar.', '2\'s defender jumps into the passing lane.'), focus: { '2': T('Önüne geçti: arkası boş.', 'They jumped in front: behind is open.') } },
  { o: { O2: p(8.6, 2.6) }, auto: false, ball: 'O2', arrows: [cut('O2'), pass('O1', 'O2', 2)], text: T('2 arkasından boş boyalıya kat eder, 1 yerden pas verir.', '2 cuts behind into the empty paint and 1 throws a bounce pass.') },
  { o: { O5: p(2.0, 6.6), O3: p(7.5, 9.2), O1: p(12.0, 7.8) }, ball: 'O2', arrows: [cut('O5'), cut('O3'), cut('O1')], text: T('Diğerleri bir yer kayar: boşluklar yeniden dolar, 2 sayıya gider.', 'The others slide one spot: the gaps fill again while 2 goes to score.') },
]);

// 63 Skip pass
build('63-skip-pass', { id: 'skip-pass', academy: 'allstar', title: T('Skip pas: savunmanın üstünden', 'The skip pass: over the defense'), category: 'temel', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Savunma topun tarafına yığılınca bir oyuncuyu atlayıp ters köşeye uzun pas.', 'When the defense crowds the ball side, skip a player with a long pass to the far corner.'),
  roles: {
    O2: R(['Savunma kaydıysa ters köşeye skip pas: hava pası, savunmacıların üstünden.', 'If the defense has shifted, skip it to the far corner: an air pass over the defenders.'], { decide: ['Köşedekinin savunmacısı yardımdaysa.', 'When the corner player\'s defender is in help.'] }),
    O5: R(['Ters köşede ellerin hazır bekle.', 'Wait ready in the far corner.']),
    D5: R(['Yardımdan dönerken köşeye uzun yol var: erken dön.', 'Recovering from help, the corner is far: start back early.']),
  },
}, [
  { o: { O1: p(7.5, 9.2), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(10.3, 2.4), O5: p(0.9, 1.6) }, ball: 'O1', text: T('Top tepede; 5 sol köşede.', 'The ball is at the top; 5 is in the left corner.') },
  { o: { O2: p(13.6, 4.6) }, auto: false, d: { D1: p(9.4, 7.4), D2: p(12.6, 5.4), D3: p(6.0, 5.8), D4: p(10.4, 3.4), D5: p(4.2, 2.6) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O2')], text: T('Top sağa gider; bütün savunma sağa kayar, 5\'in savunmacısı boyalıda.', 'The ball goes right; the whole defense shifts and 5\'s defender is in the paint.'), focus: { D5: T('Yardımdasın ama köşe çok uzak.', 'You are in help, but the corner is far away.') } },
  { ball: 'O5', arrows: [pass('O2', 'O5')], text: T('2 bir oyuncuyu atlayıp sol köşeye uzun pas atar.', '2 skips a player with a long pass to the left corner.'), focus: { '5': T('Hazır yakala, savunmacın koşarak geliyor.', 'Catch ready; your defender is sprinting over.') } },
  { d: { D5: p(2.0, 2.4) }, auto: false, ball: 'O5', arrows: [cut('D5')], text: T('Savunmacı uzaktan koşarak gelir; 5 ya şut atar ya da yanından sürer.', 'The defender sprints from far away; 5 shoots or drives past.') },
]);

// 64 High-low
build('64-high-low', { id: 'high-low', academy: 'allstar', title: T('High-low: dirsekten pivota', 'High-low: from the elbow to the post'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Yukarıdaki uzun topu alır, aşağıdaki uzun savunmacısını arkasına alıp kilitler: yukarıdan aşağı pas.', 'The high big catches, the low big seals the defender behind: a pass from high to low.'),
  roles: {
    O4: R(['Dirseğe çık, topu al, aşağıdaki 5\'e bak.', 'Flash to the elbow, catch, look low to 5.']),
    O5: R(['Savunmacını sırtınla kilitle, eli yukarıda hedef göster.', 'Seal your defender with your back and show a high target.'], { receive: ['Savunmacın üstte kalınca.', 'When your defender is stuck on the high side.'] }),
  },
}, [
  { o: { O1: p(7.5, 9.2), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(10.3, 2.4), O5: p(4.8, 2.6) }, ball: 'O1', text: T('İki uzun bloklarda; top tepede.', 'Both bigs on the blocks; the ball is at the top.') },
  { o: { O4: p(9.6, 6.2) }, ball: 'O4', arrows: [cut('O4'), pass('O1', 'O4', 2)], text: T('4 sağ dirseğe çıkar ve topu alır.', '4 flashes to the right elbow and catches.') },
  { o: { O5: p(6.2, 2.2) }, auto: false, d: { D5: p(6.4, 3.4) }, ball: 'O4', arrows: [cut('O5'), cut('D5')], text: T('5 savunmacısını sırtıyla üst tarafta kilitler, potaya yakın el ister.', '5 seals the defender on the high side and asks for it near the rim.'), focus: { '5': T('Kilitle, eli yukarıda göster.', 'Seal and show a high hand.') } },
  { ball: 'O5', arrows: [pass('O4', 'O5')], text: T('4 yukarıdan aşağıya, savunmacının ulaşamayacağı tarafa pas verir.', '4 passes high to low, to the side the defender can\'t reach.') },
]);

// 65 Pick and pop
build('65-pick-pop', { id: 'pick-pop', academy: 'allstar', title: T('Pick and pop', 'Pick and pop'), category: 'set', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Perdeci potaya dönmek yerine dışarı açılır; savunmacısı geride kaldıysa boş şut.', 'The screener pops out instead of rolling; if their defender sagged, it\'s an open shot.'),
  roles: {
    O4: R(['Perdeyi kur, savunmacın topa çıkarsa dirsek dışına açıl.', 'Set the screen; if your defender steps up to the ball, pop outside the elbow.'], { receive: ['Açıldığında, ayakların hazır.', 'When you pop, feet ready.'] }),
    O1: R(['Perdeyi kullan, iki savunmacı sana gelirse açılan 4\'e ver.', 'Use the screen; if both defenders come to you, hit 4 on the pop.']),
    D4: R(['Topa çıkarsan perdecin açılır: geri dönüşün uzun.', 'If you step up to the ball, the screener pops: your recovery is long.']),
  },
}, [
  { o: { O1: p(7.5, 9.6), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(9.4, 5.4), O5: p(4.8, 2.6) }, ball: 'O1', text: T('Top tepede; 4 dirsek altında.', 'The ball is at the top; 4 is below the elbow.') },
  { o: { O4: p(8.4, 8.8) }, auto: false, d: { D1: p(7.4, 8.6), D4: p(9.0, 7.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D5: p(5.4, 3.2) }, ball: 'O1', arrows: [screen('O4')], text: T('4 gelip 1\'in savunmacısına perde kurar.', '4 comes up and screens 1\'s defender.') },
  { o: { O1: p(5.0, 7.2), O4: p(10.2, 8.4) }, auto: false, d: { D1: p(7.6, 8.4), D4: p(5.8, 6.6), D2: p(11.4, 5.8), D3: p(3.2, 5.6), D5: p(5.4, 3.4) }, ball: 'O1', arrows: [dribble('O1'), cut('O4')], text: T('1 sola sürer; 4\'ün savunmacısı topa çıkar, 4 dışarı açılır.', '1 drives left; 4\'s defender steps up to the ball and 4 pops out.'), focus: { '4': T('Açıl, ayakların hazır.', 'Pop out, feet ready.') } },
  { ball: 'O4', arrows: [pass('O1', 'O4')], text: T('1 açılan 4\'e verir: boş şut.', '1 hits 4 on the pop: open shot.') },
]);

// 66 Slip screen
build('66-slip', { id: 'slip', academy: 'allstar', title: T('Slip: perdeyi kurmadan kaç', 'The slip: leave before the screen'), category: 'set', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Savunmacılar perdeyi erken konuşup sıkıştırmaya gelirse perdeci perdeyi kurmadan potaya kaçar.', 'If the defenders call the screen early and jump the ball, the screener slips to the basket without setting it.'),
  roles: {
    O5: R(['İki savunmacı topa döndüyse perdeyi kurma, hemen potaya kaç.', 'If both defenders turn to the ball, don\'t set it: slip straight to the basket.'], { decide: ['Kendi savunmacın perdeden önce topa çıkınca.', 'When your defender jumps to the ball before the screen.'] }),
    D5: R(['Topa erken çıkarsan perdeci arkana kaçabilir.', 'If you jump to the ball early, the screener can slip behind you.']),
  },
}, [
  { o: { O1: p(7.5, 9.6), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(14.1, 1.6), O5: p(9.2, 5.0) }, d: { D1: p(7.5, 8.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6), D5: p(8.6, 4.2) }, ball: 'O1', text: T('Top tepede; 5 perdeye geliyor.', 'The ball is at the top; 5 is coming to screen.') },
  { o: { O5: p(8.2, 7.8) }, d: { D5: p(7.0, 8.6), D1: p(7.6, 8.4), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6) }, ball: 'O1', arrows: [cut('O5'), cut('D5')], text: T('5 perdeye yaklaşırken iki savunmacı da topa döner ve 1\'i sıkıştırmaya hazırlanır.', 'As 5 approaches, both defenders turn to the ball to trap 1.'), focus: { '5': T('İkisi de topa baktı: kaç!', 'Both are looking at the ball: slip!') } },
  { o: { O5: p(7.8, 3.2) }, d: { D5: p(7.2, 7.6), D1: p(7.8, 8.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6) }, ball: 'O5', arrows: [cut('O5'), pass('O1', 'O5', 2)], text: T('5 perdeyi kurmadan potaya kaçar; 1 havadan pas verir.', '5 slips to the basket without screening; 1 lofts the pass over.') },
]);

// 67 Down screen
build('67-down-screen', { id: 'down-screen', academy: 'allstar', title: T('Aşağı perde (down screen)', 'The down screen'), category: 'set', court: 'half', difficulty: 2, defense: 'auto',
  summary: T('Yukarıdaki oyuncu aşağı inip kanattaki arkadaşının savunmacısına perde kurar; arkadaş yukarı çıkar.', 'A player from up top goes down to screen the wing\'s defender; the wing comes up.'),
  roles: {
    O3: R(['Perdeyi bekle, savunmacını perdeye götür, kanada yukarı çık.', 'Wait for the screen, walk your defender into it, come up to the wing.']),
    O1: R(['Aşağı in, 3\'ün savunmacısına perde kur, sonra boşluğa açıl.', 'Go down, screen 3\'s defender, then pop into space.']),
  },
}, [
  { o: { O1: p(5.6, 8.6), O2: p(12.9, 6.4), O3: p(2.6, 3.0), O4: p(9.6, 9.4), O5: p(10.3, 2.4) }, ball: 'O4', text: T('Top sağ tepede 4\'te. 3 sol blok yanında, 1 sol tepede.', 'The ball is with 4 at the right slot. 3 is near the left block, 1 at the left slot.') },
  { o: { O1: p(3.4, 4.6) }, ball: 'O4', arrows: [screen('O1')], text: T('1 aşağı inip 3\'ün savunmacısına perde kurar.', '1 goes down and screens 3\'s defender.'), focus: { '1': T('Aşağı in, dur.', 'Go down and stop.') } },
  { o: { O3: p(2.4, 7.0), O1: p(4.8, 3.0) }, ball: 'O3', arrows: [cut('O3'), cut('O1'), pass('O4', 'O3', 2)], text: T('3 perdeden yukarı kanada çıkar ve topu alır; 1 boyalıya döner.', '3 comes up off the screen to the wing and catches; 1 turns to the paint.') },
]);

// 68 Back screen
build('68-back-screen', { id: 'back-screen', academy: 'allstar', title: T('Arka perde (back screen)', 'The back screen'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Perdeci arkadaşının savunmacısının arkasına, pota tarafına perde kurar; arkadaş potaya kat eder.', 'The screener sets it behind the defender, on the basket side; the teammate cuts to the basket.'),
  roles: {
    O5: R(['Dirsekten 1\'in savunmacısının arkasına perde kur: savunmacı perdeyi göremez.', 'From the elbow, screen behind 1\'s defender: they can\'t see it coming.']),
    O1: R(['Pas ver, perdenin yanından potaya kat et.', 'Pass, then cut off the screen to the basket.']),
    D1: R(['Arkandan perde gelir: arkadaşın "arka perde!" diye bağırmalı.', 'The screen comes from behind: a teammate must shout "back screen!".']),
  },
}, [
  { o: { O1: p(7.5, 9.4), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.9, 1.6), O5: p(9.4, 5.6) }, ball: 'O1', text: T('Top tepede 1\'de; 5 dirsekte.', 'The ball is with 1 at the top; 5 is at the elbow.') },
  { o: { O5: p(8.6, 7.8) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O5')], text: T('1 kanada pas verir; 5 1\'in savunmacısının arkasına perde kurar.', '1 passes to the wing; 5 screens behind 1\'s defender.') },
  { o: { O1: p(7.4, 3.0) }, ball: 'O1', arrows: [cut('O1'), pass('O2', 'O1', 2)], text: T('1 perdenin yanından potaya kat eder, 2 havadan verir.', '1 cuts off the screen to the basket and 2 lofts it in.'), focus: { '1': T('Perdeye omuz omuza, potaya!', 'Shoulder to shoulder past the screen, to the basket!') } },
]);

// 69 Flare screen
build('69-flare', { id: 'flare', academy: 'allstar', title: T('Flare perde: dışarı aç', 'The flare screen'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Toptan uzaklaşan şutçu için perde: şutçu potadan uzağa, köşeye doğru açılır.', 'A screen for a shooter moving away from the ball: the shooter fades away from the basket toward the wing.'),
  roles: { O3: R(['Perdenin yanından dışarı, kanada fade et; ayakların hazır.', 'Fade off the screen to the wing with your feet ready.']), O4: R(['3\'ün savunmacısının iç tarafına perde kur.', 'Set the screen on the inside of 3\'s defender.']) },
}, [
  { o: { O1: p(7.5, 9.2), O2: p(12.9, 6.4), O3: p(5.4, 8.4), O4: p(4.6, 5.6), O5: p(10.3, 2.4) }, ball: 'O1', text: T('Top tepede; 3 sol tepede, 4 sol dirsekte.', 'The ball is at the top; 3 at the left slot, 4 at the left elbow.') },
  { o: { O4: p(4.8, 7.4) }, ball: 'O2', arrows: [pass('O1', 'O2'), screen('O4')], text: T('Top sağa gider; 4, 3\'ün savunmacısının iç tarafına perde kurar.', 'The ball goes right; 4 screens the inside of 3\'s defender.') },
  { o: { O3: p(1.6, 7.0) }, ball: 'O1', arrows: [cut('O3'), pass('O2', 'O1', 2)], text: T('3 perdenin yanından dışarı fade eder; top tepeye döner.', '3 fades off the screen to the wing; the ball comes back to the top.') },
  { ball: 'O3', arrows: [pass('O1', 'O3')], text: T('1 açılan 3\'e verir: savunmacı perdenin arkasında kaldı.', '1 hits 3 on the fade: the defender is stuck behind the screen.') },
]);

// 70 Screen the screener
build('70-screen-screener', { id: 'screen-screener', academy: 'allstar', title: T('Perdeciye perde', 'Screen the screener'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Perde kuran oyuncu, işini bitirince kendisi de bir perdeden çıkar: savunma iki kez karar vermek zorunda.', 'The screener, after screening, comes off a screen too: the defense has to decide twice.'),
  roles: { O4: R(['Önce 3 için perde kur, sonra 5\'in perdesinden tepeye çık.', 'Screen for 3 first, then come off 5\'s screen to the top.']), O5: R(['4 perdeyi bitirince ona perde kur.', 'When 4 finishes the screen, screen for 4.']) },
}, [
  { o: { O1: p(12.9, 6.4), O2: p(14.1, 1.6), O3: p(2.6, 3.0), O4: p(4.6, 6.2), O5: p(7.6, 6.0) }, ball: 'O1', text: T('Top sağ kanatta 1\'de. 3 sol blok yanında, 4 sol dirsekte, 5 ortada.', 'The ball is with 1 on the right wing. 3 near the left block, 4 at the left elbow, 5 in the middle.') },
  { o: { O4: p(3.6, 3.8), O3: p(5.6, 5.6) }, ball: 'O1', arrows: [screen('O4'), cut('O3', 2)], text: T('4 aşağı inip 3\'e perde kurar; 3 boyalının üstüne kat eder.', '4 goes down to screen for 3; 3 cuts across the top of the paint.') },
  { o: { O5: p(4.2, 5.4) }, auto: false, d: { D1: p(11.8, 6.0), D2: p(13.0, 2.4), D3: p(5.4, 4.6), D4: p(3.8, 4.6), D5: p(4.8, 6.2) }, ball: 'O1', arrows: [screen('O5')], text: T('Şimdi 5, perdeyi bitiren 4\'ün savunmacısına perde kurar.', 'Now 5 screens the defender of 4, who just finished screening.'), focus: { '5': T('Perdeciye perde!', 'Screen the screener!') } },
  { o: { O4: p(6.4, 9.2) }, ball: 'O4', arrows: [cut('O4'), pass('O1', 'O4', 2)], text: T('4 tepeye çıkar ve topu alır; savunmacısı iki perdeye takıldı.', '4 comes to the top and catches; the defender got caught by two screens.') },
]);

// 71 Double screen
build('71-double-screen', { id: 'double-screen', academy: 'allstar', title: T('Çift perde', 'The double screen'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('İki oyuncu yan yana perde kurar; şutçu duvarın etrafından dolaşıp kanatta boş kalır.', 'Two players screen side by side; the shooter runs around the wall and gets open on the wing.'),
  roles: { O2: R(['İki perdenin etrafından sıkı dolaş, kanatta ayaklar hazır.', 'Run tight around both screens; feet ready on the wing.']), O4: R(['5 ile omuz omuza dur: aranızdan kimse geçemesin.', 'Stand shoulder to shoulder with 5: nobody gets through.']) },
}, [
  { o: { O1: p(7.5, 9.4), O2: p(8.6, 2.0), O3: p(2.1, 6.4), O4: p(11.0, 3.6), O5: p(11.6, 4.4) }, ball: 'O1', text: T('2 pota altında; 4 ve 5 sağ blok üstünde yan yana.', '2 is under the basket; 4 and 5 stand side by side above the right block.') },
  { o: { O2: p(12.8, 6.6) }, auto: false, d: { D1: p(7.5, 8.4), D2: p(10.4, 4.6), D3: p(3.4, 5.6), D4: p(10.2, 3.0), D5: p(12.2, 3.6) }, ball: 'O2', arrows: [cut('O2', 1, [p(10.4, 2.8)]), pass('O1', 'O2', 2)], text: T('2 iki perdenin etrafından dolaşıp kanada çıkar ve topu alır.', '2 runs around both screens to the wing and catches.'), focus: { '2': T('Duvara sürtünerek geç.', 'Brush right past the wall.') } },
  { o: { O5: p(10.0, 2.6) }, auto: false, d: { D1: p(7.5, 8.4), D2: p(11.8, 5.6), D3: p(3.4, 5.6), D4: p(11.6, 3.0), D5: p(10.8, 2.4) }, ball: 'O2', arrows: [cut('O5')], text: T('Savunmacı iki perdeye takıldı; 5 de potaya dönerek ikinci seçenek olur.', 'The defender got caught on both screens; 5 rolls to the basket as the second option.') },
]);

// 72 Hedge
build('72-hedge', { id: 'hedge', academy: 'allstar', team: 'defense', title: T('Pick and roll savunması: hedge', 'Defending the pick and roll: hedge'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Perdecinin savunmacısı kısa süre topun önüne çıkar, arkadaşı yetişince hızla kendi adamına döner.', 'The screener\'s defender briefly jumps in front of the ball, then sprints back to their player once the teammate recovers.'),
  roles: { D5: R(['Topun önüne bir iki adım çık, top süreni yana it, sonra 5\'e dön.', 'Jump one or two steps in front of the ball, push the dribbler wide, then recover to 5.']), D1: R(['Perdenin üstünden geç ve topu yeniden al.', 'Fight over the screen and pick the ball back up.']) },
}, [
  { o: { O1: p(7.5, 9.6), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(14.1, 1.6), O5: p(8.6, 8.6) }, d: { D1: p(7.5, 8.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6), D5: p(8.8, 7.4) }, ball: 'O1', text: T('5, 1\'in savunmacısına perde kurdu.', '5 has set a screen on 1\'s defender.') },
  { o: { O1: p(10.4, 8.4) }, d: { D5: p(10.0, 7.6), D1: p(9.2, 9.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6) }, ball: 'O1', arrows: [dribble('O1'), cut('D5'), cut('D1')], text: T('1 sağa sürer; 5\'in savunmacısı önüne çıkıp onu yana iter (hedge).', '1 drives right; 5\'s defender jumps in front and pushes them wide (hedge).'), focus: { D5: T('Çık, it, ama uzun kalma.', 'Jump out, push, but don\'t stay long.') } },
  { o: { O5: p(8.2, 4.2) }, d: { D5: p(8.6, 5.0), D1: p(10.0, 7.6), D2: p(11.6, 5.6), D3: p(3.6, 5.4), D4: p(12.8, 2.6) }, ball: 'O1', arrows: [cut('O5'), cut('D5'), cut('D1')], text: T('1\'in savunmacısı yetişince 5\'in savunmacısı hızla potaya dönen 5\'e döner.', 'Once 1\'s defender catches up, 5\'s defender sprints back to 5 on the roll.') },
]);

// 73 Drop coverage
build('73-drop', { id: 'drop', academy: 'allstar', team: 'defense', title: T('Pick and roll savunması: drop', 'Defending the pick and roll: drop'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Perdecinin savunmacısı geride, potanın önünde kalır; hem sürüşü hem dönen perdeciyi önünde tutar.', 'The screener\'s defender sits back in front of the basket, keeping both the drive and the roller in front.'),
  roles: { D5: R(['Geride kal: sürüşü ve dönen 5\'i önünde tut.', 'Stay back: keep the drive and the rolling 5 in front of you.'], { decide: ['Top süren orta mesafeden şut atabilir: buna razısın.', 'The dribbler may get a mid-range shot: you accept that.'] }), D1: R(['Perdenin üstünden geç, top süreni arkadan takip et.', 'Go over the screen and chase the dribbler from behind.']) },
}, [
  { o: { O1: p(7.5, 9.6), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(14.1, 1.6), O5: p(8.6, 8.6) }, d: { D1: p(7.5, 8.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6), D5: p(8.4, 6.0) }, ball: 'O1', text: T('5 perde kurdu; 5\'in savunmacısı geride, serbest atış hizasında.', '5 set the screen; 5\'s defender sits back near the free-throw line.') },
  { o: { O1: p(9.8, 6.8), O5: p(8.2, 4.4) }, d: { D5: p(8.6, 4.8), D1: p(9.4, 8.0), D2: p(11.6, 5.6), D3: p(3.6, 5.4), D4: p(12.8, 2.6) }, ball: 'O1', arrows: [dribble('O1'), cut('O5'), cut('D5'), cut('D1')], text: T('1 sürer, 5 döner; 5\'in savunmacısı ikisini de önünde tutarak geri çekilir.', '1 drives and 5 rolls; 5\'s defender backs up keeping both in front.'), focus: { D5: T('İkisi de önünde: geri çekil.', 'Both in front: drop back.') } },
  { d: { D1: p(10.0, 6.2) }, ball: 'O1', text: T('1\'in savunmacısı arkadan yetişir. Drop orta mesafe şutuna izin verir ama potayı korur.', '1\'s defender catches up from behind. Drop allows a mid-range shot but protects the rim.') },
]);

// 74 Switch and mismatch
build('74-switch', { id: 'switch', academy: 'allstar', team: 'defense', title: T('Değiş ve eşleşmeyi kapat', 'Switch and cover the mismatch'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Perdede adam değiştirilir; uzun oyuncu küçük savunmacının önüne girerse yardım tarafı ona yardım eder.', 'The defenders switch on the screen; if the big posts up the small defender, the help side helps.'),
  roles: { D1: R(['"Değiş!" de ve perdeciyi al; pivotun önüne geç.', 'Call "Switch!" and take the screener; get in front of the post.']), D3: R(['Küçük oyuncu uzunu tutuyor: pivota yardıma kay.', 'A small player is guarding a big: sink to help on the post.']) },
}, [
  { o: { O1: p(7.5, 9.6), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(14.1, 1.6), O5: p(8.6, 8.6) }, d: { D1: p(7.5, 8.6), D2: p(11.6, 5.6), D3: p(3.4, 5.6), D4: p(12.8, 2.6), D5: p(8.6, 7.4) }, ball: 'O1', text: T('Perde geliyor; savunmacılar değişmeye karar verdi.', 'The screen is coming; the defenders have decided to switch.') },
  { o: { O1: p(10.6, 8.0), O5: p(8.4, 4.6) }, d: { D5: p(10.0, 7.4), D1: p(8.4, 5.6), D2: p(11.6, 5.6), D3: p(3.6, 5.4), D4: p(12.8, 2.6) }, ball: 'O1', arrows: [dribble('O1'), cut('O5'), cut('D5'), cut('D1')], text: T('"Değiş!" Uzun savunmacı topu alır; küçük savunmacı dönen uzunu.', '"Switch!" The big defender takes the ball; the small one takes the rolling big.'), focus: { D1: T('Önüne geç, pas yolunu kapat.', 'Get in front, deny the pass.') } },
  { o: { O5: p(8.6, 2.8) }, d: { D1: p(8.4, 3.6), D3: p(6.2, 3.6), D2: p(11.6, 5.6), D4: p(12.8, 2.6), D5: p(10.0, 7.4) }, ball: 'O1', arrows: [cut('O5'), cut('D1'), cut('D3')], text: T('Uzun içeride küçüğü sırtına alıyor; yardım tarafından 3\'ün savunmacısı da yardıma kayar.', 'The big posts up the small defender; 3\'s defender sinks from the help side to help.') },
]);

// 75 Defensive rotation after skip
build('75-rotasyon', { id: 'rotasyon', academy: 'allstar', team: 'defense', title: T('Skip pasa karşı rotasyon', 'Rotating on a skip pass'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Top ters tarafa uçarken en yakın savunmacı köşeye koşar, diğerleri bir yer kayar.', 'As the ball flies to the far side, the nearest defender runs to the corner and the others rotate one spot.'),
  roles: { D5: R(['Köşeye en yakın sensin: koş, kısa adımlarla yaklaş.', 'You are nearest the corner: sprint, close out with short steps.']), D3: R(['5\'in adamını sen al: boyalıya kay.', 'Take 5\'s player: sink to the paint.']) },
}, [
  { o: { O1: p(7.5, 9.2), O2: p(13.6, 4.6), O3: p(2.1, 6.4), O4: p(10.3, 2.4), O5: p(0.9, 1.6) }, d: { D1: p(9.4, 7.4), D2: p(12.6, 5.4), D3: p(6.0, 5.8), D4: p(10.4, 3.4), D5: p(4.2, 2.6) }, ball: 'O2', text: T('Top sağda; savunma sağa kaydı. 5 sol köşede.', 'The ball is on the right and the defense has shifted. 5 is in the left corner.') },
  { ball: 'O5', d: { D5: p(2.2, 2.4), D3: p(4.4, 4.6), D1: p(7.2, 7.0), D2: p(12.0, 5.6), D4: p(9.6, 3.0) }, arrows: [pass('O2', 'O5'), cut('D5'), cut('D3'), cut('D1')], text: T('Skip pas! 5\'in savunmacısı köşeye koşar, 3\'ün savunmacısı aşağı, 1\'in savunmacısı ortaya kayar.', 'Skip pass! 5\'s defender sprints to the corner, 3\'s defender drops, 1\'s defender slides to the middle.'), focus: { D5: T('Koş, son adımlar kısa!', 'Sprint, short last steps!') } },
  { ball: 'O3', d: { D3: p(3.2, 5.8), D5: p(1.8, 2.4), D1: p(7.2, 7.4), D2: p(11.8, 5.6), D4: p(9.0, 3.2) }, arrows: [pass('O5', 'O3'), cut('D3')], text: T('Top 3\'e gelince 3\'ün savunmacısı yaklaşır. Rotasyon: herkes bir yer, kimse boş değil.', 'When the ball goes to 3, 3\'s defender closes out. Rotation: everyone one spot, nobody open.') },
]);

// 76 2-3 zone
build('76-zon-23', { id: 'zon-23', academy: 'allstar', team: 'defense', title: T('2-3 alan savunmasının mantığı', 'How a 2-3 zone works'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('İki oyuncu önde, üçü arkada; herkes bir bölgeyi korur ve top hareket ettikçe bölge kayar.', 'Two in front, three in back; each defender guards an area that shifts as the ball moves.'),
  roles: { D1: R(['Önde sol bölge: topa çık, tepeyi kapat.', 'Front left area: pressure the ball, cover the top.']), D5: R(['Ortada arkada: boyalıyı ve pivotu koru.', 'Back middle: protect the paint and the post.']), D4: R(['Arkada sağ: köşe ve blok senin.', 'Back right: the corner and the block are yours.']) },
}, [
  { o: { O1: p(7.5, 9.4), O2: p(12.6, 7.0), O3: p(2.4, 7.0), O4: p(14.1, 1.6), O5: p(7.5, 5.6) }, d: { D1: p(6.2, 7.6), D2: p(8.8, 7.6), D3: p(3.4, 3.4), D4: p(11.6, 3.4), D5: p(7.5, 2.8) }, ball: 'O1', text: T('2-3 alan: iki savunmacı önde, üçü arkada. Herkes bir bölgeyi korur.', '2-3 zone: two defenders in front, three in back. Each guards an area.') },
  { ball: 'O2', d: { D2: p(11.4, 6.6), D1: p(8.2, 7.4), D4: p(12.8, 3.4), D5: p(8.6, 4.0), D3: p(5.2, 3.0) }, arrows: [pass('O1', 'O2'), cut('D2'), cut('D1'), cut('D4'), cut('D5'), cut('D3')], text: T('Top kanada gidince bütün alan o tarafa kayar.', 'When the ball goes to the wing, the whole zone shifts that way.'), focus: { D4: T('Köşe ve bloğa hazır ol.', 'Be ready for the corner and the block.') } },
  { ball: 'O4', d: { D4: p(13.2, 2.4), D5: p(9.6, 2.6), D2: p(11.6, 5.4), D1: p(8.6, 6.8), D3: p(6.0, 3.6) }, arrows: [pass('O2', 'O4'), cut('D4'), cut('D5'), cut('D2'), cut('D1'), cut('D3')], text: T('Köşeye pas: arkadaki köşeye çıkar, orta bloğa kayar. Bazı yaş liglerinde alan savunması yasaktır.', 'Pass to the corner: the back defender steps out and the middle slides to the block. Some youth leagues don\'t allow zone defense.') },
]);

// 77 3-2 zone
build('77-zon-32', { id: 'zon-32', academy: 'allstar', team: 'defense', title: T('3-2 alan savunmasının mantığı', 'How a 3-2 zone works'), category: 'savunma', court: 'half', difficulty: 3, defense: 'manual',
  summary: T('Üç oyuncu önde, ikisi arkada: dış şutları zorlar, köşeler ve dirsek arası zayıftır.', 'Three in front, two in back: it bothers outside shots, but the corners and the gap below the elbow are weak.'),
  roles: { D1: R(['Önde orta: topa baskı, ortayı kapat.', 'Front middle: pressure the ball, close the middle.']), D4: R(['Arkada sol: köşeye ve bloğa sen çıkarsın.', 'Back left: you cover the corner and the block.']) },
}, [
  { o: { O1: p(7.5, 9.6), O2: p(12.6, 7.0), O3: p(2.4, 7.0), O4: p(0.9, 1.6), O5: p(7.5, 5.4) }, d: { D1: p(7.5, 8.4), D2: p(11.2, 6.6), D3: p(3.8, 6.6), D4: p(4.4, 2.6), D5: p(10.6, 2.6) }, ball: 'O1', text: T('3-2 alan: üç önde, iki arkada. Dış şutlara baskı yapar.', '3-2 zone: three in front, two in back. It pressures outside shots.') },
  { ball: 'O3', d: { D3: p(3.4, 6.4), D1: p(5.8, 7.6), D2: p(9.0, 7.0), D4: p(3.0, 3.0), D5: p(7.6, 3.0) }, arrows: [pass('O1', 'O3'), cut('D3'), cut('D1'), cut('D2'), cut('D4'), cut('D5')], text: T('Top sol kanatta; alan sola kayar.', 'The ball is on the left wing; the zone shifts left.') },
  { ball: 'O4', d: { D4: p(1.8, 2.4), D5: p(4.8, 2.8), D3: p(3.0, 5.4), D1: p(6.0, 6.8), D2: p(8.6, 6.2) }, arrows: [pass('O3', 'O4'), cut('D4'), cut('D5'), cut('D3'), cut('D1'), cut('D2')], text: T('Köşeye pas: arkadaki köşeye koşar, öbür arka oyuncu bloğa kayar. Ortadaki 5 boşalabilir: zayıf nokta.', 'Pass to the corner: the back defender runs out and the other slides to the block. 5 in the middle may come open: the weak spot.') },
]);

// 78 İkinci dalga: drag perde
build('78-ikinci-dalga', { id: 'ikinci-dalga', academy: 'allstar', title: T('İkinci dalga: geçişte perde', 'Secondary break: a drag screen'), category: 'hizli-hucum', court: 'full', difficulty: 3, defense: 'manual',
  summary: T('Hızlı hücum bitmeden geriden gelen uzun top sürene perde kurar: savunma yerleşmeden pick and roll.', 'Before the break ends, the trailing big screens for the dribbler: a pick and roll before the defense is set.'),
  roles: { O4: R(['Geriden gelirken tepede 1\'e perde kur.', 'As you trail, screen for 1 at the top.']), O1: R(['Perdeyi hemen kullan; savunma geri dönüşte karışık.', 'Use the screen right away; the defense is still sorting itself out.']) },
}, [
  { o: { O1: p(7.0, 15.0), O2: p(12.6, 10.0), O3: p(2.4, 10.0), O4: p(8.0, 20.0), O5: p(5.0, 22.0) }, d: { D1: p(7.2, 12.0), D2: p(11.4, 8.0), D3: p(3.6, 8.0), D4: p(6.4, 5.0), D5: p(8.8, 3.6) }, ball: 'O1', text: T('Hızlı hücum: kanatlar önde, 4 geriden geliyor.', 'Fast break: the wings are ahead and 4 is trailing.') },
  { o: { O1: p(6.6, 10.8), O4: p(7.6, 11.6) }, d: { D1: p(6.8, 9.8), D4: p(7.2, 7.6), D2: p(11.4, 7.0), D3: p(3.6, 7.0), D5: p(8.6, 3.4) }, ball: 'O1', arrows: [dribble('O1'), cut('O4')], text: T('1 tepeye gelir; 4 geriden koşup 1\'in savunmacısına perde kurar.', '1 reaches the top; 4 trails and screens 1\'s defender.'), focus: { '4': T('Koşarken perde kur: drag perde.', 'Screen on the run: a drag screen.') } },
  { o: { O1: p(4.4, 7.4), O4: p(7.8, 4.6) }, d: { D1: p(6.4, 9.6), D4: p(5.4, 6.8), D2: p(11.4, 7.0), D3: p(3.6, 6.6), D5: p(8.6, 3.4) }, ball: 'O1', arrows: [dribble('O1'), cut('O4')], text: T('1 perdeyle sola sürer, 4 potaya döner; savunmacılar kimin kimi alacağını konuşuyor.', '1 drives left off the screen and 4 rolls; the defenders are still sorting out who takes whom.') },
  { ball: 'O4', arrows: [pass('O1', 'O4')], text: T('Savunma yerleşmeden pas: dönen 4 boş kalır.', 'A pass before the defense is set: the rolling 4 is open.') },
]);

// 79 Son hücum: izole et
build('79-son-hucum', { id: 'son-hucum', academy: 'allstar', title: T('Son hücum: alanı aç', 'The last possession: clear the floor'), category: 'set', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Son saniyelerde en iyi top süren tepede kalır, diğerleri köşeleri doldurup alan açar; süre saat kontrolü önemlidir.', 'In the final seconds the best dribbler stays up top while the others fill the corners to clear space; watching the clock matters.'),
  roles: { O1: R(['Saati izle: 5 saniye kala sürüşe başla, son anda şut ya da yardım gelirse pas.', 'Watch the clock: start your drive with about 5 seconds left; shoot late, or pass if help comes.']), O4: R(['Köşede kal: yardım gelirse pas sana.', 'Stay in the corner: if help comes, the pass is yours.']) },
}, [
  { o: { O1: p(7.5, 10.4), O2: p(14.1, 1.6), O3: p(0.9, 1.6), O4: p(13.0, 6.8), O5: p(2.0, 6.8) }, ball: 'O1', text: T('Skor berabere, son 10 saniye. 1 tepede, diğerleri köşe ve kanatlarda.', 'Tied game, last 10 seconds. 1 at the top, everyone else in the corners and wings.'), focus: { '1': T('Saati izle, erken gitme.', 'Watch the clock, don\'t go early.') } },
  { o: { O1: p(6.4, 5.2) }, auto: false, d: { D1: p(6.6, 6.2), D2: p(13.0, 2.6), D3: p(2.0, 2.6), D4: p(11.4, 6.0), D5: p(4.2, 5.2) }, ball: 'O1', arrows: [dribble('O1')], text: T('5 saniye kala 1 sürüşe başlar; 5\'in savunmacısı yardıma kayar.', 'With about 5 seconds left, 1 starts the drive; 5\'s defender slides over to help.') },
  { ball: 'O5', arrows: [pass('O1', 'O5')], text: T('Yardım geldi: 1 boş kalan 5\'e verir. Son şutu en boş oyuncu atar.', 'Help came: 1 passes to 5, left open. The most open player takes the last shot.') },
]);

// 80 Perdeli yan çizgi çıkarma
build('80-perdeli-cikis', { id: 'perdeli-cikis', academy: 'allstar', title: T('Perdeli yan çizgi çıkarma', 'Screen-based sideline inbound'), category: 'cizgi-disi', court: 'half', difficulty: 3, defense: 'auto',
  summary: T('Yan çizgiden çıkarken iki perde art arda: önce topa gelen kurtulur, sonra perdeci potaya döner.', 'A sideline inbound with two screens in a row: first the player coming to the ball gets free, then the screener rolls.'),
  roles: { O5: R(['1\'e perde kur, sonra potaya dön.', 'Screen for 1, then roll to the basket.']), O1: R(['Perdeden topa gel; kapalıysa perdeci boştur.', 'Come off the screen to the ball; if you are covered, the screener is open.']) },
}, [
  { o: { O2: p(15.6, 7.2), O1: p(10.4, 4.0), O5: p(11.6, 6.0), O3: p(7.5, 10.0), O4: p(2.0, 5.6) }, ball: 'O2', text: T('2 yan çizgiden topu sokacak; 5 ve 1 yakın.', '2 will inbound from the sideline; 5 and 1 are close by.') },
  { o: { O5: p(10.8, 4.8), O1: p(12.6, 8.8) }, ball: 'O2', arrows: [screen('O5'), cut('O1', 2)], text: T('5, 1\'in savunmacısına perde kurar; 1 perdeden topa doğru çıkar.', '5 screens 1\'s defender; 1 comes off the screen toward the ball.') },
  { o: { O5: p(9.8, 2.8) }, ball: 'O5', arrows: [cut('O5'), pass('O2', 'O5', 2)], text: T('Savunmacılar 1\'e takıldı; perdeci 5 potaya döner ve pası alır.', 'The defenders got stuck on 1; the screener, 5, rolls to the basket and catches.') },
]);
