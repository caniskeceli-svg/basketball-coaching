import { useEffect, useMemo, useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t, tDyn } from '../i18n';
import {
  STEP, coachSummary, createMatch, holderOf, step as stepImpl,
  type CoachLevel, type Difficulty, type Format, type Input, type MatchState, type RuleSet,
} from '../match/engine';
import { ActionButtons, Joystick, useMatchInput, type ControlMode } from '../match/controls';
import { MatchSound, loadSoundPrefs, type SoundPrefs } from '../match/sound';
import { PixelRenderer } from '../match/render/PixelRenderer';
import { ModernRenderer } from '../match/render/ModernRenderer';
import { TacticalRenderer } from '../match/render/TacticalRenderer';
import type { ViewId } from '../match/render/types';
import { recordPlatformEvent } from '../platform/outbox';

type Length = 'short' | 'normal';
type Mode = 'training' | 'free';
type Setup = { format: Format; difficulty: Difficulty; coach: CoachLevel; view: ViewId; length: Length; rules: RuleSet; control: ControlMode; mode: Mode };
const LENGTHS: Length[] = ['short', 'normal'];
/** Kısa maç: 7 sayı ya da 2 dakika; normal: 11 sayı ya da 4 dakika. */
const LENGTH_CFG: Record<Length, { targetScore: number; gameSeconds: number }> = { short: { targetScore: 7, gameSeconds: 120 }, normal: { targetScore: 11, gameSeconds: 240 } };
const FORMATS: Format[] = ['1v1', '2v2', '3v3'];
const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];
const COACHES: CoachLevel[] = ['beginner', 'intermediate', 'advanced', 'pro'];
const VIEWS: ViewId[] = ['A', 'B', 'C'];
const RULES: RuleSet[] = ['standard', 'arcade'];
const CONTROLS: ControlMode[] = ['easy', 'advanced'];
const MODES: Mode[] = ['training', 'free'];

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
  const [setup, setSetup] = useState<Setup>({ format: '2v2', difficulty: 'easy', coach: 'beginner', view: 'B', length: 'short', rules: 'standard', control: 'easy', mode: 'training' });
  const [game, setGame] = useState<{ id: number } | null>(null);
  if (!game) {
    return (
      <div className="page match-setup">
        <h1>{t('match.title')}</h1>
        <p className="lead">{t('match.lead')}</p>
        <p className="banner">{t('match.prototype')}</p>
        <Seg label={t('match.setup.mode')} value={setup.mode} options={MODES} onChange={(mode) => setSetup({ ...setup, mode })} labelKey="match.mode" />
        <p className="hint">{tDyn(`match.modeHint.${setup.mode}`)}</p>
        <Seg label={t('match.setup.format')} value={setup.format} options={FORMATS} onChange={(format) => setSetup({ ...setup, format })} labelKey="match.format" />
        <Seg label={t('match.setup.control')} value={setup.control} options={CONTROLS} onChange={(control) => setSetup({ ...setup, control })} labelKey="match.control" />
        <p className="hint">{tDyn(`match.controlHint.${setup.control}`)}</p>
        <Seg label={t('match.setup.length')} value={setup.length} options={LENGTHS} onChange={(length) => setSetup({ ...setup, length })} labelKey="match.length" />
        <Seg label={t('match.setup.difficulty')} value={setup.difficulty} options={DIFFS} onChange={(difficulty) => setSetup({ ...setup, difficulty })} labelKey="match.diff" />
        <Seg label={t('match.setup.rules')} value={setup.rules} options={RULES} onChange={(rules) => setSetup({ ...setup, rules })} labelKey="match.rules" />
        <p className="hint">{t('match.rulesNote')}</p>
        <Seg label={t('match.setup.coach')} value={setup.coach} options={COACHES} onChange={(coach) => setSetup({ ...setup, coach })} labelKey="match.coachLevel" />
        <p className="hint">{tDyn(`match.coachLevelHint.${setup.coach}`)}</p>
        <Seg label={t('match.setup.view')} value={setup.view} options={VIEWS} onChange={(view) => setSetup({ ...setup, view })} labelKey="match.view" />
        <p className="hint match-keys">{t('match.keys')}</p>
        <button className="btn btn-primary btn-big" onClick={() => { setGame({ id: Date.now() }); window.scrollTo(0, 0); }}>{t('match.start')}</button>
      </div>
    );
  }
  return <MatchRun key={game.id} setup={setup} onSetup={(v) => setSetup({ ...setup, view: v })} onExit={() => setGame(null)} onRestart={() => setGame({ id: Date.now() })} />;
}

