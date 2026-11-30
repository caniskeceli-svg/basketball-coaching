import { useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t } from '../i18n';
import { CX, CY, HEIGHT, WIDTH, createDunk, dunkProgress, dunkScore, stepDunk, type DunkState, type Hand } from './dunkFlight';
import type { GameProps } from './types';

const STEP = 1 / 60;
/** Parmak hareketi → top hareketi kazancı (parmak topu kapatmasın diye göreli kontrol). */
const GAIN = 1.35;

/** Kol: omuzdan ele forma kolu, ucunda ten rengi ön kol. */
function Arm({ x1, y1, x2, y2, sleeve, skin, w }: { x1: number; y1: number; x2: number; y2: number; sleeve: string; skin: string; w: number }) {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1;
  const k = Math.min(1, 16 / d);
  const fx = x2 - (x2 - x1) * k;
  const fy = y2 - (y2 - y1) * k;
  return (
    <g>
      <line x1={x1} y1={y1} x2={fx} y2={fy} stroke={sleeve} strokeWidth={w} strokeLinecap="round" />
      <line x1={fx} y1={fy} x2={x2} y2={y2} stroke={skin} strokeWidth={w * 0.7} strokeLinecap="round" />
    </g>
  );
}

/** Savunmacının uzanan kolu: kenardan gelen kol ve açık el. */
function DefenderArm({ h, color, alien }: { h: Hand; color: string; alien: boolean }) {
  const skin = alien ? '#4ade80' : '#a16207';
  const ang = (Math.atan2(h.y - h.cy, h.x - h.cx) * 180) / Math.PI;
  return (
    <g>
      <Arm x1={h.cx} y1={h.cy} x2={h.x} y2={h.y} sleeve={color} skin={skin} w={11} />
      <g transform={`translate(${h.x} ${h.y}) rotate(${ang})`}>
        <ellipse rx={7.5} ry={6.5} fill={skin} stroke="#1f2937" strokeWidth={0.8} />
        {[-5, -1.7, 1.7, 5].map((dy) => (
          <line key={dy} x1={4} y1={dy} x2={10} y2={dy * 1.25} stroke={skin} strokeWidth={2.6} strokeLinecap="round" />
        ))}
        {alien && <circle cx={-2} cy={0} r={1.5} fill="#14532d" />}
      </g>
    </g>
  );
}

