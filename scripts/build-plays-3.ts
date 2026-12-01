/**
 * Rookie Akademi için eklenen oyunlar (29–39). Çıktı src/plays/*.json; esas kaynak JSON'lardır.
 * Kullanım: npx vite-node scripts/build-plays-3.ts  (29–39 dosyalarının üzerine yazar)
 */
import { build, p, cut, dribble, pass, screen, BASE } from './playkit';

// 29 Boyalı alanda 3 saniye
build('29-uc-saniye', { id: 'uc-saniye', title: 'Boyalı alanda 3 saniye', category: 'temel', court: 'half', difficulty: 1, summary: 'Top bizdeyken boyalı alanda üç saniyeden fazla durulmaz: gir, say, çık.', defense: 'auto' }, [
  { o: { ...BASE, O5: p(10.6, 3.2) }, ball: 'O1', text: 'Top tepede, 1\'de. 5 boyalı alanın hemen dışında.', focus: { '5': 'Boyalının dışındasın, istediğin kadar durabilirsin.' } },
  { o: { O5: p(8.6, 2.6) }, ball: 'O1', arrows: [cut('O5')], text: '5 topu istemek için boyalı alana girer. Saymaya başlar: bir, iki…', focus: { '5': 'Boyalıdasın: bir, iki…' } },
  { o: { O5: p(10.8, 4.4) }, ball: 'O1', arrows: [cut('O5')], text: 'Pas gelmedi. 5 üçüncü saniye dolmadan boyalıdan çıkar.', focus: { '5': 'Üç olmadan çık!' } },
  { o: { O5: p(8.8, 3.4) }, ball: 'O2', arrows: [pass('O1', 'O2'), cut('O5', 2)], text: 'Top kanada gidince 5 yeniden boyalıya girer. Sayaç baştan başlar.', focus: { '5': 'Çıkıp girince sayaç sıfırlanır.' } },
]);

// 30 L kat
build('30-l-kat', { id: 'l-kat', title: 'L kat ile boşa çık', category: 'temel', court: 'half', difficulty: 2, summary: 'Önce boyalıya düz in, sonra keskin dönüşle kanada çık: yolun L harfi gibi.', defense: 'auto' }, [
  { o: BASE, d: { D3: p(3.2, 6.9) }, ball: 'O1', text: 'Top 1\'de. 3\'ün savunmacısı pas yolunda duruyor.', focus: { '3': 'Savunmacın pas yolunda, onu kandır.' } },
  { o: { O3: p(4.6, 4.4) }, d: { D3: p(4.4, 5.6) }, auto: false, ball: 'O1', arrows: [cut('O3')], text: '3 önce boyalının köşesine doğru iner. Savunmacısı onunla gelir.', focus: { '3': 'İçeri in, savunmacını götür.' } },
  { o: { O3: p(2.2, 6.6) }, d: { D3: p(3.8, 5.4) }, auto: false, ball: 'O3', arrows: [cut('O3', 1), pass('O1', 'O3', 2)], text: '3 keskin dönüp kanada çıkar ve topu alır. Yolu L harfine benzer.', focus: { '3': 'Keskin dön, dışarı çık, elini göster.', '1': 'Dışarı çıkan 3\'e ver.' } },
  { ball: 'O3', text: '3 topu alınca potaya döner: şut, sürüş ya da pas.', focus: { '3': 'Önce potaya bak.' } },
]);

// 31 Pas üçgeni
build('31-ucgen', { id: 'ucgen', title: 'Pas üçgeni: tepe, kanat, köşe', category: 'temel', court: 'half', difficulty: 2, summary: 'Top kanattayken tepe ve köşe ile üçgen kurulur; top süren hep iki seçenek görür.', defense: 'auto' }, [
  { o: { O1: p(7.5, 9), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.8, 1.4), O5: p(10.3, 2.4) }, ball: 'O1', text: 'Top tepede. Oyuncular dış noktalarda.' },
  {
    o: { O4: p(14.2, 1.4), O5: p(4.7, 2.4) }, auto: false,
    d: { D1: p(8.4, 7.0), D2: p(12.2, 5.7), D3: p(5.0, 5.6), D4: p(12.6, 3.4), D5: p(5.4, 3.2) },
    ball: 'O2', arrows: [pass('O1', 'O2'), cut('O4', 2, [p(4.0, 0.9), p(10.0, 0.9)]), cut('O5', 2)],
    text: 'Top sağ kanada gidince 4 sağ köşeye geçer. Tepe, kanat ve köşe bir üçgen kurar.',
    focus: { '2': 'Topu aldın: iki pas seçeneğin var, tepe ve köşe.', '4': 'Köşeye geç, üçgeni kur.' },
  },
  { ball: 'O4', arrows: [pass('O2', 'O4')], text: '2 açık olan köşeye pas verir. Üçgen sayesinde top güvenle döner.', focus: { '4': 'Topu aldın, potaya bak.' } },
  { o: { O2: p(12.6, 4.6) }, ball: 'O2', arrows: [cut('O2'), pass('O4', 'O2', 2)], text: 'Pas veren 2 hareket eder ve top ona geri gelir. Üçgen hep iki seçenek demektir.' },
]);

