import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t } from '../i18n';
import { BALL_R, BOARD_H, BOARD_OFF, MAX_POWER, MIN_POWER, RIM_GAP, createShot, previewPath, type Level, type Shooter } from './hoopPhysics';

/** Çekme uzunluğu (SVG genişliğine oranla) → güç. Yarı genişlik kadar çekmek tam güç. */
const PULL_FULL = 0.45;
const MIN_PULL_PX = 14;

export type Aim = { power: number; angle: number };

/** Ekrandaki çekme vektöründen (px) atış gücü ve açısı. Sapan gibi: geri çek, ileri gider. */
export function aimFromPull(dx: number, dy: number, widthPx: number): Aim {
  const len = Math.hypot(dx, dy);
  const f = Math.min(1, len / (widthPx * PULL_FULL));
  const power = MIN_POWER + f * (MAX_POWER - MIN_POWER);
  // Atış yönü çekmenin tersi; ekranda y aşağı, fizikte yukarı.
  const dirX = -dx;
  const dirY = dy;
  let angle = (Math.atan2(dirY, dirX) * 180) / Math.PI;
  if (dirX <= 0) angle = 85;
  angle = Math.max(10, Math.min(85, angle));
  return { power, angle };
}

/**
 * Yan görünümde pota ve atıcı. Parmağını ekranda geri çek, bırakınca şut gider.
 * preview: atış yolunun kaç saniyelik kısmı gösterilsin (0 = gösterme).
 */
