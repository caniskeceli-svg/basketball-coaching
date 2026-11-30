/**
 * Öğrenme yolu için eklenen oyunlar (20–28). Çıktı src/plays/*.json; esas kaynak JSON'lardır.
 * Kullanım: npx vite-node scripts/build-plays-2.ts  (20–28 dosyalarının üzerine yazar)
 */
import { build, p, cut, dribble, pass, RIM, BASE } from './playkit';

// Tam sahada geride kalan oyuncular için yardımcı
const TRAIL_O = { O3: p(3.0, 22.0), O4: p(6.0, 24.0), O5: p(9.0, 25.0) };
const TRAIL_D = { D3: p(4.0, 20.5), D4: p(6.6, 22.4), D5: p(9.6, 23.4) };

// 20 Topu sahaya getirme
build('20-top-getirme', { id: 'top-getirme', title: 'Topu sahaya getirme', category: 'temel', court: 'full', difficulty: 1, summary: 'Top kendi sahamızdan güvenle getirilir: 1 boş taraftan sürer, herkes önden koşup yerini alır.', defense: 'none' }, [
  {
    o: { O1: p(8.6, 24.6), O2: p(12.0, 22.4), O3: p(3.0, 22.4), O4: p(5.6, 24.2), O5: p(7.4, 20.6) }, ball: 'O1',
    text: 'Top bizde, kendi sahamızdayız. 1 numara topu getirecek.',
    focus: { '1': 'Topu sen getiriyorsun: başını kaldır, arkadaşlarına bak.' },
  },
  {
    o: { O1: p(10.6, 15.6), O2: p(12.9, 8.4), O3: p(2.1, 8.4), O5: p(9.8, 4.6), O4: p(5.0, 15.0) }, ball: 'O1',
    arrows: [dribble('O1', 1, [p(10.6, 20.2)]), cut('O2'), cut('O3'), cut('O5'), cut('O4')],
    text: '1 topu kendi sahamızdan, boş taraftan ve kenara yapışmadan sürer. Diğerleri önden koşup yerlerine gider.',
    focus: { '1': 'Boş taraftan sür ama kenar çizgiye yapışma.', '2': 'Önden koş, sağ kanadı al.', '3': 'Önden koş, sol kanadı al.', '5': 'Potaya koş, yerini al.', '4': 'Arkadan gel, sol köşeye geç.' },
  },
  {
    o: { O1: p(10.2, 9.4), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.8, 1.4), O5: p(10.3, 2.4) }, ball: 'O1',
    arrows: [dribble('O1'), cut('O2'), cut('O3'), cut('O4', 1, [p(2.4, 7.4)]), cut('O5')],
    text: '1 üç sayı çizgisinin hemen dışında durur. Herkes yerinde, hücum başlıyor!',
    focus: { '1': 'Çizginin dışında dur, kimin boş olduğuna bak.' },
  },
  {
    ball: 'O2', arrows: [pass('O1', 'O2')],
    text: '1, sağ kanattaki 2\'ye pas verip hücumu başlatır. Hep aynı taraftan gelince herkes nereye koşacağını bilir.',
    focus: { '2': 'Topu aldın, potaya dön.' },
  },
]);

