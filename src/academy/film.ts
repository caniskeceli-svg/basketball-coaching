import { findBuiltin } from '../plays';
import type { OffenseId, Play, PlayerId, PlayerPositions } from '../plays/schema';
import { findScenario, startScenario } from '../match/scenario';
import { step } from '../match/engine/sim';
import type { Input, MatchState } from '../match/engine/types';
import type { Point } from '../lib/geom';
import type { Action } from './branch';
import type { AcademyId, Scene, Tx } from './types';
import { tx as T } from './content/kit';

type Alternative = { label: Tx; note: Tx; actions: Action[] };
type Role = { player: PlayerId; task: Tx; choices: [Alternative, Alternative] };
type Target =
  | { kind: 'player'; open: OffenseId; candidates: OffenseId[] }
  | { kind: 'space'; open: number; candidates: { at: Point; label: Tx }[] };

export type FilmClip = {
  id: string;
  academy: AcademyId;
  title: Tx;
  /** İzleme kaynağı ile eğitim işaretleri birbirinden bağımsız. Kareler yerel saha pozisyonlarıdır. */
  source: { kind: 'tactic'; id: string } | { kind: 'scenario'; id: 'bos-arkadas' };
  decision: number;
  moment: number;
  momentQuestion: Tx;
  momentFeedback: Tx;
  target: Target;
  targetQuestion: Tx;
  targetFeedback: Tx;
  roles: [Role, Role];
};

const point = (x: number, y: number) => ({ x, y });
const alternative = (label: Tx, note: Tx, ...actions: Action[]): Alternative => ({ label, note, actions });
const select = (open: OffenseId, ...other: OffenseId[]): Target => ({ kind: 'player', open, candidates: [open, ...other].sort() });

