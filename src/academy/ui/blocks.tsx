import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from 'react';
import { CourtView } from '../../court/CourtView';
import { ANIM } from '../../anim/timeline';
import { PlayPlayer } from '../../components/PlayPlayer';
import { PlaceQuestion } from '../../components/PlaceQuestion';
import { CourtPositionControls } from '../../components/CourtPositionControls';
import { Loading } from '../../components/Loading';
import { GUIDED } from '../../engine/scenarioTasks';
import { findBuiltin } from '../../plays';
import { dist, distToSegment, makeRng, type Point } from '../../lib/geom';
import { href } from '../../lib/router';
import { getLang, lt, t, tDyn } from '../../i18n';
import { isOffense, type OffenseId, type PlayerId, type PlayerPositions } from '../../plays/schema';
import { findScenario } from '../../match/scenario/scenarios';
import { inZone, zoneSample } from '../zones';
import { placeQuestion, sceneFrame } from '../scene';
import type { Block, Option, Scene, Tx } from '../types';
import { choiceOrder, initialSequence, matchesChoices } from '../choices';
import { simulate, type Action } from '../branch';
import type { Play } from '../../plays/schema';
import { GAMES } from '../../games/registry';
import type { Answer } from '../../stats/answers';

const GuidedRun = lazy(() => import('../../screens/Scenario').then((m) => ({ default: m.GuidedRun })));
const ScenarioRun = lazy(() => import('./ScenarioRun').then((m) => ({ default: m.ScenarioRun })));

/** Bir sorunun sonucu: ilk denemede doğru mu, ipucu kullanıldı mı, sonradan doğru bulundu mu. */
export type Outcome = { ok: boolean; hint?: boolean; retryOk?: boolean; m?: number; evidence?: Answer['e'] };
export type BlockProps = { onAnswer: (o: Outcome) => void; onNext: () => void };

/** Sesli anlatım: tarayıcının konuşma sentezi (çevrimdışı da çalışabilir; yoksa düğme gizlenir). */
export function Speak({ text }: { text: Tx }) {
  const ok = typeof window !== 'undefined' && 'speechSynthesis' in window;
  if (!ok) return null;
  const say = () => {
    try {
      const u = new SpeechSynthesisUtterance(lt(text));
      u.lang = getLang() === 'tr' ? 'tr-TR' : 'en-US';
      u.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      /* konuşma desteklenmiyor */
    }
  };
  return (
    <button type="button" className="btn btn-small speak-btn" onClick={say} aria-label={t('academy.speak')}>
      🔊 {t('academy.listen')}
    </button>
  );
}

function withBall(players: PlayerPositions, ball: Point | null, holder: PlayerId | null): Point | null {
  if (holder && players[holder]) return { x: players[holder]!.x + ANIM.ballOffset.x, y: players[holder]!.y + ANIM.ballOffset.y };
  return ball;
}

function SceneCourt({ scene, you, children, ...rest }: { scene: Scene; you?: PlayerId; children?: ReactNode } & Partial<React.ComponentProps<typeof CourtView>>) {
  const f = sceneFrame(scene);
  if (!f) return null;
  const players = rest.players ?? f.players;
  return (
    <div className="court-wrap lesson-court">
      <CourtView court={f.court} players={players} ball={withBall(players, f.ball, f.holder)} highlightId={you ?? null} ariaLabel={t('learn.decisionAria')} {...rest} />
      {children}
    </div>
  );
}

function Feedback({ ok, why, onNext, extra }: { ok: boolean; why: Tx; onNext: () => void; extra?: ReactNode }) {
  return (
    <div className={`feedback ${ok ? 'ok' : 'bad'}`} role="status">
      <b>{ok ? t('quiz.correct') : t('learn.gotIt')}</b>
      <p>{lt(why)}</p>
      {extra}
      <button className="btn btn-primary btn-big" autoFocus onClick={onNext}>{t('learn.continue')}</button>
    </div>
  );
}

// ——— LEARN ——————————————————————————————————————————————