// 21 Kanada giriş pası (V kesmesi)
build('21-kanada-giris', { id: 'kanada-giris', title: 'Kanada giriş pası: V kesmesi', category: 'set', court: 'half', difficulty: 1, summary: 'Savunmacın pas yolundaysa önce içeri, sonra hızla dışarı: topu al!', defense: 'auto' }, [
  { o: BASE, d: { D2: p(11.9, 7.2) }, ball: 'O1', text: 'Top 1\'de. 2\'nin savunmacısı pas yolunu kapatıyor, 1 pas veremiyor.', focus: { '2': 'Savunmacın pas yolunda. Onu kandıracağız!' } },
  {
    o: { O2: p(11.4, 4.2) }, d: { D2: p(10.9, 5.2) }, ball: 'O1', arrows: [cut('O2')],
    text: '2 önce potaya doğru iki üç adım atar. Savunmacısı da onunla içeri gelir.',
    focus: { '2': 'Önce içeri yürü, savunmacını da götür.' },
  },
  {
    o: { O2: p(13.0, 7.2) }, d: { D2: p(11.9, 5.8) }, auto: false, ball: 'O2', arrows: [cut('O2', 1), pass('O1', 'O2', 2)],
    text: 'Sonra hızla dışarı fırlar ve topu ister. Yolu V harfine benzediği için buna V kesmesi denir.',
    focus: { '2': 'Hızla dışarı fırla, elini göster!', '1': 'Dışarı fırlayan 2\'ye ver.' },
  },
  {
    ball: 'O2',
    text: '2 topu alınca hemen potaya döner. Şimdi şut, sürüş ya da pas: hepsi mümkün!',
    focus: { '2': 'Topu alınca önce potaya bak.' },
  },
]);

// 22 Topu ters tarafa çevirme
build('22-ters-taraf', { id: 'ters-taraf', title: 'Topu ters tarafa çevir', category: 'set', court: 'half', difficulty: 2, summary: 'Savunma bir tarafa yığılınca topu hızla öbür tarafa geçir.', defense: 'auto' }, [
  { o: BASE, ball: 'O2', text: 'Top sağ kanatta, 2\'de. Bütün savunma sağ tarafa kaydı.' },
  { ball: 'O1', arrows: [pass('O2', 'O1')], text: '2 topu tepedeki 1\'e geri verir.', focus: { '1': 'Topu al ve hemen sola bak.' } },
  {
    d: { D3: p(4.2, 5.9) }, auto: false, ball: 'O3', arrows: [pass('O1', 'O3'), cut('D3')],
    text: '1 topu hemen sol kanattaki 3\'e çevirir. 3\'ün savunmacısı koşarak geliyor ama geç kaldı.',
    focus: { '1': 'Bekleme, hemen çevir!', '3': 'Topu al, savunmacın daha uzakta.' },
  },
  {
    o: { O3: p(4.4, 3.2) }, d: { D3: p(5.4, 4.6) }, auto: false, ball: 'O3', arrows: [dribble('O3')],
    text: '3 potaya sürer. Topu hızlı çevirince savunma hep koşmak zorunda kalır.',
    focus: { '3': 'Savunmacın yetişmeden potaya git!' },
  },
]);

// 23 Sür ve boştakine ver
build('23-sur-ve-ver', { id: 'sur-ve-ver', title: 'Sür ve boştakine ver', category: 'set', court: 'half', difficulty: 2, summary: 'Potaya sür; biri seni durdurmaya gelirse, onun adamı boş kalmıştır.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Top tepede, 1\'de. Herkes yerinde ve aralarda boşluk var.' },
  {
    o: { O1: p(8.0, 4.8) }, auto: false, d: { D1: p(8.7, 6.2), D3: p(6.9, 4.0), D2: p(11.9, 5.8), D4: p(2.2, 2.3), D5: p(9.6, 2.0) }, ball: 'O1',
    arrows: [dribble('O1', 1, [p(7.6, 7.0)])],
    text: '1 potaya sürer. 3\'ün savunmacısı onu durdurmak için önüne çıkar.',
    focus: { '1': 'Potaya sür, önüne kim çıkıyor bak.', '3': 'Yerinde kal, elini göster!' },
  },
  {
    d: { D3: p(3.6, 5.6) }, auto: false, ball: 'O3', arrows: [pass('O1', 'O3', 1), cut('D3', 2)],
    text: '3 boş kaldı! 1 topu ona verir, savunmacı geri koşar ama geç kalır.',
    focus: { '1': 'Seni durduranın adamı boştur: ona ver!', '3': 'Topu al, şuta hazırsın.' },
  },
  {
    auto: false, ball: RIM,
    text: '3 boş şut atar. Kural: savunmacın seni bırakıp yardıma giderse sen boş kalırsın.',
    focus: { '3': 'Boştaysan atmaktan korkma!' },
  },
]);

