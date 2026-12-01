import { useMemo, useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t, tDyn } from '../i18n';
import { STEP, coachSummary, createMatch, holderOf, step as stepImpl, type CoachLevel, type Difficulty, type Format, type Input, type MatchState } from '../match/engine';
import { TouchControls, useMatchInput } from '../match/controls';
import { PixelRenderer } from '../match/render/PixelRenderer';
import { ModernRenderer } from '../match/render/ModernRenderer';
import { TacticalRenderer } from '../match/render/TacticalRenderer';
import type { ViewId } from '../match/render/types';

type Length = 'short' | 'normal';
type Setup = { format: Format; difficulty: Difficulty; coach: CoachLevel; view: ViewId; length: Length };
const LENGTHS: Length[] = ['short', 'normal'];
/** Kısa maç: 7 sayı ya da 2 dakika; normal: 11 sayı ya da 4 dakika. */
const LENGTH_CFG: Record<Length, { targetScore: number; gameSeconds: number }> = { short: { targetScore: 7, gameSeconds: 120 }, normal: { targetScore: 11, gameSeconds: 240 } };
const FORMATS: Format[] = ['1v1', '2v2', '3v3'];
const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];
const COACHES: CoachLevel[] = ['beginner', 'intermediate', 'advanced', 'pro'];
const VIEWS: ViewId[] = ['A', 'B', 'C'];