export const FILM_CLIPS: FilmClip[] = [
  {
    id: 'ilk-acik-pas', academy: 'rookie', title: T('Zor şutu ne zaman fark ettin?', 'When did the shot become contested?'),
    source: { kind: 'scenario', id: 'bos-arkadas' }, decision: 0, moment: 1,
    momentQuestion: T('Oyuncu savunmacıyı görmeden hangi anda şutu kullandı?', 'When did the player commit to the shot with a defender in front?'),
    momentFeedback: T('Şut elden çıkarken savunmacı çok yakın, ikinci oyuncu kanatta yalnız.', 'The defender is close at release and the teammate is alone on the wing.'),
    target: select('O2', 'O1'), targetQuestion: T('Boş arkadaşına dokun.', 'Select the open teammate.'),
    targetFeedback: T('O2’nin önündeki pas yolu daha açık.', 'O2 gives you an open passing angle.'),
    roles: [
      { player: 'O1', task: T('Şut açısını yakın savunmacı ve boş arkadaşınla karşılaştır.', 'Compare your shot window with the open receiver.'),
        choices: [
          alternative(T('Boş kanada pas', 'Pass to the open wing'), T('Savunma yeni alıcıya yaklaşmak zorunda kalır.', 'The defense needs to travel to the new receiver.'), { do: 'pass', from: 'O1', to: 'O2' }),
          alternative(T('Yakın el üzerinden şut', 'Shoot over the close defender'), T('Yakın savunmacı top çıkışını zorlaştırır.', 'The close defender can affect the release.'), { do: 'shoot', who: 'O1' }),
        ] },
      { player: 'D1', task: T('Şutun önünde kalırken kanada gereksiz gitme.', 'Stay in front and avoid leaving for the wing.'),
        choices: [
          alternative(T('Topun ve potanın arasında kal', 'Stay between the ball and rim'), T('Toplu oyuncuya kısa ve kontrollü mesafede kalırsın.', 'You maintain controlled distance to the ball handler.'), { do: 'defend', who: 'D1', to: point(7.5, 7.8) }),
          alternative(T('Kanada erken koş', 'Run to the wing early'), T('Top sendeki eşleşmeyi geçmeden boş kalır.', 'You expose the player who still holds the ball.'), { do: 'defend', who: 'D1', to: point(12, 7) }),
        ] },
    ],
  },
  {
    id: 'yardim-birakilan', academy: 'rising', title: T('Yardım gelince kimin önü açıldı?', 'Who opens up when help comes?'),
    source: { kind: 'tactic', id: 'yardim-ve-don' }, decision: 1, moment: 1,
    momentQuestion: T('Top savunmacısı hangi karede sürücünün arkasında kalıyor?', 'On which frame does the on-ball defender fall behind the drive?'),
    momentFeedback: T('Sürüş başladığında D2 arkada, D3 çemberi korumak için kendi oyuncusundan ayrılır.', 'D2 trails the drive and D3 leaves their matchup to protect the rim.'),
    target: select('O3', 'O1', 'O5'), targetQuestion: T('D3 yardım verince arkasında kalan alıcıyı seç.', 'Select the receiver left behind by D3’s help.'),
    targetFeedback: T('Sol kanattaki O3 yardımın bıraktığı boşlukta.', 'O3 sits in the gap left by the weak-side helper.'),
    roles: [
      { player: 'O2', task: T('İkinci savunmacı çıkınca yeni boşluğu bul.', 'Find the new opening when the second defender steps in.'),
        choices: [
          alternative(T('Ters kanatta O3’e ver', 'Find O3 across the floor'), T('Yardım şutörden ayrıldığı için yeni pencere var.', 'Help vacated the receiver and opened a window.'), { do: 'pass', from: 'O2', to: 'O3' }, { do: 'shoot', who: 'O3' }),
          alternative(T('O5’e verip yakın şutu dene', 'Feed O5 for a close shot'), T('Alçak O5’in savunmacısı şut için yakın.', 'O5’s defender remains close enough to contest.'), { do: 'pass', from: 'O2', to: 'O5' }, { do: 'shoot', who: 'O5' }),
        ] },
      { player: 'D3', task: T('Bir yandan çember, bir yandan eşleşmen tehdit.', 'Balance the drive against your original matchup.'),
        choices: [
          alternative(T('Sürücünün önünde yardım göster', 'Show in front of the driver'), T('D2 gerideyken çember yolunu ilk anda yavaşlatırsın.', 'You slow the drive while D2 is behind.'), { do: 'help', who: 'D3', to: point(8.9, 3.3) }),
          alternative(T('Pas çıkar çıkmaz kanada dön', 'Recover to the wing on the kick'), T('Pas çembere değil kanada gidiyorsa O3’e dönersin.', 'Once the ball goes out to O3, recover to that player.'), { do: 'pass', from: 'O2', to: 'O3' }, { do: 'defend', who: 'D3', to: point(3, 5.7) }),
        ] },
    ],
  },
  {
    id: 'bos-dip-perde', academy: 'allstar', title: T('İlk savunmacının arkasında hangi çıkış?', 'Which outlet opens behind the first defender?'),
    source: { kind: 'tactic', id: 'penetrate-kick' }, decision: 1, moment: 1,
    momentQuestion: T('Savunmacılar dış oyuncuları bırakıp boyaya ne zaman döndü?', 'When did the defense leave perimeter players to collapse on the paint?'),
    momentFeedback: T('İlk sürüşte iki savunmacının gövdesi içeri döner; ters kanat yeni seçenektir.', 'On the first drive two defenders turn in; the far wing becomes an option.'),
    target: select('O3', 'O4', 'O5'), targetQuestion: T('En geniş yakalama alanı hangi oyuncuda?', 'Which player has the most room to receive?'),
    targetFeedback: T('O3 içeri çekilen D3’ten uzakta. O4 ve O5 alçak savunmaya yakın.', 'O3 has separation from D3. O4 and O5 are closer to low defenders.'),
    roles: [
      { player: 'O1', task: T('Sürüşü devam ettirmek ile ters kanada pası karşılaştır.', 'Compare forcing the drive with passing to the opposite wing.'),
        choices: [
          alternative(T('Ters kanadı hedefle', 'Target the far wing'), T('Yardımın bıraktığı alana pas verirsin; onun pas yoluna tekrar bak.', 'The wing has separation, but still check the passing lane.'), { do: 'pass', from: 'O1', to: 'O3' }),
          alternative(T('Yardımın yanından potaya sür', 'Drive through the low help'), T('Düşük savunmacının sürüş açısını ne kadar kestiğine bak.', 'See how much space the low helper takes away.'), { do: 'drive', who: 'O1', to: point(9.4, 2.2) }),
        ] },
      { player: 'D3', task: T('Yardımın derinliğini ve ters kanada dönüşü karşılaştır.', 'Compare the depth of help and your recovery to the wing.'),
        choices: [
          alternative(T('Kendi şutörüne yer tut', 'Prepare to recover to your shooter'), T('Dışarı erken dönüş sonraki yakalamayı zorlaştırır.', 'Early recovery challenges the next catch.'), { do: 'defend', who: 'D3', to: point(3, 5.6) }),
          alternative(T('Fazladan dip çizgiye gömül', 'Sink all the way to the baseline'), T('Ters kanada mesafen büyür.', 'You have a longer route back to the wing.'), { do: 'defend', who: 'D3', to: point(7.3, 1.3) }),
        ] },
    ],
  },
  {
    id: 'ice-yeni-aci', academy: 'pro', title: T('ICE savunmasına yeni açı', 'A new angle against ICE'),
    source: { kind: 'tactic', id: 'pro-ice-baseline' }, decision: 1, moment: 1,
    momentQuestion: T('İlk sürüşü hangi karede ikinci savunmacı durduruyor?', 'In which frame does the second defender close the first drive?'),
    momentFeedback: T('D1 üst açıyı alırken D5 dipte sürücünün önüne hazır gelir.', 'D1 takes the high edge and D5 waits in the baseline lane.'),
    target: { kind: 'space', open: 0, candidates: [
      { at: point(13.5, 8.4), label: T('Geri çıkış koridoru', 'Retreat lane') },
      { at: point(11.9, 3.7), label: T('Alçak sürüş hattı', 'Low driving lane') },
    ] }, targetQuestion: T('Yeni perde için güvenli çıkış bölgesini seç.', 'Select the space for a safe re-screen.'),
    targetFeedback: T('Top yukarı çıkınca perdeci yeni ve sabit bir açı kurabilir.', 'Retreating gives the screener space to set a new angle.'),
    roles: [
      { player: 'O1', task: T('Dip yardımın arasından sürmek ile üst açıya çıkmayı karşılaştır.', 'Compare driving through help with using the high retreat lane.'),
        choices: [
          alternative(T('Üstte yeni açıya çık', 'Retreat to set a new angle'), T('İlk kapalı şeridi terk edip topu görünür tutarsın.', 'You leave the crowded lane and protect the ball.'), { do: 'drive', who: 'O1', to: point(13.5, 8.4) }),
          alternative(T('Dipte D5’in önüne sür', 'Drive directly at D5'), T('D5 yolun üstünde hazır.', 'D5 already occupies the driving line.'), { do: 'drive', who: 'O1', to: point(11.2, 3.8) }),
        ] },
      { player: 'D5', task: T('Toplu oyuncuyu ve boşalan çıkışı kendi açından gör.', 'See the ball and the available escape angle from the big’s role.'),
        choices: [
          alternative(T('Dibi önden tut', 'Contain the baseline'), T('Top ile çember arasında kalıp tepe yolunu D1’e bırakırsın.', 'Stay in the rim line while D1 holds the high shoulder.'), { do: 'defend', who: 'D5', to: point(12, 5.5), against: 'O1' }),
          alternative(T('İlk perdeyi tepede kovalayarak çık', 'Chase the screener high'), T('Sürücünün dipten yeniden hızlanacağı yolu boşaltırsın.', 'You open the route for the driver to turn baseline.'), { do: 'defend', who: 'D5', to: point(10.5, 9.3), against: 'O1' }),
        ] },
    ],
  },
  {
    id: 'xout-ucuncu', academy: 'elite', title: T('X-out sonrası üçüncü açı', 'The third read after an X-out'),
    source: { kind: 'tactic', id: 'elite-xout' }, decision: 2, moment: 1,
    momentQuestion: T('Savunma ilk dış açıyı hangi karede çember yardımı için bıraktı?', 'When did the defense first give up a perimeter angle to help at the rim?'),
    momentFeedback: T('D4 çembere geldiği anda köşe açılır. Sonraki X-out o köşeyi tekrar doldurur.', 'D4’s rim rotation opens the corner; the X-out closes it again.'),
    target: select('O5', 'O1', 'O3'), targetQuestion: T('İki dış rotasyondan sonra iç boşluğu kim kullanabilir?', 'Who can use the interior gap behind both rotations?'),
    targetFeedback: T('O5 dirsekten üçüncü bir hat sunar ve ilk iki dış tercihi ayırır.', 'O5 supplies a third elbow angle separate from the perimeter pair.'),
    roles: [
      { player: 'O4', task: T('Çeken ikinci pas ile beklenen dış pası karşılaştır.', 'Compare the interior connection with the expected wing pass.'),
        choices: [
          alternative(T('Boş dirsek açısına O5', 'O5 at the elbow'), T('Kesişen iki savunmanın iç tarafına git.', 'This finds room inside the two recoveries.'), { do: 'pass', from: 'O4', to: 'O5' }),
          alternative(T('D4’ün gittiği dış kanat', 'The wing D4 is taking'), T('D4 pas yolunu zamanında görebiliyorsa araya girebilir.', 'D4 may reach the outside lane as the ball travels.'), { do: 'pass', from: 'O4', to: 'O3' }, { do: 'shoot', who: 'O3' }),
        ] },
      { player: 'D4', task: T('Yukarı çıkan oyuncuyu devralmak ile köşeye çift gitmeyi karşılaştır.', 'Compare taking the lifting receiver with doubling the corner.'),
        choices: [
          alternative(T('Kalan üst alıcıyı al', 'Take the remaining high receiver'), T('D3 köşedeyken üstteki ikinci tehdidi sen karşılarsın.', 'You cover the high option while D3 owns the corner.'), { do: 'defend', who: 'D4', to: point(4, 7.5), against: 'O3' }),
          alternative(T('D3 ile aynı köşeye koş', 'Close to the same corner as D3'), T('Üst dış oyuncu yeniden sahipsiz kalır.', 'The high receiver is left without a defender.'), { do: 'defend', who: 'D4', to: point(2, 2.9), against: 'O3' }),
        ] },
    ],
  },
];

