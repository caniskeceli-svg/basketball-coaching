import { advancedPlay } from './advanced-playkit';
import { cut, dribble, p, pass, screen, T } from './playkit';

advancedPlay(81, 'pro', 'pro-dho-turn', T('Teslimden dip sürüşü', 'Handoff into the baseline'),
  T('Omuz omuza teslim, alçak yardımın dipten gelişini açığa çıkarır.', 'A tight handoff reveals the low defender’s rotation.'),
  { O2: T('Teslimden sonra koridoru ve alçak yardımı oku.', 'Read the lane and low helper after the catch.'), D3: T('Çembere yardım et, ardından köşeyi geri al.', 'Protect the rim, then recover to the corner.') }, [
    { o: { O1: p(11, 6), O2: p(9, 8.2), O3: p(2, 1.6), O4: p(3.5, 8), O5: p(7.4, 4) }, d: { D1: p(10.4, 5), D2: p(9, 9.1), D3: p(3.1, 2.7), D4: p(4.6, 7.4), D5: p(6.5, 3.4) }, ball: 'O1', text: T('O1 toplu dirsekte, O2 dışarıdan yaklaşıyor.', 'O1 holds on the extended elbow; O2 approaches.') },
    { o: { O2: p(11.7, 5.5) }, d: { D2: p(10.8, 7.1), D1: p(11, 4.5) }, ball: 'O2', arrows: [cut('O2', 1, [p(11.5, 7.4)]), pass('O1', 'O2', 2)], text: T('O2 omzun yanından teslimi alır; D2 arkada kalır.', 'O2 collects shoulder to shoulder; D2 trails.') },
    { o: { O2: p(9.7, 2.4), O5: p(7.8, 5.4) }, d: { D2: p(11.1, 3.5), D3: p(7.6, 2.3), D5: p(7.2, 4.4) }, ball: 'O2', arrows: [dribble('O2', 1, [p(12.7, 3.6)]), cut('O5')], text: T('O2 dipte döner. D3 çembere gelir, O3 köşede açık kalır.', 'O2 turns baseline. D3 rotates to the rim, leaving O3 in the corner.') },
    { d: { D3: p(5.8, 2.1), D4: p(3.8, 5.2) }, ball: 'O3', arrows: [pass('O2', 'O3')], text: T('Dipten ters köşeye pas, kapanıştan önce yakalanır.', 'The baseline skip reaches the corner before recovery.') },
  ]);

advancedPlay(82, 'pro', 'pro-spain-late', T('Spain: devril ve arka perdeden açıl', 'Spain: roll and pop behind the back screen'),
  T('Arka perde devrilmeyi açar; savunma devrileni aldığında tepedeki ikinci hedef oluşur.', 'The back screen frees the roll; when the low defender covers it the top becomes open.'),
  { O3: T('D5’e arka perdeyi kur, sonra boş tepeye açıl.', 'Back screen D5 and pop to the open top.'), D3: T('Devrileni devralırsan açılan perdecinin yerini çağır.', 'If you take the roller, call the popping screener.') }, [
    { o: { O1: p(7.4, 10), O2: p(13.5, 2.2), O3: p(5.2, 6.2), O4: p(1.3, 2.7), O5: p(5.9, 8.4) }, d: { D1: p(7.6, 8.9), D2: p(12.4, 2.7), D3: p(4.4, 5.1), D4: p(2.4, 3.5), D5: p(6.9, 7.3) }, ball: 'O1', text: T('O5 top perdesine, O3 arka perdeye hazırlanır.', 'O5 prepares the ball screen; O3 prepares the back screen.') },
    { o: { O5: p(8.6, 8.5), O1: p(10.5, 7.5), O3: p(7.1, 6.2) }, d: { D1: p(9.4, 8.1), D5: p(7.8, 7.1), D3: p(5.6, 5.7) }, ball: 'O1', arrows: [screen('O5'), dribble('O1', 2, [p(9.3, 9.5)]), screen('O3', 2)], text: T('O1 dıştan dönerken O3, D5’in arkasına perdeyi kurar.', 'As O1 turns the corner, O3 sets the back screen on D5.') },
    { o: { O5: p(8.2, 3.3), O3: p(6.1, 8.9) }, d: { D3: p(7.5, 3.7), D5: p(8.2, 5.4), D4: p(3.5, 3.3) }, ball: 'O1', arrows: [cut('O5'), cut('O3', 2)], text: T('D3 devrileni devralır. O3 üst boşluğa açılır.', 'D3 takes the roller. O3 pops into the vacant slot.') },
    { d: { D3: p(7.1, 5.2), D5: p(7.3, 6.8) }, ball: 'O3', arrows: [pass('O1', 'O3')], text: T('Pas tepeye gelir. O3 kapanış gelmeden dengeli yakalar.', 'The pass goes up top. O3 catches balanced before recovery.') },
  ]);

