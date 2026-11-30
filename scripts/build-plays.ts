import { build, p, cut, dribble, screen, pass, RIM, BASE } from './playkit';

// 04 Ver-kaç
build('04-ver-kac', { id: 'ver-kac', title: 'Ver-kaç', category: 'set', court: 'half', difficulty: 1, summary: 'Pas ver, hemen potaya koş, topu geri al.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Herkes yerinde, top 1 numarada. Şimdi ver-kaç oynayacağız.' },
  { ball: 'O3', arrows: [pass('O1', 'O3')], text: '1, sol kanattaki 3\'e pas verir.', focus: { '1': 'Pas verdin, şimdi kaçma zamanı!', '3': 'Topu aldın. Kat eden 1\'e bak.' } },
  {
    o: { O1: p(6.3, 2.8) }, d: { D1: p(7.4, 4.7) }, ball: 'O3', arrows: [cut('O1', 1, [p(8.4, 8.2)])],
    text: '1 önce bir adım uzağa gider, sonra hızla potaya koşar. Buna ver-kaç denir.',
    focus: { '1': 'Savunmacının önünden potaya koş, elini göster!', '4': 'Köşede kal ki kat eden arkadaşına yer olsun.' },
  },
  { d: { D1: p(7.2, 3.9) }, auto: false, ball: 'O1', arrows: [pass('O3', 'O1')], text: '3, potaya kat eden 1\'e topu geri verir.', focus: { '3': 'Topu kat eden 1\'e geri ver.', '1': 'Topu al, potaya bak!' } },
  { auto: false, ball: RIM, text: '1 turnike atar ve sayı olur! Turnike, koşarak potanın dibinden atılan şuttur.', focus: { '1': 'Sayı! Pas verince kat etmeyi unutma.' } },
]);

// 05 Perdele-dön
build('05-perdele-don', { id: 'perdele-don', title: 'Perdele-dön', category: 'set', court: 'half', difficulty: 2, summary: '5 perde yapar, 1 sürer, 5 potaya döner.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Top 1\'de. 5 numara perde yapmaya geliyor.' },
  {
    o: { O5: p(8.6, 8.0) }, d: { D5: p(9.1, 6.8) }, ball: 'O1', arrows: [screen('O5')],
    text: '5, 1\'in savunmacısının yanında durur. Perde, arkadaşının savunmacısının yolunu vücudunla kapatmaktır.',
    focus: { '5': 'Sen perdeye gidiyorsun: dur ve kıpırdama!', '1': 'Bekle, perde gelsin.' },
  },
  {
    o: { O1: p(10.5, 6.2), O2: p(14.2, 1.6) }, d: { D1: p(7.9, 8.6), D5: p(10.2, 5.3) }, ball: 'O1',
    arrows: [dribble('O1', 1, [p(9.6, 9.3)]), cut('O2', 1)],
    text: '1 perdenin yanından sürer, savunmacısı perdeye takılır. 5\'in savunmacısı topu durdurmaya çıkar.',
    focus: { '1': 'Perdeye omzunu sürterek geç.', '2': 'Köşeye açıl, sürene yer aç.' },
  },
  {
    o: { O5: p(8.4, 3.1) }, d: { D1: p(9.0, 7.4), D5: p(10.0, 5.0) }, auto: false, ball: 'O1', arrows: [cut('O5', 1, [p(9.0, 6.4)])],
    text: '5 dönüp potaya koşar: buna dönmek denir. Artık potanın dibinde boş!',
    focus: { '5': 'Dön ve potaya koş, elini göster!' },
  },
  { auto: false, ball: 'O5', arrows: [pass('O1', 'O5')], text: '1, boşta kalan 5\'e pas verir.', focus: { '1': 'Boştaki 5\'e pas ver.', '5': 'Topu iki elinle yakala.' } },
  { auto: false, ball: RIM, text: '5 potanın dibinden kolayca atar. Perde yap, dön, topu iste!' },
]);

// 06 Topsuz perde
build('06-topsuz-perde', { id: 'topsuz-perde', title: 'Topsuz perde ve kat', category: 'set', court: 'half', difficulty: 2, summary: 'Pas veren, topsuz arkadaşına perde yapar; arkadaşı topa doğru kat eder.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Top 1\'de, herkes yerinde.' },
  { o: { O1: p(7.5, 9), O3: p(2.1, 6.4) }, ball: 'O3', arrows: [pass('O1', 'O3')], text: '1, sol kanattaki 3\'e pas verir.' },
  {
    o: { O1: p(8.7, 5.6) }, d: { D1: p(9.3, 6.7) }, ball: 'O3', arrows: [screen('O1')],
    text: '1, toptan uzaktaki 2\'nin savunmacısına perde yapar. Buna topsuz perde denir.',
    focus: { '1': 'Topsuz perdeye git: 2\'nin savunmacısının yanında dur.', '2': 'Bekle, perde geliyor.' },
  },
  {
    o: { O2: p(5.4, 3.4) }, d: { D2: p(8.1, 4.8), D1: p(9.4, 6.6) }, auto: false, ball: 'O3', arrows: [cut('O2', 1, [p(9.9, 5.4)])],
    text: '2 perdenin yanından geçip topa doğru kat eder. Savunmacısı perdeye takılır.',
    focus: { '2': 'Perdeye sürtünerek topa doğru kat et!', '1': 'Kıpırdama, perde sağlam olsun.' },
  },
  { auto: false, ball: 'O2', arrows: [pass('O3', 'O2')], text: '3, kat eden 2\'ye pas verir.', focus: { '3': 'Kat eden 2\'ye pas ver.' } },
  { auto: false, ball: RIM, text: '2 potanın dibinden atar, sayı! Topsuz perde, arkadaşını boşa çıkarır.' },
]);

