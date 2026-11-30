import { useRef, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { useRafLoop } from '../lib/useRaf';
import { dist, type Point } from '../lib/geom';
import { ANIM } from '../anim/timeline';
import type { PlayerId, PlayerPositions } from '../plays/schema';
import { t } from '../i18n';
import { SLALOM_GOAL_Y, SLALOM_HIT, SLALOM_LANES, SLALOM_START, moveToward, slalomDefender } from './logic';
import type { GameProps } from './types';

const DURATION = 45;
const SPEED = 6.5; // m/sn

/** Top Sürme Slalomu: oyuncunu sürükle, savunmacılara değmeden potaya ulaş. */
/** speed: "Şimşek Hız" gücüyle artar. */
export function SlalomGame({ onFinish, speed = SPEED, duration = DURATION }: GameProps & { speed?: number; duration?: number }) {
  const [time, setTime] = useState(0);
  const [me, setMe] = useState<Point>(SLALOM_START);
  const [target, setTarget] = useState<Point>(SLALOM_START);
  const [runs, setRuns] = useState(0);
  const [flash, setFlash] = useState<{ text: string; until: number } | null>(null);
  const done = useRef(false);

  useRafLoop(!done.current, (dt) => {
    const nt = time + dt;
    if (nt >= duration) {
      done.current = true;
      setTime(duration);
      onFinish(runs);
      return;
    }
    setTime(nt);
    const next = moveToward(me, target, speed * dt);
    const hit = SLALOM_LANES.some((_, i) => dist(slalomDefender(i, nt, runs), next) < SLALOM_HIT);
    if (hit) {
      setMe(SLALOM_START);
      setTarget(SLALOM_START);
      setFlash({ text: t('games.slalom.hit'), until: nt + 1.2 });
      return;
    }
    if (next.y <= SLALOM_GOAL_Y) {
      setRuns(runs + 1);
      setMe(SLALOM_START);
      setTarget(SLALOM_START);
      setFlash({ text: t('games.slalom.score'), until: nt + 1.2 });
      return;
    }
    setMe(next);
  });

  const players: PlayerPositions = { O1: me };
  SLALOM_LANES.forEach((_, i) => (players[`D${i + 1}` as PlayerId] = slalomDefender(i, time, runs)));
  const msg = flash && time < flash.until ? flash.text : t('games.slalom.hint');

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.timeLeft', { n: Math.ceil(duration - time) })}</span>
        <b>{t('games.slalom.runs', { n: runs })}</b>
      </div>
      <div className="court-wrap">
        <CourtView
          court="full"
          players={players}
          ball={{ x: me.x + ANIM.ballOffset.x, y: me.y + ANIM.ballOffset.y }}
          highlightId="O1"
          interactiveIds={['O1']}
          onDragMove={(_, p) => setTarget(p)}
          onDragEnd={(_, p) => setTarget(p)}
          onCourtTap={(p) => setTarget(p)}
          ariaLabel={t('games.slalom.title')}
        />
      </div>
      <p className="game-msg" aria-live="polite">{msg}</p>
    </div>
  );
}