advancedPlay(83, 'pro', 'pro-double-drag', T('Erken hücumda Double Drag', 'Double Drag in early offense'),
  T('İlk perde çembere yuvarlanır, ikinci perde yayda ayrı bir tehdit bırakır.', 'One screener rolls and the second presents a separate pop threat.'),
  { O4: T('İlk perdeden sonra çember hattını al.', 'Roll to the rim off the first screen.'), O5: T('İkinci perdeden sonra yayda görün.', 'Show at the arc after the second screen.'), D5: T('Roll’e çökerken dışarıdaki tehdidi çağır.', 'Call the outside threat as you sink to the roll.') }, [
    { o: { O1: p(3.8, 11.5), O2: p(13.5, 2.2), O3: p(1.4, 2.4), O4: p(5.2, 7.3), O5: p(8.2, 6.7) }, d: { D1: p(4.5, 10.4), D2: p(12.4, 3), D3: p(2.3, 3.2), D4: p(6.2, 6.9), D5: p(8.8, 5.8) }, ball: 'O1', text: T('O4 ve O5 savunma yerleşmeden farklı derinliklerde gelir.', 'O4 and O5 arrive at different depths before the defense sets.') },
    { o: { O1: p(7.4, 9.8), O4: p(5.8, 9.5), O5: p(8.9, 8.9) }, d: { D1: p(6.3, 10.5), D4: p(5.9, 8.5), D5: p(9.1, 7.7) }, ball: 'O1', arrows: [screen('O4'), dribble('O1', 2), screen('O5', 2)], text: T('O1 ilk perdeyi geçerken ikinci perde hazır olur.', 'The second screen sets as O1 clears the first.') },
    { o: { O1: p(11.2, 7.6), O4: p(6, 3), O5: p(8.9, 11.5) }, d: { D1: p(10.3, 8.7), D4: p(6.9, 3.2), D5: p(9.9, 5) }, ball: 'O1', arrows: [dribble('O1', 1, [p(9.9, 9.3)]), cut('O4'), cut('O5', 2)], text: T('O4 çembere iner. D5 de aşağı bakınca O5 yayda ayrılır.', 'O4 rolls. D5 sinks, so O5 separates at the arc.') },
    { d: { D1: p(10.9, 8.5), D5: p(9.2, 7.5) }, ball: 'O5', arrows: [pass('O1', 'O5')], text: T('O1 ikinci perdeciye üstten çıkış pasını verir.', 'O1 finds the popping second screener.') },
  ], 'hizli-hucum');

advancedPlay(84, 'pro', 'pro-stagger-read', T('Stagger: takipçinin arkasına kıvrıl', 'Stagger: curl when chased'),
  T('İki ayrı perde arasında savunmacının yönü kesicinin çıkışını belirler.', 'The chaser’s route through two separated screens selects the exit.'),
  { O2: T('D2 arkadaysa ikinci perdenin içine kıvrıl.', 'Curl inside the second screen if D2 trails.'), D2: T('Perde yolunu çağır; kesiciye arkadan temas etme.', 'Call the screen and avoid contact from behind.') }, [
    { o: { O1: p(7.5, 10.7), O2: p(2.7, 2.4), O3: p(13.3, 4.2), O4: p(4, 3.2), O5: p(5.2, 6.5) }, d: { D1: p(7.6, 9.5), D2: p(2.3, 3.4), D3: p(12.3, 4.7), D4: p(4.8, 3.2), D5: p(6, 5.9) }, ball: 'O1', text: T('O2 iki farklı yükseklikteki perdenin altından başlar.', 'O2 starts below screens at two different depths.') },
    { o: { O2: p(3.4, 5.4), O4: p(3.8, 3.9), O5: p(4.9, 6.8) }, d: { D2: p(2.8, 4.6), D4: p(4.6, 3.7) }, ball: 'O1', arrows: [screen('O4'), screen('O5'), cut('O2', 2, [p(2.8, 4.2)])], text: T('O2 ilk perdeyi döner, D2 arkasından devam eder.', 'O2 clears the first screen with D2 trailing.') },
    { o: { O2: p(6.4, 5), O4: p(2.5, 2.1) }, d: { D2: p(4.2, 6), D5: p(5.7, 6.4), D4: p(3.5, 2.9) }, ball: 'O1', arrows: [cut('O2', 1, [p(4, 7.2), p(5.7, 7.4)]), cut('O4')], text: T('İkinci perdede O2 içeri kıvrılır, ilk perdeci dipten çıkar.', 'O2 curls around the second screen as the first screener clears low.') },
    { d: { D2: p(5.6, 5.6), D5: p(5.4, 7.3) }, ball: 'O2', arrows: [pass('O1', 'O2')], text: T('O1 pası pota yönüne çıkan O2’ye gönderir.', 'O1 leads O2 toward the rim.') },
  ]);

