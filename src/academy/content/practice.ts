import type { PlayerId } from '../../plays/schema';
import type { Block, Option, Tx } from '../types';
import { no, ok, P, scene, tx } from './kit';

const watch = (play: string, note: Tx): Block => ({ t: 'watch', play, note });
const read = (play: string, step: number, you: PlayerId, q: Tx, yes: Option, other: Option): Block => ({
  t: 'watch', play, you, pause: { step, q, options: [{ ...yes, id: 'correct-read' }, { ...other, id: 'other-read' }] },
});
const scenario = (id: string): Block => ({ t: 'scenario', id });

/** Alıştırmalar mevcut bloklardan sonra eklenir. Önceki cevapların blok numaraları korunur. */
export const PRACTICE: Partial<Record<string, Block[]>> = {
  'r-sektirme-pasi': [{
    t: 'drill', title: tx('Göğüs pası ve sektirme pasını karşılaştır', 'Compare a chest pass and a bounce pass'),
    steps: [
      tx('Bir arkadaşın iki büyük adım ötede ellerini göğüs hizasında hazır tutsun. Önce bir göğüs pası ver.', 'Ask a partner two big steps away to show their hands at chest height. Start with a chest pass.'),
      tx('Şimdi topu yere bir kez sektir. Arkadaşın topu bel hizasında yakalayana kadar sektirme noktasını değiştir.', 'Now bounce the ball once. Adjust the bounce point until your partner catches it around waist height.'),
    ],
    reps: tx('Her pas türünden üç tane, sonra roller değişsin.', 'Three of each pass, then swap roles.'),
  }],
  'r-kisa-pas': [{
    t: 'pass', q: tx('Kapalı uzun pas yerine yakındaki boş arkadaşına dokun.', 'Tap the nearby open teammate instead of forcing the long pass.'),
    scene: scene({ O1: P(7.5, 11), O2: P(10.4, 10), O3: P(2, 3.8), D1: P(4.7, 7.1) }, 'O1'),
    you: 'O1', open: ['O2'], why: tx('2 yakında ve pas yolu boş. 3’e giden yolu X1 kapatıyor.', '2 is nearby and the lane is clear. X1 closes the lane to 3.'),
  }],
  'r-dis-el': [{
    t: 'drill', title: tx('Uzak eli bul', 'Find the outside hand'),
    steps: [
      tx('Arkadaşın pas isterken iki yanında birer işaret olsun. Koçun savunmacının hangi işarette olduğunu söylesin.', 'Put a marker on each side of your partner. Ask your coach to call which marker represents the defender.'),
      tx('Pası savunmacıdan uzak ele ver. Taraf değiştiğinde diğer eli hedefle.', 'Pass to the hand farther from the defender. Switch hands when the defender switches sides.'),
    ],
    reps: tx('Her tarafa üç pas, sonra roller değişsin.', 'Three passes to each side, then swap roles.'),
  }],
  'r-riskli-pas': [{
    t: 'pass', q: tx('İki savunmacı pas yolunu kapatıyor. Güvenli çıkışı seç.', 'Two defenders block a passing lane. Pick the safe outlet.'),
    scene: scene({ O1: P(7.5, 10), O2: P(12.5, 8.5), O3: P(2.5, 5), D1: P(5, 7.6), D2: P(3.9, 6.2) }, 'O1'),
    you: 'O1', open: ['O2'], why: tx('2’nin yolu açık. 3’e giden pas iki savunmacının önünden geçiyor.', 'The lane to 2 is clear. The pass to 3 goes past two defenders.'),
  }],
  'r-pas-sonrasi-secim': [read('pas-yer-degistir', 1, 'O1', tx('1 pas verdi. Boş sağ kanat varsa hangi hareket düzeni açık tutar?', '1 passed. With an empty right wing, which move preserves spacing?'),
    ok('Sağ kanada açıl', 'Move to the right wing', '3 topu alırken 1 açılır ve 2 boşalan tepeyi doldurur.', '1 moves wide as 3 catches, and 2 fills the top.'), no('Topun yanına git', 'Go stand next to the ball', 'İki hücumcu aynı noktada toplanır.', 'Two attackers end up in the same spot.'))],
  'r-potaya-sur': [{
    t: 'draw', q: tx('Savunmacı sağını kapatıyor. Soldaki boş koridordan potaya koşu yolu çiz.', 'The defender blocks your right. Draw a route to the rim through the open left lane.'),
    scene: scene({ O1: P(6, 8.6), D1: P(8, 6.3), O2: P(12, 4) }, 'O1'),
    you: 'O1', to: P(6.7, 2.3), radius: 1.35, avoid: 'D1',
    why: tx('Soldan boyalıya inmek savunmacıya temas etmeden potaya yaklaşmanı sağlar.', 'The left lane gets you close to the basket without crossing the defender.'),
  }],
  'r-hizli-mi': [
    watch('ikiye-bir', tx('İki hücumcu bir savunmacıya karşı. Topu kaybetmeden sayıya gitmek için savunmacının yaklaşmasını izle.', 'Two attackers face one defender. Watch the defender commit before the scoring pass.')),
    read('erken-organize', 0, 'O1', tx('Bu kez savunmacılar yerlerini aldı. Şimdi ne yaparsın?', 'This time the defenders are back. What do you do now?'),
      ok('Topu koruyup yerleşirim', 'Keep the ball and set up', 'Savunma yerleşmişken hareketle fırsat yaratabilirsin.', 'Create a chance with movement once the defense is set.'), no('Kalabalığa doğru hemen sürerim', 'Drive straight into traffic', 'Sayı üstünlüğü yok, top kaybı riski artar.', 'You have no numbers advantage, so a turnover is more likely.')),
  ],
  'r-set-nedir': [watch('set-14', tx('1 pas veriyor, potaya kat ediyor ve 3 kanada çıkıyor. İlk pas ile sonraki iki hareketi takip et.', 'Follow the first pass, then watch 1 cut to the basket and 3 move to the wing.'))],
  'rs-bitiris-cesitleri': [read('ikiye-bir', 2, 'O2', tx('2 pası aldı, savunmacı topun gerisinde. Hangi bitiriş daha uygun?', '2 catches and the defender is behind the play. Which finish fits?'),
    ok('Dengeyle çembere turnike', 'A balanced layup at the rim', 'Önündeki yol boş ve potaya yakınsın.', 'You have a clear path and are close to the basket.'), no('Açı kapanana kadar bekle', 'Wait until the angle closes', 'Beklemek savunmaya yetişme fırsatı verir.', 'Waiting lets the defender catch up.'))],
  'rs-alani-kapatma': [read('surus-kose-kay', 1, 'O3', tx('1 içeri sürerken 3 olarak pas açısını nasıl korursun?', 'As 3, how do you keep a passing angle while 1 drives?'),
    ok('Köşeye kayarım', 'Slide to the corner', 'Köşe pas açısı açar ve sürüş koridoru boş kalır.', 'The corner opens a passing angle and leaves the driving lane clear.'), no('1’in önüne aynı koridora kat ederim', 'Cut into the same lane in front of 1', 'Aynı koridoru kullanmak topu ve savunmayı bir araya getirir.', 'Sharing the lane crowds the ball and defenders.'))],
  'rs-kat-sonrasi-cik': [read('cut-fill-3out', 2, 'O1', tx('1 kat etti, pas gelmedi. 3 tepeyi dolduruyor. 1 nerede alan açar?', '1 cut without getting a pass, and 3 fills the top. Where should 1 go to create space?'),
    ok('Boş sol kanada', 'To the empty left wing', 'Boyalı alan bir sonraki kat için boşalır.', 'The paint clears for the next cut.'), no('Potanın altında kalır', 'Stay under the basket', 'Potanın altında beklemek sonraki oyuncunun yolunu kapatır.', 'Waiting under the rim blocks the next cut.'))],
  'rs-fintle-ac': [{
    t: 'pass', q: tx('Sol tarafa yaptığın fintten sonra X1 oraya kaydı. Açılan pas yolunu seç.', 'After your fake to the left, X1 shifted there. Pick the passing lane that opened.'),
    scene: scene({ O1: P(7.5, 10), O2: P(11.5, 6.5), O3: P(3.5, 6.5), D1: P(5.5, 8.2) }, 'O1'),
    you: 'O1', open: ['O2'], why: tx('Fint savunmacıyı sola çekti ve 2’ye giden yolu boşalttı.', 'The fake moved the defender left and cleared the lane to 2.'),
  }],
  'rs-savunma-sozleri': [read('perdeye-karsi', 1, 'D5', tx('5 perdeyi kuruyor, X1 onu göremiyor. X5 ne söyler?', '5 is setting a screen that X1 cannot see. What does X5 call?'),
    ok('Perde var!', 'Screen!', 'Kısa uyarı X1’e karar vermek için zaman kazandırır.', 'A short call gives X1 time to decide.'), no('Ben boşum!', 'I’m open!', 'Şu anda takım savunma yapıyor. Arkadaşının ihtiyacı olan bilgi perde.', 'Your team is defending. Your teammate needs to hear about the screen.'))],
  'rs-yardim-zamani': [watch('yardim-ve-don', tx('X3, 2 savunmacısını geçene kadar yardım pozisyonunda bekler. Öne çıktığı anı izle.', 'X3 waits in help position until 2 beats the defender. Watch when X3 steps up.'))],
  'rs-gereksiz-yardim': [read('yardim-ve-don', 0, 'D3', tx('2 henüz X2’yi geçmedi. X3 olarak ne yaparsın?', '2 has not beaten X2 yet. What should you do as X3?'),
    ok('Yardım konumunda topu ve 3’ü izlerim', 'See 3 and the ball from help position', 'Böylece yardım gerekirse çıkıp pas gelirse geri dönebilirsin.', 'You can help if needed and still recover on a pass.'), no('Hemen 2’ye iki kişi gideriz', 'Double-team 2 immediately', 'Erken ayrılırsan 3’e açık pas çıkar.', 'Leaving early gives 3 an open pass.'))],
  'rs-baski-sakinlik': [watch('sikisana-destek', tx('2 topu korurken 1 hemen yanına yığılmaz. Açıyı açan kısa pası izle.', 'While 2 protects the ball, 1 creates an angle instead of crowding. Watch for the short outlet.'))],
  'rs-set-isaret': [watch('set-14', tx('Koçunuz 1–4 dediğinde önceki harekete geçmeden tepe, iki dirsek ve iki köşeyi bul.', 'When your coach calls 1–4, identify the top, both elbows and both corners before the first move.'))],
  'rs-arkadasini-tahmin': [read('arka-kapi', 1, 'O1', tx('Pas yolu kapalı. 2’nin bir sonraki hamlesine nasıl hazırlanırsın?', 'The lane is denied. How can you prepare for 2’s next move?'),
    ok('2’nin savunmacısının arkasına katını beklerim', 'Watch for 2 to cut behind the defender', 'Açılan pas yoluna topu 2’nin önüne gönder.', 'When the lane opens, lead 2 with the pass.'), no('Aynı pası hemen kanada zorlarım', 'Force the original pass to the wing', 'Savunmacı kanada giden yolu kapatıyor.', 'The defender is denying the pass to the wing.'))],
  'rs-hucumdan-savunmaya': [watch('geri-donus', tx('Top rakibe geçince en yakın savunmacının topa, diğerlerinin potaya yöneldiğini izle.', 'When possession changes, watch the closest defender pick up the ball and the others protect the rim.'))],
  'as-lob-pivot': [{
    t: 'persp', scene: scene({ O1: P(10.6, 7.2), O5: P(8.2, 2.5), O3: P(3.9, 5.7), D5: P(9.5, 4), D3: P(7.7, 2.2) }, 'O1'), assess: true,
    asks: [
      { you: 'O1', q: tx('X5 önde, X3 arkada yardımda. Pasörün güvenli kararı?', 'X5 fronts the post and X3 is behind in help. What is the safe read for the passer?'),
        options: [{ ...ok('Topu 3’e çevir', 'Swing to 3', 'Yardımcı savunma pota arkasındaki boşluğu kapatıyor.', 'The helper closes the space behind the post.'), id: 'swing' }, { ...no('Havadan 5’e ver', 'Lob to 5', 'X3 havadan gelen pası kesebilir.', 'X3 can pick off the lob.'), id: 'lob' }] },
      { you: 'O5', q: tx('Top karşı kanada giderken 5 olarak ne yaparsın?', 'As 5, what do you do when the ball swings to the opposite wing?'),
        options: [{ ...ok('Konumumu pas açısına göre yeniden alırım', 'Re-establish position for the new passing angle', 'Topun tarafı değişince savunmanın önünde ve arkasında kalan boşluk değişir.', 'A ball reversal changes the available space around the defense.'), id: 're-seal' }, { ...no('Her koşulda aynı yerde beklerim', 'Stay in exactly the same spot', 'Yeni pas açısı farklıdır.', 'The new passing angle is different.'), id: 'wait' }] },
    ],
  }],
  'as-pivot-top-alinca': [read('high-low', 3, 'O3', tx('5 potaya yakın topu aldı. Dış oyuncu olarak pas açısını nasıl korursun?', '5 catches near the rim. As a perimeter player, how do you keep a passing angle?'),
    ok('Savunmacının gölgesinden çıkıp dışarıda hazır dururum', 'Move out of the defender’s shadow and stay ready outside', '5’in hem bitiriş hem de dış pas seçeneği olur.', '5 has both a finish and an outlet.'), no('Pota altında 5’in yanına girerim', 'Join 5 under the basket', 'Yardımcı savunmayı 5’in yanına götürürsün.', 'You bring another defender to 5.'))],
  'as-perdeyi-oku': [read('down-screen', 1, 'O3', tx('3’ün savunmacısı perdenin hemen arkasından kovalarsa neyi okursun?', 'If 3’s defender trails closely around the screen, what is the read?'),
    ok('Pota yolu açıksa perdenin çevresinden kıvrılırım', 'Curl around the screen if the lane to the rim is open', 'Perde seni arkadan gelen savunmacıdan ayırır. Yardımın yerini kontrol et.', 'The screen separates you from the trailing defender. Check the help.'), no('Savunmacıya doğru geri koşarım', 'Run back into the defender', 'Perdenin açtığı avantaj kaybolur.', 'You give up the advantage the screen created.'))],
  'as-perde-reddet': [{
    t: 'draw', q: tx('X2 çıkacağın tarafı kapattı. Perdeyi reddedip soldan potaya kat et.', 'X2 jumped to the side of the screen. Reject it and cut left toward the rim.'),
    scene: scene({ O2: P(4.1, 7.3), O4: P(6, 6.3), D2: P(5.3, 7), O1: P(10, 9.2) }, 'O1'),
    you: 'O2', to: P(6.4, 2.3), radius: 1.4, avoid: 'D2',
    why: tx('Üst taraf kapalı, sol dip yolundan savunmacının arkasına geçebilirsin.', 'The high side is denied. The left baseline lane gets you behind the defender.'),
  }],
  'as-pnr-reddet': [{
    t: 'draw', q: tx('X1 perde tarafını önden kapatıyor. Boş taraftan potaya sürüş yolu çiz.', 'X1 jumps ahead to deny the screen side. Draw the drive through the open side.'),
    scene: scene({ O1: P(8.3, 8.3), O5: P(10.2, 7.1), D1: P(9.5, 7.5), D5: P(11.2, 3.8) }, 'O1'),
    you: 'O1', to: P(6.7, 2.2), radius: 1.4, avoid: 'D1',
    why: tx('Topu sol koridora sür. Sana doğru kayan ikinci bir savunmacı görürsen pas açısını ara.', 'Drive into the left lane. Look for a pass if a second defender rotates over.'),
  }],
  'as-perdeci-zit-hareket': [read('down-screen', 2, 'O1', tx('3 perdeni kullanıp yukarı açıldı. 1 olarak boşluğu nerede korursun?', '3 used your screen and flared up. Where should you go as 1?'),
    ok('Potaya dönerim', 'Turn toward the basket', '3 dışarı, 1 içeri gidince iki ayrı tehdit kalır.', '3 outside and 1 inside create two distinct threats.'), no('Ben de aynı kanada açılırım', 'Go to the same wing', 'İki oyuncu aynı pas noktasında toplanır.', 'Two players crowd the same passing spot.'))],
  'as-perde-cagir': [watch('perdeye-karsi', tx('Perde kurulmadan hemen önce hangi iki oyuncunun sözlü işaret vermesi gerektiğini düşün. Hücum perdeyi haber verir, savunma eşleşmesini uyarır.', 'Before the screen arrives, identify who needs to speak. The offense signals the screen and the defense alerts the teammate.'))],
  'as-iki-adam-tut': [read('top-tarafi-yardim-tarafi', 2, 'D3', tx('Top diğer kanatta. X3 olarak nerede beklemelisin?', 'The ball is on the opposite wing. Where do you wait as X3?'),
    ok('İçeri kayıp topu ve oyuncuları görürüm', 'Shift inside and see the ball and players', 'Pas gelirse çıkabileceğin bir mesafede kal.', 'Stay close enough to close out on a pass.'), no('Adamıma yapışıp topa sırtımı dönerim', 'Faceguard my player with my back to the ball', 'Topun pasını ve sürüşünü geç fark edersin.', 'You see the drive or pass too late.'))],
  'as-sayi-sonrasi-esles': [read('geri-donus', 2, 'D1', tx('Kendi oyuncun geride ama önünde potaya koşan boş bir rakip var. Öncelik?', 'Your matchup is behind you but an open opponent is running to the rim. What comes first?'),
    ok('Potaya en yakın tehdidi al', 'Pick up the nearest threat to the rim', 'Önce hızlı sayıyı engelle, sonra eşleşmeyi konuş.', 'Stop the quick score, then communicate the matchups.'), no('Boş rakibi geçip kendi eşleşmeni ara', 'Run past the open player to find your original matchup', 'Rakibe açık turnike yolu kalır.', 'That leaves an uncontested path to the rim.'))],
  'as-savunma-ribaund-takim': [read('takim-kutu', 1, 'D3', tx('Şut havada, rotasyonda başka bir hücumcunun yanındasın. İlk hareketin?', 'The shot is up and rotation put you next to a different attacker. What comes first?'),
    ok('Yakındaki tehdidi bul ve ribaund yolunu kapat', 'Find the nearby threat and box them out', 'Beş savunmacı bu işi paylaştığında topa giden koridorlar kapanır.', 'When all five defenders share the job, the rebounding lanes close.'), no('Herkesten önce topa koş', 'Run straight to the ball', 'Yakın hücumcu arkandan ribaunda girebilir.', 'The nearby attacker can rebound behind you.'))],
  'as-show-recover': [read('hedge', 1, 'D5', tx('X5 olarak perde yanında topu yavaşlattın. X1 geri geldi. Nereye dönersin?', 'As X5, you slowed the ball at the screen. X1 has recovered. Where do you go?'),
    ok('Potaya dönen 5’e', 'Back to 5 rolling to the rim', 'Kısa çıkışın ardından pota arkası korunur.', 'Recovering after the show protects the rim.'), no('Sürekli topun peşinde kalırım', 'Stay with the ball permanently', 'Dönen 5 potaya boş gider.', 'The roller gets a clear path to the rim.'))],
  'as-ustten-alttan': [read('perdeye-karsi', 1, 'D1', tx('Top süren şutuyla tehlikeli. X5 perdeyi haber verdi. X1 hangi tarafı seçer?', 'The ball handler is a strong shooter and X5 called the screen. Which way should X1 go?'),
    ok('Topun bulunduğu üst taraftan', 'Over the screen on the ball side', 'Şut için boşluk bırakmadan takip edebilirsin.', 'That keeps you close enough to contest the shot.'), no('Çember tarafında geride kalırım', 'Stay underneath on the rim side', 'Bu şutçuya perdenin arkasında boş şut verir.', 'That concedes a shot behind the screen.'))],
  'as-perde-savunma-sec': [
    watch('drop', tx('X5’in topu ve dönen oyuncuyu önde tutmak için geri çekildiği ana bak.', 'Watch X5 drop to keep both the ball and roller in front.')),
    watch('switch', tx('X1 ve X5’in yeni eşleşmelerini drop düzeniyle karşılaştır.', 'Compare X1 and X5 taking new matchups with how they defend the drop.')),
  ],
  'as-zona-karsi-bosluk': [{
    t: 'zone', zone: 'ftLine', q: tx('İki üst savunmacının arkasındaki yüksek postu, serbest atış çizgisi çevresinde seç.', 'Select the high post near the free-throw line behind the two top defenders.'),
    scene: { play: 'zon-23', step: 0 }, why: tx('Yüksek post pası savunmanın iki hattı arasında karar vermesini gerektirir.', 'A high-post pass forces a decision between the two lines of defense.'),
  }],
  'as-alan-mi-adam-mi': [read('zon-23', 1, 'O1', tx('Top kanada gittiğinde savunmanın tamamı kendi bölgelerini koruyarak kaydı. Hangi düzeni görüyorsun?', 'The whole defense shifted toward the wing while guarding areas. Which defense do you see?'),
    ok('Alan savunması', 'Zone defense', 'Savunmacılar topa doğru birlikte kayıyor ve bölgeyi paylaşıyor.', 'The defenders shift together while sharing areas.'), no('Adam adama', 'Man-to-man', 'Adam adama savunmada oyuncular öncelikle eşleşmelerini takip eder.', 'In man-to-man defense, players primarily follow their matchups.'))],
  'as-guvenlik-oyuncusu': [read('blob-cizgi', 1, 'O1', tx('Pota ve iki köşe kapalı. Gerideki güvenlik çıkışı kim?', 'The rim and both corners are denied. Who is the safety outlet behind the play?'),
    ok('Tepeye açılan 3', '3 at the top', '3 geride pas açısı veriyor ve takım topu koruyor.', '3 gives a safe outlet and keeps the possession alive.'), no('Potaya kat eden 5', '5 cutting to the basket', 'Bu örnekte pota pası savunma tarafından kapatıldı.', 'In this example, the rim pass is denied.'))],
  'as-cikaran-geri-gir': [read('yan-cizgi-basit', 2, 'O2', tx('Pası verdin ve top artık oyunda. 2 olarak bir sonraki hareket?', 'Your pass is complete and the ball is live. What comes next as 2?'),
    ok('Sahaya girip boş kanadı doldur', 'Step in and fill the open wing', 'Arkadaşına geri pas açısı ve takıma genişlik sağlar.', 'You give the receiver a return-pass angle and keep the floor wide.'), no('Çizginin dışında bekle', 'Wait out of bounds', 'Takım bir pas seçeneğini kaybeder.', 'The team loses a passing option.'))],
  'as-cikis-isaretleri': [watch('blob-cizgi', tx('İşaretten hemen sonra 5’in potaya, 2 ve 4’ün köşelere, 3’ün tepeye ayrı ayrı açılışını izle.', 'On the signal, watch 5 cut to the basket, 2 and 4 clear to the corners, and 3 lift to the top.'))],
  'as-erken-hucum': [
    watch('ikiye-bir', tx('Savunma eksik. Top sürenin pas zamanını izle.', 'The defense is outnumbered. Watch the ball handler time the pass.')),
    watch('erken-organize', tx('Savunma geri döndü. İlk pas verilmeden önce takımın boşluk oluşturmasını izle.', 'The defense is back. Watch the offense create spacing before the first pass.')),
    scenario('as-ikinci-dalga'),
  ],
  'as-uzun-cikis-pasi': [{
    t: 'pass', q: tx('Ribaund sende. Öndeki 2’nin pas yolunda X1 var. Hangi çıkış pası güvenli?', 'You have the rebound. X1 sits in the lane to 2 upcourt. Which outlet is safe?'),
    scene: scene({ O5: P(7.8, 26), O1: P(12.3, 23.5), O2: P(4.8, 9), D1: P(6.1, 16) }, 'O5', 'full'),
    you: 'O5', open: ['O1'], why: tx('1 yakında ve açık. X1 uzun pasın üzerinden geçeceği koridorda.', '1 is close and open. X1 can contest the long outlet.'),
  }],
  'as-ribaund-mu-don-mu': [{
    t: 'persp', scene: { play: 'takim-kutu', step: 1 }, assess: true,
    asks: [
      { you: 'O1', q: tx('Takım planında 1 geriye dönecek. Şut elinden çıktı. Görevin?', 'The team plan sends 1 back. The shot is up. What is your job?'),
        options: [{ ...ok('Geri koşup ilk pası geciktir', 'Get back and slow the outlet', 'Takımın potaya kadar açık koridor bırakmaz.', 'The team avoids giving up an open route to the rim.'), id: 'get-back' }, { ...no('Hemen boyalıya dal', 'Crash the paint', 'Geri dönüşten sorumlu oyuncu arkayı boş bırakır.', 'The assigned safety would leave the backcourt open.'), id: 'crash' }] },
      { you: 'O5', q: tx('Takım planında 5 ribaunda gidecek. Şut havada. Görevin?', 'The team plan sends 5 to the glass. The shot is up. What is your job?'),
        options: [{ ...ok('Rakibin yanından boş ribaund yolunu ara', 'Find a rebounding lane around the defender', 'Potaya yakın oyuncu ikinci şans yaratabilir.', 'A player near the rim can create a second chance.'), id: 'find-lane' }, { ...no('Rakibi arkadan it', 'Push the defender from behind', 'Temas hatalıdır ve top kazanma şansını azaltır.', 'That is illegal contact and reduces your chance of getting the ball.'), id: 'push' }] },
    ],
  }],
  'as-eslesme-ara': [read('switch', 2, 'O1', tx('Perde değişiminden sonra 5’i kısa savunmacı tutuyor. Topu nereye yönlendirirsin?', 'After the switch, a smaller defender guards 5. Where do you look to move the ball?'),
    ok('Pas yolu açılırsa potaya yakın 5’e', 'To 5 near the rim if the lane is clear', 'Önce yardıma bak, sonra uygun açıdan eşleşmeyi kullan.', 'Check the help, then use the matchup from a good angle.'), no('Yardımı görmeden kapalı uzun pas atarım', 'Force a long pass without checking the help', 'Yardım erkense pas kesilebilir.', 'Early help can intercept it.'))],
  'as-sut-secimi-skor': [
    watch('son-hucum', tx('Beraberlikte son şut için yardımın kimden geldiğini izle. Skor değişse aynı şutu ister miydin?', 'With the score tied, see who helps on the last shot. Would you want the same shot with a different score?')),
    scenario('as-uclik-lazim'),
  ],
};
