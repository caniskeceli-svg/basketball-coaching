import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Celebration } from '../../components/Celebration';
import { Loading } from '../../components/Loading';
import { useAppState } from '../../state/AppState';
import { answerId } from '../../stats/answers';
import { go, href } from '../../lib/router';
import { lt, t, tDyn } from '../../i18n';
import { findLesson, nextLessonOf } from '../index';
import { CATEGORIES, UNITS } from '../academies';
import { findSource } from '../sources';
import { favKey, isFav, qKey, starsFor, starsOf } from '../progress';
import { isQuestion, phaseOf, PHASES, type Block, type LessonInfo, type Phase } from '../types';
import type { Outcome } from './blocks';
import { LearnBlock } from './LearnBlock';

const InteractiveBlock = lazy(() => import('./blocks').then((m) => ({ default: m.InteractiveBlock })));
const LessonApproval = lazy(() => import('../../platform/academyReview').then((m) => ({ default: m.LessonApproval })));

const ORDER: Record<Phase, number> = { learn: 0, watch: 1, decide: 2, practice: 3, assess: 4, review: 5 };

/** Blokları öğrenme döngüsüne göre sıralar: LEARN → WATCH → DECIDE → PRACTICE → ASSESS (kararlı sıralama). */
export function orderedBlocks(blocks: Block[]): { b: Block; i: number }[] {
  return blocks.map((b, i) => ({ b, i })).sort((x, y) => ORDER[phaseOf(x.b)] - ORDER[phaseOf(y.b)] || x.i - y.i);
}

/** Kayıt türü: hücum/savunma yer soruları ve kararlar. */
function kindOf(b: Block, l: LessonInfo): 'off' | 'def' | 'karar' {
  if (b.t === 'place') return 'def' in b.from || l.cat === 'defense' ? 'def' : 'off';
  return 'karar';
}

export function LessonScreen({ id, mode, onContinue }: { id: string; mode?: 'review'; onContinue?: () => void }) {
  const lesson = findLesson(id);
  if (!lesson) return <p className="page">{t('academy.notFound')}</p>;
  return <LessonRun key={id + (mode ?? '')} lesson={lesson} onContinue={onContinue} />;
}

type Result = { block: number; ok: boolean; q: string };

