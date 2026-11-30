import { useMemo, useRef, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { useRafLoop } from '../lib/useRaf';
import { makeRng, type Point } from '../lib/geom';
import { ANIM } from '../anim/timeline';
import { t } from '../i18n';
import { pointsForShot, randomShotSpot } from './logic';
import type { GameProps } from './types';

const DURATION = 40;

/** 2 mi 3 mü?: oyuncu buradan atarsa kaç sayı olur? */
export function TwoOrThreeGame({ onFinish }: GameProps) {
  const rng = useMemo(() => makeRng(Date.now() % 1e9), []);
  const [spot, setSpot] = useState<Point>(() => randomShotSpot(rng));
  const [time, setTime] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; until: number } | null>(null);
  const done = useRef(false);

  useRafLoop(!done.current, (dt) => {
    const nt = time + dt;
    if (nt >= DURATION) {
      done.current = true;
      setTime(DURATION);
      onFinish(score);
      return;
    }
    setTime(nt);
  });

  const answer = (n: 2 | 3) => {
    if (done.current || (feedback && time < feedback.until)) return;
    const ok = pointsForShot(spot) === n;
    if (ok) setScore(score + 1);
    setFeedback({ ok, until: time + (ok ? 0.5 : 1.4) });
    setSpot(randomShotSpot(rng));
  };

  const busy = !!feedback && time < feedback.until;
  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.timeLeft', { n: Math.ceil(DURATION - time) })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <div className="court-wrap">
        <CourtView court="half" players={{ O1: spot }} ball={{ x: spot.x + ANIM.ballOffset.x, y: spot.y + ANIM.ballOffset.y }} ariaLabel={t('games.ikiUc.title')} />
      </div>
      <p className={`game-msg${busy ? (feedback!.ok ? ' ok' : ' bad') : ''}`} aria-live="polite">
        {busy ? (feedback!.ok ? t('games.ikiUc.right') : t('games.ikiUc.wrong')) : t('games.ikiUc.question')}
      </p>
      <div className="btn-row big-choices">
        <button className="btn btn-primary btn-big" onClick={() => answer(2)} disabled={busy}>{t('games.ikiUc.two')}</button>
        <button className="btn btn-primary btn-big" onClick={() => answer(3)} disabled={busy}>{t('games.ikiUc.three')}</button>
      </div>
    </div>
  );
}