advancedPlay(85, 'pro', 'pro-hammer', T('Hammer: dip sürüş ve ters köşe', 'Hammer baseline drive and far corner'),
  T('İç yardım sürüşteyken ters köşe perdesi pas penceresi oluşturur.', 'A far-corner screen forms a window as the low helper rotates to the drive.'),
  { O3: T('Perdeyi bekleyip ters köşeyi doldur.', 'Wait for the screen and fill the far corner.'), D3: T('Yardım verip köşeye çıkış yolunu koru.', 'Show help and preserve a path back to the corner.') }, [
    { o: { O1: p(12.8, 6.5), O2: p(8.2, 10.2), O3: p(3, 6), O4: p(4.2, 4), O5: p(8.4, 4.9) }, d: { D1: p(11.8, 6), D2: p(8.4, 9.2), D3: p(4.7, 5.2), D4: p(5.1, 3.6), D5: p(8.8, 3.6) }, ball: 'O1', text: T('O1 dipten, O3 ters kanattan başlayacak.', 'O1 prepares the baseline drive while O3 starts far side.') },
    { o: { O1: p(13.3, 3.6), O4: p(4, 4.8) }, d: { D1: p(12.4, 4.5), D5: p(9.6, 3.1), D3: p(5.1, 4.8) }, ball: 'O1', arrows: [dribble('O1'), screen('O4')], text: T('O1 dipte avantaj alır. O4 ters tarafta perdeyi oturtur.', 'O1 wins the baseline; O4 sets on the far side.') },
    { o: { O1: p(10.6, 1.7), O3: p(1.2, 1.6), O5: p(8, 5.7) }, d: { D3: p(4.7, 4.3), D5: p(9.3, 2.6), D1: p(12, 2.3) }, ball: 'O1', arrows: [dribble('O1'), cut('O3', 1, [p(2.7, 4.6)]), cut('O5')], text: T('D5 çembere yardım eder; O3 perdenin dip tarafından köşeye çıkar.', 'D5 protects the rim while O3 exits toward the corner.') },
    { d: { D3: p(3.9, 3.1) }, ball: 'O3', arrows: [pass('O1', 'O3')], text: T('O1 çizgi içinde pası bırakır. O3 kapanıştan önce hazır.', 'O1 releases the pass in bounds. O3 is ready before the closeout.') },
  ]);

advancedPlay(86, 'pro', 'pro-floppy', T('Floppy: tek perdeden çık', 'Floppy: take the single exit'),
  T('Dipteki şutör, çift tarafın üstten kapanmasına tekli çıkışla cevap verir.', 'The low shooter answers a top lock to the double by taking the single.'),
  { O2: T('Her iki yolu gör; savunmacının önceden kapatmadığı yolu seç.', 'See both exits and choose the one not denied early.'), D2: T('Çift perdeyi önden kapatırsan şutörün ters yönünü gör.', 'If you top-lock the double, track the reverse exit.') }, [
    { o: { O1: p(7.6, 11), O2: p(7.2, 2), O3: p(11.5, 4), O4: p(10.9, 6.1), O5: p(4.2, 4.3) }, d: { D1: p(7.5, 10), D2: p(8.3, 3.6), D3: p(12.5, 3.9), D4: p(10.1, 5.1), D5: p(4.8, 3.7) }, ball: 'O1', text: T('O2 dipte. Sağda çift, solda tek perde var.', 'O2 is low with a double exit on the right and a single on the left.') },
    { o: { O5: p(4, 3.5), O2: p(6.4, 2.4) }, d: { D2: p(8.4, 4.5) }, ball: 'O1', arrows: [screen('O5'), cut('O2')], text: T('D2 sağ çıkışa yüklenir. O2 sol alt koridoru görür.', 'D2 commits to the double. O2 sees the left low path.') },
    { o: { O2: p(2.1, 6.8) }, d: { D2: p(4.1, 5.3), D5: p(4.8, 4.2) }, ball: 'O1', arrows: [cut('O2', 1, [p(3.1, 2.8), p(2.4, 4.8)])], text: T('O2 soldan çıkar, D2 perdenin etrafında uzun yol alır.', 'O2 uses the left exit while D2 makes the longer recovery.') },
    { d: { D2: p(3.6, 6.1) }, ball: 'O2', arrows: [pass('O1', 'O2')], text: T('Tepeden temiz atış cebi bulunur.', 'The top pass reaches a clear shooting pocket.') },
  ]);