// 07 Arka kapı
build('07-arka-kapi', { id: 'arka-kapi', title: 'Arka kapı kat', category: 'set', court: 'half', difficulty: 2, summary: 'Savunma pası kapatınca arkasından potaya koş.', defense: 'auto' }, [
  { o: BASE, ball: 'O1', text: 'Top 1\'de, 2 sağ kanatta.' },
  {
    o: { O2: p(12.4, 8.0), O5: p(4.7, 2.4) }, d: { D2: p(11.6, 8.5) }, ball: 'O1', arrows: [cut('O2'), cut('O5')],
    text: '2\'nin savunmacısı pas yolunu kapattı, 1 pas veremiyor. 5 de potanın önünü boşaltır.',
    focus: { '2': 'Savunmacın pas yolunda. Topa doğru bir adım gel.', '5': 'Yolu aç: öbür tarafa geç.' },
  },
  {
    o: { O2: p(9.0, 2.4) }, d: { D2: p(10.8, 5.2) }, auto: false, ball: 'O1', arrows: [cut('O2', 1, [p(11.8, 5.6)])],
    text: '2 savunmacısının arkasından hızla potaya kat eder. Buna arka kapı kat denir.',
    focus: { '2': 'Şimdi arkasından potaya kat et, elini göster!' },
  },
  { auto: false, d: { D2: p(10.0, 3.6) }, ball: 'O2', arrows: [pass('O1', 'O2')], text: '1, potaya kat eden 2\'ye pas verir.', focus: { '1': 'Kat eden 2\'ye yerden sektirerek pas ver.', '2': 'Topu al, potaya git.' } },
  { auto: false, ball: RIM, text: '2 turnikeyle sayı yapar! Savunma pası kapatınca arkasına koş.' },
]);

// 08 Dip çizgiden kutu
const D_IN = { D1: p(11.3, 0.6) };
build('08-dip-cizgi-kutu', { id: 'dip-cizgi-kutu', title: 'Dip çizgiden: Kutu', category: 'cizgi-disi', court: 'half', difficulty: 2, summary: 'Dört oyuncu boyalının köşelerinde durur, perdeyle biri boşa çıkar.', defense: 'manual' }, [
  {
    o: { O1: p(10.8, -0.6), O5: p(9.8, 2.2), O4: p(5.2, 2.2), O2: p(9.8, 5.6), O3: p(5.2, 5.6) },
    d: { ...D_IN, D5: p(9.7, 1.3), D4: p(6.0, 1.8), D2: p(9.0, 4.9), D3: p(6.0, 4.9) }, ball: 'O1',
    text: 'Top dip çizgiden oyuna girecek, 1 topu sokar. Diğer dört oyuncu boyalının köşelerinde bir kutu gibi durur.',
    focus: { '1': 'Topu sen sokacaksın: herkese bak.' },
  },
  {
    o: { O4: p(6.5, 4.0), O2: p(13.6, 1.8) }, d: { D4: p(6.1, 3.0), D2: p(12.8, 2.3) }, ball: 'O1', arrows: [screen('O4', 1), cut('O2', 1)],
    text: '4 yukarı çıkıp 3\'ün savunmacısına perde yapar. 2 de köşeye açılır.',
    focus: { '4': 'Yukarı çık, 3\'ün savunmacısının yanında dur.', '2': 'Köşeye açıl: sen güvenli pas seçeneğisin.' },
  },
  {
    o: { O3: p(7.9, 2.6) }, d: { D3: p(5.9, 4.8) }, ball: 'O1', arrows: [cut('O3', 1, [p(7.3, 4.9)])],
    text: '3 perdenin yanından potanın önüne kat eder. Savunmacısı perdeye takılır.',
    focus: { '3': 'Perde gelince potanın önüne kat et!' },
  },
  {
    o: { O1: p(12.5, 1.4) }, ball: 'O3', arrows: [pass('O1', 'O3', 1), cut('O1', 2)],
    text: '1, potaya kat eden 3\'e pas verir. 3 kapalıysa köşedeki 2 güvenli seçenektir.',
    focus: { '1': 'Pası ver, hemen sahaya gir.' },
  },
  { ball: RIM, text: '3 potanın dibinden atar, sayı! Herkes yerini bilince kutu çok kolay.' },
]);

