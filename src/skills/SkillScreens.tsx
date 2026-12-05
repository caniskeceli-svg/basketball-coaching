import { useMemo, useState } from 'react';
import { go, href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { getLang, t, tDyn } from '../i18n';
import { entryTitle } from '../gamecenter/GameCenter';
import { findEntry } from '../gamecenter/catalog';
import { TrainingPanel } from './TrainingScreens';
import {
  assessmentEntries, assessments, delta, deleteEntry, focusSkills, goalEntry, goals, groupOf, GROUP_IDS, groupScore, isGoal, LEVELS, levelOf,
  MAX_GOALS, MAX_RATING, MIN_RATING, overall, PIN_KEY, pinHash, PLAN, SKILL_GROUPS, type Assessment, type Rater, type SkillId,
} from './model';
import { sessions, training } from './model';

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

/** Çocuğun ve velinin gördüğü kart: genel puan, grup puanları, değişim, odak beceriler ve plan. */
export function SkillCardScreen() {
  const { data, profile } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const list = useMemo(() => assessments(progress), [progress]);
  const last = list[list.length - 1];
  const focus = focusSkills(progress, last);
  const ovr = overall(last);
  const prevOvr = list.length > 1 ? overall(list[list.length - 2]) : null;
  const done = useMemo(() => sessions(progress), [progress]);
  const bonusOf = (id: SkillId) => training(progress, id, Date.now(), done).bonus;

  return (
    <div className="page sk-page">
      <div className="title-row"><BackLink to={href()} /><h1>{t('skills.title')}</h1></div>
      <p className="lead">{t('skills.lead')}</p>
      {!last ? (
        <>
          <div className="card center">
            <p>{t('skills.empty')}</p>
            <a className="btn btn-primary btn-big" href={href('yetenek', 'degerlendir')}>{t('skills.rateFirst')}</a>
          </div>
          <TrainingPanel />
        </>
      ) : (
        <>
          <section className="sk-card" aria-label={t('skills.title')}>
            <div className="sk-head">
              <div className="sk-ovr"><b>{ovr ?? '–'}</b><small>{t('skills.overall')}</small>{ovr !== null && prevOvr !== null && <Delta n={ovr - prevOvr} />}</div>
              <div className="sk-who">
                <b>{profile?.name}</b>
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
                        <li key={id} className={focus.includes(id) ? 'focus' : ''}>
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
          <p className="hint">{t('skills.note')}</p>
          <TrainingPanel />

          {focus.length > 0 && (
            <section className="sk-plan">
              <h2>{t('skills.planTitle')}</h2>
              <p className="hint">{t('skills.planLead')}{goals(progress).length === 0 ? ' ' + t('skills.focusAuto') : ''}</p>
              {focus.map((id) => <PlanItem key={id} id={id} value={last.values[id]} />)}
            </section>
          )}

          <a className="btn btn-big" href={href('yetenek', 'degerlendir')}>{t('skills.rate')}</a>
          {list.length > 1 && (
            <section>
              <h2>{t('skills.history')}</h2>
              <ul className="sk-history">
                {[...list].reverse().map((a) => <li key={a.at}>{t('skills.historyItem', { date: date(a.at), rater: tDyn(`skills.rater.${a.rater}`), n: overall(a) ?? '–' })}</li>)}
              </ul>
            </section>
          )}
        </>
      )}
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

/** Veli kilidi: PIN yoksa oluşturur, varsa sorar. Unutulursa basit yetişkin sorusuyla sıfırlanır. */
function ParentLock({ onOpen }: { onOpen: () => void }) {
  const stored = (() => { try { return localStorage.getItem(PIN_KEY); } catch { return null; } })();
  const [pin, setPin] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [gate, setGate] = useState<{ a: number; b: number } | null>(null);
  const [answer, setAnswer] = useState('');
  const clean = (s: string) => s.replace(/\D/g, '').slice(0, 4);

  const create = async () => {
    if (pin.length !== 4) return setError(t('skills.lock.short'));
    if (pin !== again) return setError(t('skills.lock.mismatch'));
    try { localStorage.setItem(PIN_KEY, await pinHash(pin)); } catch { /* yalnız bu oturum */ }
    onOpen();
  };
  const open = async () => {
    if ((await pinHash(pin)) === stored) onOpen();
    else setError(t('skills.lock.wrong'));
  };
  const reset = () => {
    if (gate && Number(answer) === gate.a * gate.b) {
      try { localStorage.removeItem(PIN_KEY); } catch { /* yok */ }
      setGate(null); setPin(''); setAgain(''); setAnswer(''); setError('');
    } else setError(t('skills.lock.gateWrong'));
  };

  return (
    <div className="card sk-lock">
      <h2>{t('skills.lock.title')}</h2>
      {gate ? (
        <>
          <label>{t('skills.lock.gate', gate)}<input inputMode="numeric" value={answer} onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))} /></label>
          <button className="btn btn-primary" onClick={reset}>{t('skills.lock.reset')}</button>
        </>
      ) : !stored ? (
        <>
          <p>{t('skills.lock.createLead')}</p>
          <label>{t('skills.lock.pin')}<input type="password" inputMode="numeric" autoComplete="new-password" value={pin} onChange={(e) => setPin(clean(e.target.value))} /></label>
          <label>{t('skills.lock.pinAgain')}<input type="password" inputMode="numeric" autoComplete="new-password" value={again} onChange={(e) => setAgain(clean(e.target.value))} /></label>
          <button className="btn btn-primary btn-big" onClick={() => void create()}>{t('skills.lock.create')}</button>
        </>
      ) : (
        <>
          <p>{t('skills.lock.enterLead')}</p>
          <label>{t('skills.lock.pin')}<input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(e) => setPin(clean(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') void open(); }} /></label>
          <button className="btn btn-primary btn-big" onClick={() => void open()}>{t('skills.lock.open')}</button>
          <button className="btn btn-small" onClick={() => { setError(''); setGate({ a: 6 + Math.floor(Math.random() * 7), b: 12 + Math.floor(Math.random() * 8) }); }}>{t('skills.lock.forgot')}</button>
        </>
      )}
      {error && <p className="banner banner-warn" role="alert">{error}</p>}
    </div>
  );
}

/** Veli/koç değerlendirme formu (veli kilidi arkasında). */
export function SkillRateScreen() {
  const [unlocked, setUnlocked] = useState(false);
  return (
    <div className="page sk-page">
      <div className="title-row"><BackLink to={href('yetenek')} /><h1>{t('skills.form.title')}</h1></div>
      {unlocked ? <RateForm /> : <ParentLock onOpen={() => setUnlocked(true)} />}
    </div>
  );
}

function RateForm() {
  const { data, profile, setProgressMany } = useAppState();
  const progress = profile ? data.progress[profile.id] : undefined;
  const list = useMemo(() => assessments(progress), [progress]);
  const last: Assessment | undefined = list[list.length - 1];
  const [values, setValues] = useState<Partial<Record<SkillId, number>>>(() => ({ ...(last?.values ?? {}) }));
  const [rater, setRater] = useState<Rater>(last?.rater ?? 1);
  const [error, setError] = useState('');
  const chosen = goals(progress);
  const done = useMemo(() => sessions(progress), [progress]);

  const set = (id: SkillId, v: number | undefined) => setValues((cur) => {
    const next = { ...cur };
    if (v === undefined) delete next[id]; else next[id] = Math.max(MIN_RATING, Math.min(MAX_RATING, v));
    return next;
  });
  const save = () => {
    if (Object.keys(values).length === 0) return setError(t('skills.form.none'));
    setProgressMany(assessmentEntries(values, rater, Date.now()));
    go('yetenek');
  };
  const toggleGoal = (id: SkillId) => {
    const on = !isGoal(progress, id);
    if (on && chosen.length >= MAX_GOALS) return;
    setProgressMany(goalEntry(progress, id, on, Date.now()));
  };

  return (
    <>
      <p className="lead">{t('skills.form.lead')}</p>
      <details className="sk-guide">
        <summary>{t('skills.levelsTitle')}</summary>
        <ul>
          {LEVELS.map((l, i) => <li key={l.id}><b>{t('skills.levelRange', { min: l.min, max: (LEVELS[i + 1]?.min ?? MAX_RATING + 1) - 1 })}</b> {tDyn(`skills.level.${l.id}`)}</li>)}
        </ul>
      </details>
      <div className="seg" role="radiogroup" aria-label={t('skills.form.who')}>
        {([1, 2] as Rater[]).map((r) => <button key={r} role="radio" aria-checked={rater === r} className={rater === r ? 'selected' : ''} onClick={() => setRater(r)}>{tDyn(`skills.rater.${r}`)}</button>)}
      </div>
      {GROUP_IDS.map((g) => (
        <fieldset key={g} className="sk-form-group">
          <legend>{tDyn(`skills.group.${g}`)}</legend>
          {SKILL_GROUPS[g].map((id) => {
            const v = values[id];
            return (
              <div key={id} className="sk-field" data-skill={id}>
                <div className="sk-field-head">
                  <b id={`sk-${id}`}>{name(id)}</b>
                  {v !== undefined ? <span className={`sk-level lv-${levelOf(v)}`}>{v} · {tDyn(`skills.level.${levelOf(v)}`)}</span> : <span className="hint">{t('skills.form.unset')}</span>}
                </div>
                <p className="hint">{tDyn(`skills.skill.${id}.hint`)}</p>
                {(() => {
                  const tr = training(progress, id, Date.now(), done);
                  return tr.count > 0 ? <p className="sk-train-hint">{t('skills.train.bonusHint', { c: tr.count, n: tr.bonus })}</p> : null;
                })()}
                {v === undefined ? (
                  <button className="btn btn-small" onClick={() => set(id, 50)}>{t('skills.form.set')}</button>
                ) : (
                  <div className="sk-slider">
                    <button className="btn btn-small" aria-label={t('skills.form.minus')} onClick={() => set(id, v - 1)}>−</button>
                    <input type="range" min={MIN_RATING} max={MAX_RATING} value={v} aria-labelledby={`sk-${id}`} onChange={(e) => set(id, Number(e.target.value))} />
                    <button className="btn btn-small" aria-label={t('skills.form.plus')} onClick={() => set(id, v + 1)}>+</button>
                    <button className="btn btn-small" onClick={() => set(id, undefined)}>{t('skills.form.skip')}</button>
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
          {GROUP_IDS.flatMap((g) => [...SKILL_GROUPS[g]]).map((id) => {
            const on = isGoal(progress, id);
            return <button key={id} className={`btn btn-small${on ? ' btn-primary' : ''}`} aria-pressed={on} disabled={!on && chosen.length >= MAX_GOALS} onClick={() => toggleGoal(id)}>{name(id)}</button>;
          })}
        </div>
      </fieldset>
      {error && <p className="banner banner-warn" role="alert">{error}</p>}
      <button className="btn btn-primary btn-big" onClick={save}>{t('skills.form.save')}</button>
      {last && (
        <button className="btn btn-small sk-delete" onClick={() => { if (window.confirm(t('skills.form.deleteConfirm'))) { setProgressMany(deleteEntry(last.at)); go('yetenek'); } }}>
          {t('skills.form.delete')} ({date(last.at)})
        </button>
      )}
    </>
  );
}