export function LearnBlock({ b, onNext }: { b: Extract<Block, { t: 'learn' }> } & BlockProps) {
  return (
    <div className="why-card learn-card">
      {b.scene && <SceneCourt scene={b.scene} you={b.you} />}
      <p>{lt(b.text)}</p>
      <div className="btn-row">
        <Speak text={b.text} />
        <button className="btn btn-primary btn-big" onClick={onNext}>{t('learn.continue')}</button>
      </div>
    </div>
  );
}

// ——— Seçenekler (tek ya da çok doğru) —————————————————————————

/** Bir kararın sahadaki sonucu: hesaplanan dal animasyonu (branch.ts). */
export function BranchView({ scene, act, you }: { scene: Scene; act: Action[]; you?: PlayerId }) {
  const f = sceneFrame(scene);
  const res = useMemo(() => (f ? simulate(f, act) : null), [f, act]);
  if (!f || !res) return null;
  const play = {
    id: 'dal', title: '', summary: '', category: 'temel', court: f.court, team: you?.startsWith('D') ? 'defense' : 'offense', difficulty: 1,
    steps: [
      { players: f.players, ball: f.holder ?? f.ball, arrows: [], text: t('academy.branch.start') },
      ...res.steps.map((st) => ({ players: st.players, ball: st.ball, arrows: st.arrows, text: tDyn(`academy.branch.${st.outcome}`) })),
    ],
  } as unknown as Play;
  return (
    <div className={`branch branch-${res.verdict}`} role="status">
      <span className="step-num">{t('academy.branch.title')}</span>
      <PlayPlayer play={play} autoPlay compact highlight={you} />
    </div>
  );
}

function Options({ q, options, multi, onAnswer, onNext, hint, scene, you, seed }: { q: Tx; options: Option[]; multi?: boolean; hint?: Tx; scene?: Scene; you?: PlayerId; seed: number } & BlockProps) {
  const [choices] = useState(() => choiceOrder(options, seed));
  const [picked, setPicked] = useState<string[]>([]);
  // Gösterilen dal: son seçilen (ya da keşif modunda dokunulan) seçeneğin sonucu.
  const [shown, setShown] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [lastWrong, setLastWrong] = useState<string[]>([]);
  const correct = choices.filter((o) => o.ok);
  const correctIds = correct.map((o) => o.id);
  const shownChoice = choices.find((o) => o.id === shown);
  const check = (sel: string[]) => {
    const ok = matchesChoices(sel, correctIds);
    if (tries === 0) onAnswer({ ok, hint: showHint });
    else if (ok) onAnswer({ ok: true, retryOk: true });
    setTries(tries + 1);
    if (ok) setDone(true);
    else setLastWrong(sel.filter((id) => !correctIds.includes(id)).concat(correctIds.filter((id) => !sel.includes(id) && multi)));
  };
  return (
    <div className="player decision">
      {scene && <SceneCourt scene={scene} you={you} />}
      <div className="step-text">
        <span className="step-num">{multi ? t('academy.pickAll') : t('learn.whatWouldYouDo')}</span>
        <p><b>{lt(q)}</b></p>
        <Speak text={q} />
      </div>
      <div className="choice-list">
        {choices.map((o) => {
          const sel = picked.includes(o.id);
          const cls = done ? (o.ok ? ' right' : sel ? ' wrong' : '') : sel ? ' selected' : '';
          return (
            <button key={o.id} className={`btn btn-big choice${cls}${done && o.act ? ' explore' : ''}`} disabled={done && !(o.act && scene)} aria-pressed={sel}
              onClick={() => {
                if (o.act && scene) setShown(o.id);
                if (done) return; // keşif: sonucu gör, puanı değiştirme
                if (multi) setPicked(sel ? picked.filter((x) => x !== o.id) : [...picked, o.id]);
                else {
                  setPicked([o.id]);
                  check([o.id]);
                }
              }}>
              {lt(o.text)}
            </button>
          );
        })}
      </div>
      {scene && shownChoice?.act && (
        <>
          <BranchView key={shownChoice.id} scene={scene} act={shownChoice.act} you={you} />
          <div className="btn-row">
            <button className="btn btn-small" onClick={() => setShown(null)}>{t('academy.branch.reset')}</button>
            {done && <span className="hint">{t('academy.branch.explore')}</span>}
          </div>
        </>
      )}
      {multi && !done && <button className="btn btn-primary btn-big" disabled={!picked.length} onClick={() => check(picked)}>{t('academy.check')}</button>}
      {!done && hint && !showHint && tries === 0 && <button className="btn btn-small" onClick={() => setShowHint(true)}>{t('academy.hint')}</button>}
      {!done && showHint && hint && <p className="hint">{lt(hint)}</p>}
      {!done && lastWrong.length > 0 && (
        <div className="feedback bad" role="status">
          <b>{t('learn.thinkAgain')}</b>
          {lastWrong.slice(0, 2).map((id) => <p key={id}>{lt(choices.find((o) => o.id === id)!.why)}</p>)}
        </div>
      )}
      {done && (
        <Feedback ok={tries === 1} why={correct[0]!.why} onNext={onNext}
          extra={multi && correct.length > 1 ? correct.slice(1).map((o) => <p key={o.id}>{lt(o.why)}</p>) : null} />
      )}
    </div>
  );
}

