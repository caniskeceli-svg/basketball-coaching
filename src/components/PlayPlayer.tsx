import { useEffect, useMemo, useState } from 'react';
import { buildTimeline, sampleTimeline } from '../anim/timeline';
import { CourtView } from '../court/CourtView';
import { useRafLoop } from '../lib/useRaf';
import type { Play, PlayerId } from '../plays/schema';
import { highlightFor, useAppState } from '../state/AppState';
import { useEffectivePosition } from '../state/position';
import { PositionSwitcher } from './PositionSwitcher';
import { getLang, lt, t } from '../i18n';
import { Icon } from './Icon';

const READ_DELAY = 2.6; // sn: otomatik oynatmada adımlar arası okuma süresi (1x)

/** Bir oyunu adım adım oynatır. İzle modu ve paylaşılan oyun önizlemesi bunu kullanır. */
/** Boş alan göstergesi: oyunculardan en az 3,2 m uzak noktalar (yarım saha ızgarası). */
function openSpots(players: Record<string, { x: number; y: number } | undefined>, court: 'half' | 'full') {
  const out: { x: number; y: number }[] = [];
  const maxY = court === 'half' ? 12 : 26;
  for (let y = 1.5; y <= maxY; y += 1.5)
    for (let x = 1; x <= 14; x += 1.5) {
      const d = Math.min(99, ...Object.values(players).filter(Boolean).map((p) => Math.hypot(p!.x - x, p!.y - y)));
      if (d >= 3.2) out.push({ x, y });
    }
  return out;
}

const SPEEDS = [0.5, 1, 1.5] as const;

/**
 * stopAt: bu adıma gelince animasyon biter bitmez durur ve onStop çağrılır (derslerde karar noktası).
 */
