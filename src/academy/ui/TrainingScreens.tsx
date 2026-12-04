import { useRef, useState } from 'react';
import { PlayPlayer } from '../../components/PlayPlayer';
import { useAppState } from '../../state/AppState';
import { findBuiltin } from '../../plays';
import { lt, t, tDyn } from '../../i18n';
import { href } from '../../lib/router';
import { findScenario } from '../../match/scenario';
import { recordPlatformEvent } from '../../platform/outbox';
import { answerId } from '../../stats/answers';
import { CATEGORIES, findAcademy } from '../academies';
import { tx as T } from '../content/kit';
import { findLesson } from '../index';
import { qKey, type ProgressMap } from '../progress';
import { DURATIONS, GOALS, placementKey, placementResult, PLACEMENT_ITEMS, startingAcademy, TOPICS, trainingPlan, type Duration, type Topic, type TrainingGoal, type TrainingStep } from '../training';
import { LEARNING_LINKS } from './LearningLinks';
import { BlockView, LessonScreen } from './LessonPlayer';
import { ScenarioRun } from './ScenarioRun';

const GOAL_TEXT = {
  general: T('Genel gelişim', 'General development'), topic: T('Belirli konu', 'Specific topic'),
  review: T('Hataları tekrar et', 'Review mistakes'), tactic: T('Yeni taktik', 'Learn a new play'), match: T('Maça hazırlık', 'Game preparation'),
};
const KIND = {
  lesson: T('Ders', 'Lesson'), play: T('Taktik', 'Play'), iq: T('IQ sorusu', 'IQ question'), scenario: T('Saha görevi', 'On-court scenario'),
};

function lastPreference<T extends number | string>(progress: ProgressMap, prefix: string, options: readonly T[], fallback: T): T {
  const sorted = [...options].sort((a, b) => (progress[prefix + b] ?? 0) - (progress[prefix + a] ?? 0));
  return progress[prefix + sorted[0]] ? sorted[0]! : fallback;
}

const TRAINING_DURATION = 'ak:training:duration:';
const TRAINING_GOAL = 'ak:training:goal:';
const TRAINING_TOPIC = 'ak:training:topic:';
const MATCH_DURATION = 'ak:matchday:duration:';

function stepTitle(step: TrainingStep) {
  if (step.kind === 'iq') return lt(findLesson(step.item.lesson)?.title);
  if (step.kind === 'lesson') return lt(findLesson(step.id)?.title);
  if (step.kind === 'play') return lt(findBuiltin(step.id)?.title);
  return lt(findScenario(step.id)?.title);
}

function PlanPlay({ id, onNext }: { id: string; onNext: () => void }) {
  const { profile } = useAppState();
  const watched = useRef(false);
  const play = findBuiltin(id);
  if (!play) return null;
  return <div className="page page-player training-task">
    <h2>{lt(play.title)}</h2>
    <PlayPlayer play={play} onWatch={() => {
      if (watched.current) return;
      watched.current = true;
      recordPlatformEvent(profile?.id ?? null, { kind: 'tactic', ref: id });
    }} />
    <button className="btn btn-primary btn-big" onClick={onNext}>{t('learn.continue')}</button>
  </div>;
}

function PlanActivity({ step, onNext }: { step: TrainingStep; onNext: () => void }) {
  const { profile, recordAnswer } = useAppState();
  const [session] = useState(answerId);
  const [seed] = useState(() => Date.now() % 1e6);
  if (step.kind === 'lesson') return <LessonScreen id={step.id} onContinue={onNext} />;
  if (step.kind === 'play') return <PlanPlay id={step.id} onNext={onNext} />;
  if (step.kind === 'scenario') {
    const sc = findScenario(step.id);
    return sc ? <div className="page page-player training-task"><ScenarioRun sc={sc} embedded onDone={onNext} /></div> : null;
  }
  if (step.kind !== 'iq') return null;
  const item = step.item;
  return <div className="page page-player training-task">
    <h2>{t('iq.title')}</h2>
    <BlockView b={item.b} seed={seed} onNext={onNext} onAnswer={(o) => {
      recordAnswer({ s: 'quiz', k: 'karar', p: profile?.position ?? 0, q: qKey('iq', item.lesson, item.block, o.retryOk ? 'r' : o.hint ? 'h' : undefined),
        ok: o.ok ? 1 : 0, g: session, e: o.evidence });
    }} />
  </div>;
}

