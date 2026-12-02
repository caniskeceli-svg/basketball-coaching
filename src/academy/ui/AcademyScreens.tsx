import { useEffect, useMemo, useState } from 'react';
import { useAppState } from '../../state/AppState';
import { answerId } from '../../stats/answers';
import { href } from '../../lib/router';
import { lt, t, tDyn } from '../../i18n';
import { ACADEMIES, CATEGORIES, PLANNED, PLANNED_UNITS, findAcademy } from '../academies';
import { LESSONS, findLesson, lessonsOfUnit, unitsOf } from '../index';
import * as G from '../progress';
import { CATEGORY_IDS, isQuestion, type AcademyId, type Block, type CategoryId, type LessonInfo } from '../types';
import { BlockView } from './LessonPlayer';
import { SCENARIOS } from '../../match/scenario';

function useLearner() {
  const { data, profile } = useAppState();
  const p = useMemo(() => (profile ? data.progress[profile.id] ?? {} : {}), [data, profile]);
  const answers = useMemo(() => (profile ? data.answers[profile.id] ?? [] : []), [data, profile]);
  return { p, answers, profile };
}

function LessonRow({ l, p }: { l: LessonInfo; p: G.ProgressMap }) {
  const done = G.isDone(p, l.id);
  const st = G.starsOf(p, l.id);
  return (
    <li className={`chapter${done ? ' done' : ''}`}>
      <span className="chapter-num">{done ? '✓' : l.order}</span>
      <span className="chapter-main">
        <b>{lt(l.title)}</b>
        <small>{CATEGORIES[l.cat].icon} {lt(CATEGORIES[l.cat].title)} · {t('academy.diffN', { n: l.diff })} · {t('academy.minutes', { n: l.min })}{st ? ' · ' + '★'.repeat(st) : ''}</small>
      </span>
      <a className={`btn btn-small${done ? '' : ' btn-primary'}`} href={href('ogren', l.id)}>{done ? t('like.replay') : t('games.start')}</a>
    </li>
  );
}

function LevelBar({ p, answers }: { p: G.ProgressMap; answers: ReturnType<typeof useLearner>['answers'] }) {
  const xp = G.xpOf(p, answers);
  const lv = G.levelOf(xp);
  return (
    <div className="level-card">
      <span className="level-badge">{t('academy.level', { n: lv.level })}</span>
      <div className="learn-progress" role="progressbar" aria-valuemin={0} aria-valuemax={lv.need} aria-valuenow={lv.into}>
        <i style={{ width: `${(100 * lv.into) / lv.need}%` }} />
        <span>{t('academy.xpOf', { n: lv.into, total: lv.need })}</span>
      </div>
      <small className="hint">{t('academy.xpNote')}</small>
    </div>
  );
}

