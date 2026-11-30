import { useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t, tDyn } from '../i18n';
import { SHOT_ORDER, SHOT_POINTS, SHOT_TARGET, SHOTS_PER_GAME, powerAt, shotOutcome, zoneHalfWidth, type ShotOutcome } from './logic';
import type { GameProps } from './types';

const PLAYER_X: Record<string, number> = { close: 205, freeThrow: 140, three: 60 };
const HOOP = { x: 300, y: 92 };

/** Şut Ustası: yan görünüm. Güç çubuğu yeşildeyken "Şut!" düğmesine bas. */
export function ShootGame({ onFinish }: GameProps) {
  const { profile } = useAppState();
  const color = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const [shot, setShot] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [time, setTime] = useState(0);
  const [flight, setFlight] = useState<{ outcome: ShotOutcome; t: number; power: number } | null>(null);
  const done = useRef(false);
  const kind = SHOT_ORDER[shot % SHOT_ORDER.length]!;
  const target = SHOT_TARGET[kind];
  const half = zoneHalfWidth(streak);
  const speed = 0.55 + shot * 0.03;
  const power = flight ? flight.power : powerAt(time, speed);

  useRafLoop(!done.current, (dt) => {
    if (!flight) {
      setTime((x) => x + dt);
      return;
    }
    const nt = flight.t + dt;
    if (nt < 1.3) {
      setFlight({ ...flight, t: nt });
      return;
    }
    // atış bitti
    const gained = flight.outcome === 'in' ? SHOT_POINTS[kind] : 0;
    const total = score + gained;
    setScore(total);
    setStreak(flight.outcome === 'in' ? streak + 1 : 0);
    setFlight(null);
    setTime(0);
    if (shot + 1 >= SHOTS_PER_GAME) {
      done.current = true;
      onFinish(total);
    } else setShot(shot + 1);
  });

  const shoot = () => {
    if (flight || done.current) return;
    setFlight({ outcome: shotOutcome(power, target, half), t: 0, power });
  };

  // Top yolu
  const px = PLAYER_X[kind]!;
  const start = { x: px + 10, y: 150 };
  let ball = start;
  if (flight) {
    const f = Math.min(1, flight.t / 0.9);
    const end =
      flight.outcome === 'in' ? { x: HOOP.x, y: HOOP.y + 4 } : flight.outcome === 'short' ? { x: HOOP.x - 30, y: HOOP.y + 6 } : { x: HOOP.x + 18, y: HOOP.y - 30 };
    const peak = Math.min(start.y, end.y) - 70 - (HOOP.x - px) * 0.15;
    const x = start.x + (end.x - start.x) * f;
    const y = (1 - f) * (1 - f) * start.y + 2 * (1 - f) * f * peak + f * f * end.y;
    ball = { x, y };
    if (flight.t > 0.9) {
      const g = (flight.t - 0.9) / 0.4;
      ball = flight.outcome === 'in' ? { x: HOOP.x, y: HOOP.y + 4 + g * 90 } : flight.outcome === 'short' ? { x: end.x - g * 20, y: end.y + g * 90 } : { x: end.x + g * 25, y: end.y + g * 120 };
    }
  }
  const msg = flight && flight.t > 0.9 ? t(flight.outcome === 'in' ? 'games.sut.in' : flight.outcome === 'short' ? 'games.sut.short' : 'games.sut.long') : tDyn(`games.sut.kind.${kind}`, { n: SHOT_POINTS[kind] });

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.shotN', { n: shot + 1, total: SHOTS_PER_GAME })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <svg viewBox="0 0 360 240" className="game-svg" role="img" aria-label={t('games.sut.title')} onPointerDown={shoot}>
        <rect width="360" height="240" fill="#bfe3f5" />
        <rect y="190" width="360" height="50" fill="#e9b97a" />
        {/* güç çubuğu */}
        <rect x="14" y="30" width="22" height="160" rx="6" fill="#fff" stroke="#334155" strokeWidth="2" />
        <rect x="14" y={190 - (target + half) * 160} width="22" height={half * 2 * 160} fill="#22c55e" />
        <rect x="10" y={190 - power * 160 - 3} width="30" height="6" rx="3" fill="#111827" />
        {/* pota */}
        <rect x="320" y="40" width="6" height="150" fill="#64748b" />
        <rect x="312" y="55" width="8" height="55" fill="#fff" stroke="#334155" strokeWidth="2" />
        <line x1={HOOP.x - 16} y1={HOOP.y} x2={HOOP.x + 14} y2={HOOP.y} stroke="#ea580c" strokeWidth="4" />
        <path d={`M ${HOOP.x - 14} ${HOOP.y} L ${HOOP.x - 8} ${HOOP.y + 22} L ${HOOP.x + 6} ${HOOP.y + 22} L ${HOOP.x + 12} ${HOOP.y}`} fill="none" stroke="#fff" strokeWidth="2" />
        {/* oyuncu */}
        <g transform={`translate(${px} 190)`}>
          <rect x="-7" y="-28" width="14" height="28" rx="5" fill="#334155" />
          <rect x="-10" y="-60" width="20" height="34" rx="7" fill={color} />
          <circle cy="-70" r="10" fill="#f2c9a0" />
          <text y="-38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{profile?.jersey || ''}</text>
        </g>
        <circle cx={ball.x} cy={ball.y} r="9" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
      </svg>
      <p className="game-msg" aria-live="polite">{msg}</p>
      <button className="btn btn-primary btn-big" onClick={shoot} disabled={!!flight}>
        {t('games.sut.shoot')}
      </button>
    </div>
  );
}