/** Ekranda gösterilen durum cümlesi. */
function statusKey(s: MatchState): string {
  const me = s.players.find((p) => p.human && p.team === 'home')!;
  const h = holderOf(s);
  if (s.phase === 'freethrow') return s.ft && s.ft.shooter === me.id ? 'yourFreeThrow' : 'freeThrow';
  if (s.phase === 'inbound') return s.possession === me.team ? 'inboundOurs' : 'inboundTheirs';
  if (s.phase === 'check') return s.possession === 'home' ? 'yourBall' : 'theirBall';
  if (h?.id === me.id) return 'onBall';
  return s.possession === me.team ? 'offBall' : 'defense';
}

/** Son ölü top olayının kısa açıklaması (faul, saha dışı, hücum süresi). */
function lastCall(s: MatchState): string | null {
  if (s.phase !== 'scored' && s.phase !== 'freethrow' && s.phase !== 'inbound') return null;
  const e = [...s.events].reverse().find((x) => ['foul', 'outOfBounds', 'shotClock', 'score', 'steal', 'rebound'].includes(x.kind));
  if (!e || s.time - e.at > 2.5) return null;
  if (e.kind === 'foul') return e.shooting ? 'call.shootingFoul' : 'call.foul';
  if (e.kind === 'outOfBounds') return 'call.out';
  if (e.kind === 'shotClock') return 'call.shotClock';
  return null;
}

type Snapshot = { at: number; json: string };