advancedPlay(87, 'pro', 'pro-top-lock', T('Top lock’a arka kat', 'Back cut against top lock'),
  T('Savunmacı üst çıkışı reddedince kesici perdenin altında yön değiştirir.', 'The cutter reverses underneath when the defender denies the high exit.'),
  { O2: T('D2 üst hattı tutarsa kısa aldatmayla dipten kata dön.', 'If D2 denies high, show high briefly and reverse low.'), D2: T('Üst hattı kaparken çember tarafına dönüşünü hazır tut.', 'Deny high with a stance ready to turn toward the rim.') }, [
    { o: { O1: p(6.9, 9.8), O2: p(12.7, 2.8), O3: p(1.7, 1.8), O4: p(3.6, 8.4), O5: p(11.2, 6.7) }, d: { D1: p(7, 8.8), D2: p(12.7, 4), D3: p(3.2, 2.8), D4: p(4.2, 7.6), D5: p(10.5, 6) }, ball: 'O1', text: T('D2 O2 ile planlanan üst çıkışın arasına girer.', 'D2 sits between O2 and the expected high exit.') },
    { o: { O5: p(11.8, 5.4), O2: p(11.7, 3.4) }, d: { D2: p(12.1, 4.5), D3: p(3.5, 3.2) }, ball: 'O1', arrows: [screen('O5'), cut('O2')], text: T('O2 üstü gösterir. D2 savunma yönünü çıkışa kilitler.', 'O2 shows high. D2 stays committed to that exit.') },
    { o: { O2: p(8.6, 2.3) }, d: { D2: p(10.7, 3.4), D3: p(4.7, 2.9) }, ball: 'O1', arrows: [cut('O2', 1, [p(10.8, 2.5)])], text: T('O2 dipten savunmanın arkasına keser.', 'O2 cuts low behind the denial.') },
    { d: { D1: p(7.2, 7.3), D2: p(9.9, 3) }, ball: 'O2', arrows: [pass('O1', 'O2')], text: T('O1 kesiciyi boşalan alçak hatta bulur.', 'O1 finds the cutter in the free low seam.') },
  ]);

advancedPlay(88, 'pro', 'pro-flex-counter', T('Flex: ilk perdecinin dönüş çıkışı', 'Flex: free the original screener'),
  T('Dipten kesişi takip eden dikey perde, ilk perdeciye tepe yakalaması bırakır.', 'A down screen after the baseline cut frees the first screener above the paint.'),
  { O4: T('Önce dip katına perde ol, sonra dikey perdeden çık.', 'Screen the baseline cut, then use the down screen.'), D4: T('İlk katı izlerken ikinci perdeyi duy ve çıkışa hazırlan.', 'Watch the cut while calling and preparing for the second screen.') }, [
    { o: { O1: p(5, 9.6), O2: p(10.3, 9.7), O3: p(12.3, 2.7), O4: p(9.3, 3.4), O5: p(2.2, 4.8) }, d: { D1: p(5.8, 8.7), D2: p(9.8, 8.8), D3: p(11.2, 3.7), D4: p(9.6, 4.3), D5: p(3.3, 4.2) }, ball: 'O1', text: T('Top O1’de; O4 dip kesiş için içeride hazırlanır.', 'O1 has the ball; O4 prepares the baseline screen.') },
    { o: { O4: p(9.6, 2.8), O3: p(5.8, 2.6) }, d: { D3: p(8.6, 3.6), D4: p(9.5, 3.8) }, ball: 'O2', arrows: [pass('O1', 'O2'), screen('O4'), cut('O3', 2, [p(10, 1.8), p(7.6, 2)])], text: T('Top terslenirken O3 dipten O4’ün perdesini kullanır.', 'O3 uses O4’s baseline screen during the reversal.') },
    { o: { O2: p(10.8, 5.1), O4: p(11.4, 8.2), O3: p(5.3, 2.3) }, d: { D4: p(10.1, 6), D3: p(6.6, 2.9), D2: p(10, 5.1) }, ball: 'O1', arrows: [pass('O2', 'O1'), screen('O2', 2), cut('O4', 3, [p(11.5, 4.4)])], text: T('O2 geri pasla dikey perdeye iner. O4 üstten çıkar.', 'O2 returns the pass and screens down. O4 exits high.') },
    { d: { D4: p(10.2, 7.1) }, ball: 'O4', arrows: [pass('O1', 'O4')], text: T('İkinci hareket ilk perdeciye dengeli bir dış yakalama verir.', 'The second action gives the original screener a balanced perimeter catch.') },
  ]);