export function PlayPlayer({ play, stopAt, onStop, autoPlay, compact, highlight, onWatch }: { play: Play; stopAt?: number; onStop?: () => void; autoPlay?: boolean; compact?: boolean; highlight?: PlayerId; onWatch?: () => void }) {
  const { profile } = useAppState();
  const steps = play.steps;
  const last = steps.length - 1;
  const [idx, setIdx] = useState(0);
  const [time, setTime] = useState(Infinity);
  const [frozen, setFrozen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [hold, setHold] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [showSpace, setShowSpace] = useState(false);
  const [myPos, setMyPos] = useEffectivePosition(profile?.position ?? null, play.id);
  // Perspektif: hücum ya da savunma oyuncusunun gözünden (savunmacıları olan oyunlarda).
  const hasDefense = play.steps.some((s) => !!s.players.D1);
  const [side, setSide] = useState<'offense' | 'defense'>(play.team);
  useEffect(() => setSide(play.team), [play]);

  useEffect(() => {
    setIdx(0);
    setTime(Infinity);
    setAuto(!!autoPlay);
    // Yeni oyun gelince baştan; autoPlay yalnızca ilk değeriyle okunur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  const step = steps[Math.min(idx, last)]!;
  const tl = useMemo(() => buildTimeline(idx > 0 ? steps[idx - 1]! : null, step), [steps, idx, step]);
  const animating = time < tl.duration;

  useRafLoop((animating && !frozen) || auto, (dt) => {
    const d = dt * speed;
    if (animating) {
      if (frozen) return;
      setTime((x) => x + d);
      return;
    }
    if (!auto) return;
    if (stopAt !== undefined && idx >= stopAt) {
      setAuto(false);
      onStop?.();
      return;
    }
    const h = hold + d;
    if (h >= READ_DELAY) {
      setHold(0);
      if (idx < last) {
        setIdx(idx + 1);
        setTime(0);
      } else setAuto(false);
    } else setHold(h);
  });

  const goTo = (i: number, animate: boolean) => {
    if (i > idx) onWatch?.();
    setIdx(i);
    setTime(animate ? 0 : Infinity);
    setFrozen(false);
    setHold(0);
  };
  const togglePlay = () => {
    if (auto) {
      setAuto(false);
      setFrozen(true);
      return;
    }
    setFrozen(false);
    setHold(0);
    if (idx >= last && !animating) goTo(0, false);
    setAuto(true);
    onWatch?.();
  };

  const frame = sampleTimeline(tl, Math.min(time, tl.duration));
  const stopped = stopAt !== undefined && idx >= stopAt;
  const say = () => {
    try {
      const u = new SpeechSynthesisUtterance(lt(step.text));
      u.lang = getLang() === 'tr' ? 'tr-TR' : 'en-US';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      /* konuşma desteklenmiyor */
    }
  };
  const view = hasDefense ? side : 'offense';
  const hl = highlight ?? highlightFor({ position: myPos }, view);
  const focus = view === 'offense' ? step.focusNote?.[String(myPos) as '1'] : step.focusNote?.[`D${myPos}` as 'D1'];
  const role = hl ? play.roles?.[hl] : undefined;

  return (
    <div className="player">
      <div className="court-wrap">
        <CourtView
          court={play.court}
          players={frame.players}
          ball={frame.ball}
          arrows={tl.arrows}
          highlightId={hl}
          underlay={showSpace ? <g className="open-space" pointerEvents="none">{openSpots(frame.players, play.court).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={0.75} />)}</g> : undefined}
          ariaLabel={t('watch.courtAria', { step: idx + 1, total: steps.length })}
        />
      </div>
      {!compact && hasDefense && !highlight && (
        <div className="side-switch" role="radiogroup" aria-label={t('watch.side')}>
          <span>{t('watch.side')}</span>
          {(['offense', 'defense'] as const).map((s) => (
            <button key={s} role="radio" aria-checked={view === s} className={view === s ? 'on' : ''} onClick={() => setSide(s)}>
              {s === 'offense' ? t('watch.sideOffense') : t('watch.sideDefense')}
            </button>
          ))}
        </div>
      )}
      {!compact && !highlight && <PositionSwitcher value={myPos} onChange={setMyPos} />}
      <div className="step-dots" role="tablist" aria-label={t('watch.steps')}>
        {steps.map((_, i) => (
          <button key={i} role="tab" aria-selected={i === idx} className={i === idx ? 'on' : i < idx ? 'done' : ''} onClick={() => goTo(i, i > 0)} aria-label={t('watch.stepN', { n: i + 1 })} />
        ))}
      </div>
      <div className="step-text" aria-live="polite">
        <span className="step-num">{t('watch.stepOf', { n: idx + 1, total: steps.length })}</span>
        <p>{lt(step.text)}</p>
        {focus && (
          <p className="focus-note">
            <b>{profile?.name ? profile.name : t('player.you')}:</b> {lt(focus)}
          </p>
        )}
      </div>
      {!compact && play.roles && hl && (
        <details className="role-panel" open>
          <summary>{t('watch.roleTitle')} · {hl.startsWith('D') ? t('watch.sideDefense') : t('watch.sideOffense')} {hl.slice(1)}</summary>
          {role ? (
            <dl>
              <dt>{t('watch.roleTitle')}</dt><dd>{lt(role.task)}</dd>
              {role.follow && <><dt>{t('watch.roleFollow')}</dt><dd>{lt(role.follow)}</dd></>}
              {role.move && <><dt>{t('watch.roleMove')}</dt><dd>{lt(role.move)}</dd></>}
              {role.receive && <><dt>{t('watch.roleReceive')}</dt><dd>{lt(role.receive)}</dd></>}
              {role.decide && <><dt>{t('watch.roleDecide')}</dt><dd>{lt(role.decide)}</dd></>}
            </dl>
          ) : <p className="hint">{t('watch.roleNone', { list: Object.keys(play.roles).map((k) => (k.startsWith('D') ? t('watch.sideDefense') : t('watch.sideOffense')) + ' ' + k.slice(1)).join(', ') })}</p>}
        </details>
      )}
      <div className="controls">
        <button className="ctrl" onClick={() => goTo(Math.max(0, idx - 1), false)} disabled={idx === 0} aria-label={t('watch.prev')}>
          <Icon name="prev" size={28} />
        </button>
        <button className="ctrl ctrl-main" onClick={togglePlay} aria-label={auto ? t('watch.pause') : t('watch.play')}>
          <Icon name={auto ? 'pause' : 'play'} size={34} />
        </button>
        <button className="ctrl" onClick={() => idx < last && !stopped && goTo(idx + 1, true)} disabled={idx >= last || stopped} aria-label={t('watch.next')}>
          <Icon name="next" size={28} />
        </button>
        <button className="ctrl" onClick={() => goTo(idx, idx > 0)} aria-label={t('watch.replay')}>
          <Icon name="replay" size={26} />
        </button>
        <button className="ctrl ctrl-speed" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]!)} aria-label={t('watch.speed')}>
          {speed === 1 ? t('watch.speed1') : speed === 0.5 ? t('watch.speed05') : t('watch.speed15')}
        </button>
      </div>
      {!compact && <div className="controls controls-extra">
        <label className="scrub">
          <span>{t('watch.frame')}</span>
          <input type="range" min={0} max={1} step={0.02} value={animating ? time / tl.duration : 1}
            onChange={(e) => {
              setAuto(false);
              setFrozen(true);
              setTime(Number(e.target.value) * tl.duration);
            }} aria-label={t('watch.frameAria')} />
        </label>
        <button className={`btn btn-small${showSpace ? ' btn-primary' : ''}`} aria-pressed={showSpace} onClick={() => setShowSpace(!showSpace)}>{t('watch.space')}</button>
        {'speechSynthesis' in window && <button className="btn btn-small" onClick={say} aria-label={t('academy.speak')}>🔊</button>}
      </div>}
      {stopped && !animating && onStop && <button className="btn btn-primary btn-big" onClick={onStop}>{t('watch.decide')}</button>}
    </div>
  );
}