// 32 Pas ver, yer değiştir
build('32-pas-yer-degistir', { id: 'pas-yer-degistir', title: 'Pas ver, yer değiştir', category: 'temel', court: 'half', difficulty: 1, summary: 'Pas verdikten sonra uzaklaş; arkadaşın senin yerine gelsin, hücum dönsün.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Top tepede, 1\'de.' },
  { ball: 'O3', arrows: [pass('O1', 'O3')], text: '1 topu sol kanattaki 3\'e verir.', focus: { '1': 'Pas verdin. Şimdi uzaklaş.' } },
  { o: { O1: p(11.0, 8.4), O2: p(8.0, 9.4) }, ball: 'O3', arrows: [cut('O1'), cut('O2', 2)], text: '1 sağa, kanada doğru uzaklaşır. 2 de boşalan tepeye gelir.', focus: { '1': 'Toptan uzaklaş, sağ kanada geç.', '2': 'Tepe boş: doldur!' } },
  { ball: 'O2', arrows: [pass('O3', 'O2')], text: '3 topu tepeye, 2\'ye geri verir. Herkes yer değiştirdi, hücum döndü.', focus: { '2': 'Topu aldın, öbür tarafa bak.' } },
]);

// 33 Sürüşte köşeye kay
build('33-surus-kose-kay', { id: 'surus-kose-kay', title: 'Sürüşte köşeye kay', category: 'temel', court: 'half', difficulty: 2, summary: 'Arkadaşın potaya sürerken sürüş yönünde köşeye kay: yardım gelirse boştasın.', defense: 'auto' }, [
  { o: { ...BASE, O3: p(2.1, 6.4), O4: p(4.4, 8.6) }, ball: 'O1', text: 'Top 1\'de. 3 sol kanatta, 4 sol tepede.' },
  { o: { O1: p(5.4, 5.2), O3: p(0.9, 2.0) }, auto: false, d: { D1: p(6.0, 6.0), D3: p(4.4, 3.8), D4: p(5.2, 7.6), D2: p(10.6, 5.0), D5: p(9.6, 2.2) }, ball: 'O1', arrows: [dribble('O1'), cut('O3')], text: '1 sola doğru potaya sürer. 3, sürüşün yönünde köşeye kayar.', focus: { '3': 'Sürüş geliyor: köşeye kay!', '1': 'Potaya sür, kim geliyor bak.' } },
  { ball: 'O3', arrows: [pass('O1', 'O3')], text: '3\'ün savunmacısı yardıma geldi. 1 köşede boş kalan 3\'e verir.', focus: { '3': 'Köşedesin ve boşsun: şuta hazır ol.' } },
]);

// 34 Hücum ribaundu
build('34-hucum-ribaund', { id: 'hucum-ribaund', title: 'Şut gidince potaya git', category: 'temel', court: 'half', difficulty: 1, summary: 'Şut atılınca potaya yönel: kaçan top yere düşmeden yakala.', defense: 'auto' }, [
  { o: BASE, ball: 'O2', text: 'Top sağ kanatta, 2\'de. 2 boş, şut atacak.' },
  { ball: p(7.5, 1.6), arrows: [], text: '2 şutu attı. Top havada!', focus: { '5': 'Şut gitti: potaya dön!', '4': 'Köşeden potaya doğru gel.' } },
  { o: { O5: p(8.6, 2.4), O4: p(5.8, 2.2), O3: p(4.2, 3.8) }, auto: false, d: { D5: p(9.6, 2.6), D4: p(3.0, 2.2), D3: p(3.6, 5.2) }, ball: 'O5', arrows: [cut('O5'), cut('O4'), cut('O3')], text: 'Şut kaçtı. 4 ve 5 potaya gitti, 5 ribaundu kaptı.', focus: { '5': 'Topu en yüksek noktada yakala.' } },
  { o: { O5: p(8.0, 2.2) }, auto: false, ball: 'O5', arrows: [dribble('O5')], text: 'Hücum ribaundu ikinci bir şans demek. 5 yakından atar.' },
]);

