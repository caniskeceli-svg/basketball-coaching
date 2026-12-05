import { useEffect, useMemo, useRef, useState } from 'react';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { t, tDyn } from '../i18n';
import { Confetti } from '../components/Celebration';
import { sfx } from '../gamecenter/sfx';
import { DrillPlayer } from './DrillPlayer';
import { DRILLS } from './drills';
import {
  assessments, BADGES, badges, focusSkills, GROUP_IDS, MAX_BONUS, SESSIONS_PER_BONUS, sessionEntry, sessions, SKILL_GROUPS, SKILL_IDS,
  training, weekCount, WEEKLY_GOAL, DAILY_CAP, type BadgeId, type SkillId, type Training,
} from './model';

const name = (id: SkillId) => tDyn(`skills.skill.${id}.name`);
const isSkill = (s: string | undefined): s is SkillId => !!s && (SKILL_IDS as string[]).includes(s);

function BackLink({ to }: { to: string }) {
  return (
    <a className="icon-btn" href={to} aria-label={t('common.back')}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
    </a>
  );
}

/** Dairesel ilerleme halkası (haftalık hedef, ⚡ ilerlemesi). */
export function Ring({ value, max, size = 64, label, className = '' }: { value: number; max: number; size?: number; label: string; className?: string }) {
  const f = Math.max(0, Math.min(1, value / max));
  return (
    <svg className={`sk-ring ${className}`} width={size} height={size} viewBox="0 0 40 40" role="img" aria-label={label}>
      <circle cx={20} cy={20} r={16} fill="none" stroke="var(--border)" strokeWidth={5} />
      <circle cx={20} cy={20} r={16} fill="none" stroke="var(--primary)" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${f} 1`} transform="rotate(-90 20 20)" className="sk-ring-fill" />
      <text x={20} y={24} textAnchor="middle" fontSize={11} fontWeight={900} fill="currentColor">{value}/{max}</text>
    </svg>
  );
}

/** ⚡ ilerleme noktaları: 3 çalışmada bir ⚡+1. */
export function Pips({ tr }: { tr: Training }) {
  return (
    <span className="sk-pips" aria-label={t('skills.train.toward', { n: tr.toward, max: SESSIONS_PER_BONUS })}>
      {Array.from({ length: SESSIONS_PER_BONUS }, (_, i) => <i key={i} className={i < tr.toward ? 'on' : ''} />)}
    </span>
  );
}

export function BadgeShelf({ earned, fresh = [], only = false }: { earned: Set<BadgeId>; fresh?: BadgeId[]; only?: boolean }) {
  return (
    <ul className="sk-badges">
      {BADGES.filter((b) => !only || earned.has(b.id)).map((b) => {
        const on = earned.has(b.id);
        return (
          <li key={b.id} className={`${on ? 'on' : ''}${fresh.includes(b.id) ? ' fresh' : ''}`} title={tDyn(`skills.badge.${b.id}.desc`)}>
            <span className="sk-badge-icon" aria-hidden="true">{b.icon}</span>
            <small>{tDyn(`skills.badge.${b.id}.name`)}</small>
          </li>
        );
      })}
    </ul>
  );
}

/** Kartın üstündeki antrenman özeti. */
export function TrainingPanel() {
  const { data, profile } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const list = useMemo(() => sessions(progress), [progress]);
  const week = weekCount(list);
  const earned = badges(list);
  return (
    <section className="card sk-train-panel">
      <div className="sk-train-top">
        <Ring value={Math.min(week, WEEKLY_GOAL)} max={WEEKLY_GOAL} label={t('skills.train.week', { n: week, max: WEEKLY_GOAL })} className={week >= WEEKLY_GOAL ? 'done' : ''} />
        <div>
          <h2>{t('skills.train.title')}</h2>
          <p className="hint">{week >= WEEKLY_GOAL ? t('skills.train.weekDone') : t('skills.train.week', { n: week, max: WEEKLY_GOAL })}</p>
        </div>
      </div>
      <a className="btn btn-primary btn-big sk-go" href={href('yetenek', 'calis')}>{t('skills.train.start')}</a>
      <p className="hint">{t('skills.train.badges', { n: earned.size, max: BADGES.length })}</p>
      <BadgeShelf earned={earned} />
    </section>
  );
}

export function SkillTrainScreen({ id }: { id?: string }) {
  return isSkill(id) ? <TrainSession key={id} id={id} /> : <TrainingHub />;
}

function TrainingHub() {
  const { data, profile } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const list = useMemo(() => sessions(progress), [progress]);
  const as = assessments(progress);
  const focus = focusSkills(progress, as[as.length - 1]);
  const Tile = ({ id }: { id: SkillId }) => {
    const tr = training(progress, id, Date.now(), list);
    return (
      <a className="sk-tile" href={href('yetenek', 'calis', id)} data-skill={id}>
        <b>{name(id)}</b>
        <span className="sk-tile-meta">
          <Pips tr={tr} />
          {tr.bonus > 0 && <em className="sk-bolt">⚡+{tr.bonus}</em>}
        </span>
      </a>
    );
  };
  return (
    <div className="page sk-page">
      <div className="title-row"><BackLink to={href('yetenek')} /><h1>{t('skills.train.title')}</h1></div>
      <p className="lead">{t('skills.train.lead', { n: SESSIONS_PER_BONUS, max: MAX_BONUS })}</p>
      {focus.length > 0 && (
        <section>
          <h2>{t('skills.train.forYou')}</h2>
          <div className="sk-tiles focus">{focus.map((id) => <Tile key={id} id={id} />)}</div>
        </section>
      )}
      {GROUP_IDS.map((g) => (
        <section key={g}>
          <h2>{tDyn(`skills.group.${g}`)}</h2>
          <div className="sk-tiles">{SKILL_GROUPS[g].map((id) => <Tile key={id} id={id} />)}</div>
        </section>
      ))}
    </div>
  );
}

type Phase = 'watch' | 'do' | 'done';

function TrainSession({ id }: { id: SkillId }) {
  const { data, profile, setProgressMany } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const drill = DRILLS[id];
  const [phase, setPhase] = useState<Phase>('watch');
  const [watched, setWatched] = useState(false);
  const [reps, setReps] = useState(0);
  const [result, setResult] = useState<{ before: Training; after: Training; fresh: BadgeId[]; counted: boolean } | null>(null);
  const as = assessments(progress);
  const rating = as[as.length - 1]?.values[id];
  const now = training(progress, id);
  const unit = drill.unit === 'set' ? t('skills.train.set') : t('skills.train.rep');

  const tap = () => {
    sfx.unlock();
    setReps((n) => {
      const next = n + 1;
      sfx.play(next === drill.reps ? 'score' : 'bounce');
      return next;
    });
  };
  const finish = () => {
    sfx.unlock();
    const beforeList = sessions(progress);
    const before = training(progress, id, Date.now(), beforeList);
    const at = Date.now();
    const nextProgress = { ...(progress ?? {}), ...sessionEntry(id, at) };
    const afterList = sessions(nextProgress);
    const after = training(nextProgress, id, at, afterList);
    const had = badges(beforeList);
    const fresh = [...badges(afterList)].filter((b) => !had.has(b));
    setProgressMany(sessionEntry(id, at));
    setResult({ before, after, fresh, counted: afterList.length > beforeList.length });
    setPhase('done');
    sfx.play(after.bonus > before.bonus || fresh.length ? 'win' : 'combo');
  };

  return (
    <div className="page sk-page sk-session">
      <div className="title-row"><BackLink to={href('yetenek', 'calis')} /><h1>{name(id)}</h1></div>
      <div className="sk-session-head">
        <Pips tr={now} />
        {now.bonus > 0 && <em className="sk-bolt">⚡+{now.bonus}</em>}
        <span className="hint">{now.maxed ? t('skills.train.maxed') : t('skills.train.toward', { n: now.toward, max: SESSIONS_PER_BONUS })}</span>
      </div>
      <ol className="sk-phases" aria-label={t('skills.train.phases')}>
        {(['watch', 'do', 'done'] as Phase[]).map((p, i) => <li key={p} className={p === phase ? 'on' : (['watch', 'do', 'done'].indexOf(phase) > i ? 'past' : '')}>{tDyn(`skills.train.phase.${p}`)}</li>)}
      </ol>

      {phase === 'watch' && (
        <>
          <h2 className="sk-drill-title">{tDyn(`skills.anim.${id}.title`)}</h2>
          <DrillPlayer drill={drill} onWatched={() => setWatched(true)} />
          <button className="btn btn-primary btn-big" disabled={!watched} onClick={() => setPhase('do')}>{t('skills.train.toCourt')}</button>
          {!watched && <p className="hint center">{t('skills.train.watchFirst')}</p>}
        </>
      )}

      {phase === 'do' && (
        <section className="sk-do">
          <p className="lead">{t('skills.train.doLead', { n: drill.reps, unit })}</p>
          <ul className="sk-drills">
            <li>{tDyn(`skills.skill.${id}.drill1`)}</li>
            <li>{tDyn(`skills.skill.${id}.drill2`)}</li>
          </ul>
          <div className="sk-counter">
            <Ring value={Math.min(reps, drill.reps)} max={drill.reps} size={120} label={t('skills.train.count', { n: reps, max: drill.reps, unit })} className={reps >= drill.reps ? 'done' : ''} />
            <button key={reps} className="sk-tap" onClick={tap} aria-label={t('skills.train.tap', { unit })}>+1<small>{unit}</small></button>
          </div>
          <button className="btn btn-primary btn-big" disabled={reps < drill.reps} onClick={finish}>{t('skills.train.finish')}</button>
          <button className="btn btn-small" onClick={() => setPhase('watch')}>{t('skills.train.again')}</button>
        </section>
      )}

      {phase === 'done' && result && <Reward id={id} rating={rating} {...result} />}
    </div>
  );
}

/** Kutlama: ilerleme noktası dolar, ⚡ kazanıldıysa puan yanında parlar, yeni rozetler düşer. */
function Reward({ id, rating, before, after, fresh, counted }: { id: SkillId; rating: number | undefined; before: Training; after: Training; fresh: BadgeId[]; counted: boolean }) {
  const { data, profile } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const list = useMemo(() => sessions(progress), [progress]);
  const gotBolt = after.bonus > before.bonus;
  const [shown, setShown] = useState(rating ?? 0);
  const done = useRef(false);
  useEffect(() => {
    if (!gotBolt || rating === undefined || done.current) return;
    done.current = true;
    const id1 = window.setTimeout(() => setShown(rating + after.bonus), 700);
    return () => window.clearTimeout(id1);
  }, [gotBolt, rating, after.bonus]);
  return (
    <section className={`sk-reward${gotBolt ? ' bolt' : ''}`} aria-live="polite">
      {(gotBolt || fresh.length > 0) && <Confetti count={gotBolt ? 34 : 20} />}
      {gotBolt ? (
        <div className="sk-bolt-big">
          <span className="sk-bolt-icon" aria-hidden="true">⚡</span>
          <h2>{t('skills.train.boltTitle', { skill: name(id) })}</h2>
          {rating !== undefined && <p className="sk-bolt-score"><b>{rating}</b> <span>→</span> <b className="sk-bolt-new">{shown}</b></p>}
          <p className="hint">{t('skills.train.boltNote')}</p>
        </div>
      ) : (
        <div className="sk-reward-plain">
          <h2>{counted ? t('skills.train.doneTitle') : t('skills.train.capTitle')}</h2>
          <p className="hint">{counted ? (after.maxed ? t('skills.train.maxed') : t('skills.train.left', { n: SESSIONS_PER_BONUS - after.toward })) : t('skills.train.capNote', { n: DAILY_CAP })}</p>
        </div>
      )}
      <div className="sk-reward-pips"><Pips tr={after} />{after.bonus > 0 && <em className="sk-bolt">⚡+{after.bonus}</em>}</div>
      <Ring value={Math.min(weekCount(list), WEEKLY_GOAL)} max={WEEKLY_GOAL} label={t('skills.train.week', { n: weekCount(list), max: WEEKLY_GOAL })} className={weekCount(list) >= WEEKLY_GOAL ? 'done' : ''} />
      {fresh.length > 0 && (
        <>
          <h3>{t('skills.train.newBadge')}</h3>
          <BadgeShelf earned={new Set(fresh)} fresh={fresh} only />
        </>
      )}
      <div className="sk-links">
        <a className="btn btn-primary" href={href('yetenek', 'calis')}>{t('skills.train.other')}</a>
        <a className="btn" href={href('yetenek')}>{t('skills.train.toCard')}</a>
      </div>
    </section>
  );
}
