import { useMemo, useState } from 'react';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { getLang, t, tDyn } from '../i18n';
import { entryTitle } from '../gamecenter/GameCenter';
import { findEntry } from '../gamecenter/catalog';
import { TrainingPanel } from './TrainingScreens';
import {
  assessments, delta, focusSkills, goals, groupOf, GROUP_IDS, groupScore, LEVELS, levelOf,
  MAX_GOALS, MAX_RATING, MIN_RATING, overall, PLAN, sessions, SKILL_GROUPS, SKILL_IDS, training, type Assessment, type SkillId,
} from './model';

const date = (ms: number) => new Date(ms).toLocaleDateString(getLang() === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const name = (id: SkillId) => tDyn(`skills.skill.${id}.name`);

function BackLink({ to }: { to: string }) {
  return (
    <a className="icon-btn" href={to} aria-label={t('common.back')}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
    </a>
  );
}

function Delta({ n }: { n: number | null }) {
  if (n === null || n === 0) return null;
  return <em className={`sk-delta ${n > 0 ? 'up' : 'down'}`} title={t('skills.since')}>{n > 0 ? t('skills.up', { n }) : t('skills.down', { n })}</em>;
}

function Bar({ v, bonus = 0 }: { v: number; bonus?: number }) {
  return (
    <span className="sk-bar" aria-hidden="true">
      <i className={`lv-${levelOf(v)}`} style={{ width: `${v}%` }} />
      {bonus > 0 && <i className="sk-bar-bonus" style={{ width: `${bonus}%` }} />}
    </span>
  );
}

/** Kart gövdesi: genel puan, grup puanları, değişim ve antrenman bonusu. Uygulama ve yönetim paneli ortak kullanır. */
export function SkillCardBody({ progress, playerName }: { progress: Record<string, number> | undefined; playerName: string }) {
  const list = useMemo(() => assessments(progress), [progress]);
  const last = list[list.length - 1];
  const done = useMemo(() => sessions(progress), [progress]);
  if (!last) return null;
  const focus = focusSkills(progress, last);
  const ovr = overall(last);
  const prevOvr = list.length > 1 ? overall(list[list.length - 2]) : null;
  const bonusOf = (id: SkillId) => training(progress, id, Date.now(), done).bonus;
  return (
    <section className="sk-card" aria-label={t('skills.title')}>
      <div className="sk-head">
        <div className="sk-ovr"><b>{ovr ?? '–'}</b><small>{t('skills.overall')}</small>{ovr !== null && prevOvr !== null && <Delta n={ovr - prevOvr} />}</div>
        <div className="sk-who">
          <b>{playerName}</b>
          <small>{t('skills.lastDate', { date: date(last.at), rater: tDyn(`skills.rater.${last.rater}`) })}</small>
          {ovr !== null && <span className={`sk-level lv-${levelOf(ovr)}`}>{tDyn(`skills.level.${levelOf(ovr)}`)}</span>}
        </div>
      </div>
      {GROUP_IDS.map((g) => {
        const gs = groupScore(last, g);
        if (gs === null) return null;
        return (
          <div key={g} className="sk-group">
            <h2><span>{tDyn(`skills.group.${g}`)}</span><b>{gs}</b></h2>
            <ul>
              {SKILL_GROUPS[g].map((id) => {
                const v = last.values[id];
                if (v === undefined) return null;
                const b = bonusOf(id);
                return (
                  <li key={id} className={focus.includes(id) ? 'focus' : ''} data-skill={id}>
                    <span className="sk-name">{name(id)}</span>
                    <Bar v={v} bonus={b} />
                    <b className="sk-val">{v}{b > 0 && <sup className="sk-bolt" title={t('skills.train.cardBonus')}>⚡+{b}</sup>}</b>
                    <Delta n={delta(list, id)} />
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

export function SkillHistory({ progress }: { progress: Record<string, number> | undefined }) {
  const list = assessments(progress);
  if (list.length < 2) return null;
  return (
    <section>
      <h2>{t('skills.history')}</h2>
      <ul className="sk-history">
        {[...list].reverse().map((a) => <li key={a.at}>{t('skills.historyItem', { date: date(a.at), rater: tDyn(`skills.rater.${a.rater}`), n: overall(a) ?? '–' })}</li>)}
      </ul>
    </section>
  );
}

/** Çocuğun gördüğü kart. Puanı yalnız aile veya okul Yönetim panelinden girer; burada giriş yoktur. */
export function SkillCardScreen() {
  const { data, profile } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const list = useMemo(() => assessments(progress), [progress]);
  const last = list[list.length - 1];
  const focus = focusSkills(progress, last);
  return (
    <div className="page sk-page">
      <div className="title-row"><BackLink to={href()} /><h1>{t('skills.title')}</h1></div>
      <p className="lead">{t('skills.lead')}</p>
      {!last ? (
        <div className="card center sk-empty">
          <p>{t('skills.empty')}</p>
          <p className="hint">{t('skills.whoRates')}</p>
        </div>
      ) : (
        <>
          <SkillCardBody progress={progress} playerName={profile?.name ?? ''} />
          <p className="hint">{t('skills.note')}</p>
        </>
      )}
      <TrainingPanel />
      {last && focus.length > 0 && (
        <section className="sk-plan">
          <h2>{t('skills.planTitle')}</h2>
          <p className="hint">{t('skills.planLead')}{goals(progress).length === 0 ? ' ' + t('skills.focusAuto') : ''}</p>
          {focus.map((id) => <PlanItem key={id} id={id} value={last.values[id]} />)}
        </section>
      )}
      <SkillHistory progress={progress} />
      {last && <p className="hint">{t('skills.whoRates')}</p>}
    </div>
  );
}

function PlanItem({ id, value }: { id: SkillId; value: number | undefined }) {
  const plan = PLAN[id];
  const games = plan.games.map((g) => findEntry(g)).filter((e): e is NonNullable<typeof e> => !!e);
  return (
    <article className="card sk-plan-item">
      <h3>{name(id)} {value !== undefined && <span className="sk-val-small">{value} → {Math.min(MAX_RATING, value + 5)}</span>}</h3>
      {value !== undefined && <p className="hint">{t('skills.nextGoal', { n: Math.min(MAX_RATING, value + 5) })}</p>}
      <a className="btn btn-primary sk-anim-link" href={href('yetenek', 'calis', id)}>▶ {tDyn(`skills.anim.${id}.title`)}</a>
      <h4>{t('skills.drills')}</h4>
      <ul className="sk-drills">
        <li>{tDyn(`skills.skill.${id}.drill1`)}</li>
        <li>{tDyn(`skills.skill.${id}.drill2`)}</li>
      </ul>
      <h4>{t('skills.inApp')}</h4>
      <div className="sk-links">
        {games.map((e) => <a key={e.id} className="btn btn-small" href={href('oyunlar', e.id)}>{entryTitle(e)}</a>)}
        <a className="btn btn-small" href={href('ogren', 'liste', 'kategori', plan.category)}>{t('skills.academyLink')}</a>
        {plan.iq && <a className="btn btn-small" href={href('iq')}>{t('skills.iqLink')}</a>}
        {(groupOf(id) === 'physical' || groupOf(id) === 'mental') && <a className="btn btn-small" href={href('ogren', 'plan')}>{t('skills.trainingLink')}</a>}
      </div>
      {games.length === 0 && <p className="hint">{t('skills.noGames')}</p>}
    </article>
  );
}

/**
 * Değerlendirme formu (Yönetim paneli). Kaydetme ve silme sunucuda yetkiyle yapılır;
 * bu bileşen yalnız değerleri ve en fazla 3 odak beceriyi toplar.
 */
export function SkillRateForm({ progress, busy, onSave, onDelete }: {
  progress: Record<string, number> | undefined;
  busy?: boolean;
  onSave: (values: Partial<Record<SkillId, number>>, goals: SkillId[]) => void;
  onDelete?: (at: number) => void;
}) {
  const list = useMemo(() => assessments(progress), [progress]);
  const last: Assessment | undefined = list[list.length - 1];
  const [values, setValues] = useState<Partial<Record<SkillId, number>>>(() => ({ ...(last?.values ?? {}) }));
  const [chosen, setChosen] = useState<SkillId[]>(() => goals(progress).slice(0, MAX_GOALS));
  const [error, setError] = useState('');
  const done = useMemo(() => sessions(progress), [progress]);

  const set = (id: SkillId, v: number | undefined) => setValues((cur) => {
    const next = { ...cur };
    if (v === undefined) delete next[id]; else next[id] = Math.max(MIN_RATING, Math.min(MAX_RATING, v));
    return next;
  });
  const save = () => {
    if (Object.keys(values).length === 0) return setError(t('skills.form.none'));
    setError('');
    onSave(values, chosen);
  };
  const toggleGoal = (id: SkillId) => setChosen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= MAX_GOALS ? cur : [...cur, id]));

  return (
    <div className="sk-form">
      <p className="lead">{t('skills.form.lead')}</p>
      <details className="sk-guide">
        <summary>{t('skills.levelsTitle')}</summary>
        <ul>
          {LEVELS.map((l, i) => <li key={l.id}><b>{t('skills.levelRange', { min: l.min, max: (LEVELS[i + 1]?.min ?? MAX_RATING + 1) - 1 })}</b> {tDyn(`skills.level.${l.id}`)}</li>)}
        </ul>
      </details>
      {GROUP_IDS.map((g) => (
        <fieldset key={g} className="sk-form-group">
          <legend>{tDyn(`skills.group.${g}`)}</legend>
          {SKILL_GROUPS[g].map((id) => {
            const v = values[id];
            const tr = training(progress, id, Date.now(), done);
            return (
              <div key={id} className="sk-field" data-skill={id}>
                <div className="sk-field-head">
                  <b id={`sk-${id}`}>{name(id)}</b>
                  {v !== undefined ? <span className={`sk-level lv-${levelOf(v)}`}>{v} · {tDyn(`skills.level.${levelOf(v)}`)}</span> : <span className="hint">{t('skills.form.unset')}</span>}
                </div>
                <p className="hint">{tDyn(`skills.skill.${id}.hint`)}</p>
                {tr.count > 0 && <p className="sk-train-hint">{t('skills.train.bonusHint', { c: tr.count, n: tr.bonus })}</p>}
                {v === undefined ? (
                  <button type="button" className="btn btn-small" onClick={() => set(id, 50)}>{t('skills.form.set')}</button>
                ) : (
                  <div className="sk-slider">
                    <button type="button" className="btn btn-small" aria-label={t('skills.form.minus')} onClick={() => set(id, v - 1)}>−</button>
                    <input type="range" min={MIN_RATING} max={MAX_RATING} value={v} aria-labelledby={`sk-${id}`} onChange={(e) => set(id, Number(e.target.value))} />
                    <button type="button" className="btn btn-small" aria-label={t('skills.form.plus')} onClick={() => set(id, v + 1)}>+</button>
                    <button type="button" className="btn btn-small" onClick={() => set(id, undefined)}>{t('skills.form.skip')}</button>
                  </div>
                )}
              </div>
            );
          })}
        </fieldset>
      ))}
      <fieldset className="sk-form-group">
        <legend>{t('skills.form.goals')}</legend>
        <p className="hint">{t('skills.form.goalsLead')}</p>
        <div className="sk-goals">
          {SKILL_IDS.map((id) => {
            const on = chosen.includes(id);
            return <button type="button" key={id} className={`btn btn-small${on ? ' btn-primary' : ''}`} aria-pressed={on} disabled={!on && chosen.length >= MAX_GOALS} onClick={() => toggleGoal(id)}>{name(id)}</button>;
          })}
        </div>
      </fieldset>
      {error && <p className="banner banner-warn" role="alert">{error}</p>}
      <button type="button" className="btn btn-primary btn-big" disabled={busy} onClick={save}>{t('skills.form.save')}</button>
      {last && onDelete && (
        <button type="button" className="btn btn-small sk-delete" disabled={busy} onClick={() => { if (window.confirm(t('skills.form.deleteConfirm'))) onDelete(last.at); }}>
          {t('skills.form.delete')} ({date(last.at)})
        </button>
      )}
    </div>
  );
}
