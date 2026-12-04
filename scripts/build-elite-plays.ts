import { advancedPlay } from './advanced-playkit';
import { cut, dribble, p, pass, screen, T } from './playkit';

advancedPlay(96, 'elite', 'elite-short-roll-lob', T('Kısa devrilmeden dipte ikiye bir', 'Short roll into a low two-on-one'),
  T('İlk baskı aşılınca kısa devrilen, düşük yardımın adımına göre şut ya da dip pası görür.', 'The short roller beats pressure and reads the low defender for a finish or a dump-off.'),
  { O5: T('Topu alırken çembere bak ve son yardımı oku.', 'Catch facing the rim and read the last helper.'), D4: T('Çıkarken alçak alıcıyı çağır.', 'Call the low receiver as you step up.') }, [
    { o: { O1: p(8, 10.5), O2: p(13.7, 5.7), O3: p(2.1, 7.1), O4: p(5.2, 2.3), O5: p(9.1, 8.6) }, d: { D1: p(8.1, 9.5), D2: p(12.2, 5.3), D3: p(3.6, 6.3), D4: p(5.8, 3.2), D5: p(9.4, 7.5) }, ball: 'O1', text: T('O4 dipte ayrışır; O5 top perdesine hazırlanır.', 'O4 holds the low spot while O5 prepares to screen.') },
    { o: { O1: p(10.7, 10.3), O5: p(9.6, 9.5) }, d: { D1: p(9.2, 10.4), D5: p(10.4, 9.3), D4: p(6.3, 3.8) }, ball: 'O1', arrows: [screen('O5'), dribble('O1', 2)], text: T('İki savunmacı topa çıkınca düşük alan iki tehdit kalır.', 'Two defenders jump the ball, creating two threats low.') },
    { o: { O5: p(7.6, 5), O3: p(2.9, 5.6), O4: p(5, 1.9) }, d: { D4: p(6.9, 4.1), D3: p(4.1, 5.8) }, ball: 'O5', arrows: [cut('O5'), cut('O4'), cut('O3'), pass('O1', 'O5', 2)], text: T('O5 yüzü çembere dönük yakalar. D4 onu karşılamak için yükselir.', 'O5 catches facing the rim. D4 steps up to meet the ball.') },
    { d: { D3: p(4.3, 4.3), D4: p(7.2, 4.4) }, ball: 'O4', arrows: [pass('O5', 'O4')], text: T('Dipteki O4 D4’ün arkasına kısa pas alır.', 'O4 receives low behind the helper.') },
  ]);

advancedPlay(97, 'elite', 'elite-second-side', T('İlk taraftan ikinci teslim hücumu', 'Reverse into a second-side handoff'),
  T('İlk sürüş yardım çeker; geri çıkış ve ters teslim savunma yerleşmeden yeni yön açar.', 'The first drive draws help, then a reversal and handoff attack before the defense resets.'),
  { O3: T('Önce ters genişliği koru, sonra teslim yönüne hazırlan.', 'Hold weak-side width before the handoff.'), D3: T('İlk yardımdan dönerken ikinci hareketi haber ver.', 'Call the second action while recovering from help.') }, [
    { o: { O1: p(12, 7), O2: p(8.7, 10.4), O3: p(2.5, 6.2), O4: p(2, 2), O5: p(9, 3.9) }, d: { D1: p(11.1, 6.5), D2: p(8.4, 9.4), D3: p(3.8, 6), D4: p(3.1, 3), D5: p(8.4, 3.2) }, ball: 'O1', text: T('Sağda ilk sürüş, solda şutörler ayrı derinlikte.', 'First drive on the right, with two levels of spacing on the left.') },
    { o: { O1: p(10.4, 4.2), O2: p(7.8, 9.7) }, d: { D1: p(11.4, 5.3), D5: p(9.6, 4.7), D3: p(5.3, 6.2), D2: p(8.4, 8.3) }, ball: 'O1', arrows: [dribble('O1', 1, [p(12.5, 5.1)]), cut('O2')], text: T('Yardım sürüşü alır, O2 topun arkasına destek verir.', 'Help takes the drive and O2 shows behind it.') },
    { o: { O5: p(4, 7.6), O3: p(2.4, 7.7) }, d: { D5: p(8.2, 5.2), D3: p(4.8, 6.8), D2: p(7.3, 8.4) }, ball: 'O5', arrows: [cut('O5'), cut('O3'), pass('O1', 'O2'), pass('O2', 'O5', 2)], text: T('İki kısa pas yüklü sağ taraftan sol dirseği bulur.', 'Two quick passes leave the loaded side for the left elbow.') },
    { o: { O3: p(4.1, 6.3), O5: p(4.7, 7.4) }, d: { D3: p(3.7, 7), D5: p(6.1, 5.8), D4: p(3.6, 3.5) }, ball: 'O3', arrows: [cut('O3', 1, [p(2.9, 8.2)]), cut('O5'), pass('O5', 'O3', 2)], text: T('O3 ters teslimi alıp ilk yardımın tersine döner.', 'O3 takes the second-side handoff opposite the original help.') },
  ]);