function LessonRun({ lesson, onContinue }: { lesson: LessonInfo; onContinue?: () => void }) {
  const { data, profile, recordAnswer, markLesson, setProgressMax } = useAppState();
  const progress = useMemo(() => (profile ? data.progress[profile.id] ?? {} : {}), [data, profile]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const session = useMemo(() => answerId(), [lesson.id]);
  const seed = useMemo(() => Date.now() % 1e9, []);
  const blocks = useMemo(() => orderedBlocks(lesson.blocks), [lesson]);
  const [pos, setPos] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [showSources, setShowSources] = useState(false);
  const started = useRef(Date.now());
  const finished = pos >= blocks.length;
  const unit = UNITS.find((u) => u.id === lesson.unit);
  const fav = isFav(progress, lesson.id);

  useEffect(() => {
    setProgressMax('ak:seen:' + lesson.id, Date.now());
    // Ders açıldığında bir kez "son çalışılan" olarak işaretlenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const firstTry = results.filter((r) => r.ok).length;
  const total = results.length;
  const stars = starsFor(firstTry, total);
  useEffect(() => {
    if (!finished) return;
    markLesson(lesson.id);
    setProgressMax('ak:stars:' + lesson.id, stars);
    // Tamamlama süresi (sn), gün başına: 'ak:dur:<ders>:<gün>'.
    setProgressMax(`ak:dur:${lesson.id}:${Math.floor(Date.now() / 86400000)}`, Math.round((Date.now() - started.current) / 1000));
    // Bitişte bir kez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const cur = blocks[pos];
  const phase: Phase = finished ? 'review' : phaseOf(cur!.b);
  const phases = PHASES.filter((p) => p === 'review' || blocks.some((x) => phaseOf(x.b) === p));
  const record = (blockIdx: number, b: Block, o: Outcome) => {
    const flag = o.retryOk ? 'r' : o.hint ? 'h' : undefined;
    const q = qKey('ak', lesson.id, blockIdx, flag);
    recordAnswer({ s: 'ders', k: kindOf(b, lesson), p: profile?.position ?? 0, q, ok: o.ok ? 1 : 0, g: session, e: o.evidence, ...(o.m !== undefined ? { m: Math.min(400, Math.round(o.m * 10)) } : {}) });
    if (!o.retryOk) setResults((r) => [...r.filter((x) => x.block !== blockIdx), { block: blockIdx, ok: o.ok && !o.hint, q }]);
  };
  const next = () => setPos((p) => p + 1);
  const after = nextLessonOf(lesson.id);
  const wrong = results.filter((r) => !r.ok);

  return (
    <div className="page page-player lesson-page">
      <div className="title-row">
        {!onContinue && <a className="icon-btn" href={href('ogren', 'a', lesson.academy)} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>}
        <h1>{lt(lesson.title)}</h1>
        <button className={`icon-btn fav-btn${fav ? ' on' : ''}`} aria-pressed={fav} aria-label={fav ? t('academy.unfav') : t('academy.fav')} onClick={() => setProgressMax(favKey(lesson.id, !fav), Date.now())}>
          {fav ? '★' : '☆'}
        </button>
      </div>
      <p className="lesson-meta">
        {unit && <span>{unit.icon} {lt(unit.title)}</span>}
        <span>{CATEGORIES[lesson.cat].icon} {lt(CATEGORIES[lesson.cat].title)}</span>
        <span>{t('academy.minutes', { n: lesson.min })}</span>
        <span>{t('academy.xp', { n: lesson.xp })}</span>
      </p>
      {pos === 0 && <p className="lesson-goal"><b>{t('academy.goalLabel')}</b> {lt(lesson.goal)}</p>}
      <ol className="lesson-steps loop-steps" aria-label={t('academy.loop')}>
        {phases.map((p) => (
          <li key={p} className={p === phase ? 'on' : ORDER[phase] > ORDER[p] ? 'past' : ''}>{tDyn(`academy.phase.${p}`)}</li>
        ))}
      </ol>
      <div className="lesson-progress" role="progressbar" aria-valuemin={0} aria-valuemax={blocks.length} aria-valuenow={pos}>
        <i style={{ width: `${(100 * pos) / blocks.length}%` }} />
      </div>
      {cur && <BlockView key={pos} b={cur.b} seed={seed + pos} onAnswer={(o) => record(cur.i, cur.b, o)} onNext={next} />}
      {finished && (
        <div className="card center story-card lesson-review">
          <Celebration kind={stars === 3 ? 'record' : 'swish'} label={t('academy.plusXp', { n: lesson.xp })} />
          <p className="big-score">{t('learn.lessonDone')}</p>
          <p className="lesson-stars" aria-label={t('academy.starsAria', { n: Math.max(stars, starsOf(progress, lesson.id)) })}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</p>
          <p>{t('academy.firstTry', { n: firstTry, total })}</p>
          <p className="recap"><b>{t('academy.recap')}</b> {lt(lesson.recap)}</p>
          {wrong.length > 0 && (
            <div className="review-wrong">
              <b>{t('academy.toReview')}</b>
              <p className="hint">{t('academy.toReviewNote')}</p>
            </div>
          )}
          <details className="lesson-sources" onToggle={(event) => setShowSources(event.currentTarget.open)}>
            <summary>{t('academy.sources')}</summary>
            <ul>{lesson.src.map((id) => {
              const source = findSource(id);
              const name = source ? lt(source.name) : id;
              const articles = id === 'fiba-rules' && lesson.ruleArticles ? ' · ' + lesson.ruleArticles : '';
              return <li key={id}>
                {source?.url ? <a href={source.url} target="_blank" rel="noreferrer">{name}</a> : name}{articles}
                {source?.note && <p>{lt(source.note)}</p>}
              </li>;
            })}</ul>
            {showSources && <Suspense fallback={null}><LessonApproval id={lesson.id} version={lesson.v} enabled={showSources} /></Suspense>}
          </details>
          <div className="btn-row">
            {onContinue ? <button className="btn btn-primary btn-big" onClick={onContinue}>{t('learn.continue')}</button> : <>
              {after && <button className="btn btn-primary btn-big" onClick={() => go('ogren', after.id)}>{t('learn.nextLesson', { title: lt(after.title) })}</button>}
              <a className="btn btn-big" href={href('ogren', 'a', lesson.academy)}>{t('academy.backToMap')}</a>
            </>}
          </div>
        </div>
      )}
      {finished && lesson.videos && lesson.videos.length > 0 && (
        <section className="video-links">
          <h2>{t('learn.videos')}</h2>
          <p className="hint">{t('learn.videosHint')}</p>
          {lesson.videos.map((v) => (
            <a key={v.id} className="video-card" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
              <span className="video-play" aria-hidden="true" />
              <span className="video-main"><b>{v.title}</b><small>{v.channel}</small></span>
            </a>
          ))}
        </section>
      )}
    </div>
  );
}

export function BlockView({ b, seed, onAnswer, onNext }: { b: Block; seed: number; onAnswer: (o: Outcome) => void; onNext: () => void }) {
  if (b.t === 'learn') return <LearnBlock b={b} onNext={onNext} />;
  return <Suspense fallback={<Loading />}>
    <InteractiveBlock b={b} seed={seed} onAnswer={onAnswer} onNext={onNext} />
  </Suspense>;
}

export { isQuestion };