const EMPTY_INPUT: Input = { move: point(0, 0), pass: false, shoot: false, steal: false, sprint: false };

function positions(state: MatchState): PlayerPositions {
  return Object.fromEntries(state.players.map((player) => [player.id.replace('h', 'O').replace('a', 'D'), { ...player.pos }]));
}

function replay(id: 'bos-arkadas'): { play: Play; frames: Scene[] } {
  const { s } = startScenario(findScenario(id)!, 19);
  const frames: Scene[] = [{ players: positions(s), ball: 'O1' }];
  const before = positions(s);
  step(s, { ...EMPTY_INPUT, shoot: true });
  frames.push({ players: positions(s), ball: { ...s.ballPos } });
  for (let i = 0; i < 85 && s.ball.kind === 'shot'; i++) step(s, EMPTY_INPUT);
  frames.push({ players: positions(s), ball: { ...s.ballPos } });
  const notes = [
    T('Top O1’de, sağ kanatta O2. Savunmanın mesafesine bak.', 'O1 has the ball, O2 is on the right wing. Check the defensive distance.'),
    T('O1 yakın savunmacı üzerinden şutu seçti.', 'O1 chooses to shoot over the close defender.'),
    T('Şut tamamlandı. Karar anına geri dönüp açık pası ara.', 'The attempt ends. Return to the decision and look for the open pass.'),
  ];
  const play = {
    id: 'film-engine-' + id, title: '', summary: '', category: 'temel', court: 'half', team: 'offense', difficulty: 1,
    steps: [
      { players: before, ball: 'O1', arrows: [], text: notes[0] },
      ...frames.slice(1).map((frame, i) => ({ ...frame, arrows: [], text: notes[i + 1] })),
    ],
  } as Play;
  return { play, frames };
}

export function loadFilm(clip: FilmClip) {
  if (clip.source.kind === 'scenario') return replay(clip.source.id);
  const play = findBuiltin(clip.source.id)!;
  return { play, frames: play.steps.map((_, step): Scene => ({ play: play.id, step })) };
}