/** Koşu çizgileri (hız hissi): merkezden dışarı akan çizgiler. */
function Speedlines({ frame, space }: { frame: number; space: boolean }) {
  const lines = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * Math.PI * 2 + (i % 3) * 0.07, off: (i * 37) % 100 })), []);
  return (
    <g stroke={space ? '#c4b5fd' : '#ffffff'} strokeWidth={1.2} opacity={0.5}>
      {lines.map((l, i) => {
        const p = ((frame * 2.4 + l.off * 3) % 140) + 20;
        const x1 = CX + Math.cos(l.a) * p;
        const y1 = CY + Math.sin(l.a) * p * 0.6;
        const x2 = CX + Math.cos(l.a) * (p + 18);
        const y2 = CY + Math.sin(l.a) * (p + 18) * 0.6;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
    </g>
  );
}

/** Uzaktaki pota: yaklaştıkça büyür. */
function Hoop({ progress }: { progress: number }) {
  const s = 0.35 + progress * 0.9;
  return (
    <g transform={`translate(${CX} ${CY - 26 - progress * 8}) scale(${s})`} opacity={0.9}>
      <rect x={-30} y={-26} width={60} height={40} rx={2} fill="#f8fafc" stroke="#0f172a" strokeWidth={2} />
      <rect x={-10} y={-10} width={20} height={14} fill="none" stroke="#dc2626" strokeWidth={2} />
      <ellipse cx={0} cy={8} rx={13} ry={3} fill="none" stroke="#ea580c" strokeWidth={3} />
      <path d="M -12 9 L -8 24 L 8 24 L 12 9" fill="none" stroke="#f1f5f9" strokeWidth={1.2} />
    </g>
  );
}

/**
 * Smaç Uçuşu: potaya uçuyorsun, savunmacıların kolları topa uzanıyor. Parmağını ekranda
 * kaydır, topu kollardan kaçır. Süre dolana kadar dayanırsan SMAÇ!
 * boost: "Like" hikâyesinde daha çok can. theme 'space': uzaylı kolları.
 */
export function DunkGame({ onFinish, boost = false, theme = 'gym' }: GameProps & { boost?: boolean; theme?: 'gym' | 'space' }) {
  const { profile } = useAppState();
  const team = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const state = useRef<DunkState>(createDunk(Date.now() % 1e9, { seconds: 40, lives: boost ? 6 : 4 }));
  const target = useRef({ x: CX, y: CY });
  const drag = useRef<{ id: number; x: number; y: number; bx: number; by: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const acc = useRef(0);
  const [, setTick] = useState(0);
  const [end, setEnd] = useState<null | 'won' | 'lost'>(null);
  const reported = useRef(false);
  const space = theme === 'space';

  useRafLoop(!end, (dt) => {
    acc.current += Math.min(dt, 0.1);
    const s = state.current;
    while (acc.current >= STEP && !s.done) {
      acc.current -= STEP;
      stepDunk(s, target.current);
      if (s.hitNow && navigator.vibrate) navigator.vibrate(60);
    }
    if (s.done && !reported.current) {
      reported.current = true;
      setEnd(s.won ? 'won' : 'lost');
      window.setTimeout(() => onFinish(dunkScore(s)), s.won ? 1800 : 1200);
    }
    setTick((n) => n + 1);
  });

  const toSvg = (e: RPointerEvent<SVGSVGElement>) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * WIDTH, y: ((e.clientY - r.top) / r.height) * HEIGHT };
  };
  const down = (e: RPointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toSvg(e);
    drag.current = { id: e.pointerId, x: p.x, y: p.y, bx: state.current.ball.x, by: state.current.ball.y };
  };
  const move = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const p = toSvg(e);
    target.current = { x: d.bx + (p.x - d.x) * GAIN, y: d.by + (p.y - d.y) * GAIN };
  };
  const up = (e: RPointerEvent<SVGSVGElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    target.current = { x: CX, y: CY };
  };

  const s = state.current;
  const b = s.ball;
  const prog = dunkProgress(s);
  const blink = b.hitc > 0 && Math.floor(b.hitc / 4) % 2 === 0;
  const oppColor = space ? '#7c3aed' : '#1e293b';
  return (
    <div className="game dunk-flight">
      <div className="game-hud">
        <span aria-label={t('games.dunk.lives')}>{'❤️'.repeat(Math.max(0, s.lives))}</span>
        <b>{t('games.dunk.progress', { n: Math.floor(prog * 100) })}</b>
      </div>
      <div className="dunk-progress" aria-hidden="true"><i style={{ width: `${prog * 100}%` }} /></div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="game-svg dunk-svg"
        role="img"
        aria-label={t('games.dunk.aria')}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <defs>
          <linearGradient id="dunkBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={space ? '#0b1026' : '#93c5fd'} />
            <stop offset="0.55" stopColor={space ? '#3b1d6e' : '#dbeafe'} />
            <stop offset="0.56" stopColor={space ? '#1e1b4b' : '#d9a35f'} />
            <stop offset="1" stopColor={space ? '#312e81' : '#b97c3d'} />
          </linearGradient>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#dunkBg)" />
        {space && Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 53) % WIDTH} cy={(i * 29) % 70} r={i % 4 ? 0.6 : 1.1} fill="#fff" opacity={0.8} />)}
        <Speedlines frame={s.frame} space={space} />
        <Hoop progress={prog} />
        {/* Kendi kolların: alttan topa */}
        <g opacity={0.9}>
          <Arm x1={96} y1={HEIGHT + 8} x2={b.x - 7} y2={b.y + 4} sleeve={team} skin="#8d5a3b" w={9} />
          <Arm x1={144} y1={HEIGHT + 8} x2={b.x + 7} y2={b.y + 4} sleeve={team} skin="#8d5a3b" w={9} />
        </g>
        {!blink && (
          <g transform={`translate(${b.x} ${b.y}) rotate(${(b.angle * 180) / Math.PI})`}>
            <circle r={9} fill="#e8701a" stroke="#7c2d12" strokeWidth={1.2} />
            <path d="M -9 0 H 9 M 0 -9 V 9 M -6.3 -6.3 Q 0 0 -6.3 6.3 M 6.3 -6.3 Q 0 0 6.3 6.3" fill="none" stroke="#5b2108" strokeWidth={0.9} />
          </g>
        )}
        {s.hands.map((h, i) => (
          <DefenderArm key={i} h={h} color={oppColor} alien={space} />
        ))}
        {end === 'won' && (
          <g className="dunk-win">
            <rect width={WIDTH} height={HEIGHT} fill="#000" opacity={0.35} />
            <text x={CX} y={CY + 10} textAnchor="middle" fontSize={34} fontWeight={900} fill="#facc15" stroke="#7c2d12" strokeWidth={1.5}>{t('games.dunk.slam')}</text>
          </g>
        )}
        {end === 'lost' && (
          <text x={CX} y={CY + 8} textAnchor="middle" fontSize={22} fontWeight={900} fill="#fff" stroke="#7f1d1d" strokeWidth={1.2}>{t('games.dunk.blocked')}</text>
        )}
      </svg>
      <p className="hint center">{t('games.dunk.how')}</p>
    </div>
  );
}