export function TrainingScreen({ match = false }: { match?: boolean }) {
  const { profile } = useAppState();
  return <TrainingRun key={profile?.id} match={match} />;
}

function TrainingRun({ match }: { match: boolean }) {
  const { data, profile, setProgressMax } = useAppState();
  const progress = profile ? data.progress[profile.id] ?? {} : {};
  const durationKey = match ? MATCH_DURATION : TRAINING_DURATION;
  const [minutes, setMinutes] = useState<Duration>(() => lastPreference(progress, durationKey, DURATIONS, 5));
  const [goal, setGoal] = useState<TrainingGoal>(() => match ? 'match' : lastPreference(progress, TRAINING_GOAL, GOALS, 'general'));
  const [topic, setTopic] = useState<Topic>(() => lastPreference(progress, TRAINING_TOPIC, TOPICS, 'offball'));
  const [run, setRun] = useState<ReturnType<typeof trainingPlan>>();
  const [position, setPosition] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);
  const name = LEARNING_LINKS[match ? 0 : 1]!.title;
  const forMatch = match || goal === 'match';
  const reset = () => { setRun(undefined); setPosition(0); setShowSchedule(false); };
  const start = () => {
    const now = Date.now();
    setRun(trainingPlan({ progress, answers: profile ? data.answers[profile.id] ?? [] : [], academy: startingAcademy(progress), minutes, goal, topic, now }));
    setPosition(0);
    setProgressMax(durationKey + minutes, now);
    if (!match) {
      setProgressMax(TRAINING_GOAL + goal, now);
      if (goal === 'topic') setProgressMax(TRAINING_TOPIC + topic, now);
    }
  };
  const active = run?.steps[position];
  const next = () => {
    if (!run) return;
    if (position + 1 === run.steps.length) setProgressMax('ak:training:completed:' + (forMatch ? 'match' : goal), Date.now());
    setPosition(position + 1);
    window.scrollTo(0, 0);
  };

  return <section className="training-page">
    <header className="page academy-feature-head">
      <a href={href('ogren')} className="training-back">{t('academy.title')}</a>
      <h1>{lt(name)}</h1>
      {!run && <p className="lead">{lt(LEARNING_LINKS[match ? 0 : 1]!.detail)}</p>}
      {run && <div className="training-meter">
        <progress value={position} max={run.steps.length} aria-label={lt(T('Plan ilerlemesi', 'Plan progress'))} />
        <button className="btn btn-small" aria-expanded={showSchedule} onClick={() => setShowSchedule(!showSchedule)}>{lt(T('Çalışma sırası', 'Session plan'))}</button>
      </div>}
      {showSchedule && run && <ol className="training-tasks">
        {run.steps.map((item, index) => <li key={index} aria-current={index === position ? 'step' : undefined}>
          <b>{lt(KIND[item.kind])}</b> <span>{stepTitle(item)}</span>
        </li>)}
      </ol>}
    </header>
    {!run && <div className="page">
      <form className="card training-setup" onSubmit={(event) => { event.preventDefault(); start(); }}>
        <fieldset><legend>{lt(T('Kaç dakikan var?', 'How much time do you have?'))}</legend>
          <div className="seg">{DURATIONS.map((duration) => <button type="button" key={duration} aria-pressed={minutes === duration}
            className={minutes === duration ? 'selected' : ''} onClick={() => setMinutes(duration)}>{t('academy.minutes', { n: duration })}</button>)}</div>
        </fieldset>
        {!match && <fieldset><legend>{lt(T('Bugünkü hedefin', 'Your goal today'))}</legend>
          <div className="training-focus">{GOALS.map((option) => <button type="button" className={'btn' + (goal === option ? ' btn-primary' : '')}
            aria-pressed={goal === option} key={option} onClick={() => setGoal(option)}>{lt(GOAL_TEXT[option])}</button>)}</div>
        </fieldset>}
        {goal === 'topic' && <label className="field">{lt(T('Çalışacağın konu', 'Practice topic'))}
          <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
            {TOPICS.map((value) => <option key={value} value={value}>{tDyn('academy.tag.' + value)}</option>)}
          </select>
        </label>}
        <button className="btn btn-primary btn-big" type="submit">{lt(T('Planı başlat', 'Start plan'))}</button>
      </form>
    </div>}
    {active && <PlanActivity key={position} step={active} onNext={next} />}
    {run && !active && <div className="page">
      <section className="card training-finish" role="status">
        <h2>{lt(T('Çalışma tamamlandı', 'Session complete'))}</h2>
        {forMatch
          ? <><h3>{lt(T('Maçta aklında kalsın', 'Remember in the game'))}</h3><ol>{run.tips.map((tip) => <li key={tip.tr}>{lt(tip)}</li>)}</ol></>
          : <p>{tDyn('academy.tag.' + run.focus)}</p>}
        <button className="btn" onClick={reset}>{lt(T('Yeni plan seç', 'Choose another plan'))}</button>
      </section>
    </div>}
  </section>;
}