// Serbest atış çizgisi boyunca yerler (boyalının iki yanı)
const L = 4.55;
const R = 10.45;
const S1 = 2.4;
const S2 = 3.5;
const S3 = 4.6;

// 24 Serbest atış: biz atarken
build('24-serbest-atis-biz', { id: 'serbest-atis-biz', title: 'Serbest atış: biz atarken', category: 'temel', court: 'half', difficulty: 1, summary: 'Kim nerede durur, ne zaman içeri girilir, kaçan top nasıl kapılır?', defense: 'manual' }, [
  {
    o: { O1: p(7.5, 6.3), O4: p(L, S2), O5: p(R, S2), O2: p(12.0, 8.8), O3: p(3.0, 8.8) },
    d: { D4: p(L, S1), D5: p(R, S1), D3: p(L, S3), D2: p(11.9, 7.4), D1: p(7.5, 9.6) }, ball: 'O1',
    text: 'Biz serbest atış atıyoruz. Potaya en yakın yerler rakibin, bizim uzunlar ikinci yerlerde.',
    focus: { '1': 'Sakin ol, dizlerini bük, aynı şekilde at.', '4': 'İkinci yerdesin, hazır bekle.', '5': 'İkinci yerdesin, hazır bekle.', '2': 'Üç sayı çizgisinin dışında bekle.', '3': 'Üç sayı çizgisinin dışında bekle.' },
  },
  {
    ball: p(7.6, 2.0),
    text: 'Top atıcının elinden çıkınca herkes içeri girebilir. Ondan önce boyalıya basmak yasak!',
    focus: { '4': 'Top elden çıkana kadar bekle.', '5': 'Top elden çıkana kadar bekle.' },
  },
  {
    o: { O4: p(6.2, 2.9), O5: p(8.9, 2.9) }, d: { D4: p(5.6, 2.0), D5: p(9.4, 2.0) }, ball: p(8.4, 2.6), arrows: [cut('O4'), cut('O5')],
    text: 'Bizim uzunlar savunmacının yanından içeri sızar. Atış kaçarsa top onlara düşebilir.',
    focus: { '4': 'Savunmacının yanından içeri sız.', '5': 'Savunmacının yanından içeri sız.' },
  },
  {
    ball: 'O5',
    text: 'Hücum ribaundu! Kaçan bir serbest atış, bize yeni bir hücum verebilir.',
    focus: { '5': 'Topu kaptın, iki elinle sıkı tut!' },
  },
]);

// 25 Serbest atış: rakip atarken
build('25-serbest-atis-rakip', { id: 'serbest-atis-rakip', title: 'Serbest atış: rakip atarken', category: 'savunma', court: 'half', team: 'defense', difficulty: 1, summary: 'Potaya en yakın yerler bizim: atış kaçarsa önünü kapat, topu kap.', defense: 'manual' }, [
  {
    o: { O1: p(7.5, 6.3), O4: p(L, S2), O5: p(R, S2), O2: p(12.0, 8.8), O3: p(3.0, 8.8) },
    d: { D4: p(L, S1), D5: p(R, S1), D3: p(L, S3), D2: p(11.9, 7.4), D1: p(7.5, 9.6) }, ball: 'O1',
    text: 'Rakip serbest atış atıyor. Potaya en yakın yerler bizimdir!',
    focus: { '4': 'En yakın yerdesin: hazır ol.', '5': 'En yakın yerdesin: hazır ol.', '1': 'Atıcının arkasındasın, atıcıyı sen kapatacaksın.' },
  },
  {
    ball: p(7.6, 2.0),
    d: { D4: p(5.5, 3.0), D5: p(9.5, 3.0), D1: p(7.5, 5.4) }, arrows: [cut('D4'), cut('D5'), cut('D1')],
    text: 'Top elden çıkınca hemen yanındaki rakibin önüne geç. Biri de atıcının önüne geçip onu kapatır.',
    focus: { '4': 'İçeri adım at, rakibini arkanda tut.', '5': 'İçeri adım at, rakibini arkanda tut.', '1': 'Atıcının önüne geç, onu da kapat!' },
  },
  {
    ball: 'D5',
    text: 'Atış kaçtı, ribaund bizim! Topu iki elle kap, dirseklerini aç.',
    focus: { '5': 'Kaptın! Sıkı tut, hemen kenara bak.' },
  },
  {
    d: { D2: p(13.0, 6.6) }, ball: 'D2', arrows: [cut('D2', 1), pass('D5', 'D2', 2)],
    text: 'Hemen kenara açılan arkadaşa ilk pas: hızlı hücum başlıyor!',
    focus: { '2': 'Kenara açıl, pası iste.', '5': 'Kenardaki arkadaşına ver.' },
  },
]);