advancedPlay(89, 'pro', 'pro-princeton-chin', T('Princeton: dirsek pası ve arka kat', 'Princeton elbow hub and backdoor'),
  T('Yüksek post iki tarafı görür. Reddedilen kanat arka kata dönerek ilk boşluğu alır.', 'The elbow hub sees both sides. The denied wing cuts behind to exploit the opening.'),
  { O5: T('Dirsekte yüzünü potaya çevir ve alçak yardımı kontrol et.', 'Face the rim at the elbow and check low help.'), D2: T('Kanadı reddederken arkadaki çemberi görüşte tut.', 'Deny the wing while keeping the rim behind you in view.') }, [
    { o: { O1: p(7.4, 10), O2: p(12.8, 6.7), O3: p(2.2, 2.1), O4: p(3.4, 9), O5: p(8.5, 5.8) }, d: { D1: p(7.6, 9), D2: p(11.8, 7), D3: p(3.4, 2.6), D4: p(4.4, 8.3), D5: p(8.9, 4.8) }, ball: 'O1', text: T('O5 dirsekte hedef, D2 kanat pasını yukarıdan reddediyor.', 'O5 shows at the elbow; D2 denies the high wing lane.') },
    { o: { O1: p(6, 7.8), O2: p(12.5, 6.1) }, d: { D1: p(6.6, 8.4), D2: p(11.9, 7.2), D5: p(8, 5) }, ball: 'O5', arrows: [pass('O1', 'O5'), cut('O1', 2)], text: T('O5 yakalar ve yüzünü çembere çevirir; O1 alanı boşaltır.', 'O5 catches facing the rim, and O1 clears.') },
    { o: { O2: p(9.2, 2.5) }, d: { D2: p(10.9, 4.4), D3: p(3.9, 3.1) }, ball: 'O5', arrows: [cut('O2', 1, [p(12.2, 4.4)])], text: T('O2 üst reddetmeden dipte D2’nin arkasına kaçar.', 'O2 reverses behind the high denial.') },
    { d: { D2: p(10.1, 3.7) }, ball: 'O2', arrows: [pass('O5', 'O2')], text: T('Alçak yardım yetişmeden dirsekten kesiciye pas çıkar.', 'The elbow pass reaches the cutter before low help.') },
  ]);

advancedPlay(90, 'pro', 'pro-triangle-post', T('Yandaki üçgen: posttan yeni çıkış', 'Triangle: find the post outlet'),
  T('Köşe post girişini açar, ikinci savunmacı geldiğinde üst kanat boşalır.', 'The corner unlocks the post entry; the second defender opens the high release.'),
  { O5: T('Açık omza el göster, ikili yardım gelince dışarıyı tara.', 'Show the open hand and scan outside as the double arrives.'), D2: T('Köşe devralındığında üst pası kimin koruyacağını bildir.', 'Call who has the high outlet after the corner rotates.') }, [
    { o: { O1: p(7, 10.6), O2: p(12.5, 6.8), O3: p(13.6, 1.8), O4: p(2.1, 5.6), O5: p(10.5, 3.1) }, d: { D1: p(7.7, 9.5), D2: p(11.7, 6.4), D3: p(12.7, 3), D4: p(3.4, 5.4), D5: p(10.8, 4.2) }, ball: 'O2', text: T('Kanat, köşe ve post üç farklı açı tutar. D5 önde.', 'Wing, corner and post hold distinct angles. D5 denies high.') },
    { o: { O5: p(10.6, 2.7), O2: p(11.9, 7.8) }, d: { D3: p(13, 2.8), D2: p(11.1, 7.3) }, ball: 'O3', arrows: [pass('O2', 'O3'), cut('O2', 2)], text: T('Köşe pası D5’in arkasındaki omuzda açı açar.', 'The corner pass changes the angle to the other shoulder.') },
    { d: { D3: p(11.5, 2.8), D2: p(12.3, 4.2), D1: p(8.3, 8.7) }, ball: 'O5', arrows: [pass('O3', 'O5')], text: T('Post alır. D3 çiftlemeye dönerken D2 köşeye iner.', 'The post catches. D3 doubles and D2 rotates to the corner.') },
    { o: { O2: p(11.1, 8.2) }, d: { D2: p(12.8, 3.4), D1: p(9.3, 8.5) }, ball: 'O2', arrows: [cut('O2'), pass('O5', 'O2', 2)], text: T('Boş üst kanat görünür olur; O5 sıkışmadan pas verir.', 'The high wing shows and O5 releases the pass out of the trap.') },
  ]);