function Seg<T extends string>({ label, value, options, onChange, labelKey }: { label: string; value: T; options: T[]; onChange: (v: T) => void; labelKey: string }) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="seg match-seg">
        {options.map((o) => (
          <button key={o} type="button" className={value === o ? 'selected' : ''} aria-pressed={value === o} onClick={() => onChange(o)}>
            {tDyn(`${labelKey}.${o}`)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const fmtClock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** Maç simülatörü (prototip): #/mac */
export function Match() {
  const [setup, setSetup] = useState<Setup>({ format: '2v2', difficulty: 'easy', coach: 'beginner', view: 'B', length: 'short' });
  const [game, setGame] = useState<{ id: number } | null>(null);
  if (!game) {
    return (
      <div className="page match-setup">
        <h1>{t('match.title')}</h1>
        <p className="lead">{t('match.lead')}</p>
        <p className="banner">{t('match.prototype')}</p>
        <Seg label={t('match.setup.format')} value={setup.format} options={FORMATS} onChange={(format) => setSetup({ ...setup, format })} labelKey="match.format" />
        <Seg label={t('match.setup.length')} value={setup.length} options={LENGTHS} onChange={(length) => setSetup({ ...setup, length })} labelKey="match.length" />
        <Seg label={t('match.setup.difficulty')} value={setup.difficulty} options={DIFFS} onChange={(difficulty) => setSetup({ ...setup, difficulty })} labelKey="match.diff" />
        <Seg label={t('match.setup.coach')} value={setup.coach} options={COACHES} onChange={(coach) => setSetup({ ...setup, coach })} labelKey="match.coachLevel" />
        <p className="hint">{tDyn(`match.coachLevelHint.${setup.coach}`)}</p>
        <Seg label={t('match.setup.view')} value={setup.view} options={VIEWS} onChange={(view) => setSetup({ ...setup, view })} labelKey="match.view" />
        <p className="hint">{t('match.keys')}</p>
        <button className="btn btn-primary btn-big" onClick={() => { setGame({ id: Date.now() }); window.scrollTo(0, 0); }}>{t('match.start')}</button>
      </div>
    );
  }
  return <MatchRun key={game.id} setup={setup} onSetup={(v) => setSetup({ ...setup, view: v })} onExit={() => setGame(null)} onRestart={() => setGame({ id: Date.now() })} />;
}

function MatchRun({ setup, onSetup, onExit, onRestart }: { setup: Setup; onSetup: (v: ViewId) => void; onExit: () => void; onRestart: () => void }) {
  const { profile } = useAppState();
  const homeColor = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  // Maç durumu bir ref'te: görünüm değişince sıfırlanmaz (bütün görünümler aynı durumu okur).
  const state = useRef<MatchState>(createMatch({ format: setup.format, difficulty: setup.difficulty, coach: setup.coach, ...LENGTH_CFG[setup.length], seed: Date.now() % 1e9 }));
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState<ViewId>(setup.view);
  const input = useMatchInput(!paused);
  const acc = useRef(0);
  const s = state.current;
  const ended = s.phase === 'ended';

  useRafLoop(!paused && !ended, (dt) => {
    acc.current += dt;
    while (acc.current >= STEP) {
      acc.current -= STEP;
      // Tek seferlik düğmeler (pas, şut, çal) read() ile bir kez okunur, sonraki adımlarda boştur.
      stepSafe(state.current, input.read());
    }
    setTick((n) => n + 1);
  });

  const me = s.players.find((p) => p.human)!;
  const onBall = holderOf(s)?.id === me.id;
  const charge = input.charge();
  const switchView = (v: ViewId) => {
    setView(v);
    onSetup(v);
  };
  const Renderer = view === 'A' ? TacticalRenderer : view === 'B' ? PixelRenderer : ModernRenderer;
  const tip = ended ? null : s.coachTip;

  return (
    <div className="page page-player match">
      <div className="match-hud">
        <span className="match-score home" style={{ background: homeColor }}>{t('match.home')} {s.score.home}</span>
        <span className="match-clock">
          {fmtClock(s.gameClock)}
          <small>{t('match.shotClock', { n: Math.max(0, Math.ceil(s.shotClock)) })}</small>
        </span>
        <span className="match-score away">{s.score.away} {t('match.away')}</span>
      </div>
      <p className="match-status" aria-live="polite">
        {s.phase === 'check' ? t(s.possession === 'home' ? 'match.status.yourBall' : 'match.status.theirBall') : onBall ? t('match.status.onBall') : s.possession === me.team ? t('match.status.offBall') : t('match.status.defense')}
      </p>
      <div className={`match-stage view-${view}`}>
        <Renderer state={s} tick={tick} homeColor={homeColor} />
        {tip && (
          <div className={`coach-tip ${tip.tone}`} role="status">
            <b>{t('match.coach.name')}</b> {tDyn(`match.coach.tips.${tip.key}`)}
          </div>
        )}
        {charge !== null && (
          <div className="shot-meter" aria-hidden="true">
            <i style={{ height: `${charge * 100}%` }} className={charge >= 0.65 && charge <= 0.85 ? 'sweet' : ''} />
            <em />
          </div>
        )}
        {paused && !ended && <div className="match-overlay">{t('match.paused')}</div>}
      </div>
      {!ended && <TouchControls input={input} onBall={onBall} />}
      <div className="match-views" role="group" aria-label={t('match.setup.view')}>
        {VIEWS.map((v) => (
          <button key={v} className={`btn btn-small${view === v ? ' btn-primary' : ''}`} aria-pressed={view === v} onClick={() => switchView(v)}>
            {tDyn(`match.view.${v}`)}
          </button>
        ))}
      </div>
      {!ended ? (
        <div className="btn-row">
          <button className="btn" onClick={() => setPaused(!paused)}>{t(paused ? 'match.resume' : 'match.pause')}</button>
          <button className="btn" onClick={onRestart}>{t('match.restart')}</button>
          <button className="btn" onClick={onExit}>{t('match.settings')}</button>
        </div>
      ) : (
        <MatchEnd s={s} onRestart={onRestart} onExit={onExit} />
      )}
      <p className="hint match-keys">{t('match.keys')}</p>
    </div>
  );
}

/** Motor hatası maçı dondurmasın: hata olursa maçı bitir (konsola yazar). */
function stepSafe(s: MatchState, inp: Input) {
  try {
    stepImpl(s, inp);
  } catch (e) {
    console.error(e);
    s.phase = 'ended';
  }
}

function MatchEnd({ s, onRestart, onExit }: { s: MatchState; onRestart: () => void; onExit: () => void }) {
  const summary = useMemo(() => coachSummary(s), [s]);
  const m = s.metrics;
  const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
  const spacing = pct(m.spacingGood, m.spacingTotal);
  const defense = pct(m.defenseGood, m.defenseTotal);
  const result = s.winner === 'home' ? 'win' : s.winner === 'away' ? 'loss' : 'draw';
  return (
    <section className="match-end card">
      <h2>{tDyn(`match.result.${result}`)}</h2>
      <p className="big-score">{s.score.home} – {s.score.away}</p>
      <table className="match-stats">
        <thead>
          <tr>
            <th>{t('match.stats.player')}</th>
            <th>{t('match.stats.pts')}</th>
            <th>{t('match.stats.fg')}</th>
            <th>{t('match.stats.ast')}</th>
            <th>{t('match.stats.reb')}</th>
            <th>{t('match.stats.stl')}</th>
            <th>{t('match.stats.tov')}</th>
          </tr>
        </thead>
        <tbody>
          {s.players.map((p) => {
            const st = s.stats[p.id];
            return (
              <tr key={p.id} className={p.team}>
                <td>{p.human ? t('match.you') : t(p.team === 'home' ? 'match.mate' : 'match.rival')} #{p.number}</td>
                <td>{st.pts}</td>
                <td>{st.fgm}/{st.fga}</td>
                <td>{st.ast}</td>
                <td>{st.reb}</td>
                <td>{st.stl}</td>
                <td>{st.tov}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h3>{t('match.teamPlay')}</h3>
      <ul className="match-metrics">
        <li>{t('match.metric.openPasses', { n: m.openPasses })}</li>
        <li>{t('match.metric.moveAfterPass', { moved: m.movedAfterPass, stood: m.stoodAfterPass })}</li>
        {spacing !== null && <li>{t('match.metric.spacing', { n: spacing })}</li>}
        {defense !== null && <li>{t('match.metric.defense', { n: defense })}</li>}
        <li>{t('match.metric.shots', { open: m.openShots, contested: m.contestedShots })}</li>
        <li>{t('match.metric.helps', { n: m.helps })}</li>
      </ul>
      <h3>{t('match.coach.summaryTitle')}</h3>
      {summary.good.map((k) => <p key={'g' + k} className="feedback ok">{tDyn(`match.coach.good.${k}`)}</p>)}
      {summary.work.map((k) => <p key={'w' + k} className="feedback mid">{tDyn(`match.coach.work.${k}`)}</p>)}
      <p className="hint">{t('match.metricNote')}</p>
      <div className="btn-row">
        <button className="btn btn-primary btn-big" onClick={onRestart}>{t('match.again')}</button>
        <button className="btn btn-big" onClick={onExit}>{t('match.settings')}</button>
        <a className="btn btn-big" href={href('oyunlar')}>{t('match.toGames')}</a>
      </div>
    </section>
  );
}
