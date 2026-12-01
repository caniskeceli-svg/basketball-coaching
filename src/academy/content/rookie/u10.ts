import { learn, no, ok, step, tx, unit } from '../kit';

/** Ünite 10 — Koçun söylediği taktikleri nasıl uygularım? */
export default unit('rookie', 'r10', [
  {
    id: 'r-set-nedir', cat: 'sets', diff: 1, min: 3, tags: ['setplay', 'teamwork'],
    title: tx('Set oyunu nedir?', 'What is a set play?'),
    goal: tx('Set oyununun, takımın önceden bildiği bir hareket sırası olduğunu açıklar.', 'Explains that a set play is a sequence of moves the team knows in advance.'),
    blocks: [
      learn('Koç bir oyunun adını ya da işaretini söyler. Herkes o oyunda nereye gideceğini bilir: buna set oyunu denir.', 'The coach calls a play name or signal. Everyone knows where to go in that play: that is a set play.'),
      learn('Set oyununda işini yapmak, sayıyı sen atmasan bile takımın sayı atmasını sağlar.', 'Doing your job in a set play helps the team score, even if you are not the scorer.'),
      { t: 'choice', q: tx('Koç "Kutu!" diye bağırdı. Ne yaparsın?', 'The coach shouts "Box!". What do you do?'),
        options: [ok('Kutudaki yerime gidip görevimi yaparım', 'Go to my spot in the box and do my job', 'Herkes yerini alınca oyun çalışır.', 'The play works when everyone is in place.'), no('Ne olduğunu bilmiyorum, topa koşarım', 'I don\'t know it, so I run to the ball', 'Bilmiyorsan antrenmanda sor; maçta topa koşmak oyunu bozar.', 'If you don\'t know, ask at practice; running to the ball breaks the play.')], assess: true },
    ],
    recap: tx('İşaret gelir, herkes yerine, herkes görevine.', 'The signal comes: everyone to their spot and job.'),
    src: ['player-dev'],
  },
  {
    id: 'r-set-14', cat: 'sets', diff: 2, min: 5, tags: ['setplay', 'afterPass'], plays: ['set-14'],
    title: tx('Koçun oyunu: 1-4 yüksek', 'Coach\'s play: 1-4 high'),
    goal: tx('1-4 yüksek dizilişte kendi yerini alır ve ilk hareketi bilir.', 'Takes their spot in the 1-4 high set and knows the first action.'),
    blocks: [
      learn('1-4 yüksek: 1 tepede, iki uzun dirseklerde, iki kanat köşelerde. 1 bir dirseğe pas verip ver-kaç yapar.', '1-4 high: 1 at the top, two bigs at the elbows, two wings in the corners. 1 passes to an elbow and runs a give-and-go.'),
      { t: 'watch', play: 'set-14', pause: { step: 1, q: tx('1 pası dirsekteki 4\'e verdi. Şimdi 1 ne yapar?', '1 passed to 4 at the elbow. What does 1 do now?'), options: [ok('Potaya kat eder', 'Cuts to the basket', 'Oyun bir ver-kaç ile başlar.', 'The play starts with a give-and-go.'), no('Tepede bekler', 'Waits at the top', 'Beklerse oyunun ilk hareketi olmaz.', 'If 1 waits, the play has no first action.')] } },
      { t: 'place', from: { play: 'set-14', step: 2 }, assess: true },
    ],
    recap: tx('1-4: dirseğe pas, potaya kat, köşeler hazır.', '1-4: pass to the elbow, cut, corners ready.'),
  },
  {
    id: 'r-set-sira', cat: 'sets', diff: 2, min: 4, tags: ['setplay', 'reading'], plays: ['set-14'],
    title: tx('Oyunun sırasını hatırla', 'Remember the order of the play'),
    goal: tx('Bir set oyununun adımlarını doğru sırayla dizer.', 'Puts the steps of a set play in the right order.'),
    blocks: [
      learn('Set oyunu bir hikâye gibidir: önce diziliş, sonra ilk pas, sonra hareketler. Sırayı bilirsen yerini hiç kaçırmazsın.', 'A set play is like a story: setup, first pass, then the moves. Know the order and you never miss your spot.'),
      { t: 'watch', play: 'set-14' },
      { t: 'order', q: tx('1-4 yüksek oyununu sırala.', 'Order the 1-4 high play.'), items: [tx('1-4 dizilişine geçeriz', 'We line up in 1-4'), tx('1 dirsekteki 4\'e pas verir', '1 passes to 4 at the elbow'), tx('1 potaya kat eder', '1 cuts to the basket'), tx('4 topu 1\'e geri verir ya da köşeye çevirir', '4 hands it back to 1 or swings it to the corner')], why: tx('Diziliş, pas, kat, karar.', 'Setup, pass, cut, decision.'), assess: true },
    ],
    recap: tx('Diziliş, pas, kat, karar: sırayı bil.', 'Setup, pass, cut, decision: know the order.'),
  },
  {
    id: 'r-set-stack', cat: 'sets', diff: 2, min: 4, tags: ['setplay', 'inbound'], plays: ['yan-cizgi-stack'],
    title: tx('Yan çizgiden üst üste dizilim', 'Sideline stack'),
    goal: tx('Üst üste dizilimden açılırken kendi yönünü bilir.', 'Knows which way to break out of the stack.'),
    blocks: [
      learn('Oyuncular üst üste dizilir; işaretle her biri farklı yöne açılır. Savunma kimi tutacağını şaşırır.', 'Players line up in a stack; on a signal each breaks a different way. The defense gets confused.'),
      { t: 'watch', play: 'yan-cizgi-stack' },
      { t: 'place', from: { play: 'yan-cizgi-stack', step: 1 }, assess: true },
    ],
    recap: tx('Üst üste diz, farklı yönlere açıl.', 'Stack up, break different ways.'),
  },
  {
    id: 'r-set-uygula', cat: 'sets', diff: 2, min: 5, tags: ['setplay', 'screens'],
    title: tx('Senaryo: koçun dediğini uygula', 'Scenario: run the coach\'s call'),
    goal: tx('Canlı maç anında koçun istediği hareketi (perde iste, boştakine ver) uygular.', 'In a live moment, carries out the coach\'s call (get a screen, hit the open player).'),
    blocks: [
      learn('Koç "Perde iste, boştakine ver!" dedi. Perde isteyip arkadaşın kurana kadar bekle, perdeden çıkınca boştaki arkadaşı bul.', 'The coach says "Get a screen, hit the open man!". Call for the screen, wait until it is set, then find the open teammate as you come off it.'),
      { t: 'scenario', id: 'set-pas-perde' },
      { t: 'choice', q: tx('Perdeyi kurdun ve arkadaşın geçti. Sen ne yaparsın?', 'You set the screen and your teammate went by. What do you do?'), scene: step('perdele-don', 3), you: 'O5',
        options: [ok('Potaya dönerim (roll)', 'Roll to the basket', 'Perdeci de boşa çıkar: perdele-dön.', 'The screener gets open too: pick and roll.'), no('Perdede beklemeye devam ederim', 'Keep standing in the screen', 'İş bitince hareket et; perdeci de pas alabilir.', 'Move once the job is done; the screener can get the ball too.')], assess: true },
    ],
    recap: tx('Koçun dediğini yap, sonra oyunu oku.', 'Do the coach\'s call, then read the play.'),
  },
  {
    id: 'r-iq-karisik', cat: 'iq', diff: 2, min: 5, tags: ['reading', 'spacing', 'manDefense'],
    title: tx('Karışık sınav: oyunu oku', 'Mixed test: read the game'),
    goal: tx('Hücum ve savunmadan karışık durumlarda doğru yeri ve kararı seçer.', 'Picks the right spot and decision in mixed offense and defense situations.'),
    blocks: [
      learn('Şimdi öğrendiklerini karıştıralım: topsuz oyun, pas ve savunma.', 'Let\'s mix what you learned: off-ball play, passing and defense.'),
      { t: 'place', from: { situation: 'kanadi-doldur' } },
      { t: 'place', from: { defense: 5 } },
      { t: 'place', from: { situation: 'pas-ver-kac' }, assess: true },
      { t: 'choice', q: tx('Top kanatta, senin adamın öbür kanatta. Nerede durursun?', 'The ball is on one wing and your player is on the other. Where do you stand?'),
        options: [ok('Ortaya kayıp hem topu hem adamımı görürüm', 'Sag to the middle and see both ball and player', 'Yardım tarafında ortada durursun.', 'On the help side, you sag to the middle.'), no('Adamıma yapışırım', 'Stick to my player', 'Toptan iki pas uzaktaysa yardım için ortaya gelirsin.', 'Two passes away, you come to the middle to help.')], assess: true },
    ],
    recap: tx('Her durumda sor: top nerede, adamım nerede, pota nerede?', 'In every situation ask: where is the ball, my player, the basket?'),
    src: ['man-to-man', 'app-team'],
  },
]);