// 26 Hızlı hücum: 2'ye 1
build('26-ikiye-bir', { id: 'ikiye-bir', title: 'Hızlı hücum: 2\'ye 1', category: 'hizli-hucum', court: 'full', difficulty: 2, summary: 'İki hücumcu, bir savunmacı: savunmacı gelmezse turnike, gelirse pas.', defense: 'manual' }, [
  {
    o: { O1: p(8.6, 14.0), O2: p(12.0, 14.4), ...TRAIL_O }, d: { D1: p(7.5, 5.2), D2: p(11.6, 19.0), ...TRAIL_D }, ball: 'O1',
    text: '2\'ye 1: iki hücumcu, bir savunmacı. Sayı üstünlüğü bizde!',
    focus: { '1': 'Topu sen sürüyorsun, savunmacıya bak.', '2': 'Geniş koş, 1 ile arana mesafe koy.' },
  },
  {
    o: { O1: p(8.0, 6.8), O2: p(10.6, 3.2) }, d: { D1: p(7.9, 5.4), D2: p(11.6, 13.0), D3: p(4.0, 14.5), D4: p(6.6, 16.5), D5: p(9.6, 17.5) }, ball: 'O1',
    arrows: [dribble('O1'), cut('O2', 1, [p(12.6, 7.0)]), cut('D2'), cut('D3'), cut('D4'), cut('D5')],
    text: '1 doğrudan savunmacının üstüne sürer, 2 potaya koşar. Savunmacı 1\'i durdurmaya gelir.',
    focus: { '1': 'Savunmacıyı kendine çek!', '2': 'Potaya koş, elini göster.' },
  },
  {
    ball: 'O2', arrows: [pass('O1', 'O2')],
    text: 'Savunmacı 1\'e geldi, 2 boş kaldı! 1 pası verir.',
    focus: { '1': 'Savunmacı sana geldi: boştakine ver.', '2': 'Topu yakala, potaya git.' },
  },
  {
    ball: RIM,
    text: '2 turnike atar. 2\'ye 1\'de savunmacıya bak: gelmezse sen at, gelirse pas ver.',
  },
]);