// 09 Yan çizgiden stack
build('09-yan-cizgi-stack', { id: 'yan-cizgi-stack', title: 'Yan çizgiden: üst üste dizilim', category: 'cizgi-disi', court: 'half', difficulty: 2, summary: 'Dört oyuncu arka arkaya dizilir, işaretle her biri başka yöne koşar.', defense: 'manual' }, [
  {
    o: { O1: p(15.5, 5.2), O5: p(11.2, 2.8), O4: p(11.2, 4.2), O3: p(11.2, 5.6), O2: p(11.2, 7.0) },
    d: { D1: p(14.4, 5.0), D5: p(10.3, 2.4), D4: p(10.3, 3.9), D3: p(10.3, 5.4), D2: p(10.3, 6.9) }, ball: 'O1',
    text: 'Top yan çizgiden oyuna girecek. Dört oyuncu arka arkaya, üst üste dizilir.',
    focus: { '1': 'Topu sen sokacaksın. "Hadi!" diye bağır.' },
  },
  {
    o: { O2: p(7.5, 9.6), O3: p(14.2, 1.6), O4: p(13.2, 6.3), O5: p(8.8, 2.4) },
    d: { D2: p(7.8, 8.3), D3: p(13.4, 2.4), D4: p(12.5, 5.4), D5: p(9.0, 1.6) }, ball: 'O1',
    arrows: [cut('O2'), cut('O3', 1, [p(12.6, 3.2)]), cut('O4'), cut('O5')],
    text: 'İşaretle herkes başka yöne koşar: biri tepeye, biri köşeye, biri topa, biri potaya.',
    focus: { '2': 'Tepeye koş: sen en güvenli seçeneksin.', '3': 'Köşeye koş.', '4': 'Topa doğru gel, elini göster.', '5': 'Potaya dön, elini kaldır.' },
  },
  { ball: 'O4', arrows: [pass('O1', 'O4')], text: '1, en yakındaki boş arkadaşı 4\'e pas verir.', focus: { '1': 'Kim boşsa ona pas ver.', '4': 'Topu iki elle yakala.' } },
  {
    o: { O1: p(12.9, 8.4) }, d: { D1: p(12.0, 7.6), D4: p(12.4, 5.7) }, ball: 'O4', arrows: [cut('O1', 1, [p(14.4, 7.4)])],
    text: '1 hemen sahaya girer. Top güvenle oyunda, şimdi oyunumuzu oynarız!',
    focus: { '1': 'Topu verdin, hemen içeri gir.' },
  },
]);

// 10 Üç koridor hızlı hücum
build('10-uc-koridor', { id: 'uc-koridor', title: 'Hızlı hücum: üç koridor', category: 'hizli-hucum', court: 'full', difficulty: 2, summary: 'Ribaundu al, ilk pası ver, üç koridordan potaya koş.', defense: 'manual' }, [
  {
    o: { O5: p(8.2, 25.6), O4: p(6.0, 24.6), O2: p(11.6, 22.6), O3: p(3.4, 22.6), O1: p(8.8, 20.6) },
    d: { D1: p(8.0, 18.4), D2: p(12.6, 20.6), D3: p(2.4, 20.6), D4: p(6.6, 23.2), D5: p(9.2, 24.2) }, ball: 'O5',
    text: '5 ribaundu alır. Ribaund, girmeyen şuttan sonra topu kapmaktır.',
    focus: { '5': 'Topu iki elle kap, dirseklerini aç!', '1': 'Hemen kenara açıl, ilk pası iste.' },
  },
  {
    o: { O1: p(13.0, 21.4) }, d: { D1: p(10.0, 17.4) }, ball: 'O1', arrows: [cut('O1', 1), pass('O5', 'O1', 2)],
    text: '1 kenara açılır, 5 ona ilk pası verir. Bu pasa çıkış pası denir.',
    focus: { '1': 'Kenarda, topun tarafında pası al.', '5': 'Dön ve hemen 1\'e ver.' },
  },
  {
    o: { O1: p(7.5, 13.4), O2: p(13.2, 12.6), O3: p(1.8, 12.6), O5: p(7.0, 19.6), O4: p(9.2, 21.4) },
    d: { D1: p(7.6, 7.6), D2: p(11.6, 17.2), D3: p(3.4, 17.0), D4: p(6.4, 20.6), D5: p(8.8, 22.6) }, ball: 'O1',
    arrows: [dribble('O1', 1, [p(10.2, 17.6)]), cut('O2'), cut('O3'), cut('O5'), cut('O4')],
    text: '1 topu ortadan sürer, 2 ve 3 iki kenardan koşar. Sağ, orta, sol: işte üç koridor!',
    focus: { '1': 'Ortadan sür, başını kaldır.', '2': 'Sağ kenardan hızla koş.', '3': 'Sol kenardan hızla koş.', '5': 'Potaya doğru koş.', '4': 'Arkada kal, top geri gelirse sen al.' },
  },
  {
    o: { O1: p(7.5, 7.2), O2: p(11.4, 3.6), O3: p(3.6, 3.6), O5: p(7.3, 11.2), O4: p(8.8, 14.6) },
    d: { D1: p(7.5, 4.6), D2: p(11.8, 10.6), D3: p(3.6, 10.4), D4: p(6.6, 14.2), D5: p(8.6, 15.8) }, ball: 'O1',
    arrows: [dribble('O1'), cut('O2', 1, [p(13.0, 6.4)]), cut('O3', 1, [p(2.0, 6.4)]), cut('O5'), cut('O4')],
    text: 'Kanatlar çapraz koşup potaya kat eder. 1 serbest atış çizgisinde durur ve bakar.',
    focus: { '1': 'Serbest atış çizgisinde dur, kim boş bak.', '2': 'Potaya kat et, elini göster.', '3': 'Potaya kat et, elini göster.' },
  },
  {
    d: { D1: p(7.5, 6.0) }, ball: 'O3', arrows: [pass('O1', 'O3')],
    text: 'Savunmacı 1\'in önüne çıkınca, 1 boştaki 3\'e pas verir.',
    focus: { '1': 'Savunmacı sana geldi: boştakine ver.', '3': 'Topu al, potaya git!' },
  },
  {
    o: { O5: p(8.6, 3.4) }, d: { D2: p(11.0, 8.0), D3: p(4.2, 7.4) }, ball: RIM, arrows: [cut('O5')],
    text: '3 turnike atar! 5 de potaya koşar, top dönerse ribaundu alır.',
    focus: { '5': 'Potaya koş, ribaunda hazır ol.' },
  },
]);

