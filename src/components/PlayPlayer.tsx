import { useEffect, useMemo, useState } from 'react';
import { buildTimeline, sampleTimeline } from '../anim/timeline';
import { CourtView } from '../court/CourtView';
import { useRafLoop } from '../lib/useRaf';
import type { Play } from '../plays/schema';
import { highlightFor, useAppState } from '../state/AppState';
import { useEffectivePosition } from '../state/position';
import { PositionSwitcher } from './PositionSwitcher';
import { lt, t } from '../i18n';
import { Icon } from './Icon';

const READ_DELAY = 2.6; // sn: otomatik oynatmada adımlar arası okuma süresi (1x)

/** Bir oyunu adım adım oynatır. İzle modu ve paylaşılan oyun önizlemesi bunu kullanır. */
export function PlayPlayer({ play }: { play: Play }) {
  const { profile } = useAppState();
  const steps = play.steps;
  const last = steps.length - 1;
  const [idx, setIdx] = useState(0);
  const [time, setTime] = useState(Infinity);
  const [frozen, setFrozen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [hold, setHold] = useState(0);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [myPos, setMyPos] = useEffectivePosition(profile?.position ?? null, play.id);

  useEffect(() => {
    setIdx(0);
    setTime(Infinity);
    setAuto(false);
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
  };

  const frame = sampleTimeline(tl, Math.min(time, tl.duration));
  const hl = highlightFor({ position: myPos }, play.team);
  const focus = step.focusNote?.[String(myPos) as '1'];

  return (
    <div className="player">
      <div className="court-wrap">
        <CourtView
          court={play.court}
          players={frame.players}
          ball={frame.ball}
          arrows={tl.arrows}
          highlightId={hl}
          ariaLabel={t('watch.courtAria', { step: idx + 1, total: steps.length })}
        />
      </div>
      <PositionSwitcher value={myPos} onChange={setMyPos} />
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
      <div className="controls">
        <button className="ctrl" onClick={() => goTo(Math.max(0, idx - 1), false)} disabled={idx === 0} aria-label={t('watch.prev')}>
          <Icon name="prev" size={28} />
        </button>
        <button className="ctrl ctrl-main" onClick={togglePlay} aria-label={auto ? t('watch.pause') : t('watch.play')}>
          <Icon name={auto ? 'pause' : 'play'} size={34} />
        </button>
        <button className="ctrl" onClick={() => idx < last && goTo(idx + 1, true)} disabled={idx >= last} aria-label={t('watch.next')}>
          <Icon name="next" size={28} />
        </button>
        <button className="ctrl" onClick={() => goTo(idx, idx > 0)} aria-label={t('watch.replay')}>
          <Icon name="replay" size={26} />
        </button>
        <button className="ctrl ctrl-speed" onClick={() => setSpeed(speed === 1 ? 0.5 : 1)} aria-label={t('watch.speed')}>
          {speed === 1 ? t('watch.speed1') : t('watch.speed05')}
        </button>
      </div>
    </div>
  );
}
