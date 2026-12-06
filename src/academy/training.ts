import { findLesson, LESSONS } from './index';
import { findBuiltin, BUILTIN_PLAYS } from '../plays';
import { findScenario, SCENARIOS } from '../match/scenario';
import type { Answer } from '../stats/answers';
import { isDone, mastery, mistakes, recentLessons, reviewDue, type ProgressMap } from './progress';
import { ACADEMY_IDS, isQuestion, phaseOf, type AcademyId, type CategoryId, type LessonInfo, type SkillTag, type Tx } from './types';
import { tx as T } from './content/kit';
import type { QItem } from './ui/QuestionSession';

export const DURATIONS = [5, 10, 15] as const;
export type Duration = (typeof DURATIONS)[number];
export const GOALS = ['general', 'topic', 'review', 'tactic', 'match'] as const;
export type TrainingGoal = (typeof GOALS)[number];
export const TOPICS = ['offball', 'spacing', 'afterPass', 'manDefense', 'help', 'inbound', 'transitionD', 'passing', 'pnr', 'shooting'] as const;
export type Topic = (typeof TOPICS)[number];
type Focus = { tags: SkillTag[]; play: string; scenario: string; tip: Tx };

const FOCUS: Record<Topic, Focus> = {
  offball: { tags: ['offball', 'cutting'], play: 'ver-kac', scenario: 'bosa-cik',
    tip: T('Topu izle, kendi savunmacını gör ve boş yere zamanında hareket et.', 'See the ball and your defender, then move into open space on time.') },
  spacing: { tags: ['spacing', 'relocation'], play: 'bosluk', scenario: 'bosluk',
    tip: T('Arkadaşınla aynı pas çizgisinde durma. Ayrı bir açı bırak.', 'Give the passer a different angle from your teammate.') },
  afterPass: { tags: ['afterPass', 'motion'], play: 'pas-ver-bosluk-doldur', scenario: 'ver-kac',
    tip: T('Pas verdikten sonra boş yere kat et veya bir arkadaşının yerini doldur.', 'After you pass, cut into open space or fill behind a teammate.') },
  manDefense: { tags: ['manDefense', 'onball'], play: 'adam-takibi', scenario: 'adam-pota',
    tip: T('Eşleşmenle çember arasında kal ve topu gözden kaçırma.', 'Stay between your matchup and the rim with the ball in view.') },
  help: { tags: ['help', 'rotation'], play: 'yardim-ve-don', scenario: 'yardim',
    tip: T('Arkadaşın geçilirse yolu kapat. Top dışarı çıkarken kendi görevine dön.', 'Contain a beaten teammate’s drive, then recover on the kick-out.') },
  inbound: { tags: ['inbound', 'pressBreak'], play: 'yan-cizgi-basit', scenario: 'kenardan',
    tip: T('Top oyuna girerken atıcıya görünür iki farklı pas açısı verin.', 'Give the inbounder two visible passing angles at different depths.') },
  transitionD: { tags: ['transitionD', 'transition'], play: 'geri-donus', scenario: 'adam-pota',
    tip: T('Topu kaybedince önce çemberi koru ve eşleşmeni sesle paylaş.', 'Protect the rim after a turnover and call your matchup.') },
  passing: { tags: ['passing', 'passTarget', 'passAngle'], play: 'pas-zamanlama', scenario: 'bos-arkadas',
    tip: T('Pas vermeden alıcıyı ve aradaki savunmacıyı gör.', 'See the receiver and the defender in the lane before passing.') },
  pnr: { tags: ['pnr', 'screens', 'offballScreen'], play: 'perdele-don', scenario: 'perde',
    tip: T('Perde kurulana kadar bekle, dönerken ikinci savunmacıyı oku.', 'Wait for the screen to set and read the second defender on the turn.') },
  shooting: { tags: ['shooting', 'footwork'], play: 'closeout', scenario: 'pas-ver',
    tip: T('Yakalamadan önce dengeni kur ve kapanışın yönüne bak.', 'Prepare your feet and see the closeout before you catch.') },
};
const GAME_FOCUS: Topic[] = ['offball', 'spacing', 'afterPass', 'manDefense', 'help', 'inbound', 'transitionD'];
const STARTING_FOCUS: Topic[] = ['passing', 'spacing', 'manDefense', 'offball', 'help', 'afterPass', 'inbound', 'transitionD', 'shooting', 'pnr'];

