import { useMemo, useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { makeRng } from '../lib/geom';
import { t } from '../i18n';
import { DragShootCourt } from './DragShootCourt';
import { THREE_POINT_LEVEL } from './hoopPhysics';
import type { GameProps } from './types';

const DURATION = 60;
export const CHARGE_TIME = 4; // şimşekten sonra topun elektrikli kaldığı süre (sn)

/** Şimşek zamanları: ilki 3. saniyede, sonra 6–9 saniye arayla. Saf fonksiyon (test edilir). */
export function strikeTimes(seed: number, duration = DURATION): number[] {
  const rng = makeRng(seed);
  const out: number[] = [];
  for (let tt = 3; tt < duration - 1; tt += 6 + rng() * 3) out.push(tt);
  return out;
}
export const isCharged = (strikes: number[], time: number) => strikes.some((s) => time >= s && time < s + CHARGE_TIME);
export const thunderPoints = (made: boolean, charged: boolean) => (made ? (charged ? 3 : 1) : 0);

/** Yıldırım Atış: şimşek topa çarpınca top elektriklenir; o sırada atılan şut 3 sayı ve yolu görünür. */
export function ThunderGame({ onFinish }: GameProps) {
  const strikes = useMemo(() => strikeTimes(Date.now() % 1e9), []);
  const [time, setTime] = useState(0);
  const [score, setScore] = useState(0);
  const [shotN, setShotN] = useState(0);
  const chargedAtShot = useRef(false);
  const done = useRef(false);

  useRafLoop(!done.current, (dt) => {
    const nt = time + dt;
    if (nt >= DURATION) {
      done.current = true;
      setTime(DURATION);
      onFinish(score);
    } else setTime(nt);
  });

  const charged = isCharged(strikes, time);
  const justStruck = strikes.some((s) => time >= s && time < s + 0.35);

  return (
    <div className={`game thunder${justStruck ? ' flash' : ''}`}>
      <div className="game-hud">
        <span>{t('games.timeLeft', { n: Math.ceil(DURATION - time) })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <p className={`game-msg${charged ? ' ok' : ''}`}>{charged ? t('games.thunder.charged') : t('games.thunder.wait')}</p>
      <DragShootCourt
        key={shotN}
        level={THREE_POINT_LEVEL}
        control="meter"
        preview={0}
        sky="storm"
        ballColor={charged ? '#facc15' : undefined}
        onShotStart={() => (chargedAtShot.current = charged)}
        onShotEnd={(made) => {
          if (done.current) return;
          setScore((s) => s + thunderPoints(made, chargedAtShot.current));
          setShotN((n) => n + 1);
        }}
        overlay={
          justStruck ? (
            <path d="M 2.7 0 L 2.0 1.1 L 2.6 1.1 L 1.7 2.2 L 2.2 2.2 L 1.05 3.3" fill="none" stroke="#fde047" strokeWidth={0.12} strokeLinejoin="round" />
          ) : null
        }
      />
    </div>
  );
}
