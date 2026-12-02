import { br, learn, no, ok, P, scene, S, sit, step, tx, unit } from '../kit';

/** Ünite 3 — Top bende değilken ne yapmalıyım? */
export default unit('rookie', 'r3', [
  {
    id: 'r-topsuz-ne-yapar', cat: 'offball', diff: 1, min: 3, tags: ['offball', 'spacing'],
    title: tx('Top bende değil: 4 oyuncunun işi', 'No ball: the job of the other four'),
    goal: tx('Top bende değilken izlemek yerine yer alması, görünmesi ve hareket etmesi gerektiğini söyler.', 'Says that without the ball you take a spot, get seen and move instead of watching.'),
    blocks: [
      learn('Maçın çoğunda top sende değildir. O sırada üç işin var: yerini al, topu gör, boşa çık.', 'Most of the game you don\'t have the ball. Then you have three jobs: take your spot, see the ball, get open.'),
      learn('Durup izleyen oyuncuyu savunma kolayca tutar. Hareket eden oyuncu takımına yer açar.', 'A player who stands and watches is easy to guard. A player who moves creates room for the team.'),
      { t: 'choice', q: tx('Top 1\'de, sen 3\'sün ve kanattasın. Hangileri iyi fikir?', 'The ball is with 1, you are 3 on the wing. Which are good ideas?'), scene: step('bosluk', 3), you: 'O3',
        options: [ok('Topu görebileceğim yerde durmak', 'Stand where I can see the ball', 'Topu görürsen pas geldiğinde hazırsın.', 'If you see the ball, you are ready for the pass.'), ok('Savunmacım bakmazken boşa çıkmak', 'Get open when my defender looks away', 'Savunmacın topa bakınca boşa çıkma zamanıdır.', 'When your defender watches the ball, it is time to get open.'), no('Topu almak için 1\'e koşmak', 'Run to 1 to get the ball', 'Topa koşarsan iki savunmacı ikinizi birden tutar.', 'Running to the ball lets one defender guard you both.')], multi: true, assess: true },
      { t: 'place', from: { situation: 'kanatta-yer' } },
    ],
    recap: tx('Yerini al, topu gör, boşa çık.', 'Take your spot, see the ball, get open.'),
    src: ['player-dev'],
  },
  {
    id: 'r-gor-gorun', cat: 'offball', diff: 1, min: 3, tags: ['offball', 'passTarget'],
    title: tx('Gör ve görün', 'See and be seen'),
    goal: tx('Topu sürenle arasında savunmacı olmayan bir yer seçer ve elini gösterir.', 'Picks a spot with no defender between them and the ball handler and shows a hand.'),
    blocks: [
      learn('Top süren seni görmezse pas veremez. Aranızda savunmacı olmasın ve elini göster.', 'If the ball handler cannot see you, they cannot pass. Keep defenders out of the line and show a hand.'),
      { t: 'choice', q: tx('Top 1\'de. 2 nerede durursa 1 ona pas verebilir?', 'The ball is with 1. Where should 2 stand so 1 can pass?'), scene: scene({ O1: S.top, D1: P(7.5, 8.0), O2: P(10.4, 5.2), D2: P(9.6, 6.6), O3: S.lWing, O4: S.lCorner, O5: S.rBlock }, 'O1'), you: 'O2',
        options: [br(ok('Kanada açılıp elini göstermeli', 'Go out to the wing and show a hand', 'Kanatta aranızda savunmacı kalmaz, pas yolu açılır.', 'On the wing nobody is between you, so the passing lane opens.'), [{ do: 'move', who: 'O2', to: S.rWing }, { do: 'pass', from: 'O1', to: 'O2' }]), br(no('Olduğu yerde, savunmacısının arkasında beklemeli', 'Wait where it is, behind the defender', 'Savunmacı pas yolunda duruyor; 1 topu atamaz.', 'The defender is in the passing lane; 1 cannot throw it.'), [{ do: 'pass', from: 'O1', to: 'O2' }])], assess: true },
      { t: 'draw', q: tx('2\'yi pas alabileceği yere götür: parmağınla yolunu çiz.', 'Take 2 to a spot where it can get the pass: draw its path.'), scene: scene({ O1: S.top, D1: P(7.5, 8.0), O2: P(10.4, 5.2), D2: P(9.6, 6.6), O3: S.lWing, O4: S.lCorner, O5: S.rBlock }, 'O1'), you: 'O2', to: S.rWing, radius: 1.6, avoid: 'D2', why: tx('Savunmacının yanından dolaşıp kanada çık; artık 1 seni görür.', 'Go around the defender to the wing; now 1 can see you.'), assess: true },
    ],
    recap: tx('Pas yolunda savunmacı yoksa ve elin görünüyorsa top gelir.', 'No defender in the lane and your hand showing: the ball comes.'),
    src: ['player-dev'],
  },
  {
    id: 'r-uzak-dur', cat: 'offball', diff: 1, min: 3, tags: ['spacing'],
    title: tx('Arkadaşına 4–5 adım uzak dur', 'Stay 4–5 steps from a teammate'),
    goal: tx('Takım arkadaşıyla arasında yaklaşık 4–5 metre boşluk bırakacak yeri seçer.', 'Chooses a spot about 4–5 meters away from a teammate.'),
    blocks: [
      learn('İki hücumcu yan yana durursa bir savunmacı ikisini birden tutar. Aranızda 4–5 adım olsun.', 'If two attackers stand side by side, one defender can guard both. Keep 4–5 steps between you.'),
      { t: 'choice', q: tx('3 ve 4 yan yana kaldı. 3 ne yapmalı?', '3 and 4 ended up side by side. What should 3 do?'), scene: scene({ O1: S.top, O2: S.rWing, O3: P(2.4, 3.0), O4: S.lCorner, O5: S.rBlock, D1: P(7.5, 7.9), D2: P(11.9, 5.9), D3: P(3.2, 3.1), D4: P(1.8, 2.0), D5: P(9.6, 2.2) }, 'O1'), you: 'O3',
        options: [br(ok('Kanada çıkıp aradaki boşluğu açar', 'Move up to the wing to open the gap', 'Kanada çıkınca iki savunmacı ayrı ayrı oyuncu tutmak zorunda kalır.', 'Moving to the wing forces two defenders to guard two players.'), [{ do: 'move', who: 'O3', to: S.lWing }]), br(no('4\'ün yanında kalır', 'Stay next to 4', 'Yan yana kalırsanız bir savunmacı ikinizi birden tutabilir.', 'Side by side, one defender can guard you both.'), [{ do: 'move', who: 'O3', to: P(1.8, 2.6) }])], assess: true },
      { t: 'draw', q: tx('3\'ü 4\'ten uzak, boş bir yere götür.', 'Take 3 to an open spot away from 4.'), scene: scene({ O1: S.top, O2: S.rWing, O3: P(2.4, 3.0), O4: S.lCorner, O5: S.rBlock }, 'O1'), you: 'O3', to: S.lWing, radius: 1.8, why: tx('Sol kanat hem 4\'ten hem 1\'den uzak, pas yolu açık.', 'The left wing is away from both 4 and 1, with an open lane.'), assess: true },
    ],
    recap: tx('Yan yana değil, 4–5 adım arayla.', 'Not side by side: 4–5 steps apart.'),
    src: ['player-dev'],
  },
  {
    id: 'r-kose-kanat', cat: 'offball', diff: 1, min: 3, tags: ['spacing', 'court'],
    title: tx('Dış noktalar: köşe, kanat, tepe', 'Outside spots: corner, wing, top'),
    goal: tx('Köşe, kanat ve tepe noktalarını sahada bulur.', 'Finds the corner, wing and top spots on the court.'),
    blocks: [
      learn('Dış oyuncular üç sayı çizgisinin hemen dışında durur: tepe, iki kanat ve iki köşe.', 'Outside players stand just behind the three-point line: top, two wings and two corners.'),
      { t: 'zone', zone: 'corner', q: tx('Bir köşeye dokun.', 'Tap a corner.'), why: tx('Köşe, dip çizgi ile kenar çizginin birleştiği yerdir.', 'The corner is where the baseline meets the sideline.') },
      { t: 'zone', zone: 'wing', q: tx('Bir kanada dokun.', 'Tap a wing.'), why: tx('Kanat, köşe ile tepe arasında, kenara yakındır.', 'The wing is between the corner and the top, near the sideline.'), assess: true },
      { t: 'zone', zone: 'top', q: tx('Tepeye dokun.', 'Tap the top.'), why: tx('Tepe, potanın tam karşısında üç sayı çizgisinin dışıdır.', 'The top is straight out from the basket, behind the arc.'), assess: true },
    ],
    recap: tx('Tepe, kanat, köşe: dış noktalar boşluğun anahtarıdır.', 'Top, wing, corner: the outside spots are the key to spacing.'),
  },
  {
    id: 'r-l-kat', cat: 'offball', diff: 2, min: 4, tags: ['cutting', 'offball'], plays: ['l-kat'],
    title: tx('L kat ile boşa çık', 'Get open with an L-cut'),
    goal: tx('Savunmacı yakınken önce boyalıya, sonra dirsekten kanada L çizerek boşa çıkar.', 'When guarded closely, goes into the lane and then out to the wing in an L shape to get open.'),
    blocks: [
      learn('L kat: önce potaya doğru düz git, sonra keskin bir dönüşle dışarı çık. Yolun L harfine benzer.', 'L-cut: walk toward the basket, then turn sharply out. Your path looks like the letter L.'),
      { t: 'watch', play: 'l-kat', you: 'O3', pause: { step: 1, q: tx('3 içeri girdi, savunmacısı peşinde. Şimdi ne yapmalı?', '3 went inside with the defender following. What now?'), options: [ok('Keskin dönüp kanada çıkmalı', 'Turn sharply out to the wing', 'Savunmacı içeride kalınca dışarısı boşalır.', 'With the defender inside, the outside opens up.'), no('Boyalıda beklemeli', 'Wait in the paint', 'Boyalıda beklemek hem üç saniye riskidir hem de yer kapatır.', 'Waiting in the paint risks three seconds and clogs the lane.')] } },
      { t: 'place', from: { play: 'l-kat', step: 2 }, assess: true },
    ],
    recap: tx('Yavaş içeri, hızlı dışarı: L çiz.', 'Slow in, fast out: draw an L.'),
  },
  {
    id: 'r-arka-kapi', cat: 'offball', diff: 2, min: 4, tags: ['cutting', 'reading'], plays: ['arka-kapi'],
    title: tx('Arka kapı: savunmacın önüne geçtiyse', 'Backdoor: when the defender jumps in front'),
    goal: tx('Savunmacı pas yolunu tamamen kapatınca arkasından potaya kat eder.', 'Cuts behind the defender to the basket when the passing lane is fully denied.'),
    blocks: [
      learn('Savunmacın pas yolunun önüne geçtiyse arkası boştur. Arkasından potaya koş: buna arka kapı denir.', 'If your defender jumps into the passing lane, the space behind is open. Cut behind to the basket: that is a backdoor cut.'),
      { t: 'watch', play: 'arka-kapi', you: 'O2' },
      { t: 'place', from: { situation: 'arka-kapi' } },
      { t: 'choice', q: tx('Savunmacın tam önünde, ellerini pas yoluna uzatmış. Ne yaparsın?', 'Your defender is right in front with hands in the passing lane. What do you do?'), scene: sit('arka-kapi'), you: 'O2',
        options: [ok('Arkasından potaya kat ederim', 'Cut behind them to the basket', 'Önüne geçen savunmacı arkasını göremez.', 'A defender in front cannot see behind.'), no('Topu istemeye devam ederim', 'Keep asking for the ball', 'Pas yolu kapalı; pas gelirse kapılır.', 'The lane is closed; a pass would be stolen.')], assess: true },
      { t: 'scenario', id: 'arka-kapi' },
    ],
    recap: tx('Önden kapatıyorsa arkadan git.', 'Denied in front? Go behind.'),
  },
  {
    id: 'r-topa-kosma', cat: 'offball', diff: 1, min: 3, tags: ['spacing', 'offball'],
    title: tx('Topa koşma, top sana gelsin', 'Don\'t chase the ball: let it come to you'),
    goal: tx('Pas almak için topa koşmak yerine kendi boş yerinde kalmanın daha iyi olduğunu seçer.', 'Chooses to stay in an open spot rather than running to the ball.'),
    blocks: [
      learn('Herkes topa koşarsa sahada yığın olur ve pas yolları kapanır. Top senin boş yerine pasla gelir.', 'If everyone runs to the ball, players bunch up and lanes close. The ball comes to your open spot with a pass.'),
      { t: 'watch', play: 'bosluk', note: tx('İlk adımda herkes topa koştu. Sonra ne oluyor?', 'In the first step everyone runs to the ball. Then what happens?') },
      { t: 'choice', q: tx('Arkadaşın top kaybetmek üzere, sıkıştı. Sen ne yaparsın?', 'Your teammate is trapped and about to lose the ball. What do you do?'),
        options: [ok('Ona görünür bir yere 3–4 adım yaklaşır, elimi gösteririm', 'Move 3–4 steps toward a spot they can see and show a hand', 'Yardım etmek için yanına yapışmaz, kısa ve açık bir pas yolu yaratırsın.', 'To help, you don\'t stick to them; you create a short, open passing lane.'), no('Yanına gidip topu elinden alırım', 'Go next to them and grab the ball', 'Yanına gidersen iki savunmacı ikinizi sıkıştırır.', 'Going next to them lets two defenders trap you both.')], assess: true },
    ],
    recap: tx('Topu kovalamayız; pası boş yerde bekleriz.', 'We don\'t chase the ball; we wait for the pass in open space.'),
  },
  {
    id: 'r-ucgen', cat: 'offball', diff: 2, min: 4, tags: ['spacing', 'passTarget'], plays: ['ucgen'],
    title: tx('Pas üçgeni', 'The passing triangle'),
    goal: tx('Topun olduğu tarafta topla birlikte bir üçgen oluşturacak yeri seçer.', 'Picks a spot that forms a triangle with the ball on the ball side.'),
    blocks: [
      learn('Top kanattayken köşe ve tepe ile bir üçgen kurulur. Top süren hep iki pas seçeneği görür.', 'With the ball on the wing, the corner and the top form a triangle. The ball handler always sees two passing options.'),
      { t: 'watch', play: 'ucgen' },
      { t: 'pass', q: tx('Top 2\'de. Üçgendeki iki arkadaştan hangisine pas verebilir?', 'The ball is with 2. Which triangle teammates can it pass to?'), scene: step('ucgen', 1), you: 'O2', open: ['O1', 'O4'], why: tx('Köşe ve tepe üçgenin iki köşesidir; ikisi de açık.', 'The corner and the top are the triangle\'s corners; both are open.'), assess: true },
    ],
    recap: tx('Üçgen kur: top süren hep iki seçenek görsün.', 'Build a triangle: the ball handler always has two options.'),
  },
  {
    id: 'r-bosa-cik-senaryo', cat: 'offball', diff: 2, min: 4, tags: ['offball', 'cutting'],
    title: tx('Senaryo: boşa çık ve topu al', 'Scenario: get open and get the ball'),
    goal: tx('Gerçek zamanlı bir maç anında savunmacısından kurtulup pas alır.', 'Gets free of a defender and receives a pass in a live game moment.'),
    blocks: [
      learn('Top arkadaşında, savunmacın sana yakın. Ona doğru yürü, sonra hızla boş tarafa çık.', 'Your teammate has the ball and your defender is close. Walk toward them, then burst to the open side.'),
      { t: 'scenario', id: 'bosa-cik' },
      { t: 'choice', q: tx('Savunmacın topa bakıyor ve sana sırtını döndü. Bu ne demek?', 'Your defender is watching the ball with their back to you. What does that mean?'),
        options: [ok('Boşa çıkma ya da arkasından kat etme zamanı', 'Time to get open or cut behind them', 'Seni görmeyen savunmacı hareketini fark edemez.', 'A defender who cannot see you will miss your move.'), no('Durup dinlenme zamanı', 'Time to stand and rest', 'Durursan savunmacın rahatlar ve yeniden seni bulur.', 'If you stand, your defender relaxes and finds you again.')], assess: true },
    ],
    recap: tx('Savunmacın topa bakınca sen hareket et.', 'When your defender watches the ball, you move.'),
  },
]);
