import { useEffect, useMemo, useRef, useState } from 'react';
import { collectFeature } from '../platform/usage';
import { CourtView } from '../court/CourtView';
import { PositionSwitcher } from '../components/PositionSwitcher';
import { placeManToMan } from '../engine/manToMan';
import { LIVE_FLOWS, flowFocus, flowDuration, frameEvent, sampleFlow, scoreTick, spotQuality, type LiveFlow } from '../engine/liveFlows';
import { useRafLoop } from '../lib/useRaf';
import { useSmoothed } from '../lib/useSmoothed';
import type { Point } from '../lib/geom';
import { DEFENSE_IDS, defenseIdOf, type Position, type PlayerId, type PlayerPositions } from '../plays/schema';
import { useAppState } from '../state/AppState';
import { flowBestKey } from '../state/store';
import { href } from '../lib/router';
import { t, tDyn } from '../i18n';
import { setGameActivity } from '../gamecenter/activity';
import { categoriesOf } from '../gamecenter/catalog';
import type { ApplyResult } from '../gamecenter/progress';
import type { Difficulty } from '../gamecenter/types';

const newSession = () => (globalThis.crypto?.randomUUID?.() ?? 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
/** Sen Savun seviyesi: ipucu kullanıldıysa kolay, yavaş hızda kaldıysa orta, normal hız ve ipucusuz zor. */
export const defendLevel = (usedHint: boolean, usedSlow: boolean): Difficulty => (usedHint ? 1 : usedSlow ? 2 : 3);
export const defendStars = (pct: number) => (pct >= 85 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0);
import { roleLong, roleShort } from './Scenario';

export type LiveMode = 'izle' | 'savun';

const n = (id: string) => id.slice(1);

function eventText(flow: LiveFlow, frame: number): string {
  const e = frameEvent(flow, frame);
  if (e.kind === 'start') return t('live.ev.start', { n: n(flow.frames[0]!.ball) });
  if (e.kind === 'pass') return t('live.ev.pass', { from: n(e.from), to: n(e.to) });
  if (e.kind === 'drive') return t('live.ev.drive', { n: n(e.who) });
  return t('live.ev.move', { n: e.who.map(n).join(t('live.and')) });
}

/** Canlı izle listesi (Top kimde? ana sayfasında gösterilir). */
export function LiveList() {
  const { data, profile } = useAppState();
  const best = profile ? data.games[profile.id]?.['canli-savun']?.best : undefined;
  const flowBest = (id: string) => (profile ? data.progress[profile.id]?.[flowBestKey(id)] : undefined);
  return (
    <section>
      <h2 className="cat-title">{t('live.title')}</h2>
      <p className="hint">{t('live.lead')}</p>
      {best !== undefined && <p className="badge">{t('live.best', { n: best })}</p>}
      <div className="play-list">
        {LIVE_FLOWS.map((f) => (
          <div key={f.id} className="play-card live-card">
            <div className="play-card-main">
              <b>{tDyn(`live.flows.${f.key}.title`)}</b>
              <span>{tDyn(`live.flows.${f.key}.desc`)}</span>
              {flowBest(f.id) !== undefined && <em className="badge live-flow-best">{t('live.flowBest', { n: flowBest(f.id)! })}</em>}
            </div>
            <div className="live-btns">
              <a className="btn btn-small" href={href('senaryo', 'canli', f.id)}>{t('live.watch')}</a>
              <a className="btn btn-small btn-primary" href={href('senaryo', 'savun', f.id)}>{flowBest(f.id) !== undefined ? t('live.replay') : t('live.defend')}</a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LiveRun({ flowId, mode }: { flowId: string; mode: LiveMode }) {
  const flow = LIVE_FLOWS.find((f) => f.id === flowId) ?? LIVE_FLOWS[0]!;
  const { profile, recordGameSession, recordFlowBest } = useAppState();
  // Sabit pozisyon seçiliyse o; "Her pozisyon"da bu akışta savunmacısı en çok yer değiştiren pozisyon.
  const focus = useMemo(() => flowFocus(flow), [flow]);
  const [myPos, setMyPos] = useState<Position>(profile?.position ?? focus);
  const me = defenseIdOf(myPos);
  const total = flowDuration(flow);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1>(mode === 'savun' ? 0.5 : 1);
  const [hint, setHint] = useState(false);
  const [myDef, setMyDef] = useState<Point | null>(null);
  const [result, setResult] = useState<number | null>(null);
  const acc = useRef({ counted: 0, good: 0, active: 0, hint: false, slow: false });
  const [applied, setApplied] = useState<ApplyResult | null>(null);
  const [level, setLevel] = useState<Difficulty>(3);
  const defending = mode === 'savun' && started && result === null;
  useEffect(() => {
    if (!defending) return;
    setGameActivity(playing ? 'running' : 'paused');
    return () => setGameActivity('none');
  }, [defending, playing]);

  const s = sampleFlow(flow, Math.min(time, total));
  const placement = useMemo(() => placeManToMan({ offense: s.offense, ball: s.holder }), [s.offense, s.holder]);
  const targets: Partial<Record<PlayerId, Point>> = {};
  for (const id of DEFENSE_IDS) targets[id] = placement[id].pos;
  const smoothed = useSmoothed<PlayerId>(targets, 5);
  const mine = mode === 'savun' ? myDef ?? placement[me].pos : smoothed[me] ?? placement[me].pos;

  useRafLoop(playing, (dt) => {
    const nt = time + dt * speed;
    if (mode === 'savun') {
      const tick = scoreTick(mine, placement[me].pos, nt, s.lastBallChange);
      acc.current.counted += tick.counted * dt;
      acc.current.good += tick.good * dt;
      acc.current.active += dt;
      if (speed < 1) acc.current.slow = true;
      if (hint) acc.current.hint = true;
    }
    if (nt >= total) {
      setTime(total);
      setPlaying(false);
      if (mode === 'savun') {
        const pct = acc.current.counted > 0 ? Math.round((acc.current.good / acc.current.counted) * 100) : 0;
        setResult(pct);
        const lv = defendLevel(acc.current.hint, acc.current.slow);
        collectFeature('game:canli-savun:finish');
        setLevel(lv);
        setApplied(recordGameSession('canli-savun', {
          id: newSession(),
          outcome: { score: pct, rating: pct / 100, won: pct >= 70 },
          difficulty: lv,
          activeSeconds: acc.current.active,
          at: Date.now(),
          categories: categoriesOf('canli-savun'),
        }, categoriesOf, 'canli-savun'));
        recordFlowBest(flow.id, pct);
      } else setResult(100);
    } else setTime(nt);
  });

  const restart = () => {
    if (mode === 'savun') collectFeature('game:canli-savun:start');
    setTime(0);
    setResult(null);
    // "Sen savun"da savunmacın sadece sen sürüklersen hareket eder: başlangıç yerinde durur.
    const s0 = sampleFlow(flow, 0);
    setMyDef(mode === 'savun' ? placeManToMan({ offense: s0.offense, ball: s0.holder })[me].pos : null);
    acc.current = { counted: 0, good: 0, active: 0, hint: false, slow: false };
    setApplied(null);
    setStarted(true);
    setPlaying(true);
  };

  const players: PlayerPositions = { ...s.offense };
  for (const id of DEFENSE_IDS) players[id] = id === me ? mine : smoothed[id] ?? placement[id].pos;
  const labels: Partial<Record<PlayerId, string>> = { [me]: roleShort(placement[me].role) };
  if (!playing && started) for (const id of DEFENSE_IDS) labels[id] = roleShort(placement[id].role);
  const quality = mode === 'savun' ? spotQuality(mine, placement[me].pos) : null;
  const ringColor = quality === 'good' ? '#16a34a' : quality === 'ok' ? '#f59e0b' : '#dc2626';
  const move = (_: PlayerId, p: Point) => setMyDef(p);

  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={href('senaryo')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{tDyn(`live.flows.${flow.key}.title`)}</h1>
      </div>
      <div className="player">
        <div className="step-text">
          <span className="step-num">{t(mode === 'savun' ? 'live.defend' : 'live.watch')}</span>
          {!started ? (
            <p>{t(mode === 'savun' ? 'live.defendIntro' : 'live.watchIntro', { n: myPos })}</p>
          ) : (
            <>
              <p>{eventText(flow, s.frame)}</p>
              <p className="focus-note"><b>{t('scenario.youNumber', { n: myPos })}</b> {roleLong(placement[me].role)}</p>
            </>
          )}
        </div>
        <div className="court-wrap">
          <CourtView
            court="half"
            players={players}
            ball={s.ball}
            highlightId={me}
            labels={labels}
            interactiveIds={mode === 'savun' && playing ? [me] : []}
            onDragMove={move}
            onDragEnd={move}
            underlay={
              <g pointerEvents="none">
                {quality && started && <circle cx={mine.x} cy={mine.y} r={1.0} fill="none" stroke={ringColor} strokeWidth={0.16} />}
                {mode === 'savun' && hint ? (
                  <circle cx={placement[me].pos.x} cy={placement[me].pos.y} r={0.7} fill="#16a34a" opacity={0.3} />
                ) : null}
              </g>
            }
            ariaLabel={t('live.courtAria')}
          />
        </div>
        {!started && <PositionSwitcher value={myPos} onChange={setMyPos} />}
        <div className="live-progress"><i style={{ width: `${(Math.min(time, total) / total) * 100}%` }} /></div>
        {result === null ? (
          <div className="controls">
            {!started ? (
              <button className="btn btn-primary btn-big" onClick={restart}>{t('games.start')}</button>
            ) : (
              <button className="ctrl ctrl-main" onClick={() => setPlaying(!playing)} aria-label={playing ? t('watch.pause') : t('watch.play')}>
                <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={playing ? 'M7 5 H10 V19 H7 Z M14 5 H17 V19 H14 Z' : 'M8 5 L19 12 L8 19 Z'} fill="currentColor" />
                </svg>
              </button>
            )}
            <button className="ctrl ctrl-speed" onClick={() => setSpeed(speed === 1 ? 0.5 : 1)} aria-label={t('watch.speed')}>
              {speed === 1 ? t('watch.speed1') : t('watch.speed05')}
            </button>
            {mode === 'savun' && (
              <button className={`btn btn-small${hint ? ' btn-primary' : ''}`} onClick={() => setHint(!hint)} aria-pressed={hint}>
                {t('live.hint')}
              </button>
            )}
          </div>
        ) : (
          <div className="feedback ok" role="status">
            <b>{mode === 'savun' ? t('live.score', { n: result }) : t('live.done')}</b>
            {mode === 'savun' && (
              <>
                <p className="live-stars" aria-label={t('live.stars', { n: defendStars(result) })}>{'★'.repeat(defendStars(result))}{'☆'.repeat(3 - defendStars(result))}</p>
                <p>{result >= 80 ? t('live.great') : result >= 50 ? t('live.good') : t('live.tryAgain')}</p>
                <p className="hint">{t('live.level', { level: tDyn(`gc.diff.${level}`) })}{level < 3 ? ' ' + t('live.levelUp') : ''}</p>
                {applied?.record && <p className="gc-record">🏆 {t('gc.newRecord')}</p>}
                {applied && applied.xp > 0 && <p>{t('gc.xp', { n: applied.xp })}</p>}
              </>
            )}
            <div className="btn-row">
              <button className="btn btn-primary" onClick={restart}>{t('live.replay')}</button>
              {mode === 'izle' && <a className="btn" href={href('senaryo', 'savun', flow.id)}>{t('live.defendNow')}</a>}
              <a className="btn" href={href('senaryo')}>{t('scenario.backToList')}</a>
            </div>
          </div>
        )}
        {defending && (
          <p className="hint center">
            {acc.current.counted > 0 && <b className="live-now">{t('live.now', { n: Math.round((acc.current.good / acc.current.counted) * 100) })} </b>}
            {t('live.defendHow')}
          </p>
        )}
        <ul className="legend-mini" aria-hidden={mode !== 'savun'}>
          {mode === 'savun' && (
            <>
              <li><i style={{ borderColor: '#16a34a' }} />{t('live.ringGood')}</li>
              <li><i style={{ borderColor: '#f59e0b' }} />{t('live.ringOk')}</li>
              <li><i style={{ borderColor: '#dc2626' }} />{t('live.ringBad')}</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
}
