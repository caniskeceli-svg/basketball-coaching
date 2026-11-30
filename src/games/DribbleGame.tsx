import { useEffect, useMemo, useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t, tDyn } from '../i18n';
import { DRIBBLE_SECONDS, expire, judgeTap, makeChart, multiplier, notePoints, type Lane, type Note } from './dribble';
import type { GameProps } from './types';

const W = 240;
const H = 300;
const HIT_Y = 236;
const FALL = 1.5; // notanın çizgiye inme süresi (sn)
const LANE_X: Record<Lane, number> = { L: 62, R: 178 };

function MiniBall({ x, y, r, faded }: { x: number; y: number; r: number; faded?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={faded ? 0.35 : 1}>
      <circle r={r} fill="#e8701a" stroke="#7c2d12" strokeWidth={r * 0.12} />
      <path d={`M ${-r} 0 H ${r} M 0 ${-r} V ${r} M ${-r * 0.7} ${-r * 0.7} Q 0 0 ${-r * 0.7} ${r * 0.7} M ${r * 0.7} ${-r * 0.7} Q 0 0 ${r * 0.7} ${r * 0.7}`} fill="none" stroke="#5b2108" strokeWidth={r * 0.1} />
    </g>
  );
}

/** Top Sürme Ritmi: toplar inerken doğru elle, doğru anda dokun. */
export function DribbleGame({ onFinish }: GameProps) {
  const { profile } = useAppState();
  const team = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const notes = useMemo<Note[]>(() => makeChart(Date.now() % 1e9), []);
  const [time, setTime] = useState(-0.8);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [msg, setMsg] = useState<{ text: string; kind: string; at: number } | null>(null);
  const [lastLane, setLastLane] = useState<Lane>('R');
  const [lastHit, setLastHit] = useState(-9);
  const [move, setMove] = useState<{ key: string; at: number } | null>(null);
  const done = useRef(false);
  const timeRef = useRef(time);
  timeRef.current = time;

  useRafLoop(!done.current, (dt) => {
    const nt = time + dt;
    const missed = expire(notes, nt);
    if (missed) {
      setCombo(0);
      setMsg({ text: t('games.dribble.miss'), kind: 'bad', at: nt });
    }
    const upcoming = notes.find((n) => n.move && n.t - nt < FALL * 0.9 && n.t - nt > FALL * 0.85);
    if (upcoming?.move) setMove({ key: upcoming.move, at: nt });
    if (nt >= DRIBBLE_SECONDS) {
      done.current = true;
      onFinish(score);
    }
    setTime(nt);
  });

  const tap = (lane: Lane) => {
    if (done.current) return;
    const now = timeRef.current;
    const r = judgeTap(notes, now, lane);
    setLastLane(lane);
    setLastHit(now);
    if (r.kind === 'none') return;
    const c = combo + 1;
    setCombo(c);
    setScore((s) => s + notePoints(r.kind, c));
    setMsg({ text: t(r.kind === 'perfect' ? 'games.dribble.perfect' : 'games.dribble.good'), kind: r.kind === 'perfect' ? 'ok' : 'mid', at: now });
    if (navigator.vibrate) navigator.vibrate(15);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'f') tap('L');
      if (e.key === 'ArrowRight' || e.key === 'j') tap('R');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Ortadaki oyuncunun topu: son dokunulan ele gider, yere vurup geri gelir.
  const since = Math.min(1, (time - lastHit) / 0.3);
  const ballX = 120 + (LANE_X[lastLane] - 120) * 0.42;
  const ballY = 200 + Math.sin(since * Math.PI) * 52;
  const visible = notes.filter((n) => !n.hit && n.t - time < FALL && time - n.t < 0.25);
  const mult = multiplier(combo);
  return (
    <div className="game dribble">
      <div className="game-hud">
        <span>{t('games.timeLeft', { n: Math.max(0, Math.ceil(DRIBBLE_SECONDS - Math.max(0, time))) })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="game-svg dribble-svg" role="img" aria-label={t('games.dribble.aria')}>
        <defs>
          <linearGradient id="dribbleBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1e1b4b" />
            <stop offset="1" stopColor="#4c1d95" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dribbleBg)" />
        {(['L', 'R'] as const).map((l) => (
          <g key={l}>
            <rect x={LANE_X[l] - 30} y={0} width={60} height={H} fill="#fff" opacity={0.06} />
            <circle cx={LANE_X[l]} cy={HIT_Y} r={22} fill="none" stroke={lastLane === l && time - lastHit < 0.15 ? '#facc15' : '#fff'} strokeWidth={3} opacity={0.9} />
            <text x={LANE_X[l]} y={HIT_Y + 44} textAnchor="middle" fontSize={13} fontWeight={800} fill="#e9d5ff">{t(l === 'L' ? 'games.dribble.left' : 'games.dribble.right')}</text>
          </g>
        ))}
        {visible.map((n, i) => {
          const y = HIT_Y - ((n.t - time) / FALL) * (HIT_Y + 20);
          return <MiniBall key={`${n.t}-${i}`} x={LANE_X[n.lane]} y={y} r={14} faded={n.missed} />;
        })}
        {/* Ortada top süren oyuncu */}
        <g transform="translate(120 150)">
          <rect x={-16} y={-34} width={32} height={44} rx={9} fill={team} />
          <text y={-6} textAnchor="middle" fontSize={15} fontWeight={900} fill="#fff">{profile?.jersey ?? ''}</text>
          <circle cy={-46} r={11} fill="#8d5a3b" />
          <rect x={-14} y={8} width={11} height={36} rx={4} fill="#8d5a3b" />
          <rect x={3} y={8} width={11} height={36} rx={4} fill="#8d5a3b" />
          <line x1={lastLane === 'L' ? -14 : 14} y1={-26} x2={(ballX - 120) * 1.0} y2={ballY - 150 - 12} stroke="#8d5a3b" strokeWidth={6} strokeLinecap="round" />
        </g>
        <MiniBall x={ballX} y={ballY} r={9} />
        {move && time - move.at < 1.2 && (
          <text x={120} y={46} textAnchor="middle" fontSize={22} fontWeight={900} fill="#facc15" stroke="#7c2d12" strokeWidth={1} className="dribble-move">
            {tDyn(`games.dribble.moves.${move.key}`)}
          </text>
        )}
        {msg && time - msg.at < 0.6 && (
          <text x={120} y={86} textAnchor="middle" fontSize={18} fontWeight={900} fill={msg.kind === 'ok' ? '#4ade80' : msg.kind === 'mid' ? '#fde047' : '#f87171'}>{msg.text}</text>
        )}
        {combo >= 3 && (
          <text x={W - 8} y={20} textAnchor="end" fontSize={13} fontWeight={800} fill="#fff">
            {t('games.dribble.combo', { n: combo })}{mult > 1 ? ` · ${t('games.dribble.multi', { n: mult })}` : ''}
          </text>
        )}
        {time < 0 && <text x={120} y={120} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">{Math.ceil(-time + 0.2)}</text>}
      </svg>
      <div className="dribble-btns">
        <button className="btn btn-big" onPointerDown={(e) => { e.preventDefault(); tap('L'); }}>{t('games.dribble.left')}</button>
        <button className="btn btn-big" onPointerDown={(e) => { e.preventDefault(); tap('R'); }}>{t('games.dribble.right')}</button>
      </div>
    </div>
  );
}