/** #/ogren: akademi ana ekranı */
export function AcademyHome() {
  const { p, answers, profile, } = useLearner();
  const { setProgressMax } = useAppState();
  const now = Date.now();
  const next = G.nextInPath(p, 'rookie');
  const due = G.reviewDue(p, answers, now);
  const mist = G.mistakes(answers);
  const recs = G.recommendations(p, answers);
  const qs = G.quests(p, answers, now);
  const goal = G.dailyGoal(p);
  return (
    <div className="page academy-home">
      <h1>{t('academy.title')}</h1>
      <p className="lead">{t('academy.lead')}</p>
      <LevelBar p={p} answers={answers} />
      {next && (
        <a className="card next-lesson-card" href={href('ogren', next.id)}>
          <span className="step-num">{t('academy.nextUp')}</span>
          <b>{lt(next.title)}</b>
          <small>{lt(next.goal)}</small>
        </a>
      )}
      <section className="card quests">
        <h2>{t('academy.questsToday')}</h2>
        <ul className="quest-list">
          {qs.filter((q) => !q.weekly).map((q) => <QuestRow key={q.id} q={q} />)}
        </ul>
        <h3>{t('academy.questsWeek')}</h3>
        <ul className="quest-list">
          {qs.filter((q) => q.weekly).map((q) => <QuestRow key={q.id} q={q} />)}
        </ul>
        <div className="goal-row">
          <span>{t('academy.dailyGoal')}</span>
          <div className="seg">
            {G.GOALS.map((g) => (
              <button key={g} className={goal === g ? 'selected' : ''} aria-pressed={goal === g} onClick={() => setProgressMax('ak:goal:' + g, Date.now())}>{t('academy.xp', { n: g })}</button>
            ))}
          </div>
        </div>
      </section>
      {(due.length > 0 || mist.length > 0 || recs.length > 0) && (
        <section className="card">
          <h2>{t('academy.forYou')}</h2>
          {mist.length > 0 && <a className="btn btn-big btn-primary" href={href('ogren', 'tekrar')}>{t('academy.fixMistakes', { n: mist.length })}</a>}
          {due.length > 0 && <a className="btn btn-big" href={href('ogren', 'liste', 'tekrar')}>{t('academy.reviewDue', { n: due.length })}</a>}
          {recs.length > 0 && (
            <>
              <p className="hint">{t('academy.recsNote')}</p>
              <ol className="chapter-list">{recs.map((r) => <LessonRow key={r.lesson.id} l={r.lesson} p={p} />)}</ol>
            </>
          )}
        </section>
      )}
      <h2 className="cat-title">{t('academy.academies')}</h2>
      <div className="academy-cards">
        {ACADEMIES.map((a) => {
          const pr = G.academyProgress(p, a.id);
          return (
            <a key={a.id} className="academy-card" href={href('ogren', 'a', a.id)} style={{ ['--ac' as string]: a.color }}>
              <span className="academy-ages">{lt(a.ages)}</span>
              <b>{lt(a.title)}</b>
              <small>{lt(a.focus)}</small>
              {pr.total > 0 ? (
                <span className="academy-pct"><i style={{ width: `${pr.pct}%` }} /><em>{t('academy.pct', { n: pr.pct, done: pr.done, total: pr.total })}</em></span>
              ) : (
                <span className="academy-planned">{t('academy.planned', { phase: a.phase })}</span>
              )}
            </a>
          );
        })}
      </div>
      <p className="hint">{t('academy.agesNote')}</p>
      <h2 className="cat-title">{t('academy.browse')}</h2>
      <div className="chip-row">
        <a className="chip" href={href('ogren', 'liste', 'ara')}>🔎 {t('academy.search')}</a>
        <a className="chip" href={href('ogren', 'liste', 'favori')}>★ {t('academy.favorites')}</a>
        <a className="chip" href={href('ogren', 'liste', 'son')}>🕘 {t('academy.recent')}</a>
        <a className="chip" href={href('ogren', 'liste', 'hatali')}>✗ {t('academy.wrongOnes')}</a>
        <a className="chip" href={href('ogren', 'liste', 'tekrar')}>🔁 {t('academy.toRepeat')}</a>
        <a className="chip" href={href('ogren', 'liste', 'senaryo')}>🎮 {t('academy.scenarios')}</a>
        <a className="chip" href={href('ogren', 'liste', 'rozet')}>🏅 {t('academy.badges')}</a>
        <a className="chip" href={href('iq')}>🧠 {t('iq.title')}</a>
      </div>
      <h3>{t('academy.byCategory')}</h3>
      <div className="chip-row">
        {CATEGORY_IDS.map((c) => <a key={c} className="chip" href={href('ogren', 'liste', 'kategori', c)}>{CATEGORIES[c].icon} {lt(CATEGORIES[c].title)}</a>)}
      </div>
      <h3>{t('academy.byDifficulty')}</h3>
      <div className="chip-row">
        {[1, 2, 3].map((d) => <a key={d} className="chip" href={href('ogren', 'liste', 'zorluk', String(d))}>{t('academy.diffN', { n: d })}</a>)}
      </div>
      {!profile && <p className="hint">{t('academy.noProfile')}</p>}
    </div>
  );
}

function QuestRow({ q }: { q: G.Quest }) {
  return (
    <li className={q.done ? 'done' : ''}>
      <span>{q.done ? '✓' : '○'} {tDyn(`academy.quest.${q.id}`)}</span>
      <span className="quest-bar"><i style={{ width: `${(100 * q.have) / q.target}%` }} /><em>{q.have}/{q.target}</em></span>
    </li>
  );
}