advancedPlay(91, 'pro', 'pro-ice-baseline', T('ICE: kenarda orta yolu reddet', 'ICE: send the side screen away from the middle'),
  T('Top savunmacısı orta omzu alır, uzun dip yolu karşılar. Ters perde yeni yön oluşturabilir.', 'The guard denies middle and the big contains baseline. A re-screen can change the route.'),
  { D1: T('Orta omuz önünde kal, dip yardımını duy.', 'Hold the middle shoulder and hear baseline help.'), D5: T('Dip sürüşünü çizgi içinde önden karşıla.', 'Contain the baseline drive from inside the floor.'), O5: T('Top geri çıkarsa sabit yeni açı kur.', 'Set a stationary new angle if the guard retreats.') }, [
    { o: { O1: p(12.6, 8), O2: p(13.9, 1.6), O3: p(1.4, 1.8), O4: p(3, 8.6), O5: p(9.8, 7.2) }, d: { D1: p(11.4, 7.8), D2: p(12.7, 2.4), D3: p(2.6, 2.7), D4: p(3.9, 8), D5: p(10.5, 5.5) }, ball: 'O1', text: T('D1 kenar perdesinin orta tarafında durur; D5 aşağıda.', 'D1 sits on the middle shoulder while D5 stays below.') },
    { o: { O5: p(11, 7.1), O1: p(13.1, 6.3) }, d: { D1: p(12, 7), D5: p(12, 4.9) }, ball: 'O1', arrows: [screen('O5'), dribble('O1', 2)], text: T('D1 orta yönü alır. O1 dipte D5’i önünde bulur.', 'D1 denies middle. O1 sees D5 waiting below the drive.') },
    { o: { O1: p(13.5, 8.4), O5: p(12.6, 7.4) }, d: { D1: p(11.8, 8.2), D5: p(11.6, 5.8) }, ball: 'O1', arrows: [dribble('O1'), screen('O5', 2)], text: T('O1 geri çıkar, O5 ters açıyla sabitlenir.', 'O1 retreats; O5 sets a new stationary angle.') },
    { o: { O1: p(10.1, 9.5) }, d: { D1: p(11.1, 9.2), D5: p(10.6, 6.8) }, ball: 'O1', arrows: [dribble('O1', 1, [p(12.4, 9.4)])], text: T('Yeni üst açı savunmayı yeniden yön değiştirmeye zorlar.', 'The flipped angle makes the defense change direction again.') },
  ], 'savunma');