// 11 Temel duruş
const BASE_STATE = { O1: p(7.5, 9), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.8, 1.4), O5: p(10.3, 2.4) };
const youGuard = (txt: (n: string) => string) => Object.fromEntries(['1', '2', '3', '4', '5'].map((n) => [n, txt(n)]));
build('11-temel-durus', { id: 'temel-durus', title: 'Temel duruş: top, adam, pota', category: 'savunma', court: 'half', team: 'defense', difficulty: 1, summary: 'Savunmada her zaman adamınla pota arasında dur.', defense: 'auto' }, [
  {
    o: BASE_STATE, auto: false,
    d: { D1: p(7.5, 10.2), D2: p(13.7, 7.2), D3: p(1.3, 7.2), D4: p(0.4, 0.8), D5: p(11.2, 2.9) }, ball: 'O1',
    text: 'Yanlış: savunmacılar adamlarının arkasında kaldı, pota açık! Numaran, tuttuğun rakibin numarasıdır.',
    focus: youGuard((n) => `Sen ${n} numarayı tutuyorsun.`),
  },
  {
    ball: 'O1', arrows: ['D1', 'D2', 'D3', 'D4', 'D5'].map((d) => cut(d as 'D1')),
    text: 'Doğru: herkes adamı ile potanın arasına geçer. Kural: önce pota, sonra adam.',
    focus: youGuard((n) => `${n} ile potanın arasına geç.`),
  },
  {
    ball: 'O2', arrows: [pass('O1', 'O2')],
    text: 'Top hareket edince sen de yer değiştirirsin. Topu tutanın savunmacısı ona yakın durur.',
    focus: { '2': 'Adamında top var: yakın dur!' },
  },
  { ball: 'O2', text: 'Dizlerini bük, kollarını aç, ayak parmaklarının üstünde dur. Hep topu ve adamını gör.' },
  { ball: 'O1', arrows: [pass('O2', 'O1')], text: 'Top geri dönünce herkes yeniden yerini bulur. Önce pota, sonra adam!' },
]);

