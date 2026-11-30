import { useMemo } from 'react';
import { makeRng } from '../lib/geom';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';

/**
 * Basketbol temalı kutlama animasyonları (sadece CSS + SVG, kütüphane yok).
 * - swish: top yay çizip potaya girer, file sallanır, "+2" yükselir
 * - champion: kupa zıplayarak gelir, üstünde top döner, konfeti yağar
 * - record: swish + konfeti
 * Hareket azaltma tercihi açıksa animasyonlar CSS'te durdurulur.
 */
export type CelebrationKind = 'swish' | 'champion' | 'record';

function MiniBall({ r }: { r: number }) {
  return (
    <g>
      <circle r={r} fill="#e8701a" stroke="#7c2d12" strokeWidth={r * 0.14} />
      <path d={`M ${-r} 0 H ${r} M 0 ${-r} V ${r} M ${-r * 0.7} ${-r * 0.7} Q 0 0 ${-r * 0.7} ${r * 0.7} M ${r * 0.7} ${-r * 0.7} Q 0 0 ${r * 0.7} ${r * 0.7}`} fill="none" stroke="#5b2108" strokeWidth={r * 0.1} />
    </g>
  );
}

/** Ekranın üstünden yağan mini toplar ve takım renginde kâğıt parçaları. */
export function Confetti({ count = 26 }: { count?: number }) {
  const { profile } = useAppState();
  const team = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const pieces = useMemo(() => {
    const rng = makeRng(42);
    const colors = [team, '#facc15', '#22c55e', '#38bdf8', '#f97316'];
    return Array.from({ length: count }, (_, i) => ({
      left: rng() * 100,
      delay: rng() * 1.2,
      dur: 2.2 + rng() * 1.6,
      size: 8 + rng() * 10,
      ball: i % 3 === 0,
      color: colors[i % colors.length]!,
      spin: rng() > 0.5 ? 1 : -1,
    }));
  }, [count, team]);
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`confetti-piece${p.ball ? ' ball' : ''}`}
          style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, width: p.size, height: p.ball ? p.size : p.size * 0.45, background: p.ball ? undefined : p.color, ['--spin' as string]: p.spin }}
        />
      ))}
    </div>
  );
}

/** Top potaya girer, file sallanır. */
export function SwishAnim({ label = '+2' }: { label?: string }) {
  return (
    <svg viewBox="40 0 170 140" className="swish-anim" aria-hidden="true">
      {/* pano ve çember */}
      <rect x={128} y={14} width={56} height={40} rx={3} fill="#f8fafc" stroke="#0f172a" strokeWidth={2} />
      <rect x={146} y={30} width={20} height={14} fill="none" stroke="#dc2626" strokeWidth={2} />
      <g className="swish-net">
        <path d="M 138 56 L 143 80 L 169 80 L 174 56 M 147 56 L 150 80 M 156 56 L 156 80 M 165 56 L 162 80 M 140 66 L 172 66" fill="none" stroke="#e2e8f0" strokeWidth={1.6} />
      </g>
      <ellipse cx={156} cy={56} rx={19} ry={4} fill="none" stroke="#ea580c" strokeWidth={3.2} />
      {/* top: yay çizip çemberden geçer */}
      <g className="swish-ball">
        <MiniBall r={9} />
      </g>
      <text x={156} y={112} textAnchor="middle" className="swish-label" fontSize={24} fontWeight={900} fill="#16a34a">
        {label}
      </text>
    </svg>
  );
}

/** Kupa ve üstünde dönen top. */
export function TrophyAnim() {
  return (
    <svg viewBox="0 0 160 170" className="trophy-anim" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.5" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <g className="trophy-body">
        <path d="M 40 60 H 120 V 78 Q 120 118 80 122 Q 40 118 40 78 Z" fill="url(#gold)" stroke="#92400e" strokeWidth={2.5} />
        <path d="M 40 70 Q 18 70 20 88 Q 24 104 44 104" fill="none" stroke="#b45309" strokeWidth={7} strokeLinecap="round" />
        <path d="M 120 70 Q 142 70 140 88 Q 136 104 116 104" fill="none" stroke="#b45309" strokeWidth={7} strokeLinecap="round" />
        <rect x={70} y={120} width={20} height={18} fill="#d97706" />
        <rect x={50} y={136} width={60} height={14} rx={3} fill="#92400e" />
        <rect x={58} y={150} width={44} height={12} rx={3} fill="#78350f" />
        <path d="M 62 84 L 80 98 L 98 84" fill="none" stroke="#fff7ed" strokeWidth={3} opacity={0.6} />
      </g>
      <g className="trophy-ball">
        <MiniBall r={20} />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} className={`sparkle s${i}`} d="M 0 -7 L 2 -2 L 7 0 L 2 2 L 0 7 L -2 2 L -7 0 L -2 -2 Z" fill="#facc15" />
      ))}
    </svg>
  );
}

export function Celebration({ kind, label }: { kind: CelebrationKind; label?: string }) {
  return (
    <div className={`celebration celebration-${kind}`}>
      {kind === 'champion' ? <TrophyAnim /> : <SwishAnim label={label} />}
      {kind !== 'swish' && <Confetti />}
    </div>
  );
}