// 35 Dip çizgiden sürüş
build('35-dip-surus', { id: 'dip-surus', title: 'Dip çizgiden sürüş', category: 'temel', court: 'half', difficulty: 2, summary: 'Savunmacı dip çizgiyi açık bırakınca oradan sür; arkadaşlar köşeye ve dirseğe kayar.', defense: 'auto' }, [
  { o: { ...BASE, O3: p(1.4, 4.0) }, d: { D3: p(2.6, 4.6) }, auto: true, ball: 'O3', text: 'Top sol taraftaki 3\'te. Savunmacısı onu ortaya itiyor.', focus: { '3': 'Savunmacın ortayı kapatıyor; dip çizgi açık.' } },
  { o: { O3: p(3.8, 1.2), O4: p(4.4, 8.6), O1: p(10.6, 8.6) }, auto: false, d: { D3: p(2.8, 2.6), D4: p(4.6, 7.4), D1: p(9.4, 7.6), D2: p(10.8, 5.0), D5: p(8.8, 2.0) }, ball: 'O3', arrows: [dribble('O3'), cut('O4'), cut('O1')], text: '3 dip çizgi tarafından sürer ama çizgiye basmaz. 4 sol tepeye, 1 sağa kayar.', focus: { '3': 'Dipten sür, çizgiye basma.' } },
  { o: { O5: p(10.4, 3.8) }, ball: 'O5', arrows: [cut('O5'), pass('O3', 'O5', 2)], text: '5\'in savunmacısı 3\'ü durdurmaya gelince 5 boşalır ve pası alır.', focus: { '5': 'Savunmacın gitti: elini göster.' } },
]);

// 36 Adam takibi (savunma)
build('36-adam-takibi', { id: 'adam-takibi', title: 'Adamını takip et', category: 'savunma', court: 'half', team: 'defense', difficulty: 1, summary: 'Adam adama savunmada adamın nereye giderse sen de oraya: hep onunla pota arasında.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Top 1\'de. Herkes kendi adamını tutuyor.', focus: { '3': 'Senin adamın 3. Onu gözünden kaçırma.' } },
  { o: { O3: p(3.0, 0.9) }, ball: 'O1', arrows: [cut('O3')], text: '3 köşeye koşar. 3\'ün savunmacısı da onunla gider.', focus: { '3': 'Adamın köşeye gitti, sen de git.' } },
  { o: { O3: p(4.9, 5.8) }, ball: 'O1', arrows: [cut('O3')], text: '3 dirseğe çıkar. Savunmacısı yine onunla pota arasında kalır.', focus: { '3': 'Hep onunla pota arasında kal.' } },
  { ball: 'O3', arrows: [pass('O1', 'O3')], text: 'Top 3\'e gelince savunmacısı bir kol boyu yaklaşır.', focus: { '3': 'Top adamında: yaklaş, eller hazır.' } },
]);

// 37 Closeout
build('37-closeout', { id: 'closeout', title: 'Yaklaşma: kısa adımlar, eller yukarı', category: 'savunma', court: 'half', team: 'defense', difficulty: 2, summary: 'Yardımdan adamına dönerken hızlı koş, son adımları kısa at, elini kaldır.', defense: 'auto' }, [
  { o: BASE, auto: false, d: { D1: p(7.5, 7.8), D2: p(11.6, 5.4), D3: p(5.2, 4.6), D4: p(2.0, 2.6), D5: p(9.6, 2.0) }, ball: 'O2', text: 'Top sağ kanatta. 3\'ün savunmacısı yardım tarafında, ortada.', focus: { '3': 'Ortadasın: hem topu hem adamını gör.' } },
  { ball: 'O3', auto: false, d: { D3: p(3.2, 5.8), D2: p(11.4, 5.8) }, arrows: [pass('O2', 'O1'), pass('O1', 'O3', 2), cut('D3', 2)], text: 'Top çevrilip 3\'e geldi. Savunmacısı hızla koşar, son adımları kısa atar.', focus: { '3': 'Hızlı koş, sonra kısa adım, el yukarı.' } },
  { o: { O3: p(3.4, 4.2) }, auto: false, d: { D3: p(4.0, 3.6) }, ball: 'O3', arrows: [dribble('O3'), cut('D3')], text: '3 sürmeye kalkar ama savunmacı dengede olduğu için önünü keser.', focus: { '3': 'Dengedeydin: önünü kestin.' } },
]);