// 12 Top tarafı ve yardım tarafı
build('12-top-tarafi-yardim-tarafi', { id: 'top-tarafi-yardim-tarafi', title: 'Top tarafı ve yardım tarafı', category: 'savunma', court: 'half', team: 'defense', difficulty: 2, summary: 'Hayali orta çizgi sahayı ikiye böler: topun olduğu taraf ve yardım tarafı.', defense: 'auto' }, [
  { o: BASE_STATE, ball: 'O1', text: 'Hayali bir çizgi sahayı ortadan ikiye böler. Bu çizgi iki potayı birleştirir.' },
  {
    ball: 'O3', arrows: [pass('O1', 'O3')],
    text: 'Top soldayken sol taraf top tarafıdır. Oradaki savunmacılar pas yolunu kapatır.',
    focus: { '4': 'Sen top tarafındasın: 4\'e gidecek pası kapat.', '1': 'Adamınla top arasına gir.' },
  },
  {
    ball: 'O3',
    text: 'Öbür taraf yardım tarafıdır. Oradakiler orta çizgiye kayar, hem topu hem adamını görür.',
    focus: { '2': 'Sen yardım tarafındasın: ortaya kay, topu da adamını da gör.', '5': 'Sen yardım tarafındasın: boyalıda bekle.' },
  },
  {
    ball: 'O2', arrows: [pass('O3', 'O1', 1), pass('O1', 'O2', 2)],
    text: 'Top sağa geçince taraflar değişir. Herkes yeni yerine koşar.',
    focus: { '3': 'Şimdi yardım tarafındasın: ortaya kay.', '2': 'Adamında top var: yakın dur.' },
  },
  {
    o: { O2: p(14.2, 1.6) }, ball: 'O2', arrows: [dribble('O2')],
    text: 'Top köşeye gidince pivotun savunmacısı onun yanına, top tarafına geçer.',
    focus: { '5': 'Top köşede: pivotun yanına, top tarafına geç.' },
  },
]);

// 13 Yardım et ve dön
build('13-yardim-ve-don', { id: 'yardim-ve-don', title: 'Yardım et ve adamına dön', category: 'savunma', court: 'half', team: 'defense', difficulty: 2, summary: 'Arkadaşın geçilince yardım et, top gidince hemen adamına dön.', defense: 'auto' }, [
  { o: BASE_STATE, ball: 'O2', text: 'Top sağ kanatta, 2\'de. 3\'ün savunmacısı yardım tarafında bekliyor.', focus: { '3': 'Hem topu hem adamını gör.' } },
  {
    o: { O2: p(9.6, 4.2) }, auto: false, d: { D2: p(11.0, 4.9), D3: p(8.4, 3.3), D1: p(8.4, 7.4), D5: p(10.0, 1.8), D4: p(3.4, 2.4) }, ball: 'O2',
    arrows: [dribble('O2', 1, [p(11.6, 5.2)])],
    text: '2 savunmacısını geçip potaya sürüyor. X3 topun önüne çıkar: buna yardım denir.',
    focus: { '3': 'Yardım et! Topun önüne çık.', '2': 'Geçildin: arkasından koş.' },
  },
  {
    ball: 'O3', arrows: [pass('O2', 'O3')],
    text: '2, boş kalan 3\'e pas verir. X3 hızla adamına döner.',
    focus: { '3': 'Top adamına gitti: hemen dön!' },
  },
  { ball: 'O3', text: 'Adamına koşarken son adımlarda yavaşla, kollarını kaldır. Böylece ne şut atar ne de seni geçer.' },
  {
    o: { O2: p(12.9, 6.4) }, ball: 'O1', arrows: [pass('O3', 'O1', 1), cut('O2', 1)],
    text: 'Herkes yeniden yerini bulur. Yardım et, sonra adamına dön!',
  },
]);

// 14 Perdeye karşı
build('14-perdeye-karsi', { id: 'perdeye-karsi', title: 'Perdeye karşı savunma', category: 'savunma', court: 'half', team: 'defense', difficulty: 3, summary: 'Perdenin üstünden geç ya da adam değiştir. İkisinde de konuş!', defense: 'auto' }, [
  { o: BASE_STATE, ball: 'O1', text: 'Top 1\'de. 5 numara perde yapmaya geliyor.' },
  {
    o: { O5: p(8.6, 8.0) }, d: { D5: p(9.1, 6.8) }, ball: 'O1', arrows: [screen('O5')],
    text: '5, X1\'e perde yapıyor. X5 arkadaşına bağırır: "Perde var!"',
    focus: { '5': '"Perde var!" diye bağır.', '1': 'Perdeyi duy, hazır ol.' },
  },
  {
    o: { O1: p(10.5, 6.2) }, auto: false, d: { D1: p(10.1, 5.3), D5: p(9.0, 6.6) }, ball: 'O1',
    arrows: [dribble('O1', 1, [p(9.6, 9.3)]), cut('D1', 1, [p(9.4, 8.6)])],
    text: '1. yol: X1 perdenin üstünden, topun tarafından geçer. Adamına yapışır ve onunla potanın arasına girer.',
    focus: { '1': 'Perdenin üstünden geç, adamını bırakma!', '5': 'Adamının yanında kal.' },
  },
  {
    o: { O1: p(7.5, 9), O5: p(8.6, 8.0) }, auto: false, d: { D1: p(7.5, 7.9), D5: p(9.1, 6.8) }, ball: 'O1',
    text: 'Şimdi 2. yolu görelim. Perde yine geliyor.',
  },
  {
    o: { O1: p(10.5, 6.2), O5: p(8.4, 3.1) }, auto: false, d: { D5: p(9.8, 5.5), D1: p(8.0, 2.4) }, ball: 'O1',
    arrows: [dribble('O1', 1, [p(9.6, 9.3)]), cut('O5', 2, [p(9.0, 6.4)]), cut('D5', 1), cut('D1', 2, [p(8.0, 6.2)])],
    text: '2. yol: adam değiştirin! X5 topu durdurur, X1 de potaya koşan 5\'i tutar.',
    focus: { '1': '"Değiş!" diye bağır ve 5\'i tut.', '5': '"Değiş!" de ve topu durdur.' },
  },
  { auto: false, ball: 'O1', text: 'Hangi yolu seçeceğinizi önceden konuşun. En önemlisi bağırmak: "Perde var!", "Değiş!"' },
]);