advancedPlay(98, 'elite', 'elite-ghost', T('Ghost ve değişim finti', 'Ghost screen against early switch'),
  T('Temas olmadan açılan perdeci, savunmanın erken değişim kararını görünür kılar.', 'A ghost without contact exposes the defense’s early switch.'),
  { O4: T('Temas aramadan açık yay noktasına çık.', 'Pop to the open arc without making contact.'), D1: T('Perde çağrısını duy ama topu teslim etmeden önce rolü doğrula.', 'Hear the screen call and confirm the switch before releasing the ball.') }, [
    { o: { O1: p(7.5, 10.8), O2: p(13.7, 2.4), O3: p(1.5, 2.6), O4: p(11.1, 8.2), O5: p(5.6, 4) }, d: { D1: p(7.8, 9.7), D2: p(12.5, 3.1), D3: p(2.9, 3), D4: p(10.3, 7.5), D5: p(6.5, 3.6) }, ball: 'O1', text: T('O4 top perdesine gidiyormuş gibi yürür.', 'O4 approaches as if to screen the ball.') },
    { o: { O4: p(9.1, 9.8), O1: p(7.2, 11.1) }, d: { D1: p(8.4, 10.5), D4: p(9.4, 8.8) }, ball: 'O1', arrows: [cut('O4'), dribble('O1')], text: T('D1 yaklaşan perdeye yüklenir. O4 henüz temasa girmedi.', 'D1 loads toward the screen before any contact.') },
    { o: { O4: p(11.3, 9.5), O1: p(6.2, 9.7) }, d: { D1: p(7.3, 10.1), D4: p(8.7, 9.5) }, ball: 'O1', arrows: [cut('O4'), dribble('O1')], text: T('O4 dışa kaçar; D4 bir an daha topa bakar.', 'O4 ghosts to the arc; D4 watches the ball for another beat.') },
    { d: { D4: p(10.3, 9.1), D1: p(6.9, 8.5) }, ball: 'O4', arrows: [pass('O1', 'O4')], text: T('O1 dışarı bırakır. D4 erken dönseydi O1 ters sürüşe gidebilirdi.', 'O1 finds the pop. An earlier D4 recovery would have opened the reject.') },
  ]);

advancedPlay(99, 'elite', 'elite-scram', T('Scram: postta geçici eşleşmeyi çıkar', 'Scram out of the post mismatch'),
  T('Kısa savunmacı post pası gelmeden uzuna işi devredip çevreye çıkar.', 'The guard releases to the perimeter before the entry as the big takes the post.'),
  { D1: T('D5 çağırınca dış eşleşmeyi hemen devral.', 'Take D5’s outside player on the call.'), D5: T('Top hâlâ dışardayken giriş hattında erken ol.', 'Get to the entry line while the ball is still outside.') }, [
    { o: { O1: p(9, 9.2), O2: p(13, 6.6), O3: p(2, 2.3), O4: p(3.5, 7), O5: p(9.6, 3) }, d: { D1: p(9.1, 3.8), D2: p(12, 6.4), D3: p(3.2, 2.9), D4: p(4.4, 6.5), D5: p(8.1, 8.7) }, ball: 'O2', text: T('Değişim sonrası D1 postta, D5 dışarıda. Top kanatta.', 'After a switch D1 is the post defender and D5 is outside.') },
    { o: { O1: p(7.1, 9.4) }, d: { D5: p(8.4, 5.6), D1: p(9.4, 4.1) }, ball: 'O2', arrows: [cut('O1'), cut('D5')], text: T('Giriş pasından önce D5 içeriyi çağırarak yaklaşır.', 'Before the entry, D5 calls the post and approaches.') },
    { d: { D5: p(9.4, 4), D1: p(8, 7.8), D2: p(11.8, 6.5) }, ball: 'O2', arrows: [cut('D5'), cut('D1', 2)], text: T('D5 postu alır. D1 üstte boşalacak oyuncuya çıkar.', 'D5 takes the post and D1 releases to the high attacker.') },
    { d: { D1: p(7.4, 8.5), D2: p(11.3, 6.6) }, ball: 'O1', arrows: [pass('O2', 'O1')], text: T('Kanat posta zorlamaz; üst pas da zamanında karşılanır.', 'The wing avoids the denied post; the high pass is also contested.') },
  ], 'savunma');