/** Çoklu perspektif: aynı sahne, sırayla farklı oyuncular. Hepsi ilk denemede doğruysa doğru sayılır. */
export function PerspBlock({ b, seed, onAnswer, onNext }: { b: Extract<Block, { t: 'persp' }>; seed: number } & BlockProps) {
  const [k, setK] = useState(0);
  const [evidence, setEvidence] = useState<NonNullable<Answer['e']>>([]);
  const a = b.asks[k]!;
  return (
    <div className="persp">
      <p className="persp-head"><span className="step-num">{t('academy.perspN', { n: k + 1, total: b.asks.length })}</span> <b>{t('academy.perspYou', { n: a.you.slice(1), side: t(a.you.startsWith('D') ? 'academy.perspDef' : 'academy.perspOff') })}</b></p>
      <Options key={k} q={a.q} options={a.options} scene={b.scene} you={a.you} seed={seed + k}
        onAnswer={(o) => {
          if (o.retryOk) return;
          const next = [...evidence, { kind: 'perspective' as const, key: `${a.you}-${k}`, ok: o.ok ? 1 as const : 0 as const }];
          setEvidence(next);
          if (k === b.asks.length - 1) onAnswer({ ok: next.every((p) => p.ok === 1), evidence: next });
        }}
        onNext={() => (k + 1 < b.asks.length ? setK(k + 1) : onNext())} />
    </div>
  );
}

export const ChoiceBlock = ({ b, ...p }: { b: Extract<Block, { t: 'choice' }>; seed: number } & BlockProps) => <Options q={b.q} options={b.options} multi={b.multi} hint={b.hint} scene={b.scene} you={b.you} {...p} />;

// ——— WATCH (karar noktalı) ——————————————————————————————————

export function WatchBlock({ b, seed, onAnswer, onNext }: { b: Extract<Block, { t: 'watch' }>; seed: number } & BlockProps) {
  const play = findBuiltin(b.play)!;
  const [paused, setPaused] = useState(false);
  const [answered, setAnswered] = useState(!b.pause);
  return (
    <div className="watch-block">
      {b.note && <p className="lead">{lt(b.note)}</p>}
      {!paused || answered ? (
        <PlayPlayer play={play} stopAt={b.pause && !answered ? b.pause.step : undefined} onStop={() => setPaused(true)} />
      ) : (
        <Options q={b.pause!.q} options={b.pause!.options} scene={{ play: b.play, step: b.pause!.step }} you={b.you} seed={seed} onAnswer={onAnswer} onNext={() => setAnswered(true)} />
      )}
      {answered && <button className="btn btn-primary btn-big lesson-next" onClick={onNext}>{t('learn.continue')}</button>}
      {b.pause && !answered && !paused && <p className="hint">{t('academy.watchPause')}</p>}
    </div>
  );
}

// ——— ORDER ——————————————————————————————————————————————

