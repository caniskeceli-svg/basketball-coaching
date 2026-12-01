import { useMemo, useState } from 'react';
import { Celebration } from '../components/Celebration';
import { ALL_LESSONS, PATH, findLesson, nextLesson } from '../learn';
import type { Lesson } from '../learn/schema';
import { findBuiltin } from '../plays';
import { PlayPlayer } from '../components/PlayPlayer';
import { PlaceQuestion } from '../components/PlaceQuestion';
import { DecisionCard } from '../components/DecisionCard';
import { GuidedRun } from './Scenario';
import { GUIDED } from '../engine/scenarioTasks';
import { makeOffenseQuestion, placeCandidates } from '../quiz/generate';
import { makeRng } from '../lib/geom';
import { useAppState } from '../state/AppState';
import { answerId } from '../stats/answers';
import { go, href } from '../lib/router';
import { lt, t, tDyn } from '../i18n';

function useLearnProgress() {
  const { data, profile } = useAppState();
  return profile ? data.progress[profile.id] ?? {} : {};
}

/** #/ogren: üniteler ve dersler */
export function LearnPath() {
  const done = useLearnProgress();
  const total = ALL_LESSONS.length;
  const count = ALL_LESSONS.filter((l) => done[l.id]).length;
  const next = ALL_LESSONS.find((l) => !done[l.id]);
  return (
    <div className="page">
      <h1>{t('learn.title')}</h1>
      <p className="lead">{t('learn.lead')}</p>
      <div className="learn-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count}>
        <i style={{ width: `${(count / total) * 100}%` }} />
        <span>{t('learn.progress', { n: count, total })}</span>
      </div>
      {PATH.map((u) => (
        <section key={u.id}>
          <h2 className="cat-title">{lt(u.title)}</h2>
          <ol className="chapter-list">
            {u.lessons.map((l) => {
              const isDone = !!done[l.id];
              const isNext = next?.id === l.id;
              return (
                <li key={l.id} className={`chapter${isDone ? ' done' : ''}${isNext ? ' next' : ''}`}>
                  <span className="chapter-num">{isDone ? '✓' : ALL_LESSONS.indexOf(l) + 1}</span>
                  <span className="chapter-main">
                    <b>{lt(l.title)}</b>
                    <small>{lt(l.why).split('. ')[0]}</small>
                  </span>
                  <a className={`btn btn-small${isNext ? ' btn-primary' : ''}`} href={href('ogren', l.id)}>
                    {isDone ? t('like.replay') : t('games.start')}
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

type Part = 'watch' | 'why' | 'practice' | 'decide' | 'done';

/** #/ogren/<ders>: İzle → Neden? → Kendin dene → Karar */
export function LessonView({ id }: { id: string }) {
  const lesson = findLesson(id);
  if (!lesson) return <LearnPath />;
  return <LessonRun key={id} lesson={lesson} />;
}

function LessonRun({ lesson }: { lesson: Lesson }) {
  const { markLesson, recordAnswer } = useAppState();
  // Yeni ders/tur için yeni oturum kimliği: bağımlılık bilerek eklendi.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sessionId = useMemo(() => answerId(), [lesson.id]);
  const play = findBuiltin(lesson.play)!;
  const parts: Part[] = ['watch', 'why', ...(lesson.practice ? (['practice'] as const) : []), 'decide'];
  const [part, setPart] = useState<Part>('watch');
  const [sub, setSub] = useState(0);
  const questions = useMemo(() => {
    if (lesson.practice?.kind !== 'place') return [];
    const steps = lesson.practice.steps;
    const rng = makeRng(Date.now() % 1e9);
    const pool = placeCandidates(play).filter((c) => steps.includes(c.stepIndex));
    const out = [];
    for (let i = 0; i < lesson.practice.count && pool.length; i++) out.push(makeOffenseQuestion(pool.splice(Math.floor(rng() * pool.length), 1)[0]!));
    return out;
  }, [lesson, play]);
  const guided = lesson.practice?.kind === 'guided' ? GUIDED.find((g) => g.id === (lesson.practice as { id: string }).id) : undefined;
  const after = nextLesson(lesson.id);

  const advance = () => {
    const i = parts.indexOf(part);
    setSub(0);
    if (i + 1 < parts.length) setPart(parts[i + 1]!);
    else {
      markLesson(lesson.id);
      setPart('done');
    }
  };

  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={href('ogren')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{lt(lesson.title)}</h1>
      </div>
      {part !== 'done' && (
        <ol className="lesson-steps">
          {parts.map((p, i) => (
            <li key={p} className={p === part ? 'on' : parts.indexOf(part) > i ? 'past' : ''}>
              <span>{i + 1}</span>
              {tDyn(`learn.part.${p}`)}
            </li>
          ))}
        </ol>
      )}
      {part === 'watch' && (
        <>
          <PlayPlayer play={play} />
          <button className="btn btn-primary btn-big lesson-next" onClick={advance}>{t('learn.continue')}</button>
        </>
      )}
      {part === 'why' && (
        <div className="why-card">
          <span className="why-icon" aria-hidden="true">?</span>
          <p>{lt(lesson.why)}</p>
          <button className="btn btn-primary btn-big" onClick={advance}>{t('learn.continue')}</button>
        </div>
      )}
      {part === 'why' && lesson.videos.length > 0 && <VideoLinks videos={lesson.videos} />}
      {part === 'practice' && guided && <GuidedRun sc={guided} embedded onDone={advance} />}
      {part === 'practice' && !guided && questions[sub] && (
        <PlaceQuestion
          key={sub}
          q={questions[sub]!}
          nextLabel={t('learn.continue')}
          onAnswer={(ok, m) => {
            const q = questions[sub]!;
            recordAnswer({ s: 'ders', k: q.kind === 'defense' || q.team === 'defense' ? 'def' : 'off', p: q.position, q: `ders:${lesson.id}:yer`, ok: ok ? 1 : 0, g: sessionId, m: Math.min(400, Math.round(m * 10)) });
          }}
          onNext={() => (sub + 1 < questions.length ? setSub(sub + 1) : advance())}
        />
      )}
      {part === 'decide' && lesson.decisions[sub] && (
        <DecisionCard
          key={sub}
          d={lesson.decisions[sub]!}
          onAnswer={(ok) => {
            const you = lesson.decisions[sub]!.you;
            recordAnswer({ s: 'ders', k: 'karar', p: Number(you.slice(1)), q: `ders:${lesson.id}:karar${sub + 1}`, ok: ok ? 1 : 0, g: sessionId });
          }}
          nextLabel={t('learn.continue')} onDone={() => (sub + 1 < lesson.decisions.length ? setSub(sub + 1) : advance())} />
      )}
      {part === 'done' && (
        <div className="card center story-card">
          <Celebration kind={after ? 'swish' : 'record'} label={t('learn.plusLesson')} />
          <p className="big-score">{t('learn.lessonDone')}</p>
          <p className="story-text">{lt(lesson.why)}</p>
          <div className="btn-row">
            {after && <button className="btn btn-primary btn-big" onClick={() => go('ogren', after.id)}>{t('learn.nextLesson', { title: lt(after.title) })}</button>}
            <a className="btn btn-big" href={href('ogren')}>{t('learn.backToPath')}</a>
          </div>
        </div>
      )}
    </div>
  );
}

/** Ders videoları: YouTube'da açılır (uygulamaya gömülmez). */
function VideoLinks({ videos }: { videos: Lesson['videos'] }) {
  return (
    <section className="video-links">
      <h2>{t('learn.videos')}</h2>
      <p className="hint">{t('learn.videosHint')}</p>
      {videos.map((v) => (
        <a key={v.id} className="video-card" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
          <span className="video-play" aria-hidden="true" />
          <span className="video-main">
            <b>{v.title}</b>
            <small>{v.channel} · {t(v.lang === 'tr' ? 'learn.langTr' : 'learn.langEn')}</small>
          </span>
        </a>
      ))}
    </section>
  );
}