advancedPlay(100, 'elite', 'elite-peel', T('Peel: sürücü ve gerideki oyuncuyu paylaş', 'Peel: exchange the drive and outlet'),
  T('Yardım sürüşü tamamen alır, geçilen savunmacı boş dış oyuncuyu devralır.', 'The helper takes over the ball and the beaten defender takes the vacated shooter.'),
  { D3: T('Geçilen sürücüyü önde karşıla ve değişimi çağır.', 'Contain the drive in front and call the exchange.'), D1: T('Yardım gelince koşuyu dış oyuncuya çevir.', 'Redirect your run toward the vacated shooter.') }, [
    { o: { O1: p(12.2, 7.5), O2: p(9.1, 10.2), O3: p(13.5, 2.1), O4: p(2.5, 2.6), O5: p(6.1, 5) }, d: { D1: p(11.4, 6.8), D2: p(8.8, 9.2), D3: p(11.9, 3.8), D4: p(3.6, 3.3), D5: p(6.8, 4.2) }, ball: 'O1', text: T('D1 öndedir, D3 hem dip sürüşü hem köşeyi izler.', 'D1 starts in front; D3 sees the baseline and corner.') },
    { o: { O1: p(12.8, 4.8) }, d: { D1: p(12.2, 6), D3: p(11.8, 3.6) }, ball: 'O1', arrows: [dribble('O1', 1, [p(13, 6.4)])], text: T('O1 dış omuzdan D1’i geçer.', 'O1 wins outside D1’s hip.') },
    { o: { O1: p(11.7, 3.4) }, d: { D3: p(10.8, 3.1), D1: p(13, 3.1), D5: p(7.9, 3.8) }, ball: 'O1', arrows: [dribble('O1'), cut('D3'), cut('D1', 2)], text: T('D3 sürücüyü karşılar. D1 onu kovalamayı bırakıp köşeyi alır.', 'D3 contains the drive. D1 peels away to take the corner.') },
    { d: { D1: p(12.8, 2.6), D3: p(10.5, 2.9) }, ball: 'O3', arrows: [pass('O1', 'O3')], text: T('Köşe pası açık şuta dönüşmez çünkü D1 yeni görevinde.', 'The kick does not create a free shot because D1 recovered to the new job.') },
  ], 'savunma');

advancedPlay(101, 'elite', 'elite-xout', T('Ters köşede X-out ve üçüncü pas', 'X-out to the far corner and the third pass'),
  T('Çapraz geri dönüş iki dış hattı doldurur; hücum aradaki dirsek boşluğunu okur.', 'Cross-recovery covers two perimeter lanes while the offense reads the interior gap.'),
  { D3: T('Uzak köşeye yakınsan ilk kapanışı çağır.', 'Call the first closeout if you are nearer the far corner.'), D4: T('Çemberden çıkınca D3’ün bıraktığı üst alıcıyı al.', 'Take the high receiver left by D3 as you leave the rim.') }, [
    { o: { O1: p(11, 5.9), O2: p(8.9, 10.6), O3: p(2.8, 6.7), O4: p(1.1, 2.1), O5: p(7, 5.8) }, d: { D1: p(10.3, 5), D2: p(8.5, 9.7), D3: p(3.8, 5.7), D4: p(3.4, 3.1), D5: p(7.2, 4.4) }, ball: 'O1', text: T('Sürücü sağda, iki ters alıcı farklı yükseklikte.', 'The driver is on the right with two off-ball threats at different heights.') },
    { o: { O1: p(9.5, 2.9), O3: p(3.3, 8.4) }, d: { D4: p(7.5, 2.9), D1: p(10.1, 4.3), D5: p(7.6, 4.6) }, ball: 'O1', arrows: [dribble('O1', 1, [p(11.5, 4)]), cut('O3'), cut('D4')], text: T('D4 potaya yardıma gelir. O3 tepede, O4 derin köşede kalır.', 'D4 rotates to the rim. O3 lifts and O4 stays deep.') },
    { d: { D3: p(2.3, 3.2), D4: p(5.2, 5.7) }, ball: 'O4', arrows: [pass('O1', 'O4'), cut('D3'), cut('D4')], text: T('Köşe pasında D3 aşağı, D4 açık üst alıcıya koşar.', 'D3 closes low on the skip, while D4 crosses to the high receiver.') },
    { o: { O5: p(5.8, 5.4) }, d: { D3: p(2, 2.8), D4: p(4.1, 7.5), D5: p(7.7, 4.4) }, ball: 'O5', arrows: [cut('O5'), pass('O4', 'O5', 2)], text: T('İki dış hedef tutulurken O5 dirsekten üçüncü açı olur.', 'With both perimeter targets covered, O5 appears in the elbow gap.') },
  ], 'savunma');