export function PlacementScreen() {
  const { profile } = useAppState();
  return <PlacementRun key={profile?.id} />;
}

function PlacementRun() {
  const { profile, recordAnswer, setProgressMax } = useAppState();
  const [session] = useState(answerId);
  const [started, setStarted] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [first, setFirst] = useState<boolean>();
  const item = PLACEMENT_ITEMS[results.length];
  const outcome = !item ? placementResult(results) : null;
  const advance = () => {
    const next = [...results, first === true];
    setResults(next);
    setFirst(undefined);
    if (next.length === PLACEMENT_ITEMS.length) setProgressMax(placementKey(placementResult(next).academy), Date.now());
  };
  return <section className="page page-player placement-page">
    <a href={href('ogren')} className="training-back">{t('academy.title')}</a>
    <h1>{lt(LEARNING_LINKS[3]!.title)}</h1>
    {!started && <div className="card training-setup">
      <p>{lt(T('12 pozisyon ve kural sorusuyla kendine bir başlangıç yolu seç. Beş akademiye de istediğin zaman girebilirsin.',
        'Try 12 rules and game situations to find a starting path. All five academies are open at any time.'))}</p>
      <button className="btn btn-primary btn-big" onClick={() => setStarted(true)}>{t('games.start')}</button>
    </div>}
    {started && item && <>
      <p className="lesson-meta"><span>{t('iq.qOf', { n: results.length + 1, total: PLACEMENT_ITEMS.length })}</span><span>{lt(CATEGORIES[item.topic].title)}</span></p>
      <BlockView key={results.length} b={item.b} seed={results.length * 733} onNext={advance} onAnswer={(o) => {
        if (!o.retryOk && first === undefined) setFirst(o.ok && !o.hint);
        recordAnswer({ s: 'quiz', k: 'karar', p: profile?.position ?? 0, q: qKey('iq', item.lesson, item.block, o.retryOk ? 'r' : o.hint ? 'h' : undefined),
          ok: o.ok ? 1 : 0, g: session, e: o.evidence });
      }} />
    </>}
    {outcome && <section className="card training-finish" role="status">
      <h2>{lt(T('Önerilen başlangıç', 'Suggested starting point'))} · {lt(findAcademy(outcome.academy)?.title)}</h2>
      <p>{lt(T('Bu öneri bu oturumdaki kararlarına dayanır. Sahadaki becerini antrenörünle ayrıca değerlendirebilirsin.',
        'This suggestion uses your decisions in this session. Review your on-court skills with your coach.'))}</p>
      {outcome.topics.length > 0 && <>
        <h3>{lt(T('Tekrar edebileceğin konular', 'Topics to revisit'))}</h3>
        <ul className="placement-topics">{outcome.topics.map((topic) => <li key={topic}><a href={href('ogren', 'liste', 'kategori', topic)}>{lt(CATEGORIES[topic].title)}</a></li>)}</ul>
      </>}
      <a className="btn btn-primary btn-big" href={href('ogren', 'a', outcome.academy)}>{lt(findAcademy(outcome.academy)?.title)}</a>
    </section>}
  </section>;
}