export const placementKey = (academy: AcademyId) => 'ak:placement:' + academy;
const rank = (academy?: AcademyId) => (academy ? ACADEMY_IDS.indexOf(academy) : 0);

export function startingAcademy(progress: ProgressMap, age?: number): AcademyId {
  const placed = [...ACADEMY_IDS].sort((a, b) => (progress[placementKey(b)] ?? 0) - (progress[placementKey(a)] ?? 0))[0]!;
  // Yalnız açılıp bitirilmeyen ders seviyeyi taşımaz: merakla Elite dersine bakan çocuk
  // Maça Hazırlan'da Elite soruları almasın. Seviye = seviye testi, yoksa son bitirilen ders.
  return progress[placementKey(placed)] ? placed
    : recentLessons(progress, 200).find((l) => isDone(progress, l.id))?.academy
      ?? (age ? age < 9 ? 'rookie' : age < 11 ? 'rising' : age < 13 ? 'allstar' : age < 16 ? 'pro' : 'elite' : 'rookie');
}

const hasTag = (lesson: LessonInfo, tags: SkillTag[]) => tags.some((tag) => lesson.tags.includes(tag));
const questionAt = (lesson: LessonInfo): QItem | undefined => {
  const block = lesson.blocks.findIndex((b) => phaseOf(b) === 'assess' && isQuestion(b) && b.t !== 'persp');
  return block < 0 ? undefined : { lesson: lesson.id, block, b: lesson.blocks[block]! };
};

export const PLACEMENT_TOPICS = ['rules', 'passing', 'offball', 'defense', 'offense', 'sets'] as const satisfies readonly CategoryId[];
type PlacementTopic = (typeof PLACEMENT_TOPICS)[number];
type PlacementQuestion = QItem & { topic: PlacementTopic; advanced: boolean };
const PLACEMENT_LESSONS: Record<PlacementTopic, [base: AcademyId, advanced: string]> = {
  rules: ['rookie', 'pro-cember-14'],
  passing: ['rookie', 'elite-short-roll-dunker'],
  offball: ['rising', 'elite-45-kat-tag'],
  defense: ['rookie', 'pro-ice-omuz'],
  offense: ['rising', 'elite-advantage-two-side'],
  sets: ['rising', 'pro-spain-ikinci-rol'],
};

export const PLACEMENT_ITEMS: PlacementQuestion[] = [false, true].flatMap((advanced) =>
  PLACEMENT_TOPICS.map((topic) => {
    const [base, advancedId] = PLACEMENT_LESSONS[topic];
    const item = advanced ? questionAt(findLesson(advancedId)!) : LESSONS
      .filter((lesson) => lesson.academy === base && lesson.cat === topic)
      .map(questionAt).find((q) => q?.b.t === 'choice' || q?.b.t === 'pass');
    if (!item) throw new Error('Missing placement question: ' + topic);
    return { ...item, topic, advanced };
  }),
);

export function placementResult(answers: boolean[]) {
  const correct = PLACEMENT_ITEMS.filter((_, i) => answers[i]);
  const base = correct.filter((item) => !item.advanced).length;
  const advanced = correct.length - base;
  const academy: AcademyId = base < 3 ? 'rookie' : base < 5 ? 'rising'
    : advanced < 3 ? 'allstar' : advanced < 5 || base < 6 ? 'pro' : 'elite';
  const topics = PLACEMENT_TOPICS.filter((topic) => {
    const i = PLACEMENT_ITEMS.findIndex((item) => item.topic === topic);
    const j = PLACEMENT_ITEMS.findIndex((item) => item.topic === topic && item.advanced);
    return !answers[i] || (base >= 5 && !answers[j]);
  });
  return { academy, topics, base, advanced };
}

export type TrainingStep =
  | { kind: 'lesson' | 'play' | 'scenario'; id: string }
  | { kind: 'iq'; item: QItem };
type PlanOptions = { progress: ProgressMap; answers: Answer[]; academy: AcademyId; minutes: Duration; goal: TrainingGoal; topic: Topic; now: number };