advancedPlay(102, 'elite', 'elite-delay-split', T('Delay: tepede merkez ve split', 'Delay: split off the high hub'),
  T('Yüksek merkez dışarıda top tutarken iki oyuncu ayrı derinliklere gider.', 'The high hub holds outside while two attackers split to different depths.'),
  { O5: T('Top yukarıda kalırken ilk reddetmeyi oku.', 'Read the first denial while holding high.'), D2: T('Üstteki değişimi erken çağır ve alçak hareketi gör.', 'Call an early switch and check the low cut.') }, [
    { o: { O1: p(4.8, 8.6), O2: p(11.4, 8.8), O3: p(1.7, 2.4), O4: p(13.5, 2.6), O5: p(7.5, 10.7) }, d: { D1: p(5.2, 7.7), D2: p(10.4, 8.3), D3: p(2.9, 3.1), D4: p(12.3, 3.1), D5: p(7.4, 9.7) }, ball: 'O5', text: T('O5 tepede merkez, iki kanat split için yaklaşır.', 'O5 is the high hub and both wings approach the split.') },
    { o: { O1: p(7.5, 7.6), O2: p(8.6, 7.4) }, d: { D1: p(6.9, 8.5), D2: p(9.2, 8.3) }, ball: 'O5', arrows: [screen('O1'), cut('O2')], text: T('D1 ve D2 üst çıkışı birlikte kapatır.', 'D1 and D2 deny the high exit together.') },
    { o: { O1: p(4.6, 9.3), O2: p(8, 4.1) }, d: { D1: p(6.1, 8.9), D2: p(8.6, 6.7), D4: p(11.7, 3.8) }, ball: 'O5', arrows: [cut('O1'), cut('O2', 1, [p(9.1, 6)])], text: T('O1 dış emniyet, O2 alçak kesici olur.', 'O1 becomes the outside release while O2 cuts low.') },
    { d: { D2: p(8.6, 5.3), D4: p(10.6, 3.9) }, ball: 'O2', arrows: [pass('O5', 'O2')], text: T('D4 uzaktayken merkez topu kesiciye indirir.', 'The hub feeds the cutter while D4 is still too far away.') },
  ]);