function MatchRun({ setup, onSetup, onExit, onRestart }: { setup: Setup; onSetup: (v: ViewId) => void; onExit: () => void; onRestart: () => void }) {
  const { profile } = useAppState();
  const homeColor = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  // Maç durumu bir ref'te: görünüm değişince sıfırlanmaz (bütün görünümler aynı durumu okur).
  const [initialMatch] = useState(() => createMatch({
      format: setup.format, difficulty: setup.difficulty, coach: setup.coach, rules: setup.rules,
      switching: setup.mode === 'free', ...LENGTH_CFG[setup.length], seed: Date.now() % 1e9,
    }));
  const state = useRef(initialMatch);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [intro, setIntro] = useState(3);
  const [view, setView] = useState<ViewId>(setup.view);
  const [soundPrefs, setSoundPrefs] = useState<SoundPrefs>(loadSoundPrefs);
  const [showSound, setShowSound] = useState(false);
  const input = useMatchInput(!paused, setup.control);
  const [soundEngine] = useState(() => new MatchSound());
  const sound = useRef(soundEngine);
  const acc = useRef(0);
  const snaps = useRef<Snapshot[]>([]);
  const s = state.current;
  const ended = s.phase === 'ended';
  const teaching = !!s.teach;
  const resultRecorded = useRef(false);
  useEffect(() => {
    if (ended && !resultRecorded.current) {
      resultRecorded.current = true;
      recordPlatformEvent(profile?.id ?? null, { kind: 'match', ref: setup.format, value: s.score.home, details: { against: s.score.away } });
    }
  }, [ended, profile?.id, setup.format, s.score.home, s.score.away]);

  // Maç sırasında (özellikle telefonda yatay) üst/alt menüleri gizlemek için.
  useEffect(() => {
    document.body.classList.add('in-match');
    // Tarayıcı testleri için: sadece cihazda hata ayıklama bayrağı açıksa maç durumuna erişim.
    try {
      if (localStorage.getItem('basket-taktik.debug') === '1') (window as unknown as { __basketMatch?: typeof state }).__basketMatch = state;
    } catch {
      /* yok say */
    }
    const snd = sound.current;
    return () => {
      document.body.classList.remove('in-match');
      snd.close();
    };
  }, []);

  // Başlangıç geri sayımı: 3-2-1 (dokununca ses de açılır).
  useEffect(() => {
    if (intro <= 0) return;
    const id = window.setTimeout(() => setIntro(intro - 1), 700);
    return () => window.clearTimeout(id);
  }, [intro]);

  useRafLoop(!paused && !ended && intro <= 0 && !teaching, (dt) => {
    acc.current += dt;
    while (acc.current >= STEP && !state.current.teach) {
      acc.current -= STEP;
      // Tek seferlik düğmeler (pas, şut, çal) read() ile bir kez okunur, sonraki adımlarda boştur.
      stepSafe(state.current, input.read());
    }
    if (state.current.teach) acc.current = 0;
    // "Tekrar dene" için her saniye bir anlık görüntü (son 4 sn).
    const now = state.current.time;
    const last = snaps.current[snaps.current.length - 1];
    if (!last || now - last.at > 1) {
      snaps.current.push({ at: now, json: JSON.stringify(state.current) });
      if (snaps.current.length > 5) snaps.current.shift();
    }
    sound.current.update(state.current);
    setTick((n) => n + 1);
  });

  const me = s.players.find((p) => p.human && p.team === 'home')!;
  const onBall = holderOf(s)?.id === me.id && (s.phase === 'live' || s.phase === 'freethrow');
  const charge = input.charge();
  const switchView = (v: ViewId) => {
    setView(v);
    onSetup(v);
  };
  const Renderer = view === 'A' ? TacticalRenderer : view === 'B' ? PixelRenderer : ModernRenderer;
  const tip = ended || teaching ? null : s.coachTip;
  const call = lastCall(s);
  const unlock = () => sound.current.unlock();
  const updateSound = (p: SoundPrefs) => {
    setSoundPrefs(p);
    sound.current.setPrefs(p);
  };
  const retry = () => {
    // Hatadan ~3 sn önceki ana dön ve aynı anı yeniden oyna.
    const target = (s.teach?.at ?? s.time) - 3;
    const snap = [...snaps.current].reverse().find((x) => x.at <= target) ?? snaps.current[0];
    if (snap) {
      const restored = JSON.parse(snap.json) as MatchState;
      restored.teach = null;
      restored.coachMemory.lastTeach = s.teach?.at ?? s.time; // aynı anda yeniden durmasın
      state.current = restored;
      snaps.current = snaps.current.filter((x) => x.at <= snap.at);
    } else s.teach = null;
    setTick((n) => n + 1);
  };
  const resume = () => {
    s.teach = null;
    setTick((n) => n + 1);
  };

  return (
    <div className={`page page-player match control-${setup.control}`} onPointerDown={unlock} onKeyDown={unlock}>
      <div className="match-hud">
        <span className="match-score home" style={{ background: homeColor }}>{t('match.home')} {s.score.home}</span>
        <span className="match-clock">
          {fmtClock(s.gameClock)}
          <small>{t('match.shotClock', { n: Math.max(0, Math.ceil(s.shotClock)) })}</small>
        </span>
        <span className="match-score away">{s.score.away} {t('match.away')}</span>
      </div>
      <p className="match-status" aria-live="polite">{call ? tDyn(`match.${call}`) : tDyn(`match.status.${statusKey(s)}`)}</p>
      <div className="match-layout">
        <div className="match-side left">
          {!ended && <Joystick input={input} />}
        </div>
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
          {intro > 0 && (
            <div className="match-overlay intro" aria-live="assertive">
              <span key={intro} className="countdown">{intro}</span>
              <small>{t('match.getReady')}</small>
            </div>
          )}
          {teaching && s.teach && (
            <div className="match-overlay teach" role="dialog" aria-label={t('match.coach.teachTitle')}>
              <div className="teach-card">
                <b>{t('match.coach.teachTitle')}</b>
                <p>{tDyn(`match.coach.teach.${s.teach.key}`)}</p>
                <div className="btn-row">
                  <button className="btn btn-primary btn-big" onClick={retry}>{t('match.coach.retry')}</button>
                  <button className="btn btn-big" onClick={resume}>{t('match.coach.continue')}</button>
                </div>
              </div>
            </div>
          )}
          {ended && (
            <div className="match-overlay final">
              <span className="final-title">{tDyn(`match.result.${s.winner === 'home' ? 'win' : s.winner === 'away' ? 'loss' : 'draw'}`)}</span>
              <span className="final-score">{s.score.home} – {s.score.away}</span>
            </div>
          )}
          {paused && !ended && <div className="match-overlay">{t('match.paused')}</div>}
        </div>
        <div className="match-side right">
          {!ended && <ActionButtons input={input} onBall={onBall} offense={s.possession === me.team} mode={setup.control} freeThrow={s.phase === 'freethrow' && s.ft?.shooter === me.id} />}
        </div>
      </div>
      <div className="match-toolbar">
        <div className="match-views" role="group" aria-label={t('match.setup.view')}>
          {VIEWS.map((v) => (
            <button key={v} className={`btn btn-small${view === v ? ' btn-primary' : ''}`} aria-pressed={view === v} onClick={() => switchView(v)}>
              {tDyn(`match.view.${v}`)}
            </button>
          ))}
        </div>
        <button className="btn btn-small" aria-pressed={showSound} onClick={() => setShowSound(!showSound)}>{soundPrefs.muted ? t('match.sound.off') : t('match.sound.on')}</button>
        {!ended && <button className="btn btn-small" onClick={() => setPaused(!paused)}>{t(paused ? 'match.resume' : 'match.pause')}</button>}
        {!ended && <button className="btn btn-small" onClick={onRestart}>{t('match.restart')}</button>}
        {!ended && <button className="btn btn-small" onClick={onExit}>{t('match.settings')}</button>}
      </div>
      {showSound && (
        <div className="sound-panel card">
          <label className="field">
            <span>{t('match.sound.volume', { n: Math.round(soundPrefs.volume * 100) })}</span>
            <input type="range" min={0} max={1} step={0.05} value={soundPrefs.volume} onChange={(e) => updateSound({ ...soundPrefs, volume: Number(e.target.value) })} aria-label={t('match.sound.volumeAria')} />
          </label>
          <label className="check-row">
            <input type="checkbox" checked={soundPrefs.muted} onChange={(e) => updateSound({ ...soundPrefs, muted: e.target.checked })} />
            <span>{t('match.sound.mute')}</span>
          </label>
        </div>
      )}
      {ended && <MatchEnd s={s} onRestart={onRestart} onExit={onExit} />}
      <p className="hint match-keys">{t(setup.control === 'easy' ? 'match.keysEasy' : 'match.keys')}</p>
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
            <th>{t('match.stats.ft')}</th>
            <th>{t('match.stats.ast')}</th>
            <th>{t('match.stats.reb')}</th>
            <th>{t('match.stats.stl')}</th>
            <th>{t('match.stats.tov')}</th>
            <th>{t('match.stats.pf')}</th>
          </tr>
        </thead>
        <tbody>
          {s.players.map((p) => {
            const st = s.stats[p.id];
            return (
              <tr key={p.id} className={p.team}>
                <td>{p.human && p.team === 'home' ? t('match.you') : t(p.team === 'home' ? 'match.mate' : 'match.rival')} #{p.number}</td>
                <td>{st.pts}</td>
                <td>{st.fgm}/{st.fga}</td>
                <td>{st.ftm}/{st.fta}</td>
                <td>{st.ast}</td>
                <td>{st.reb}</td>
                <td>{st.stl}</td>
                <td>{st.tov}</td>
                <td>{st.pf}</td>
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