export function OrderBlock({ b, seed, onAnswer, onNext }: { b: Extract<Block, { t: 'order' }>; seed: number } & BlockProps) {
  const [order, setOrder] = useState(() => initialSequence(b.items.length, seed));
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const o = [...order];
    [o[i], o[j]] = [o[j]!, o[i]!];
    setOrder(o);
  };
  const check = () => {
    const ok = order.every((v, i) => v === i);
    if (tries === 0) onAnswer({ ok });
    else if (ok) onAnswer({ ok: true, retryOk: true });
    setTries(tries + 1);
    if (ok) setDone(true);
  };
  return (
    <div className="player">
      <div className="step-text"><p><b>{lt(b.q)}</b></p><span className="hint">{t('academy.orderHint')}</span></div>
      <ol className="order-list">
        {order.map((v, i) => (
          <li key={v} className={done ? 'right' : tries > 0 && v !== i ? 'wrong' : ''}>
            <span className="order-num">{i + 1}</span>
            <span className="order-text">{lt(b.items[v]!)}</span>
            {!done && (
              <span className="order-btns">
                <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('academy.up')}>▲</button>
                <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={t('academy.down')}>▼</button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {!done && <button className="btn btn-primary btn-big" onClick={check}>{t('academy.check')}</button>}
      {!done && tries > 0 && <p className="game-msg bad">{t('academy.orderWrong')}</p>}
      {done && <Feedback ok={tries === 1} why={b.why} onNext={onNext} />}
    </div>
  );
}

// ——— ZONE ——————————————————————————————————————————————

export function ZoneBlock({ b, onAnswer, onNext }: { b: Extract<Block, { t: 'zone' }> } & BlockProps) {
  const [cursor, setCursor] = useState<Point | null>(null);
  const [tap, setTap] = useState<Point | null>(null);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const f = b.scene ? sceneFrame(b.scene) : null;
  const ballX = f?.ball?.x ?? 7.5;
  const court = b.court ?? f?.court ?? 'half';
  const current = cursor ?? { x: 7.5, y: court === 'full' ? 14 : 7 };
  const onTap = (p: Point) => {
    if (done) return;
    setTap(p);
    const ok = inZone(b.zone, p, ballX);
    if (tries === 0) onAnswer({ ok });
    else if (ok) onAnswer({ ok: true, retryOk: true });
    setTries(tries + 1);
    if (ok) setDone(true);
  };
  const sample = zoneSample(b.zone, ballX);
  const overlay = (
    <g pointerEvents="none">
      {tap && <circle cx={tap.x} cy={tap.y} r={0.45} className={done ? 'tap-ok' : 'tap-bad'} />}
      {!done && cursor && <circle cx={cursor.x} cy={cursor.y} r={0.34} className="court-cursor" />}
      {!done && tries >= 2 && <circle cx={sample.x} cy={sample.y} r={0.7} className="tap-hint" />}
    </g>
  );
  return (
    <div className="player">
      <div className="step-text"><p><b>{lt(b.q)}</b></p></div>
      <div className="court-wrap lesson-court">
        <CourtView court={court} players={f?.players ?? {}} ball={f ? withBall(f.players, f.ball, f.holder) : null} onCourtTap={onTap} overlay={overlay} ariaLabel={lt(b.q)} />
      </div>
      {!done && <div className="court-answer-tools">
        <CourtPositionControls court={court} current={current} onMove={setCursor} />
        <button type="button" className="btn" disabled={!cursor} onClick={() => onTap(current)}>{t('quiz.check')}</button>
      </div>}
      {!done && tries > 0 && <p className="game-msg bad">{t('academy.zoneWrong')}</p>}
      {done && <Feedback ok={tries === 1} why={b.why} onNext={onNext} />}
    </div>
  );
}

// ——— PASS ——————————————————————————————————————————————

export function PassBlock({ b, onAnswer, onNext }: { b: Extract<Block, { t: 'pass' }> } & BlockProps) {
  const f = sceneFrame(b.scene)!;
  const [tries, setTries] = useState(0);
  const [picked, setPicked] = useState<PlayerId | null>(null);
  const [done, setDone] = useState(false);
  const mates = (Object.keys(f.players) as PlayerId[]).filter((id) => isOffense(id) && id !== b.you);
  const tapPlayer = (id: PlayerId) => {
    if (done || !mates.includes(id)) return;
    const ok = b.open.includes(id);
    setPicked(id);
    if (tries === 0) onAnswer({ ok });
    else if (ok) onAnswer({ ok: true, retryOk: true });
    setTries(tries + 1);
    if (ok) setDone(true);
  };
  const from = f.players[b.you]!;
  const to = picked ? f.players[picked] : null;
  const overlay = to ? <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className={done ? 'pass-ok' : 'pass-bad'} pointerEvents="none" /> : null;
  return (
    <div className="player">
      <div className="step-text"><p><b>{lt(b.q)}</b></p><span className="hint">{t('academy.passHint')}</span></div>
      <div className="court-wrap lesson-court">
        <CourtView court={f.court} players={f.players} ball={withBall(f.players, f.ball, f.holder)} highlightId={b.you} interactiveIds={mates} onPlayerTap={tapPlayer} overlay={overlay} youLabel={false} ariaLabel={lt(b.q)} />
      </div>
      {!done && <div className="court-answer-tools" role="group" aria-label={t('academy.passHint')}>
        {mates.map((id) => <button type="button" key={id} className="btn" onClick={() => tapPlayer(id)}>{t('court.playerNumber', { n: id.slice(1) })}</button>)}
      </div>}
      {picked && <BranchView key={picked + tries} scene={b.scene} act={[{ do: 'pass', from: b.you as OffenseId, to: picked as OffenseId }]} you={b.you} />}
      {!done && picked && <p className="game-msg bad">{b.wrong?.[picked] ? lt(b.wrong[picked]!) : t('academy.passWrong')}</p>}
      {done && <Feedback ok={tries === 1} why={b.why} onNext={onNext} />}
    </div>
  );
}

// ——— PLACE ——————————————————————————————————————————————

export function PlaceBlock({ b, onAnswer, onNext, seed }: { b: Extract<Block, { t: 'place' }>; seed: number } & BlockProps) {
  const q = useMemo(() => placeQuestion(b.from, makeRng(seed)), [b, seed]);
  if (!q) return <button className="btn btn-primary btn-big" onClick={onNext}>{t('learn.continue')}</button>;
  return <PlaceQuestion q={q} nextLabel={t('learn.continue')} onAnswer={(ok, m) => onAnswer({ ok, m })} onNext={onNext} />;
}

// ——— DRAW ——————————————————————————————————————————————

export function DrawBlock({ b, onAnswer, onNext }: { b: Extract<Block, { t: 'draw' }> } & BlockProps) {
  const f = sceneFrame(b.scene)!;
  const start = f.players[b.you]!;
  const [path, setPath] = useState<Point[]>([start]);
  const pathRef = useRef<Point[]>([start]);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [why, setWhy] = useState<'far' | 'through' | null>(null);
  const cur = path[path.length - 1]!;
  const players = { ...f.players, [b.you]: cur };
  const setRoute = (points: Point[]) => {
    pathRef.current = points;
    setPath(points);
  };
  const addPoint = (point: Point) => {
    const points = pathRef.current;
    if (dist(points[points.length - 1]!, point) > 0.25) setRoute([...points, point]);
  };
  const finish = (route: Point[]) => {
    const end = route[route.length - 1]!;
    const avoid = b.avoid ? f.players[b.avoid] : null;
    const through = !!avoid && route.some((p, i) => i > 0 && distToSegment(avoid, route[i - 1]!, p) < 0.7);
    const ok = dist(end, b.to) <= (b.radius ?? 1.5) && !through;
    if (tries === 0) onAnswer({ ok });
    else if (ok) onAnswer({ ok: true, retryOk: true });
    setTries(tries + 1);
    if (ok) { setRoute(route); setDone(true); }
    else {
      setWhy(through ? 'through' : 'far');
      setRoute([start]);
    }
  };
  const overlay = (
    <g pointerEvents="none">
      <polyline points={path.map((p) => `${p.x},${p.y}`).join(' ')} className="draw-path" />
      {(done || tries >= 2) && <circle cx={b.to.x} cy={b.to.y} r={b.radius ?? 1.5} className="tap-hint" />}
    </g>
  );
  return (
    <div className="player">
      <div className="step-text"><p><b>{lt(b.q)}</b></p><span className="hint">{t('academy.drawHint')}</span></div>
      <div className="court-wrap lesson-court">
        <CourtView court={f.court} players={players} ball={withBall(players, f.ball, f.holder)} highlightId={b.you} interactiveIds={done ? [] : [b.you]}
          onDragStart={() => setRoute([start])}
          onDragMove={(_, point) => addPoint(point)}
          onDragEnd={(_, point) => finish([...pathRef.current, point])}
          onCourtTap={done ? undefined : addPoint} overlay={overlay} ariaLabel={lt(b.q)} />
      </div>
      {!done && <div className="court-answer-tools">
        <CourtPositionControls court={f.court} current={cur} onMove={addPoint} />
        <button type="button" className="btn" disabled={path.length < 2} onClick={() => finish(path)}>{t('quiz.check')}</button>
        <button type="button" className="btn" disabled={path.length < 2} onClick={() => setRoute([start])}>{t('court.clearRoute')}</button>
      </div>}
      {!done && why && <p className="game-msg bad">{t(why === 'through' ? 'academy.drawThrough' : 'academy.drawFar')}</p>}
      {done && <Feedback ok={tries === 1} why={b.why} onNext={onNext} />}
    </div>
  );
}

// ——— PRACTICE: rehberli görev, senaryo, saha antrenmanı, mini oyun —————————————

export function GuidedBlock({ b, onNext }: { b: Extract<Block, { t: 'guided' }> } & BlockProps) {
  const g = GUIDED.find((x) => x.id === b.id)!;
  return <Suspense fallback={<Loading />}><GuidedRun sc={g} embedded onDone={onNext} /></Suspense>;
}

export function ScenarioBlock({ b, onAnswer, onNext }: { b: Extract<Block, { t: 'scenario' }> } & BlockProps) {
  const sc = findScenario(b.id)!;
  return <Suspense fallback={<Loading />}><ScenarioRun sc={sc} embedded onAttempt={(result, role, hint, retry) => {
    const ok = result.kind !== 'fail';
    if (!retry || ok) onAnswer({ ok, hint, retryOk: retry && ok, evidence: [{ kind: 'scenario', key: role, ok: result.kind === 'success' ? 1 : 0 }] });
  }} onDone={onNext} /></Suspense>;
}

export function DrillBlock({ b, onNext }: { b: Extract<Block, { t: 'drill' }> } & BlockProps) {
  const [checked, setChecked] = useState<number[]>([]);
  return (
    <div className="card drill-card">
      <span className="step-num">{t('academy.drill')}</span>
      <h2>{lt(b.title)}</h2>
      <ol className="drill-steps">
        {b.steps.map((s, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={checked.includes(i)} onChange={() => setChecked(checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i])} />
              <span>{lt(s)}</span>
            </label>
          </li>
        ))}
      </ol>
      <p><b>{t('academy.reps')}</b> {lt(b.reps)}</p>
      {b.safety && <p className="hint">⚠️ {lt(b.safety)}</p>}
      <p className="hint">{t('academy.drillNote')}</p>
      <div className="btn-row">
        <Speak text={{ tr: b.steps.map((s) => s.tr).join(' '), en: b.steps.map((s) => s.en).join(' ') }} />
        <button className="btn btn-primary btn-big" onClick={onNext}>{checked.length === b.steps.length ? t('academy.drillDone') : t('academy.drillLater')}</button>
      </div>
    </div>
  );
}

export function GameBlock({ b, onNext }: { b: Extract<Block, { t: 'game' }> } & BlockProps) {
  return (
    <div className="card drill-card">
      <span className="step-num">{t('academy.gameTask')}</span>
      <h2>{tDyn(`games.${gameKey(b.id)}.title`)}</h2>
      <p>{lt(b.task)}</p>
      <p className="hint">{t('academy.gameNote')}</p>
      <div className="btn-row">
        <a className="btn btn-big" href={href('oyunlar', b.id)} target="_blank" rel="noopener">{t('academy.playGame')}</a>
        <button className="btn btn-primary btn-big" onClick={onNext}>{t('learn.continue')}</button>
      </div>
    </div>
  );
}

/** Oyun kimliği → tr.json'daki games.<anahtar> (oyun kayıt defterinden). */
const gameKey = (id: string) => GAMES.find((g) => g.id === id)?.key ?? id;