advancedPlay(103, 'elite', 'elite-veer', T('Veer: top perdesinden kanat perdesine', 'Veer from the ball screen to the wing'),
  T('İlk perdeci devrilme izlenimi verip yükselen şutörün takipçisine yeniden yerleşir.', 'The first screener shows a roll before screening the lifting shooter’s chaser.'),
  { O5: T('Önce topa perde ol, sonra ayrı alanda topsuz perde kur.', 'Set the ball screen, then establish a separate off-ball screen.'), D5: T('Devrilme yoksa yeni tehdidi çağır.', 'If there is no roll, communicate the new threat.') }, [
    { o: { O1: p(7.6, 10.6), O2: p(13.5, 2), O3: p(1.6, 2.6), O4: p(4.2, 7.6), O5: p(10.1, 7.5) }, d: { D1: p(7.8, 9.6), D2: p(12.7, 3), D3: p(2.7, 3.1), D4: p(5.2, 7), D5: p(9.5, 6.5) }, ball: 'O1', text: T('Top tepede, O2 sağ dipte şut tehdidi.', 'Ball high with O2 deep as a right-side shooter.') },
    { o: { O5: p(8.9, 9.5), O1: p(10.2, 8.2) }, d: { D1: p(8.9, 10.3), D5: p(9.2, 6.1), D2: p(12.1, 3.7) }, ball: 'O1', arrows: [screen('O5'), dribble('O1', 2, [p(10.1, 10)])], text: T('O1 perdeden döner, D5 devrilme bekleyip aşağıda kalır.', 'O1 turns the corner and D5 sinks toward the expected roll.') },
    { o: { O5: p(11.4, 5.3), O2: p(13.4, 7.1) }, d: { D2: p(12.3, 4.4), D5: p(9.7, 5.4), D1: p(9.9, 9.4) }, ball: 'O1', arrows: [screen('O5'), cut('O2', 2, [p(13.7, 4.3)])], text: T('O5 dış perde kurar. O2 koşuyla kanada çıkar.', 'O5 veers into the off-ball screen and O2 lifts to the wing.') },
    { o: { O5: p(10.1, 3.7) }, d: { D5: p(11.3, 6.4), D2: p(12, 5.6) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O5', 2)], text: T('Kanat pası önde. D5 erken değişirse O5’in çember yolu açılır.', 'The wing receives. If D5 switches early, O5 has a rim lane.') },
  ]);

advancedPlay(104, 'elite', 'elite-after-timeout', T('Mola sonrası: alçak yem, yüksek çıkış', 'After timeout: low decoy, high release'),
  T('Savunma potaya yüklendiğinde çizgi atıcısı ikinci dalga dış pası tanır.', 'When the defense loads low, the inbounder finds the second-wave perimeter release.'),
  { O1: T('Kesişi tara, atışı sakince yüksek hedefe çevir.', 'Scan the first cutter, then find the high target.'), D2: T('İlk kesişi aldığında üstteki boşluğu çağır.', 'Call the high vacancy when you take the first cut.') }, [
    { o: { O1: p(15.4, 6.5), O2: p(10.8, 4), O3: p(8.4, 6.7), O4: p(6.3, 4.1), O5: p(8, 9.1) }, d: { D1: p(14.5, 5.7), D2: p(10.2, 3.5), D3: p(9.1, 6.1), D4: p(6.8, 3.3), D5: p(8.8, 8.4) }, ball: 'O1', text: T('Çizgi atıcısının içinde iki kesici, üstte bağımsız emniyet var.', 'Two cutters are inside the inbounder, with distinct safety high.') },
    { o: { O2: p(7.6, 2.4), O4: p(8.8, 3), O3: p(9.2, 6.8) }, d: { D2: p(9.4, 2.8), D4: p(8.4, 2.3), D5: p(7.8, 6.5) }, ball: 'O1', arrows: [screen('O4'), cut('O2', 2), cut('O3')], text: T('İlk kesişe iki savunmacı eğilir.', 'Two defenders lean toward the low cut.') },
    { o: { O3: p(12.1, 9.2), O5: p(7, 10.2) }, d: { D3: p(10.8, 8.2), D5: p(8.6, 7.8) }, ball: 'O3', arrows: [cut('O3', 1, [p(10.2, 7.1)]), cut('O5'), pass('O1', 'O3', 2)], text: T('O3 geç yükselir. Çıkaran ilk kalabalığın üstünden onu bulur.', 'O3 lifts late, and the inbounder finds the high window.') },
    { o: { O1: p(13.6, 6.4), O4: p(11, 8.4) }, d: { D1: p(13.2, 5.5), D2: p(8.2, 3.1), D3: p(11.9, 8.4), D4: p(10.9, 6.9) }, ball: 'O3', arrows: [cut('O1'), screen('O4')], text: T('O1 içeri girer, O4 ikinci perdeyi kurar.', 'O1 steps in while O4 sets the next screen.') },
  ], 'cizgi-disi');

advancedPlay(105, 'elite', 'elite-zone-overload', T('Yüklü bölgeden kısa ters bloğa', 'Zone overload into the weak block'),
  T('Üç farklı derinlik savunmayı bir yana çeker ve içeride ters blok boşalır.', 'Three levels of spacing shift the zone and open the opposite low block.'),
  { O5: T('Dirsekten topu çembere dönük alıp ters bloğu tara.', 'Catch facing the rim and scan the weak block.'), D4: T('Köşeye çıkınca düşük bloğun kime kaldığını çağır.', 'Call the low-block responsibility when you close to the corner.') }, [
    { o: { O1: p(7.8, 11.2), O2: p(12.6, 7.3), O3: p(13.9, 2), O4: p(4.9, 2.7), O5: p(9, 5.8) }, d: { D1: p(7.3, 9.2), D2: p(10.4, 7.8), D3: p(4.9, 5.7), D4: p(10.9, 3.5), D5: p(7.3, 3.6) }, ball: 'O1', text: T('Üst, kanat ve köşe ayrı pas seviyeleri oluşturur.', 'Top, wing and corner give three levels of entry.') },
    { d: { D2: p(11.8, 7.5), D1: p(8.4, 9), D4: p(12.1, 3.9), D5: p(8, 3.7) }, ball: 'O2', arrows: [pass('O1', 'O2')], text: T('Sağ kanat yakalar. Alan savunmasının iki hattı kayar.', 'The right wing catches and the zone shifts both layers.') },
    { o: { O5: p(9.9, 5.5), O4: p(5.8, 2.8) }, d: { D2: p(11.3, 6.5), D5: p(8.9, 4.8), D3: p(5.8, 6.1), D4: p(12.3, 2.9) }, ball: 'O5', arrows: [cut('O5'), cut('O4'), pass('O2', 'O5', 2)], text: T('Orta oyuncu O5’e çıkar. O4 ters blokta görünür.', 'The middle steps to O5 and O4 shows on the weak block.') },
    { d: { D3: p(6.5, 4.8), D5: p(9.1, 4.3) }, ball: 'O4', arrows: [pass('O5', 'O4')], text: T('O5 kısa ters pası kullanır; uzun köşe pası daha riskliydi.', 'O5 uses the short weak-side pass instead of the longer skip.') },
  ]);

advancedPlay(106, 'elite', 'elite-changing-press', T('Değişen prese karşı emniyet ve ters yön', 'Reverse a changing full-court press'),
  T('Birinci basınç orta hattı kapatınca emniyet dönüşü yeni slotu bulur.', 'When the first press shifts to cover the middle, the safety pass unlocks the opposite slot.'),
  { O2: T('Çizgi dolarsa orta yerine önce emniyeti bul.', 'Use safety when the line and middle close.'), D3: T('Takım geri çekilirse tek başına sıkıştırma yapma.', 'Do not keep trapping alone when the team retreats.') }, [
    { o: { O1: p(4.5, 28.5), O2: p(2.6, 24.5), O3: p(12.8, 19.9), O4: p(10, 12.1), O5: p(7.3, 21.8) }, d: { D1: p(5.2, 26.3), D2: p(3.8, 23.2), D3: p(8.6, 22.7), D4: p(9.8, 14.7), D5: p(7.5, 18.7) }, ball: 'O1', text: T('Pres önce ortaya oyuncu saklar ve sol çizgiye izin verir.', 'The press hides a middle defender and allows the left entry.') },
    { o: { O1: p(5.9, 26.1), O2: p(2, 23.8) }, d: { D1: p(3.6, 24.8), D3: p(6.7, 22.8), D2: p(2.9, 22.8) }, ball: 'O2', arrows: [cut('O2'), pass('O1', 'O2', 2), cut('O1', 3)], text: T('Kısa sol pas sıkıştırma çeker. O1 içeri girip emniyet olur.', 'Left entry draws a trap; O1 steps in as the safety.') },
    { o: { O3: p(11.8, 22.6), O5: p(7.6, 20.6) }, d: { D3: p(6.3, 21.7), D5: p(7.7, 19.5) }, ball: 'O1', arrows: [pass('O2', 'O1'), cut('O3'), cut('O5')], text: T('Orta kapanınca O2 geri emniyete verir, O3 karşı slotu doldurur.', 'The middle closes. O2 returns the ball and O3 fills the far slot.') },
    { d: { D1: p(5.1, 22.2), D3: p(7.8, 18.4), D4: p(10.8, 13.3) }, ball: 'O3', arrows: [pass('O1', 'O3'), cut('D1'), cut('D3')], text: T('Ters pas presi aşar. Savunma birlikte arka hattına döner.', 'The reversal beats the press and the defense retreats together.') },
  ], 'pres-geri-donus', 'full');

advancedPlay(107, 'elite', 'elite-flare-counter', T('Flare değişimine alttan kesiş', 'Cut below an early flare switch'),
  T('Dış çıkışa yüklenen iki savunmacının arkasında iç kat penceresi oluşur.', 'Two defenders load toward the outside exit and expose the cut behind them.'),
  { O2: T('Dış rotayı göster, üst yük gelirse alttan kes.', 'Show the flare and cut below the early switch.'), D5: T('Dış değişimde üçüncü oyuncuya iç boşluğu söyle.', 'Call interior help if you switch to the flare.') }, [
    { o: { O1: p(6.4, 10.6), O2: p(9.7, 8.6), O3: p(2.2, 2.3), O4: p(12.7, 2.6), O5: p(11.3, 7.5) }, d: { D1: p(6.6, 9.6), D2: p(9.2, 7.5), D3: p(3.4, 3.1), D4: p(11.6, 3.1), D5: p(12, 7) }, ball: 'O1', text: T('O5 dış açılmaya perde kurmaya hazırlanır.', 'O5 prepares a flare screen for the outside exit.') },
    { o: { O5: p(10.9, 8.8), O2: p(10, 9.9) }, d: { D2: p(10.6, 10.2), D5: p(12, 8.7) }, ball: 'O1', arrows: [screen('O5'), cut('O2', 2)], text: T('D2 ve D5 dış koridorda erken eşleşmeye yönelir.', 'D2 and D5 step toward an early exchange outside.') },
    { o: { O2: p(8.8, 5) }, d: { D2: p(9.9, 8.5), D5: p(11.4, 7.5), D4: p(10, 3.4) }, ball: 'O1', arrows: [cut('O2', 1, [p(9.1, 8.1)])], text: T('O2 üst çıkışı bırakıp alttaki boş bölgeye yönelir.', 'O2 leaves the high exit and cuts into the low gap.') },
    { o: { O2: p(8.3, 3.1) }, d: { D4: p(9.1, 3.5), D1: p(7.1, 8.5) }, ball: 'O2', arrows: [cut('O2'), pass('O1', 'O2', 2)], text: T('Top savunmanın sırtına iner, düşük yardım dönmeye çalışır.', 'The pass drops behind the coverage and low help tries to recover.') },
  ]);

advancedPlay(108, 'elite', 'elite-pass-fake-skip', T('İç pas fintinden uzak şutör', 'Inside fake to far shooter'),
  T('İlk pas gösterişi yardımı hareket ettirir. İkinci pas ancak yeni pencere açıldığında çıkar.', 'Showing the first pass moves help; release the second once the lane really opens.'),
  { O1: T('Savunma yer değiştirmeden çapraz pası çıkarma.', 'Wait for the defender to actually move before skipping.'), D3: T('Topu ve köşeyi aynı görüşte tut.', 'Keep the ball and corner in the same field of view.') }, [
    { o: { O1: p(11.7, 7.4), O2: p(9.4, 10.1), O3: p(1.3, 2.1), O4: p(3.2, 8.2), O5: p(7.4, 4.6) }, d: { D1: p(10.8, 6.8), D2: p(8.6, 9.2), D3: p(4.5, 4.2), D4: p(4.6, 7.7), D5: p(7.6, 3.6) }, ball: 'O1', text: T('D3 köşe ile iç bağlantıyı aynı çizgide görüyor.', 'D3 sees the corner and the post with one stance.') },
    { o: { O5: p(8.3, 5.2) }, d: { D3: p(5.8, 4.9), D5: p(7.9, 4.2) }, ball: 'O1', arrows: [cut('O5'), cut('D3')], text: T('O1 içe bakar, O5 el gösterir. D3 pası kapatmak için yükselir.', 'O1 shows inside and O5 presents a target. D3 lifts to deny it.') },
    { o: { O1: p(11.9, 6.7) }, d: { D3: p(6.4, 5.5), D4: p(4, 6.7) }, ball: 'O1', arrows: [dribble('O1')], text: T('O1 küçük açı değişimi yapar; D3 artık köşe hattında değildir.', 'O1 changes the passing angle. D3 is no longer in the corner lane.') },
    { d: { D3: p(4.4, 3.7), D4: p(3.8, 5.5) }, ball: 'O3', arrows: [pass('O1', 'O3')], text: T('Çapraz pas, yardım dönmeden hazır oyuncuya ulaşır.', 'The skip reaches the ready shooter before recovery.') },
  ]);

advancedPlay(109, 'elite', 'elite-transition-cross', T('Geçişte çember ve top arasında görev değişimi', 'Cross-match the rim and ball in transition'),
  T('İlk dönen çemberi, ikinci oyuncu topu alır. Üçüncü savunmacı çizgiler arasında paylaşımı tamamlar.', 'The first back takes rim, the next takes ball, and a third completes the match behind them.'),
  { D3: T('İlk dönüşte ortadan çembere koş.', 'Recover first through the middle to the rim.'), D1: T('Çember alındıysa toplu oyuncuyu durdur.', 'Contain the ball once the rim is covered.') }, [
    { o: { O1: p(8.9, 13.3), O2: p(13, 10.4), O3: p(2.5, 9.7), O4: p(5.3, 5.8), O5: p(11.3, 13.2) }, d: { D1: p(6.9, 12), D2: p(11.3, 8.8), D3: p(6.1, 6.8), D4: p(2.9, 12.9), D5: p(9.4, 13.9) }, ball: 'O1', text: T('İlk dönen D3. Kanatlar geniş, O4 çembere yakın.', 'D3 is first back. Two wings run wide and O4 is nearest the basket.') },
    { o: { O1: p(9.5, 9.6), O2: p(13.7, 6.8), O3: p(2.1, 6.9), O4: p(6.1, 2.7) }, d: { D3: p(6.9, 3.6), D1: p(8.9, 8.6), D2: p(11.9, 6.1), D4: p(3.1, 9.8), D5: p(10.7, 11.4) }, ball: 'O1', arrows: [dribble('O1'), cut('O2'), cut('O3'), cut('O4'), cut('D1'), cut('D3')], text: T('D3 çemberi, D1 sürücüyü alır. Diğerleri geriye kapanır.', 'D3 covers the rim and D1 takes the handler. Others recover behind.') },
    { o: { O5: p(9.2, 10.8), O3: p(2.8, 7.4) }, d: { D2: p(12.8, 6.6), D4: p(3.7, 7.9), D5: p(10.2, 9.7) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O5'), cut('O3'), cut('D2'), cut('D4')], text: T('D2 dış pası karşılar. D4 ters alıcıya döner.', 'D2 takes the outside pass while D4 matches the far receiver.') },
    { d: { D1: p(9.3, 8.4), D5: p(10, 10) }, ball: 'O5', arrows: [pass('O2', 'O5')], text: T('Hızlı bitiriş kalmadı. Top arkadaki oyuncu ile yeni tarafa geçebilir.', 'The quick finish is gone; the trailer can reset to the next side.') },
  ], 'hizli-hucum');

advancedPlay(110, 'elite', 'elite-post-split', T('Post split: üst ret, alçak karşılık', 'Post split: counter high denial with a cut'),
  T('Post topu alınca iki dış oyuncu ayrı seviyede kalır; erken değişimi alttan keser.', 'The two perimeter players separate on a post catch and cut behind an early switch.'),
  { O5: T('Çiftlemeyi görürken kat ve dış açıyı sırayla tara.', 'Scan the cut and outlet as you see the double.'), D2: T('Split’e değişirken alçak yardımı çağır.', 'Call the low helper when switching the split.') }, [
    { o: { O1: p(12.4, 7.4), O2: p(8.9, 9.6), O3: p(2, 2), O4: p(3.4, 8.3), O5: p(10.1, 3.3) }, d: { D1: p(11.8, 6.4), D2: p(8.5, 8.4), D3: p(3.4, 3.1), D4: p(4.2, 7.8), D5: p(9.2, 3.2) }, ball: 'O1', text: T('Kanat yüksek post elini görür; O2 split için hazır.', 'Wing sees the post target and O2 prepares to split.') },
    { o: { O1: p(10.6, 7.3), O2: p(10.5, 8.9) }, d: { D1: p(11.5, 7.7), D2: p(9.5, 8.9), D5: p(9.4, 3.5) }, ball: 'O5', arrows: [pass('O1', 'O5'), screen('O1', 2), cut('O2', 2)], text: T('O5 yakalar. İki dış savunmacı split’i üstten değişir.', 'O5 catches and both perimeter defenders move high to switch the split.') },
    { o: { O1: p(12.8, 8.8), O2: p(8.1, 4.5) }, d: { D1: p(11.8, 8.6), D2: p(9.2, 6.6), D3: p(4.3, 3.8) }, ball: 'O5', arrows: [cut('O1'), cut('O2', 1, [p(9.7, 6.2)])], text: T('O2 alt keser, O1 dış emniyete çıkar.', 'O2 cuts low while O1 shows as the outside release.') },
    { o: { O2: p(7.6, 2.8) }, d: { D2: p(8.5, 4.9), D3: p(5.2, 3.2), D5: p(9.4, 3.2) }, ball: 'O2', arrows: [cut('O2'), pass('O5', 'O2', 2)], text: T('Alçak yardım yetişmeden post, kesicinin önüne pas verir.', 'The post leads the cutter before low help arrives.') },
  ]);