// 15 Ribaund kapatma
const toward = (a: { x: number; y: number }, d: number) => {
  const dx = 7.5 - a.x, dy = 1.575 - a.y, l = Math.hypot(dx, dy);
  return p(a.x + (dx / l) * d, a.y + (dy / l) * d);
};
const CRASH = { O1: p(7.5, 7.0), O2: p(11.6, 5.0), O3: p(3.4, 4.6), O4: p(2.0, 2.0), O5: p(9.6, 2.9) };
build('15-ribaund-kapatma', { id: 'ribaund-kapatma', title: 'Ribaund kapatma', category: 'savunma', court: 'half', team: 'defense', difficulty: 1, summary: 'Şut atılınca adamını bul, önünü kapat, topu kap.', defense: 'auto' }, [
  { o: BASE_STATE, ball: 'O2', text: 'Top 2\'de, şut atmaya hazırlanıyor. Herkes adamını biliyor.' },
  { ball: p(9.4, 3.6), auto: false, text: '2 şut attı! Top havadayken ilk iş: adamını bul.', focus: youGuard((n) => `Topa bakma, önce ${n}'i bul!`) },
  {
    o: CRASH, auto: false,
    d: Object.fromEntries(Object.entries(CRASH).map(([o, q]) => ['D' + o.slice(1), toward(q, 0.75)])) as never,
    ball: p(7.9, 2.2),
    arrows: ['O1', 'O2', 'O3', 'O4', 'O5'].map((o) => cut(o as 'O1')),
    text: 'Adamına dön, sırtını ona yasla ve önünü kapat. Buna ribaund kapatma denir.',
    focus: youGuard(() => 'Dön, sırtını yasla, kollarını aç!'),
  },
  { auto: false, ball: 'D5', text: 'Top yere düşmeden sıçra ve iki elinle kap. Ribaund bizim!', focus: { '5': 'Sıçra, iki elinle kap!' } },
]);

// 16 Top kaybettik
build('16-top-kaybettik', { id: 'top-kaybettik', title: 'Top kaybettik! Geri koş', category: 'pres-geri-donus', court: 'full', team: 'defense', difficulty: 1, summary: 'En yakın oyuncu topa baskı yapar, diğerleri önce potaya koşar.', defense: 'manual' }, [
  {
    o: { O1: p(7.5, 20.6), O2: p(3.4, 22.6), O3: p(11.8, 22.6), O4: p(12.8, 25.4), O5: p(6.0, 25.0) },
    d: { D1: p(7.3, 19.2), D2: p(2.2, 21.4), D3: p(12.9, 21.2), D4: p(14.0, 26.6), D5: p(5.0, 26.0) }, ball: 'O1',
    text: 'Eyvah, top kaybettik! Rakip 1 topu çaldı, bizim potamıza koşacak.',
    focus: { '1': 'Topa en yakın sensin!' },
  },
  {
    o: { O2: p(2.8, 16.4), O3: p(12.4, 16.4), O4: p(12.0, 20.6), O5: p(6.2, 19.8) },
    d: { D1: p(7.4, 19.5), D2: p(5.6, 8.6), D3: p(9.4, 8.6), D4: p(8.6, 4.0), D5: p(6.4, 4.0) }, ball: 'O1',
    arrows: ['D2', 'D3', 'D4', 'D5', 'O2', 'O3', 'O4', 'O5'].map((x) => cut(x as 'D2')),
    text: 'En yakındaki X1 hemen topa baskı yapar. Diğerleri koşarak kendi potamıza döner.',
    focus: { '1': 'Topa baskı yap, hızını kes!', '2': 'Koş! Önce potaya.', '3': 'Koş! Önce potaya.', '4': 'Koş! Önce potaya.', '5': 'Koş! Önce potaya.' },
  },
  {
    o: { O1: p(7.6, 15.4), O2: p(2.6, 9.6), O3: p(12.6, 9.6), O5: p(7.0, 12.4), O4: p(11.0, 15.6) },
    d: { D1: p(7.5, 14.2), D2: p(5.4, 6.0), D3: p(9.6, 6.0) }, ball: 'O1',
    arrows: [dribble('O1'), cut('D1'), cut('O2'), cut('O3'), cut('O4'), cut('O5'), cut('D2'), cut('D3')],
    text: 'Kural: önce pota, sonra adam! Geri dönen önce boyalı alana koşar.',
    focus: { '1': 'Geri geri git, topun önünde kal.' },
  },
  {
    d: { D2: p(3.8, 8.6), D3: p(11.4, 8.6), D5: p(7.1, 10.9), D4: p(9.4, 10.6) }, ball: 'O1',
    arrows: [cut('D2'), cut('D3'), cut('D5'), cut('D4')],
    text: 'Pota korununca herkes kendi adamını bulur. Bulunca bağır: "Ben 3\'teyim!"',
    focus: { '2': 'Şimdi 2\'yi bul, onunla potanın arasına geç.', '3': 'Şimdi 3\'ü bul, onunla potanın arasına geç.', '4': 'Adamın uzakta: ortada yardımda bekle.', '5': 'Şimdi 5\'i bul.' },
  },
]);

