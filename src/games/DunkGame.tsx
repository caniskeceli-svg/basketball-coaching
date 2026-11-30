import { useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t } from '../i18n';
import type { GameProps } from './types';

// Metre cinsinden sahne (mini pota). Ekranda 1 m = 50 px.
const PX = 50;
const GROUND = 205;
const START_X = 0.6;
export const ZONE = { from: 3.6, to: 4.4 }; // zıplama bölgesi
/** "Uçan Smaç" gücü: daha geniş bölge, daha yüksek zıplama, daha geniş smaç anı. */
export const BOOST_ZONE = { from: 3.3, to: 4.7 };
const RIM_X = 5.9;
const RIM_H = 2.6;
const JUMP_T = 0.95; // havada kalma (sn)
const JUMP_H = 1.1;
const HAND_STAND = 1.75;
export const ATTEMPTS = 8;

/** Zıplama bölgesine göre: bölge dışı = kaçtı, orta %30 = mükemmel. */
export function judgeJump(x: number, zone = ZONE): 'early' | 'late' | 'ok' | 'perfect' {
  if (x < zone.from) return 'early';
  if (x > zone.to) return 'late';
  const mid = (zone.from + zone.to) / 2;
  return Math.abs(x - mid) <= (zone.to - zone.from) * 0.15 ? 'perfect' : 'ok';
}

/** Havadaki zamanın oranına (0..1) göre smaç: tepe noktası civarı. */
export function judgeDunk(f: number, boost = false): 'miss' | 'ok' | 'perfect' {
  const w = boost ? 0.24 : 0.18;
  if (f < 0.5 - w || f > 0.5 + w) return 'miss';
  return Math.abs(f - 0.5) <= 0.07 ? 'perfect' : 'ok';
}

export const dunkPoints = (jump: ReturnType<typeof judgeJump>, dunk: ReturnType<typeof judgeDunk>) =>
  dunk === 'miss' || jump === 'early' || jump === 'late' ? 0 : 1 + (jump === 'perfect' ? 1 : 0) + (dunk === 'perfect' ? 1 : 0);

type Phase = { kind: 'run'; t: number } | { kind: 'air'; t: number; x: number; jump: 'ok' | 'perfect' } | { kind: 'result'; t: number; text: string; pts: number; x: number; y: number };

