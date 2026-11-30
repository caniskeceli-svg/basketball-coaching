import { useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { t } from '../i18n';
import { DragShootCourt } from './DragShootCourt';
import { THREE_POINT_LEVEL } from './hoopPhysics';
import type { GameProps } from './types';

export const RACKS = 3;
export const BALLS_PER_RACK = 5;
const DURATION = 75;

/** Her sepetin son topu "renkli top": 2 sayı. */
export const ballPoints = (ballIndex: number) => (ballIndex === BALLS_PER_RACK - 1 ? 2 : 1);

/** Üçlük Yarışması: üç sepet, her sepette 5 top. Son top renkli ve 2 sayı. 75 saniye. */
export function ThreePointGame({ onFinish, preview = 0.25 }: GameProps & { preview?: number }) {
  const [shot, setShot] = useState(0); // 0..14
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(RACKS * BALLS_PER_RACK).fill(null));
  const [time, setTime] = useState(0);
  const done = useRef(false);

  const finish = (s: number) => {
    if (done.current) return;
    done.current = true;
    onFinish(s);
  };

  useRafLoop(!done.current, (dt) => {
    const nt = time + dt;
    if (nt >= DURATION) {
      setTime(DURATION);
      finish(score);
    } else setTime(nt);
  });

  const rack = Math.floor(shot / BALLS_PER_RACK);
  const ballInRack = shot % BALLS_PER_RACK;
  const money = ballInRack === BALLS_PER_RACK - 1;

  const onShotEnd = (made: boolean) => {
    if (done.current) return;
    const s = score + (made ? ballPoints(ballInRack) : 0);
    setScore(s);
    setResults((r) => r.map((x, i) => (i === shot ? made : x)));
    if (shot + 1 >= RACKS * BALLS_PER_RACK) finish(s);
    else setShot(shot + 1);
  };

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.timeLeft', { n: Math.ceil(DURATION - time) })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <div className="racks" aria-label={t('games.uclukYarisma.rackN', { n: rack + 1 })}>
        {Array.from({ length: RACKS }, (_, r) => (
          <div key={r} className={`rack${r === rack ? ' current' : ''}`}>
            {Array.from({ length: BALLS_PER_RACK }, (_, b) => {
              const i = r * BALLS_PER_RACK + b;
              const res = results[i];
              return <i key={b} className={`rack-ball${b === BALLS_PER_RACK - 1 ? ' money' : ''}${res === true ? ' in' : res === false ? ' out' : ''}${i === shot ? ' now' : ''}`} />;
            })}
          </div>
        ))}
      </div>
      <p className="game-msg">{money ? t('games.uclukYarisma.money') : t('games.uclukYarisma.rackN', { n: rack + 1 })}</p>
      <DragShootCourt key={shot} level={THREE_POINT_LEVEL} preview={preview} onShotEnd={onShotEnd} ballColor={money ? '#2563eb' : undefined} />
    </div>
  );
}