// 27 Hızlı hücum: 3'e 2
build('27-uce-iki', { id: 'uce-iki', title: 'Hızlı hücum: 3\'e 2', category: 'hizli-hucum', court: 'full', difficulty: 3, summary: 'Üç hücumcu, iki savunmacı: topu boş adama bulana kadar paslaş.', defense: 'manual' }, [
  {
    o: { O1: p(7.5, 14.2), O2: p(12.4, 14.6), O3: p(2.6, 14.6), O4: p(6.0, 23.0), O5: p(9.0, 24.0) },
    d: { D1: p(7.5, 7.6), D2: p(7.5, 3.4), D3: p(4.0, 19.5), D4: p(6.6, 21.4), D5: p(9.6, 22.0) }, ball: 'O1',
    text: '3\'e 2: üç hücumcu, iki savunmacı. Doğru paslaşırsak bir kişi hep boş kalır!',
    focus: { '1': 'Ortadan sür, iki savunmacıya da bak.', '2': 'Sağ kenardan geniş koş.', '3': 'Sol kenardan geniş koş.' },
  },
  {
    o: { O1: p(7.5, 9.2), O2: p(12.4, 6.4), O3: p(2.6, 6.4) }, d: { D1: p(7.5, 7.9), D3: p(4.0, 14.0), D4: p(6.6, 16.0), D5: p(9.6, 16.6) }, ball: 'O1',
    arrows: [dribble('O1'), cut('O2'), cut('O3'), cut('D1'), cut('D3'), cut('D4'), cut('D5')],
    text: '1 ortadan gelir, kanatlar geniş açılır. Öndeki savunmacı topu durdurmaya çıkar.',
  },
  {
    o: { O3: p(4.9, 2.8) }, d: { D2: p(11.4, 4.8), D1: p(7.4, 4.0) }, ball: 'O2',
    arrows: [pass('O1', 'O2', 1), cut('D2', 2), cut('D1', 2), cut('O3', 2)],
    text: '1 sağ kanada verir. Arkadaki savunmacı 2\'ye çıkar, öndeki potaya geri koşar.',
    focus: { '2': 'Topu aldın, iki savunmacıyı da gör.', '3': 'Potaya doğru kes!' },
  },
  {
    ball: 'O3', arrows: [pass('O2', 'O3')],
    text: '2 topu karşıdan kesen 3\'e verir. İki savunmacı üç kişiye yetişemez!',
    focus: { '3': 'Topu yakala, hemen at.' },
  },
  { ball: RIM, text: '3 turnike atar. Sayı üstünlüğünde acele yok: pas, pas, sayı!' },
]);

// 28 Sayı sonrası top çıkarma
build('28-top-cikarma', { id: 'top-cikarma', title: 'Sayı yedikten sonra top çıkarma', category: 'cizgi-disi', court: 'full', difficulty: 1, summary: 'Top dip çizginin dışından, potanın yanından oyuna girer; 1 topun tarafına gelir.', defense: 'manual' }, [
  {
    o: { O5: p(7.0, 26.2), O1: p(8.8, 23.4), O2: p(12.0, 21.6), O3: p(3.0, 21.6), O4: p(5.0, 24.4) },
    d: { D1: p(8.0, 15.0), D2: p(11.6, 13.0), D3: p(3.6, 13.0), D4: p(6.0, 12.0), D5: p(9.0, 11.0) }, ball: p(7.7, 27.3),
    text: 'Rakip sayı attı, top bizim. Topu dip çizginin dışından oyuna sokacağız.',
    focus: { '5': 'Topu sen alacaksın.', '1': 'Topa doğru gelmeye hazır ol.' },
  },
  {
    o: { O5: p(9.4, 28.5), O1: p(11.2, 25.0) }, ball: 'O5', arrows: [cut('O5', 1, [p(8.2, 27.0)]), cut('O1', 1)],
    text: '5 topu alır, dip çizginin dışına, potanın yanına geçer. 1 de topun tarafına gelir.',
    focus: { '5': 'Topla dışarı çık, potanın yanına geç.', '1': 'Topun tarafına gel, elini göster.' },
  },
  {
    o: { O2: p(12.8, 15.0), O3: p(2.2, 15.0), O4: p(5.0, 17.0) }, ball: 'O1', arrows: [pass('O5', 'O1', 1), cut('O2', 1), cut('O3', 1), cut('O4', 1)],
    text: '5, panonun yanından 1\'e pas verir. Kanatlar hemen önden koşar.',
    focus: { '5': 'Panonun arkasından değil, yanından ver.', '1': 'Pası yakala, hemen öne dön.' },
  },
  {
    o: { O5: p(8.2, 24.4), O1: p(10.6, 18.0) }, ball: 'O1', arrows: [cut('O5', 1), dribble('O1', 1)],
    text: '5 içeri girip arkadan gelir, 1 topu kendi sahamızdan getirir. Herkes yerini bildiği için hücum hızlı başlar.',
    focus: { '5': 'Arkadan gel, top geri gelirse sen al.', '1': 'Boş taraftan, başın yukarıda sür.' },
  },
]);

console.log('öğrenme yolu oyunları yazıldı');