/** Smaç Zamanı: yeşil bölgede dokun ve zıpla, en tepede yeniden dokun ve smaç yap! */
export function DunkGame({ onFinish, boost = false }: GameProps & { boost?: boolean }) {
  const zone = boost ? BOOST_ZONE : ZONE;
  const jumpH = boost ? 1.7 : JUMP_H;
  const { profile } = useAppState();
  const color = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const [attempt, setAttempt] = useState(0);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: 'run', t: 0 });
  const done = useRef(false);
  const runSpeed = 2.6 + attempt * 0.22; // m/sn, her denemede biraz hızlanır

  const next = (pts: number) => {
    const s = score + pts;
    setScore(s);
    if (attempt + 1 >= ATTEMPTS) {
      done.current = true;
      onFinish(s);
    } else {
      setAttempt(attempt + 1);
      setPhase({ kind: 'run', t: 0 });
    }
  };

  useRafLoop(!done.current, (dt) => {
    if (phase.kind === 'run') {
      const nt = phase.t + dt;
      const x = START_X + runSpeed * nt;
      if (x > RIM_X - 0.3) setPhase({ kind: 'result', t: 0, text: t('games.dunk.late'), pts: 0, x, y: 0 });
      else setPhase({ kind: 'run', t: nt });
    } else if (phase.kind === 'air') {
      const nt = phase.t + dt;
      if (nt >= JUMP_T) setPhase({ kind: 'result', t: 0, text: t('games.dunk.noDunk'), pts: 0, x: phase.x, y: 0 });
      else setPhase({ ...phase, t: nt });
    } else {
      const nt = phase.t + dt;
      if (nt >= 1.2) next(phase.pts);
      else setPhase({ ...phase, t: nt });
    }
  });

  const tap = () => {
    if (done.current) return;
    if (phase.kind === 'run') {
      const x = START_X + runSpeed * phase.t;
      const j = judgeJump(x, zone);
      if (j === 'early' || j === 'late') setPhase({ kind: 'result', t: 0, text: t(j === 'early' ? 'games.dunk.early' : 'games.dunk.late'), pts: 0, x, y: 0 });
      else setPhase({ kind: 'air', t: 0, x, jump: j });
    } else if (phase.kind === 'air') {
      const f = phase.t / JUMP_T;
      const d = judgeDunk(f, boost);
      const pts = dunkPoints(phase.jump, d);
      const y = 4 * jumpH * f * (1 - f);
      const text = d === 'miss' ? t('games.dunk.noDunk') : pts >= 3 ? t('games.dunk.perfect') : t('games.dunk.good');
      setPhase({ kind: 'result', t: 0, text, pts, x: phase.x, y });
    }
  };

  // Oyuncunun konumu
  let px = START_X;
  let py = 0;
  if (phase.kind === 'run') px = START_X + runSpeed * phase.t;
  else if (phase.kind === 'air') {
    const f = phase.t / JUMP_T;
    px = phase.x + (RIM_X - 0.35 - phase.x) * f; // havada potaya doğru süzülür
    py = 4 * jumpH * f * (1 - f);
  } else {
    px = phase.x;
    py = Math.max(0, phase.y - phase.t * 2);
  }
  const X = (m: number) => 10 + m * PX;
  const Y = (m: number) => GROUND - m * PX;
  const scored = phase.kind === 'result' && phase.pts > 0;
  const ball = scored ? { x: RIM_X + 0.24, y: RIM_H - Math.min(1.5, phase.t * 2.2) } : { x: px + 0.22, y: py + HAND_STAND + 0.1 };

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.shotN', { n: attempt + 1, total: ATTEMPTS })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <svg viewBox="0 0 360 240" className="game-svg" role="img" aria-label={t('games.dunk.title')} onPointerDown={tap}>
        <rect width="360" height="240" fill="#bfe3f5" />
        <rect y={GROUND} width="360" height={240 - GROUND} fill="#e9b97a" />
        <rect x={X(zone.from)} y={GROUND} width={(zone.to - zone.from) * PX} height={8} fill="#22c55e" />
        <rect x={X((zone.from + zone.to) / 2) - (zone.to - zone.from) * PX * 0.15} y={GROUND} width={(zone.to - zone.from) * PX * 0.3} height={8} fill="#15803d" />
        {boost && <rect x={X(px) - 14} y={GROUND - 4} width={28} height={6} rx={3} fill="#facc15" opacity={0.8} />}
        {/* pota */}
        <rect x={X(RIM_X + 0.75)} y={Y(RIM_H + 0.9)} width={6} height={RIM_H * PX + 0.9 * PX} fill="#64748b" />
        <rect x={X(RIM_X + 0.6)} y={Y(RIM_H + 0.9)} width={7} height={0.9 * PX} fill="#fff" stroke="#334155" />
        <line x1={X(RIM_X)} y1={Y(RIM_H)} x2={X(RIM_X + 0.6)} y2={Y(RIM_H)} stroke="#ea580c" strokeWidth={4} strokeLinecap="round" />
        <path d={`M ${X(RIM_X) + 2} ${Y(RIM_H)} L ${X(RIM_X) + 7} ${Y(RIM_H) + 20} L ${X(RIM_X + 0.6) - 7} ${Y(RIM_H) + 20} L ${X(RIM_X + 0.6) - 2} ${Y(RIM_H)}`} fill="none" stroke="#fff" strokeWidth={2} />
        {/* oyuncu */}
        <g transform={`translate(${X(px)} ${Y(py)})`}>
          <rect x={-6} y={-38} width={12} height={38} rx={5} fill="#334155" />
          <rect x={-9} y={-70} width={18} height={34} rx={7} fill={color} />
          <circle cy={-79} r={9} fill="#f2c9a0" />
          <line x1={4} y1={-66} x2={12} y2={phase.kind === 'air' ? -92 : -50} stroke="#f2c9a0" strokeWidth={5} strokeLinecap="round" />
        </g>
        <circle cx={X(ball.x)} cy={Y(ball.y)} r={8} fill="#f97316" stroke="#7c2d12" strokeWidth={2} />
        {phase.kind === 'result' && (
          <text x={180} y={40} textAnchor="middle" fontSize={22} fontWeight={900} fill={phase.pts > 0 ? '#16a34a' : '#dc2626'}>
            {phase.text}
          </text>
        )}
      </svg>
      <p className="game-msg">{phase.kind === 'air' ? t('games.dunk.tapTop') : phase.kind === 'run' ? t('games.dunk.tapZone') : ''}</p>
      <button className="btn btn-primary btn-big" onPointerDown={(e) => { e.preventDefault(); tap(); }}>
        {phase.kind === 'air' ? t('games.dunk.dunkBtn') : t('games.dunk.jumpBtn')}
      </button>
    </div>
  );
}