// 17 Geri dönüş savunması
build('17-geri-donus', { id: 'geri-donus', title: 'Geri dönüş savunması', category: 'pres-geri-donus', court: 'full', team: 'defense', difficulty: 2, summary: 'Koş, topu durdur, adamını bul, konuş.', defense: 'manual' }, [
  {
    o: { O5: p(8.0, 25.8), O4: p(6.2, 24.4), O1: p(9.4, 22.6), O2: p(12.0, 23.0), O3: p(3.2, 23.0) },
    d: { D5: p(8.4, 24.4), D4: p(5.4, 25.8), D1: p(7.6, 20.8), D2: p(13.0, 21.6), D3: p(2.0, 21.6) }, ball: 'O5',
    text: 'Şutumuz girmedi, rakip ribaundu aldı. Şimdi geri dönüş zamanı!',
  },
  {
    o: { O1: p(12.6, 20.8), O2: p(12.8, 17.6), O3: p(2.6, 17.0), O4: p(6.4, 21.6) },
    d: { D1: p(8.6, 14.0), D2: p(5.4, 7.6), D3: p(10.0, 7.6), D4: p(8.4, 4.0), D5: p(6.6, 4.0) }, ball: 'O1',
    arrows: [cut('O1', 1), pass('O5', 'O1', 2), cut('O2'), cut('O3'), cut('O4'), cut('D1'), cut('D2'), cut('D3'), cut('D4'), cut('D5')],
    text: '1. Koş! Herkes en hızlı şekilde kendi potamıza koşar.',
    focus: youGuard(() => 'Topa bakma, potaya koş!'),
  },
  {
    o: { O1: p(8.0, 15.2), O2: p(12.6, 10.2), O3: p(2.6, 10.4), O4: p(6.6, 16.8), O5: p(8.4, 20.2) },
    d: { D1: p(7.8, 13.6) }, ball: 'O1',
    arrows: [dribble('O1'), cut('D1'), cut('O2'), cut('O3'), cut('O4'), cut('O5')],
    text: '2. Topu durdur! Topa en yakın olan önüne geçer ve onu yavaşlatır.',
    focus: { '1': 'Topun önüne geç, onu yavaşlat.' },
  },
  {
    d: { D2: p(3.6, 8.8), D3: p(11.6, 8.8), D4: p(7.0, 10.6), D5: p(8.6, 12.0) }, ball: 'O1',
    arrows: [cut('D2'), cut('D3'), cut('D4'), cut('D5')],
    text: '3. Adamını bul! Kendi numaranı bul ama potadan çok uzaklaşma.',
    focus: { '2': '2 numarayı bul.', '3': '3 numarayı bul.', '4': 'Adamın arkada: ortada bekle.', '5': 'Adamın arkada: ortada bekle.' },
  },
  { ball: 'O1', text: '4. Konuş! "Top bende!", "Ben 2\'deyim!" diye bağırın.', focus: youGuard((n) => `"Ben ${n}'deyim!" diye bağır.`) },
]);