advancedPlay(92, 'pro', 'pro-blitz-pocket', T('Blitz ve kısa devrilme çıkışı', 'Blitz and the pocket release'),
  T('İki kişi topa çıkar, kısa devrilen topu baskının arkasına taşır ve düşük yardımı çeker.', 'Two jump the ball; a short roll releases the pressure and draws low help.'),
  { O5: T('Devirmeyi kısa tut, O4’ün savunmacısını oku.', 'Roll short and read O4’s defender.'), D4: T('Kısa pencerede yardım ederken dipteki alıcıyı seslendir.', 'Help on the short roll and call the low receiver.') }, [
    { o: { O1: p(10.9, 10), O2: p(13.3, 5.3), O3: p(3.1, 7.8), O4: p(3, 2.2), O5: p(8.9, 8.2) }, d: { D1: p(10.2, 9.2), D2: p(12.3, 5.1), D3: p(4.2, 7.1), D4: p(4.1, 3.2), D5: p(8.3, 7.3) }, ball: 'O1', text: T('O5 top perdesine gelir. D5 yukarı basmaya hazır.', 'O5 approaches for a ball screen. D5 prepares to jump.') },
    { o: { O1: p(10.2, 11), O5: p(9.2, 8.8) }, d: { D1: p(10.9, 10.4), D5: p(9.4, 10.2), D4: p(5, 3.6) }, ball: 'O1', arrows: [screen('O5'), dribble('O1', 2)], text: T('D1 ve D5 topa çıkar. O5 sırtlarının arkasındaki cebi görür.', 'D1 and D5 blitz the ball. O5 sees the pocket behind them.') },
    { o: { O5: p(7.1, 5.9) }, d: { D4: p(5.9, 4.8), D3: p(4.7, 6.9) }, ball: 'O5', arrows: [cut('O5'), pass('O1', 'O5', 2)], text: T('O5 kısa durup topu faul çizgisine yakın alır.', 'O5 stops short and catches near the foul line.') },
    { o: { O4: p(3.5, 2.1) }, d: { D4: p(6.6, 5.1), D3: p(4.7, 5.7) }, ball: 'O4', arrows: [cut('O4'), pass('O5', 'O4', 2)], text: T('D4 öne çıkar; O5 alçak arkada O4’ü bulur.', 'D4 commits up; O5 finds O4 behind the low help.') },
  ], 'savunma');