export function trainingPlan({ progress, answers, academy, minutes, goal, topic, now }: PlanOptions) {
  const cues = mastery(answers).filter((cue) => cue.status === 'weak');
  const pending = mistakes(answers);
  const due = reviewDue(progress, answers, now);
  const topics = goal === 'match' ? GAME_FOCUS : STARTING_FOCUS;
  const priority = (key: Topic) => FOCUS[key].tags.reduce((n, tag) => {
    const weak = cues.find((cue) => cue.tag === tag);
    return n + (weak ? (1 - weak.rate) * 4 : 0)
      + pending.slice(0, 8).filter((m) => findLesson(m.lesson)?.tags.includes(tag)).length;
  }, 0);
  const ordered = [...topics].sort((a, b) => priority(b) - priority(a));
  const focus = goal === 'topic' ? topic : goal === 'tactic' ? 'pnr' : ordered[0]!;
  const tags = FOCUS[focus].tags;
  const matching = LESSONS.filter((l) => rank(l.academy) <= rank(academy) && hasTag(l, tags));
  const score = (l: LessonInfo) => (l.academy === academy ? 4 : 0) + (isDone(progress, l.id) ? 0 : 2)
    + (goal === 'tactic' && l.cat === 'sets' ? 6 : 0) + (minutes === 5 && l.min <= 3 ? 1 : 0);
  matching.sort((a, b) => score(b) - score(a));
  const retry = goal === 'review' ? pending.map((m) => findLesson(m.lesson))
    .find((l): l is LessonInfo => !!l && rank(l.academy) <= rank(academy)) ?? due.find((x) => rank(x.lesson.academy) <= rank(academy))?.lesson : undefined;
  const first = retry ?? matching[0]!;
  const second = matching.find((l) => l.id !== first.id) ?? matching[0]!;
  const drills = [first, ...matching].flatMap((lesson) => lesson.blocks.flatMap((b) => b.t === 'scenario' ? [b.id] : []));
  const play = (goal === 'tactic' ? [...(first.plays ?? []), ...BUILTIN_PLAYS.filter((p) => p.academy === academy && p.category === 'set').map((p) => p.id)] : first.plays)
    ?.find((id) => !!findBuiltin(id)) ?? first.blocks.find((b) => b.t === 'watch')?.play ?? FOCUS[focus].play;
  const game = drills.find((id) => !!findScenario(id)) ?? FOCUS[focus].scenario;
  const reviewQ = goal === 'review' ? pending.map((m) => {
    const lesson = findLesson(m.lesson);
    const b = lesson?.blocks[m.block];
    return lesson && b && rank(lesson.academy) <= rank(academy) && b.t !== 'watch' ? { lesson: m.lesson, block: m.block, b } : undefined;
  }).find((q) => q !== undefined) : undefined;
  // Soru yalnız çocuğun bitirdiği derslerden ya da bu planda az önce anlatılan dersten gelir;
  // hiç öğretilmemiş konudan soru sorulmaz.
  const pool = matching.filter((l) => l.id !== first.id && l.id !== second.id && isDone(progress, l.id)).map(questionAt).filter((q): q is QItem => !!q);
  const q = reviewQ ?? pool[0] ?? questionAt(first) ?? questionAt(second)!;
  const steps: TrainingStep[] = [
    { kind: 'lesson', id: first.id }, { kind: 'play', id: play }, { kind: 'iq', item: q }, { kind: 'scenario', id: game },
  ];
  if (minutes >= 10) steps.push({ kind: 'lesson', id: second.id }, { kind: 'iq', item: pool.find((item) => item.lesson !== q.lesson) ?? questionAt(second) ?? questionAt(first)! });
  if (minutes === 15) {
    const extra = drills.find((id) => id !== game) ?? SCENARIOS.find((sc) => sc.id !== game && sc.academy === academy)?.id;
    const otherPlay = second.plays?.find((id) => id !== play) ?? FOCUS[ordered.find((item) => item !== focus)!].play;
    steps.push({ kind: 'play', id: otherPlay });
    if (extra) steps.push({ kind: 'scenario', id: extra });
  }
  const tips = [focus, ...GAME_FOCUS.filter((key) => key !== focus).sort((a, b) => priority(b) - priority(a))].slice(0, 3).map((key) => FOCUS[key].tip);
  return { steps, focus, tips };
}