// 18 Tam saha pres
build('18-tam-saha-pres', { id: 'tam-saha-pres', title: 'Tam saha adam adama pres', category: 'pres-geri-donus', court: 'full', team: 'defense', difficulty: 3, summary: 'Top oyuna sokulurken pası kapat, pas girerse hemen adamını al.', defense: 'manual' }, [
  {
    o: { O3: p(8.6, 28.5), O1: p(7.0, 23.4), O2: p(12.0, 22.0), O4: p(3.0, 22.0), O5: p(7.5, 17.0) },
    d: { D3: p(8.4, 26.0), D1: p(7.0, 21.6), D2: p(11.6, 20.6), D4: p(3.4, 20.6), D5: p(7.5, 15.6) }, ball: 'O3',
    text: 'Sayı attık, rakip topu oyuna sokacak! Pres, rakibi sahanın her yerinde sıkıştırmaktır.',
  },
  {
    d: { D3: p(8.5, 27.3), D1: p(7.3, 24.5), D2: p(11.5, 22.9), D4: p(3.6, 22.8), D5: p(7.5, 15.6) }, ball: 'O3',
    arrows: [cut('D3'), cut('D1'), cut('D2'), cut('D4')],
    text: 'Herkes adamı ile top arasına girip pası kapatır. En arkadaki X5 uzun pası bekler.',
    focus: { '1': 'Adamınla top arasına gir.', '2': 'Adamınla top arasına gir.', '3': 'Topu sokanın önünde kollarını kaldır.', '4': 'Adamınla top arasına gir.', '5': 'En arkada kal, uzun pası kap.' },
  },
  {
    o: { O1: p(5.8, 25.0), O2: p(12.4, 24.6) }, d: { D1: p(6.4, 25.9), D2: p(11.8, 25.4) }, ball: 'O3',
    arrows: [cut('O1', 1, [p(6.4, 22.6)]), cut('O2'), cut('D1'), cut('D2')],
    text: 'Rakipler boşa çıkmaya çalışır, ama herkes adamına yapışık. Topu sokanın sadece 5 saniyesi var!',
    focus: { '1': 'Adamına yapış, pası kapat.' },
  },
  {
    o: { O2: p(12.6, 26.6), O3: p(9.0, 27.2) }, d: { D2: p(12.4, 25.5), D3: p(9.0, 26.0), D1: p(6.0, 23.9) }, ball: 'O2',
    arrows: [cut('O2', 1), pass('O3', 'O2', 2), cut('O3', 3), cut('D2', 2), cut('D3', 3), cut('D1', 3)],
    text: 'Pas girerse hemen adamını al: adamınla kendi potamızın arasına geç. Topu tutana yakın dur.',
    focus: { '2': 'Topu tutanın önüne geç, yakın dur.', '1': 'Adamınla potamızın arasına geç.' },
  },
]);

// 19 Pres kırma
build('19-pres-kirma', { id: 'pres-kirma', title: 'Pres kırma: ortaya gel', category: 'pres-geri-donus', court: 'full', difficulty: 3, summary: 'Pres yapan takıma karşı topu oyuna sok, ortaya gelen arkadaşı kullan.', defense: 'manual' }, [
  {
    o: { O4: p(8.8, 28.5), O1: p(7.0, 23.4), O2: p(12.0, 22.0), O3: p(3.0, 22.0), O5: p(7.5, 16.8) },
    d: { D4: p(8.6, 27.3), D1: p(7.3, 24.5), D2: p(11.5, 22.9), D3: p(3.6, 22.8), D5: p(7.5, 15.4) }, ball: 'O4',
    text: 'Rakip pres yapıyor, bizi her yerde sıkıştırıyor. 4 topu dip çizgiden oyuna sokacak.',
    focus: { '4': 'Sakin ol, herkese bak.' },
  },
  {
    o: { O1: p(5.6, 25.4), O2: p(12.4, 25.0) }, d: { D1: p(6.0, 26.4), D2: p(12.0, 25.8) }, ball: 'O4',
    arrows: [cut('O1', 1, [p(6.0, 22.2)]), cut('O2', 1, [p(12.8, 21.6)]), cut('D1'), cut('D2')],
    text: '1 ve 2 önce uzaklaşır, sonra hızla topa gelir. Ama savunma ikisini de kapattı.',
    focus: { '1': 'Bir adım uzaklaş, sonra topa gel.', '2': 'Bir adım uzaklaş, sonra topa gel.' },
  },
  {
    o: { O5: p(7.7, 21.4) }, d: { D5: p(7.6, 19.6) }, ball: 'O4', arrows: [cut('O5'), cut('D5')],
    text: 'Herkes kapalıysa 5 sahanın ortasına gelir. Buna ortaya gelme denir.',
    focus: { '5': 'Ortaya koş, elini göster!' },
  },
  {
    ball: 'O5', arrows: [pass('O4', 'O5')],
    text: '4, ortaya gelen 5\'e pas verir. Top ortadayken bütün saha açılır!',
    focus: { '4': 'Ortadaki 5\'e ver.', '5': 'Topu al ve hemen öne dön.' },
  },
  {
    o: { O2: p(13.0, 15.6), O4: p(9.2, 26.2), O3: p(2.6, 16.0) }, d: { D2: p(12.4, 19.6), D3: p(3.4, 19.4), D4: p(8.8, 25.0) }, ball: 'O2',
    arrows: [cut('O2', 1, [p(13.4, 21.0)]), cut('O3', 1), pass('O5', 'O2', 2), cut('O4', 1), cut('D2', 1), cut('D3', 1), cut('D4', 1)],
    text: '5 dönüp öne koşan 2\'ye pas verir. Pas, top sürmekten hızlıdır!',
    focus: { '5': 'Dön ve öne bak, koşana ver.', '2': 'Kenardan koş, pası al.', '4': 'Topu verdin, hemen sahaya gir.' },
  },
]);

console.log('oyunlar yazıldı');