advancedPlay(93, 'pro', 'pro-zone-gap', T('2-3 arasına dirsek bağlantısı', 'Elbow connection against 2-3'),
  T('Kanat pası üst çizgiyi açar; içerideki alıcı alt savunmanın ilk adımını okur.', 'A wing pass stretches the top and the inside receiver reads the low step.'),
  { O5: T('İki üst oyuncu ayrılınca dirsekte pas göster.', 'Show at the elbow once both top defenders widen.'), D5: T('İç topa çıkarken alçak alıcıyı takımına çağır.', 'Call the low target as you step to the high catch.') }, [
    { o: { O1: p(7.5, 11), O2: p(12.8, 7.4), O3: p(2, 7.5), O4: p(12, 2), O5: p(7.2, 4.8) }, d: { D1: p(5.8, 8.1), D2: p(9.2, 8), D3: p(3.7, 3.1), D4: p(11.1, 3.2), D5: p(7.5, 3) }, ball: 'O1', text: T('2-3’ün iki üstü dar. O5 içeride arayı kolluyor.', 'The top two stay narrow; O5 waits inside the gap.') },
    { o: { O5: p(8.5, 6.3) }, d: { D2: p(11.4, 7.5), D1: p(5.7, 8.3), D4: p(11.5, 4) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O5', 2)], text: T('Kanat pası D2’yi dışa çeker ve O5 dirsekte görünür.', 'The wing entry pulls D2 wide and reveals O5 at the elbow.') },
    { d: { D5: p(8.1, 5.1), D4: p(10.1, 4) }, ball: 'O5', arrows: [pass('O2', 'O5')], text: T('O5 içeride alır. D5 yukarı, D4 orta yardıma döner.', 'O5 catches inside. D5 steps up and D4 shrinks middle.') },
    { d: { D4: p(10.8, 3.3), D5: p(8.9, 5.5) }, ball: 'O4', arrows: [pass('O5', 'O4')], text: T('O5 bağımsız açıdaki kısa köşeye pası taşır.', 'O5 passes to the short corner on a separate angle.') },
  ]);

advancedPlay(94, 'pro', 'pro-press-middle', T('Tam saha presine orta bağlantı', 'Middle release against full-court pressure'),
  T('Kısa alıcı baskıyı kenara çeker, orta pas iki tarafta yeni çıkış üretir.', 'A short catch draws the press wide and a middle pass gives two new exits.'),
  { O1: T('Çıkarınca çizgiden içeri gir ve geri destek ver.', 'Step in after the inbound and show as safety.'), O5: T('İlk savunma çizgisinin arkasında ortayı doldur.', 'Fill the middle behind the first line of pressure.'), D3: T('Kenar sıkışmasında orta hattı açık bırakma.', 'Do not abandon the middle during the sideline trap.') }, [
    { o: { O1: p(8, 28.6), O2: p(12.5, 24.4), O3: p(2.2, 20), O4: p(10.7, 13.1), O5: p(7.2, 21.6) }, d: { D1: p(8.8, 26.7), D2: p(11.2, 23.4), D3: p(5.4, 21.8), D4: p(9.9, 15.5), D5: p(6.1, 19.6) }, ball: 'O1', text: T('Dip çıkışında kısa, orta ve derin üç farklı yükseklik hazır.', 'The baseline inbound has short, middle and deep levels.') },
    { o: { O1: p(8.8, 26.9), O2: p(13.3, 23.8) }, d: { D1: p(11.3, 25.6), D2: p(12.6, 22.9), D3: p(4.4, 21) }, ball: 'O2', arrows: [cut('O2'), pass('O1', 'O2', 2), cut('O1', 3)], text: T('Kısa pas kenar baskısını çeker. Çıkaran oyuncu geri destek olur.', 'The short pass draws the sideline pressure; the inbounder becomes safety.') },
    { o: { O5: p(8.1, 20.5) }, d: { D1: p(12.2, 25), D2: p(12.8, 22.7), D5: p(7, 18.5) }, ball: 'O5', arrows: [cut('O5'), pass('O2', 'O5', 2)], text: T('O5 ilk baskı çizgisinin arkasında ortada yakalar.', 'O5 catches in the middle behind the first line.') },
    { o: { O3: p(3, 16.9), O4: p(11.4, 11.4) }, d: { D3: p(4.1, 19.3), D4: p(9.1, 14.6), D5: p(7.8, 17.1) }, ball: 'O3', arrows: [cut('O3'), cut('O4'), pass('O5', 'O3', 2)], text: T('Orta alıcı ters kanadı bulur, savunma artık geriye koşar.', 'The middle connector finds the far wing and the defense must retreat.') },
  ], 'pres-geri-donus', 'full');

advancedPlay(95, 'pro', 'pro-horns-twist', T('Horns Twist: iki dirsek, ters açı', 'Horns Twist: two elbows, opposite angle'),
  T('İlk dirseğe yönelen savunmanın ağırlığı ikinci açıyı boşaltır.', 'The first elbow draws commitment and opens the second angle.'),
  { O1: T('İlk yolu tehdit et ve orta açılırsa geri dön.', 'Threaten the first side, then reverse if middle opens.'), D1: T('Ayaklarını kilitlemeden ilk perdeyi karşıla.', 'Meet the first screen without locking your feet.') }, [
    { o: { O1: p(7.5, 11), O2: p(13.3, 2.2), O3: p(1.5, 2.5), O4: p(5.2, 6.7), O5: p(9.9, 6.5) }, d: { D1: p(7.6, 9.9), D2: p(12.3, 2.8), D3: p(2.6, 3.1), D4: p(5.5, 5.7), D5: p(10.4, 5.5) }, ball: 'O1', text: T('Horns: iki dirsek ve iki derin köşe. O1 iki yolu da görür.', 'Horns shows both elbows and two deep corners.') },
    { o: { O5: p(9.1, 9.2), O1: p(9.7, 10.6) }, d: { D1: p(8.7, 10.1), D5: p(9.8, 7.6), D4: p(5.8, 6.2) }, ball: 'O1', arrows: [screen('O5'), dribble('O1', 2)], text: T('O1 sağ perdeyi tehdit eder. D1 ve D5 sağa yüklenir.', 'O1 threatens right. D1 and D5 load that side.') },
    { o: { O1: p(5.2, 9), O4: p(6.5, 9.2), O5: p(10.9, 8.6) }, d: { D1: p(7.5, 9.6), D4: p(5.7, 7.6), D5: p(10.2, 7.2) }, ball: 'O1', arrows: [screen('O4'), dribble('O1', 2, [p(8.2, 10.8), p(6.1, 10.2)]), cut('O5')], text: T('O4 ters perdeyi kurar; O1 ağırlığı dönmüş D1’in öbür yanından çıkar.', 'O4 flips the angle and O1 exits on the other side of the committed guard.') },
    { o: { O4: p(6.2, 4.2), O1: p(4.6, 7.9) }, d: { D1: p(5.2, 8.8), D4: p(4.9, 6.6), D3: p(3.1, 3.6) }, ball: 'O4', arrows: [cut('O4'), cut('O1'), pass('O1', 'O4', 2)], text: T('D4 topa yanaşınca O4 iç boşluğa devrilir.', 'D4 contains the ball, leaving O4 rolling inside.') },
  ]);