// 38 Yan çizgiden basit top çıkarma
build('38-yan-cizgi-basit', { id: 'yan-cizgi-basit', title: 'Yan çizgiden top çıkarma: topa gel', category: 'cizgi-disi', court: 'half', difficulty: 1, summary: 'Yan çizgiden top sokulurken önce uzaklaş, sonra hızla topa gel ve elini göster.', defense: 'auto' }, [
  { o: { O2: p(15.6, 7.0), O1: p(11.8, 6.2), O3: p(7.5, 9.0), O4: p(4.0, 6.0), O5: p(9.0, 3.0) }, ball: 'O2', text: 'Top dışarı çıktı, 2 yan çizgiden oyuna sokacak. 1 savunmacısıyla yakın.', focus: { '1': 'Önce savunmacından uzaklaş.' } },
  { o: { O1: p(13.4, 9.6), O3: p(9.6, 5.0) }, ball: 'O2', arrows: [cut('O1', 1, [p(10.4, 5.0)]), cut('O3')], text: '1 önce içeri gider, sonra hızla topa doğru gelir ve elini gösterir.', focus: { '1': 'İçeri git, sonra topa gel, el göster.' } },
  { ball: 'O1', arrows: [pass('O2', 'O1')], text: '2 topa gelen 1\'e kısa pas verir. Top oyunda!', focus: { '1': 'Topu aldın, potaya dön.' } },
  { o: { O2: p(12.9, 6.4) }, ball: 'O1', arrows: [cut('O2')], text: 'Top çıkaran 2 de hemen sahaya girip kanadı alır.', focus: { '2': 'Pası verdin: sahaya gir, kanadı al.' } },
]);

// 39 Koçun oyunu: 1-4 yüksek
build('39-set-14', { id: 'set-14', title: 'Koçun oyunu: 1-4 yüksek', category: 'set', court: 'half', difficulty: 2, summary: '1 tepede, iki uzun dirseklerde, kanatlar köşelerde. Dirseğe pas, ver-kaç.', defense: 'auto' }, [
  { o: { O1: p(7.5, 9.6), O4: p(4.9, 5.8), O5: p(10.1, 5.8), O2: p(14.2, 1.4), O3: p(0.8, 1.4) }, d: { D3: p(1.8, 2.6), D2: p(13.2, 2.6), D4: p(4.9, 4.6), D5: p(10.1, 4.6) }, ball: 'O1', text: '1-4 yüksek dizilişi: 1 tepede, 4 ve 5 dirseklerde, 2 ve 3 köşelerde.', focus: { '1': 'Tepedesin, oyun seninle başlıyor.', '4': 'Sol dirsektesin, pası bekle.' } },
  { o: { O4: p(4.9, 6.8) }, ball: 'O4', arrows: [cut('O4'), pass('O1', 'O4', 2)], text: '4 biraz yukarı çıkar ve 1 ona pas verir.', focus: { '4': 'Yukarı çık, topu al.', '1': 'Dirseğe ver, sonra koş!' } },
  { o: { O1: p(6.6, 2.8), O3: p(2.0, 6.4) }, ball: 'O4', arrows: [cut('O1'), cut('O3')], text: '1 pası verince potaya kat eder. 3 köşeden kanada çıkar.', focus: { '1': 'Ver ve kaç: potaya!', '3': 'Kanada çık, ikinci seçenek ol.' } },
  { ball: 'O1', arrows: [pass('O4', 'O1')], text: '4 boş kalan 1\'e geri verir. 1 kapalıysa top kanattaki 3\'e gider.', focus: { '4': 'Kat edeni gör; kapalıysa kanada çevir.' } },
]);

void screen;