/** #/ogren/a/<akademi>: ders haritası */
export function AcademyMap({ id }: { id: string }) {
  const { p } = useLearner();
  const a = findAcademy(id);
  if (!a) return <AcademyHome />;
  const units = unitsOf(a.id);
  const pr = G.academyProgress(p, a.id);
  const next = G.nextInPath(p, a.id);
  return (
    <div className="page academy-map" style={{ ['--ac' as string]: a.color }}>
      <div className="title-row">
        <a className="icon-btn" href={href('ogren')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{lt(a.title)}</h1>
      </div>
      <p className="lead">{lt(a.ages)} · {lt(a.focus)}</p>
      {pr.total === 0 ? <PlannedAcademy id={a.id as Exclude<AcademyId, 'rookie'>} /> : (
        <>
          <div className="learn-progress" role="progressbar" aria-valuemin={0} aria-valuemax={pr.total} aria-valuenow={pr.done}>
            <i style={{ width: `${pr.pct}%` }} />
            <span>{t('academy.pct', { n: pr.pct, done: pr.done, total: pr.total })}</span>
          </div>
          {pr.certificate && <Certificate academy={a.id} />}
          {units.map((u, ui) => {
            const up = G.unitProgress(p, u.id);
            const list = lessonsOfUnit(u.id);
            return (
              <section key={u.id} className={`unit${up.complete ? ' complete' : ''}`}>
                <header className="unit-head">
                  <span className="unit-icon" aria-hidden="true">{u.icon}</span>
                  <div>
                    <small>{t('academy.unitN', { n: ui + 1 })} · {up.done}/{up.total}</small>
                    <h2>{lt(u.title)}</h2>
                    <p>{lt(u.question)}</p>
                  </div>
                  {up.complete && <span className="unit-badge" title={t('academy.unitDone')}>🏅</span>}
                </header>
                <ol className="path-nodes">
                  {list.map((l, i) => {
                    const done = G.isDone(p, l.id);
                    const isNext = next?.id === l.id;
                    const st = G.starsOf(p, l.id);
                    return (
                      <li key={l.id} className={`node${done ? ' done' : ''}${isNext ? ' next' : ''}`} style={{ ['--off' as string]: `${[0, 1, 2, 1, 0, -1, -2, -1][i % 8]! * 11}%` }}>
                        <a href={href('ogren', l.id)} aria-label={lt(l.title)}>
                          <span className="node-ball">{done ? '✓' : l.order}</span>
                          <span className="node-label">{lt(l.title)}{st ? <em>{'★'.repeat(st)}</em> : null}</span>
                          {isNext && <span className="node-start">{t('games.start')}</span>}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}

function PlannedAcademy({ id }: { id: Exclude<AcademyId, 'rookie'> }) {
  const counts = PLANNED[id];
  return (
    <section className="card planned">
      <h2>{t('academy.plannedTitle')}</h2>
      <p>{t('academy.plannedBody')}</p>
      <h3>{t('academy.plannedUnits')}</h3>
      <ol>{PLANNED_UNITS[id].map((u, i) => <li key={i}>{lt(u)}</li>)}</ol>
      <h3>{t('academy.plannedCats')}</h3>
      <ul className="plan-cats">
        {CATEGORY_IDS.map((c) => <li key={c}>{CATEGORIES[c].icon} {lt(CATEGORIES[c].title)} <b>{counts[c]}</b></li>)}
      </ul>
      <p className="hint">{t('academy.plannedOpen')}</p>
      <a className="btn btn-primary btn-big" href={href('ogren', 'a', 'rookie')}>{t('academy.goRookie')}</a>
    </section>
  );
}

function Certificate({ academy }: { academy: AcademyId }) {
  const { profile } = useAppState();
  const a = findAcademy(academy)!;
  return (
    <div className="certificate" role="img" aria-label={t('academy.certificate')}>
      <span>🎓</span>
      <b>{t('academy.certificate')}</b>
      <p>{t('academy.certBody', { name: profile?.name || t('player.you'), academy: lt(a.title) })}</p>
      <small>{t('academy.certNote')}</small>
    </div>
  );
}

/** #/ogren/liste/<filtre>[/<değer>] */
export function LessonList({ filter, arg }: { filter: string; arg?: string }) {
  const { p, answers } = useLearner();
  const [query, setQuery] = useState('');
  const now = Date.now();
  let title = '';
  let list: LessonInfo[] = [];
  if (filter === 'kategori' && CATEGORY_IDS.includes(arg as CategoryId)) {
    title = lt(CATEGORIES[arg as CategoryId].title);
    list = LESSONS.filter((l) => l.cat === arg);
  } else if (filter === 'zorluk') {
    title = t('academy.diffN', { n: Number(arg) || 1 });
    list = LESSONS.filter((l) => l.diff === Number(arg));
  } else if (filter === 'favori') {
    title = t('academy.favorites');
    list = LESSONS.filter((l) => G.isFav(p, l.id));
  } else if (filter === 'son') {
    title = t('academy.recent');
    list = G.recentLessons(p, 20);
  } else if (filter === 'hatali') {
    title = t('academy.wrongOnes');
    const ids = new Set(G.mistakes(answers).map((m) => m.lesson));
    list = LESSONS.filter((l) => ids.has(l.id));
  } else if (filter === 'tekrar') {
    title = t('academy.toRepeat');
    list = G.reviewDue(p, answers, now).map((d) => d.lesson);
  } else if (filter === 'ara') {
    title = t('academy.search');
    const q = query.trim().toLocaleLowerCase('tr');
    list = q.length < 2 ? [] : LESSONS.filter((l) => [l.title.tr, l.title.en, l.goal.tr, l.goal.en, ...l.tags].join(' ').toLocaleLowerCase('tr').includes(q));
  } else if (filter === 'rozet') return <Badges />;
  else if (filter === 'senaryo') return <ScenarioList />;
  return (
    <div className="page">
      <div className="title-row">
        <a className="icon-btn" href={href('ogren')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{title}</h1>
      </div>
      {filter === 'ara' && <input className="search-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('academy.searchPlaceholder')} aria-label={t('academy.search')} autoFocus />}
      {filter === 'hatali' && list.length > 0 && <a className="btn btn-primary btn-big" href={href('ogren', 'tekrar')}>{t('academy.fixMistakes', { n: G.mistakes(answers).length })}</a>}
      {list.length === 0 ? <p className="hint">{filter === 'ara' && query.length < 2 ? t('academy.searchHint') : t('academy.empty')}</p> : (
        <ol className="chapter-list">{list.map((l) => <LessonRow key={l.id} l={l} p={p} />)}</ol>
      )}
    </div>
  );
}

function Badges() {
  const { p, answers } = useLearner();
  const list = G.badges(p, answers, Date.now());
  const m = G.mastery(answers);
  return (
    <div className="page">
      <div className="title-row">
        <a className="icon-btn" href={href('ogren')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('academy.badges')}</h1>
      </div>
      <ul className="badge-grid">
        {list.map((b) => (
          <li key={b.id} className={b.earned ? 'earned' : ''}>
            <span aria-hidden="true">{b.icon}</span>
            <small>{b.id.startsWith('unite:') ? lt(unitsOf('rookie').find((u) => 'unite:' + u.id === b.id)!.title) : b.id.startsWith('akademi:') ? lt(findAcademy(b.id.slice(8))!.title) : tDyn(`academy.badge.${b.id}`)}</small>
          </li>
        ))}
      </ul>
      <h2>{t('academy.skills')}</h2>
      <p className="hint">{t('academy.skillsNote')}</p>
      <ul className="skill-list">
        {m.sort((a, b) => b.n - a.n).map((x) => (
          <li key={x.tag} className={x.status}>
            <span>{tDyn(`academy.tag.${x.tag}`)}</span>
            <em>{tDyn(`academy.status.${x.status}`)} ({x.ok}/{x.n})</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScenarioList() {
  return (
    <div className="page">
      <div className="title-row">
        <a className="icon-btn" href={href('ogren')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('academy.scenarios')}</h1>
      </div>
      <p className="lead">{t('academy.scenariosLead')}</p>
      <ol className="chapter-list">
        {SCENARIOS.map((s, i) => (
          <li key={s.id} className="chapter">
            <span className="chapter-num">{i + 1}</span>
            <span className="chapter-main"><b>{lt(s.title)}</b><small>{lt(s.goal)}</small></span>
            <a className="btn btn-small btn-primary" href={href('ogren', 'senaryo', s.id)}>{t('games.start')}</a>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Hata tekrarı ve IQ oturumları için soru listesi: (ders, blok) çiftleri. */
export type QItem = { lesson: string; block: number; b: Block };

/** Hata kütüphanesinden tekrar listesi: aynı soru + aynı kavramdan başka bir soru (farklı pozisyon). */
export function reviewItems(answers: ReturnType<typeof useLearner>['answers'], limit = 8): QItem[] {
  const out: QItem[] = [];
  for (const m of G.mistakes(answers)) {
    const l = findLesson(m.lesson);
    const b = l?.blocks[m.block];
    if (!l || !b) continue;
    out.push({ lesson: l.id, block: m.block, b });
    // Aynı kavram, başka durum: aynı etiketli başka bir dersten bir soru.
    const other = LESSONS.find((x) => x.id !== l.id && x.tags.some((tg) => l.tags.includes(tg)) && x.blocks.some((bb) => isQuestion(bb) && bb.t !== 'watch' && !out.some((o) => o.lesson === x.id)));
    if (other) {
      const k = other.blocks.findIndex((bb) => isQuestion(bb) && bb.t !== 'watch');
      out.push({ lesson: other.id, block: k, b: other.blocks[k]! });
    }
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}

/** Soru oturumu (hata tekrarı, IQ merkezi): her soruyu sırayla gösterir ve kaydeder. */
export function QuestionSession({ items, src, title, backHref, timed }: { items: QItem[]; src: 'ak' | 'iq'; title: string; backHref: string; timed?: number }) {
  const { recordAnswer, profile } = useAppState();
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [seed] = useState(() => Date.now() % 1e9);
  const session = useMemo(() => (src === 'ak' ? 'rev' : 'iq') + answerId(), [src]);
  const [left, setLeft] = useState(timed ?? 0);
  const [answered, setAnswered] = useState(false);
  const cur = items[i];
  useTimer(!!timed && !!cur && !answered, () => {
    if (left > 1) { setLeft(left - 1); return; }
    if (cur) recordAnswer({ s: src === 'ak' ? 'ders' : 'quiz', k: 'karar', p: profile?.position ?? 0, q: G.qKey(src, cur.lesson, cur.block), ok: 0, g: session });
    setAnswered(false);
    setI((n) => n + 1);
    setLeft(timed ?? 0);
  });
  if (!cur)
    return (
      <div className="page">
        <div className="card center story-card">
          <p className="big-score">{t('iq.done', { n: score, total: items.length })}</p>
          <a className="btn btn-primary btn-big" href={backHref}>{t('common.back')}</a>
        </div>
      </div>
    );
  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={backHref} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{title}</h1>
      </div>
      <p className="lesson-meta"><span>{t('iq.qOf', { n: i + 1, total: items.length })}</span>{timed ? <span className={left <= 5 ? 'timer low' : 'timer'}>⏱ {left}</span> : null}<span>{lt(findLesson(cur.lesson)?.title ?? { tr: '', en: '' })}</span></p>
      <BlockView key={i} b={cur.b} seed={seed + i}
        onAnswer={(o) => {
          setAnswered(true);
          if (!o.retryOk) setScore((s) => s + (o.ok && !o.hint ? 1 : 0));
          recordAnswer({ s: src === 'ak' ? 'ders' : 'quiz', k: cur.b.t === 'place' ? ('defense' in cur.b.from ? 'def' : 'off') : 'karar', p: profile?.position ?? 0, q: G.qKey(src, cur.lesson, cur.block, o.retryOk ? 'r' : o.hint ? 'h' : undefined), ok: o.ok ? 1 : 0, g: session, e: o.evidence });
        }}
        onNext={() => {
          setAnswered(false);
          setLeft(timed ?? 0);
          setI(i + 1);
        }} />
    </div>
  );
}

function useTimer(on: boolean, tick: () => void) {
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  });
}

/** #/ogren/tekrar: hata kütüphanesi tekrarı */
export function MistakeReview() {
  const { answers } = useLearner();
  // Oturum başında bir kez kurulur (cevaplar kaydedildikçe liste değişmesin).
  const [items] = useState(() => reviewItems(answers));
  if (!items.length)
    return (
      <div className="page"><div className="card center story-card"><p className="big-score">{t('academy.noMistakes')}</p><a className="btn btn-primary btn-big" href={href('ogren')}>{t('common.back')}</a></div></div>
    );
  return <QuestionSession items={items} src="ak" title={t('academy.fixTitle')} backHref={href('ogren')} />;
}