export function DragShootCourt({
  level,
  preview,
  disabled,
  onShotEnd,
  onShotStart,
  ballColor,
  sky = 'day',
  overlay,
}: {
  level: Level;
  preview: number;
  disabled?: boolean;
  onShotEnd: (made: boolean) => void;
  /** Şut bırakıldığı an (ör. o anki güç durumunu kaydetmek için). */
  onShotStart?: () => void;
  ballColor?: string;
  sky?: 'day' | 'storm';
  /** Sahnenin üstüne çizilecek ek SVG (metre; y aşağı doğru, 0 = tavan). */
  overlay?: ReactNode;
}) {
  const { profile } = useAppState();
  const jersey = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);
  const [shot, setShot] = useState<Shooter | null>(null);
  const [, setTick] = useState(0);
  const [flash, setFlash] = useState<'made' | 'miss' | null>(null);
  const reported = useRef(false);

  const W = level.w + 0.4;
  const H = level.h;
  const sx = (x: number) => x;
  const sy = (y: number) => H - y;

  useRafLoop(!!shot, (dt) => {
    if (!shot) return;
    shot.step(dt);
    setTick((n) => n + 1);
    const s = shot.state;
    if (s.made && !flash) setFlash('made');
    if (s.done && !reported.current) {
      reported.current = true;
      if (!s.made) setFlash('miss');
      window.setTimeout(() => {
        setShot(null);
        setFlash(null);
        onShotEnd(s.made);
      }, 450);
    }
  });

  const widthPx = () => svgRef.current?.getBoundingClientRect().width ?? 360;
  const down = (e: RPointerEvent<SVGSVGElement>) => {
    if (disabled || shot) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setAim(null);
  };
  const move = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    setAim(Math.hypot(dx, dy) < MIN_PULL_PX ? null : aimFromPull(dx, dy, widthPx()));
  };
  const up = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!aim || disabled) return setAim(null);
    reported.current = false;
    onShotStart?.();
    setShot(createShot(level, aim.power, aim.angle));
    setAim(null);
  };

  const ball = shot ? { x: shot.state.x, y: shot.state.y } : level.launch;
  const path = aim && preview > 0 ? previewPath(level, aim.power, aim.angle, preview) : [];
  const rimY = sy(level.rim.y);
  const boardX = level.rim.x + RIM_GAP + BOARD_OFF;
  const pullLen = aim ? (aim.power - MIN_POWER) / (MAX_POWER - MIN_POWER) : 0;

  return (
    <div className="drag-court">
      <svg
        ref={svgRef}
        viewBox={`-0.2 0 ${W} ${H}`}
        className="game-svg drag-svg"
        role="img"
        aria-label={t('games.drag.aria')}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky === 'storm' ? '#334155' : '#bfe3f5'} />
            <stop offset="1" stopColor={sky === 'storm' ? '#64748b' : '#e0f2fe'} />
          </linearGradient>
        </defs>
        <rect x={-0.2} y={0} width={W} height={H} fill="url(#sky)" />
        <rect x={-0.2} y={sy(0)} width={W} height={0.4} fill="#e9b97a" />
        <line x1={-0.2} y1={sy(0)} x2={W} y2={sy(0)} stroke="#c99257" strokeWidth={0.03} />
        {/* Engeller */}
        {level.walls.map((w, i) => (
          <line key={i} x1={sx(w.x1)} y1={sy(w.y1)} x2={sx(w.x2)} y2={sy(w.y2)} stroke="#475569" strokeWidth={0.12} strokeLinecap="round" />
        ))}
        {/* Pota direği, pano, çember, file */}
        <line x1={boardX + 0.25} y1={sy(0)} x2={boardX + 0.25} y2={sy(level.rim.y + BOARD_H * 0.6)} stroke="#64748b" strokeWidth={0.1} />
        <line x1={boardX + 0.25} y1={sy(level.rim.y + BOARD_H * 0.6)} x2={boardX + 0.04} y2={sy(level.rim.y + BOARD_H * 0.6)} stroke="#64748b" strokeWidth={0.08} />
        {level.board && <line x1={boardX + 0.02} y1={sy(level.rim.y - 0.05)} x2={boardX + 0.02} y2={sy(level.rim.y + BOARD_H)} stroke="#f8fafc" strokeWidth={0.06} />}
        {level.board && <line x1={boardX + 0.02} y1={sy(level.rim.y - 0.05)} x2={boardX + 0.02} y2={sy(level.rim.y + BOARD_H)} stroke="#334155" strokeWidth={0.015} />}
        <path
          d={`M ${level.rim.x} ${rimY} L ${level.rim.x + 0.08} ${rimY + 0.42} L ${level.rim.x + RIM_GAP - 0.08} ${rimY + 0.42} L ${level.rim.x + RIM_GAP} ${rimY}`}
          fill="none"
          stroke="#fff"
          strokeWidth={0.025}
        />
        <line x1={level.rim.x} y1={rimY} x2={level.rim.x + RIM_GAP + BOARD_OFF} y2={rimY} stroke="#ea580c" strokeWidth={0.05} strokeLinecap="round" />
        {/* Atıcı */}
        <g transform={`translate(${level.launch.x - 0.15} ${sy(0)})`}>
          <rect x={-0.13} y={-0.75} width={0.26} height={0.75} rx={0.08} fill="#334155" />
          <rect x={-0.18} y={-1.35} width={0.36} height={0.65} rx={0.12} fill={jersey} />
          <circle cy={-1.52} r={0.17} fill="#f2c9a0" />
        </g>
        {/* Önizleme yayı */}
        {path.length > 1 && (
          <path
            d={path.map((p, i) => `${i ? 'L' : 'M'} ${sx(p.x)} ${sy(p.y)}`).join(' ')}
            fill="none"
            stroke="#facc15"
            strokeWidth={0.06}
            strokeDasharray="0.12 0.1"
            strokeLinecap="round"
          />
        )}
        {/* Güç göstergesi */}
        {aim && (
          <g>
            <rect x={0} y={0.25} width={2} height={0.16} rx={0.08} fill="#fff" opacity={0.8} />
            <rect x={0} y={0.25} width={2 * pullLen} height={0.16} rx={0.08} fill={pullLen > 0.85 ? '#ef4444' : '#22c55e'} />
          </g>
        )}
        {overlay}
        <circle cx={sx(ball.x)} cy={sy(ball.y)} r={BALL_R * 1.25} fill={ballColor ?? '#f97316'} stroke="#7c2d12" strokeWidth={0.03} />
        {flash && (
          <text x={W / 2 - 0.2} y={0.9} textAnchor="middle" fontSize={0.6} fontWeight={900} fill={flash === 'made' ? '#16a34a' : '#dc2626'}>
            {flash === 'made' ? t('games.drag.made') : t('games.drag.miss')}
          </text>
        )}
      </svg>
      <p className="hint center">{t('games.drag.how')}</p>
    </div>
  );
}
