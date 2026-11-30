import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { t } from '../i18n';
import { BALL_R, BOARD_H, BOARD_OFF, MAX_POWER, MIN_POWER, RIM_GAP, createShot, previewPath, simulateShot, type Level, type Shooter, type Vec } from './hoopPhysics';

/** Çekme uzunluğu (SVG genişliğine oranla) → güç. Yarı genişlik kadar çekmek tam güç. */
const PULL_FULL = 0.45;
const MIN_PULL_PX = 14;
/** Arkadan görünümde açı sabittir (çocuk sadece gücü ayarlar). */
export const BEHIND_ANGLE = 55;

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

/** Arkadan görünümde güç aralığı (m/sn): üçlük için gereken güç ortada kalır, çekme hassasiyeti yarıya iner. */
export const BEHIND_POWER = { min: 10, max: 15 };
/** Yeşil bölgenin her iki yana genişletilen payı (çubuk oranı): bu paydaki atışlar sokan aralığa çekilir. */
export const BEHIND_ASSIST = 0.07;

/** Arkadan görünüm: sadece aşağı çekme uzunluğu güç verir. */
export function aimFromPullBehind(dy: number, heightPx: number): Aim {
  const f = Math.min(1, Math.max(0, dy) / (heightPx * 0.55));
  return { power: BEHIND_POWER.min + f * (BEHIND_POWER.max - BEHIND_POWER.min), angle: BEHIND_ANGLE };
}

export type ShotView = 'side' | 'behind';

/** Çubukla atış (basılı tut, yeşilde bırak): sabit açı, güç aralığı ve salınım süresi. */
export const METER = { angle: 52, min: 10.5, max: 14, period: 1.8, assist: 0.08 };

/** Çubuk değeri (0–1): basılı tutulan süreye göre 0→1→0 gidip gelir. */
export const meterValue = (heldSec: number, period = METER.period) => {
  const ph = (heldSec / period) % 1;
  return ph < 0.5 ? ph * 2 : 2 - ph * 2;
};

const genericZoneCache = new Map<string, { lo: number; hi: number } | null>();
/** Sabit açıyla, [min,max] güç aralığında sokan en geniş kesintisiz bölge (0–1). */
export function makeZone(level: Level, angle: number, min: number, max: number): { lo: number; hi: number } | null {
  const key = `${level.id}:${level.rim.x}:${level.board}:${angle}:${min}:${max}`;
  if (genericZoneCache.has(key)) return genericZoneCache.get(key)!;
  let best: { lo: number; hi: number } | null = null;
  let start = -1;
  const N = 200;
  for (let i = 0; i <= N + 1; i++) {
    const made = i <= N && simulateShot(level, min + (i / N) * (max - min), angle).made;
    if (made && start < 0) start = i;
    if (!made && start >= 0) {
      const z = { lo: start / N, hi: (i - 1) / N };
      if (!best || z.hi - z.lo > best.hi - best.lo) best = z;
      start = -1;
    }
  }
  genericZoneCache.set(key, best);
  return best;
}

/** Gösterilen (yardımlı) yeşil bölge ve oradaki değerin sokan aralığa taşınması. */
export function meterShownZone(level: Level) {
  const z = makeZone(level, METER.angle, METER.min, METER.max);
  return z && { lo: Math.max(0, z.lo - METER.assist), hi: Math.min(1, z.hi + METER.assist) };
}
export function meterPower(level: Level, v: number): number {
  const z = makeZone(level, METER.angle, METER.min, METER.max);
  const s = meterShownZone(level);
  let f = v;
  if (z && s && v >= s.lo && v <= s.hi) {
    const u = (v - s.lo) / (s.hi - s.lo);
    const pad = (z.hi - z.lo) * 0.15;
    f = z.lo + pad + u * (z.hi - z.lo - 2 * pad);
  }
  return METER.min + f * (METER.max - METER.min);
}

const zoneCache = new Map<string, { lo: number; hi: number } | null>();
/**
 * Karşıdan görünümde sokan çekme aralığı (0–1): güç çubuğundaki yeşil bölge.
 * Fizikle taranır; en geniş kesintisiz aralık döner.
 */
export function behindMakeZone(level: Level): { lo: number; hi: number } | null {
  const key = `${level.id}:${level.rim.x}:${level.rim.y}`;
  if (zoneCache.has(key)) return zoneCache.get(key)!;
  let best: { lo: number; hi: number } | null = null;
  let start = -1;
  const N = 200;
  for (let i = 0; i <= N + 1; i++) {
    const f = i / N;
    const made = i <= N && simulateShot(level, BEHIND_POWER.min + f * (BEHIND_POWER.max - BEHIND_POWER.min), BEHIND_ANGLE).made;
    if (made && start < 0) start = i;
    if (!made && start >= 0) {
      const z = { lo: start / N, hi: (i - 1) / N };
      if (!best || z.hi - z.lo > best.hi - best.lo) best = z;
      start = -1;
    }
  }
  zoneCache.set(key, best);
  return best;
}

/** Çocuğa gösterilen (yardımlı) yeşil bölge. */
export function behindShownZone(level: Level): { lo: number; hi: number } | null {
  const z = behindMakeZone(level);
  return z && { lo: Math.max(0, z.lo - BEHIND_ASSIST), hi: Math.min(1, z.hi + BEHIND_ASSIST) };
}

/** Yardım: gösterilen yeşil bölgedeki çekiş, gerçekten sokan aralığa doğrusal olarak taşınır. */
export function assistBehindPull(level: Level, f: number): number {
  const z = behindMakeZone(level);
  const s = behindShownZone(level);
  if (!z || !s || f < s.lo || f > s.hi) return f;
  const u = (f - s.lo) / (s.hi - s.lo);
  const pad = (z.hi - z.lo) * 0.15;
  return z.lo + pad + u * (z.hi - z.lo - 2 * pad);
}

type Props = {
  level: Level;
  /** Atış yolunun kaç saniyelik kısmı gösterilsin (0 = gösterme). */
  preview: number;
  disabled?: boolean;
  onShotEnd: (made: boolean) => void;
  onShotStart?: () => void;
  ballColor?: string;
  sky?: 'day' | 'storm' | 'space';
  /** Yan görünümde sahnenin üstüne çizilecek ek SVG (metre; y aşağı, 0 = tavan). */
  overlay?: ReactNode;
  /** 'side': kamera yanda (varsayılan) · 'behind': kamera atıcının arkasında, potaya karşıdan. */
  view?: ShotView;
  /** Yan görünümde sahne aynalanır (sağ köşeden atış). */
  mirror?: boolean;
  /** Yan görünümde pano yüzüyle görünür (köşeden atış: pano atış çizgisine paralel). */
  boardFace?: boolean;
  /** 'drag': sapan gibi geri çek (varsayılan) · 'meter': basılı tut, çubuk yeşildeyken bırak. */
  control?: 'drag' | 'meter';
};

/**
 * Şut sahnesi: parmağını ekranda geri çek, bırakınca şut gider. Fizik hoopPhysics'te;
 * bu bileşen sadece nişan, animasyon ve çizim yapar.
 */
export function DragShootCourt(props: Props) {
  const { level, disabled, onShotEnd, onShotStart, view = 'side', mirror = false, control = 'drag' } = props;
  const charge = useRef<{ start: number; id: number } | null>(null);
  const [meter, setMeter] = useState<number | null>(null);
  useRafLoop(control === 'meter' && meter !== null, () => {
    if (charge.current) setMeter(meterValue((performance.now() - charge.current.start) / 1000));
  });
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);
  const [shot, setShot] = useState<Shooter | null>(null);
  const [, setTick] = useState(0);
  const [flash, setFlash] = useState<'made' | 'miss' | null>(null);
  const [released, setReleased] = useState(false);
  const [missSide, setMissSide] = useState<'short' | 'long' | null>(null);
  const lastPull = useRef<number | null>(null);
  const reported = useRef(false);

  useRafLoop(!!shot, (dt) => {
    if (!shot) return;
    shot.step(dt);
    setTick((n) => n + 1);
    const s = shot.state;
    if (s.made && !flash) setFlash('made');
    if (s.done && !reported.current) {
      reported.current = true;
      if (!s.made) {
        setFlash('miss');
        setMissSide(s.missSide);
      } else setMissSide(null);
      window.setTimeout(() => {
        setShot(null);
        setFlash(null);
        setReleased(false);
        setMissSide(null);
        onShotEnd(s.made);
      }, 500);
    }
  });

  const box = () => svgRef.current?.getBoundingClientRect() ?? ({ width: 360, height: 300 } as DOMRect);
  const down = (e: RPointerEvent<SVGSVGElement>) => {
    if (disabled || shot) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    if (control === 'meter') {
      charge.current = { start: performance.now(), id: e.pointerId };
      setMeter(0);
      setMissSide(null);
      return;
    }
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setAim(null);
  };
  const move = (e: RPointerEvent<SVGSVGElement>) => {
    if (control === 'meter') return;
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) < MIN_PULL_PX) return setAim(null);
    setAim(view === 'behind' ? aimFromPullBehind(dy, box().height) : aimFromPull(mirror ? -dx : dx, dy, box().width));
  };
  const up = (e: RPointerEvent<SVGSVGElement>) => {
    if (control === 'meter') {
      const c = charge.current;
      if (!c || c.id !== e.pointerId) return;
      charge.current = null;
      const v = meterValue((performance.now() - c.start) / 1000);
      setMeter(null);
      if (disabled) return;
      lastPull.current = v;
      reported.current = false;
      onShotStart?.();
      setReleased(true);
      setShot(createShot(level, meterPower(level, v), METER.angle));
      return;
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!aim || disabled) return setAim(null);
    reported.current = false;
    onShotStart?.();
    setReleased(true);
    let power = aim.power;
    if (view === 'behind') {
      const f = (aim.power - BEHIND_POWER.min) / (BEHIND_POWER.max - BEHIND_POWER.min);
      lastPull.current = f;
      power = BEHIND_POWER.min + assistBehindPull(level, f) * (BEHIND_POWER.max - BEHIND_POWER.min);
    }
    setShot(createShot(level, power, aim.angle));
    setAim(null);
  };

  const ball: Vec = shot ? { x: shot.state.x, y: shot.state.y } : level.launch;
  const path = aim && props.preview > 0 ? previewPath(level, aim.power, aim.angle, props.preview) : [];
  const pull = !aim ? 0 : view === 'behind' ? (aim.power - BEHIND_POWER.min) / (BEHIND_POWER.max - BEHIND_POWER.min) : (aim.power - MIN_POWER) / (MAX_POWER - MIN_POWER);
  const handlers = { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up };
  const scene =
    view === 'behind' ? (
      <BehindScene {...props} svgRef={svgRef} handlers={handlers} ball={ball} path={path} pull={pull} aiming={!!aim} released={released} flash={flash} aim={aim} lastPull={lastPull.current} flight={shot ? true : false} />
    ) : (
      <SideScene {...props} svgRef={svgRef} handlers={handlers} ball={ball} path={path} pull={pull} aiming={!!aim} released={released} flash={flash} meter={control === 'meter' ? meter : undefined} lastPull={control === 'meter' ? lastPull.current : undefined} />
    );
  return (
    <div className="drag-court">
      {scene}
      <p className={`hint center${missSide ? ' drag-miss' : ''}`} role="status">
        {missSide
          ? t(missSide === 'short' ? (control === 'meter' ? 'games.drag.shortMeter' : 'games.drag.short') : control === 'meter' ? 'games.drag.longMeter' : 'games.drag.long')
          : t(control === 'meter' ? 'games.drag.howMeter' : view === 'behind' ? 'games.drag.howBehind' : 'games.drag.how')}
      </p>
    </div>
  );
}

type SceneProps = Props & {
  svgRef: React.RefObject<SVGSVGElement>;
  handlers: Record<string, (e: RPointerEvent<SVGSVGElement>) => void>;
  ball: Vec;
  path: Vec[];
  pull: number;
  aiming: boolean;
  released: boolean;
  flash: 'made' | 'miss' | null;
  aim?: Aim | null;
  lastPull?: number | null;
  flight?: boolean;
  /** Çubuklu atışta çubuk değeri (basılı değilse null). undefined: çubuk yok. */
  meter?: number | null;
};

function useJersey() {
  const { profile } = useAppState();
  return { color: TEAM_COLORS[profile?.teamColor ?? 'red'].main, number: profile?.jersey ?? '' };
}

/** Basketbol topu: dikiş çizgileriyle. */
function BallGlyph({ cx, cy, r, color }: { cx: number; cy: number; r: number; color?: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} fill={color ?? '#e8701a'} stroke="#7c2d12" strokeWidth={r * 0.12} />
      <path d={`M ${-r} 0 H ${r} M 0 ${-r} V ${r} M ${-r * 0.7} ${-r * 0.7} Q 0 0 ${-r * 0.7} ${r * 0.7} M ${r * 0.7} ${-r * 0.7} Q 0 0 ${r * 0.7} ${r * 0.7}`} fill="none" stroke="#5b2108" strokeWidth={r * 0.09} />
      <circle r={r} fill="url(#ballShine)" />
    </g>
  );
}

function SharedDefs({ sky }: { sky: 'day' | 'storm' | 'space' }) {
  return (
    <defs>
      <linearGradient id="gymWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={sky === 'space' ? '#0b1026' : sky === 'storm' ? '#1e293b' : '#cbd5e1'} />
        <stop offset="1" stopColor={sky === 'space' ? '#3b1d6e' : sky === 'storm' ? '#475569' : '#e2e8f0'} />
      </linearGradient>
      <linearGradient id="parquet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d9a35f" />
        <stop offset="1" stopColor="#b97c3d" />
      </linearGradient>
      <radialGradient id="ballShine" cx="35%" cy="30%" r="65%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// ---------------------------------------------------------------------------
// Yan görünüm (metre koordinatları; y aşağı)

function SideScene(p: SceneProps) {
  const { level, mirror = false, boardFace = false, sky = 'day' } = p;
  const jersey = useJersey();
  const W = level.w + 0.4;
  const H = level.h;
  const sy = (y: number) => H - y;
  const rimY = sy(level.rim.y);
  const rimC = level.rim.x + RIM_GAP / 2;
  const boardX = level.rim.x + RIM_GAP + BOARD_OFF;
  const floorY = sy(0);
  const shooterX = level.launch.x - 0.15;
  const holding = !p.released;
  return (
    <svg ref={p.svgRef} viewBox={`-0.2 0 ${W} ${H + 0.45}`} className="game-svg drag-svg" role="img" aria-label={t('games.drag.aria')} {...p.handlers}>
      <SharedDefs sky={sky} />
      <g transform={mirror ? `translate(${W - 0.4} 0) scale(-1 1)` : undefined}>
        {/* Salon: duvar, reklam bandı, parke */}
        <rect x={-0.2} y={0} width={W} height={H + 0.5} fill="url(#gymWall)" />
        {sky === 'space' && <Stars w={W} h={H - 0.6} />}
        <rect x={-0.2} y={floorY - 0.55} width={W} height={0.18} fill={sky === 'day' ? '#1e3a8a' : '#0f172a'} opacity={0.85} />
        <rect x={-0.2} y={floorY} width={W} height={0.5} fill="url(#parquet)" />
        {Array.from({ length: Math.ceil(W / 0.6) }, (_, i) => (
          <line key={i} x1={-0.2 + i * 0.6} y1={floorY} x2={-0.2 + i * 0.6 - 0.15} y2={floorY + 0.5} stroke="#a8743a" strokeWidth={0.012} />
        ))}
        {/* Üç sayı çizgisi atıcının ayağında */}
        <line x1={level.launch.x + 0.15} y1={floorY + 0.02} x2={level.launch.x + 0.15} y2={floorY + 0.12} stroke="#fff" strokeWidth={0.05} />
        {/* Engeller */}
        {level.walls.map((w, i) => (
          <line key={i} x1={w.x1} y1={sy(w.y1)} x2={w.x2} y2={sy(w.y2)} stroke="#475569" strokeWidth={0.12} strokeLinecap="round" />
        ))}
        {/* Pota: direk, kol, pano, çember, file */}
        {boardFace ? (
          <g>
            <rect x={rimC - 0.09} y={floorY - 0.05} width={0.18} height={0.05} fill="#334155" />
            <rect x={rimC - 0.07} y={sy(level.rim.y + 0.6)} width={0.14} height={level.rim.y + 0.6} fill="#475569" />
            <rect x={rimC - 0.9} y={sy(level.rim.y + BOARD_H + 0.15)} width={1.8} height={1.05} rx={0.03} fill="#f8fafc" fillOpacity={0.8} stroke="#0f172a" strokeWidth={0.04} />
            <rect x={rimC - 0.295} y={sy(level.rim.y + 0.45 + 0.15)} width={0.59} height={0.45} fill="none" stroke="#dc2626" strokeWidth={0.035} />
          </g>
        ) : (
          <g>
            <rect x={boardX + 0.3} y={sy(level.rim.y + BOARD_H * 0.7)} width={0.12} height={level.rim.y + BOARD_H * 0.7} fill="#475569" />
            <rect x={boardX + 0.25} y={floorY - 1.2} width={0.22} height={1.2} rx={0.04} fill="#1e3a8a" />
            <line x1={boardX + 0.3} y1={sy(level.rim.y + BOARD_H * 0.6)} x2={boardX + 0.04} y2={sy(level.rim.y + BOARD_H * 0.6)} stroke="#475569" strokeWidth={0.08} />
            {level.board && <rect x={boardX} y={sy(level.rim.y + BOARD_H)} width={0.06} height={BOARD_H + 0.05} fill="#e2e8f0" stroke="#334155" strokeWidth={0.015} />}
          </g>
        )}
        {/* File: çapraz örgü */}
        <g stroke="#f8fafc" strokeWidth={0.018} fill="none" opacity={0.95}>
          <path d={`M ${level.rim.x} ${rimY} L ${level.rim.x + 0.1} ${rimY + 0.42} L ${level.rim.x + RIM_GAP - 0.1} ${rimY + 0.42} L ${level.rim.x + RIM_GAP} ${rimY}`} />
          {[0.25, 0.5, 0.75].map((f) => (
            <g key={f}>
              <line x1={level.rim.x + RIM_GAP * f} y1={rimY} x2={level.rim.x + 0.1 + (RIM_GAP - 0.2) * Math.max(0, f - 0.25)} y2={rimY + 0.42} />
              <line x1={level.rim.x + RIM_GAP * f} y1={rimY} x2={level.rim.x + 0.1 + (RIM_GAP - 0.2) * Math.min(1, f + 0.25)} y2={rimY + 0.42} />
            </g>
          ))}
        </g>
        <ellipse cx={rimC} cy={rimY} rx={RIM_GAP / 2} ry={0.05} fill="none" stroke="#ea580c" strokeWidth={0.045} />
        {!boardFace && <line x1={level.rim.x + RIM_GAP} y1={rimY} x2={boardX} y2={rimY} stroke="#ea580c" strokeWidth={0.04} />}
        {/* Gölgeler */}
        <ellipse cx={p.ball.x} cy={floorY + 0.03} rx={0.18 * Math.max(0.3, 1 - p.ball.y / 6)} ry={0.04} fill="#000" opacity={0.18} />
        <ellipse cx={shooterX} cy={floorY + 0.03} rx={0.3} ry={0.05} fill="#000" opacity={0.2} />
        {/* Atıcı: bacaklar, şort, forma, kollar, baş */}
        <g transform={`translate(${shooterX} ${floorY})`}>
          <rect x={-0.13} y={-0.85} width={0.1} height={0.82} rx={0.04} fill="#8d5a3b" />
          <rect x={0.03} y={-0.85} width={0.1} height={0.82} rx={0.04} fill="#8d5a3b" />
          <rect x={-0.17} y={-0.05} width={0.16} height={0.06} rx={0.03} fill="#111827" />
          <rect x={0.01} y={-0.05} width={0.16} height={0.06} rx={0.03} fill="#111827" />
          <rect x={-0.2} y={-1.0} width={0.4} height={0.3} rx={0.06} fill="#1f2937" />
          <rect x={-0.19} y={-1.48} width={0.38} height={0.55} rx={0.1} fill={jersey.color} />
          <text y={-1.12} textAnchor="middle" fontSize={0.22} fontWeight={900} fill="#fff" transform={mirror ? 'scale(-1 1)' : undefined}>{jersey.number}</text>
          <line x1={0.12} y1={-1.4} x2={holding ? 0.18 : 0.42} y2={holding ? -1.75 : -1.95} stroke="#8d5a3b" strokeWidth={0.09} strokeLinecap="round" />
          <line x1={-0.1} y1={-1.4} x2={holding ? 0.05 : 0.3} y2={holding ? -1.8 : -1.9} stroke="#8d5a3b" strokeWidth={0.09} strokeLinecap="round" />
          <circle cy={-1.66} r={0.15} fill="#8d5a3b" />
          <path d="M -0.15 -1.7 Q 0 -1.86 0.15 -1.7" fill="#1f2937" />
        </g>
        {/* Önizleme yayı */}
        {p.path.length > 1 && (
          <path d={p.path.map((q, i) => `${i ? 'L' : 'M'} ${q.x} ${sy(q.y)}`).join(' ')} fill="none" stroke="#facc15" strokeWidth={0.06} strokeDasharray="0.12 0.1" strokeLinecap="round" />
        )}
        {p.overlay}
        <BallGlyph cx={p.ball.x} cy={sy(p.ball.y) - (p.released ? 0 : 0.2)} r={BALL_R * 1.3} color={p.ballColor} />
      </g>
      {p.meter !== undefined && <SideMeter level={level} value={p.meter} last={p.lastPull ?? null} W={W} H={H} />}
      {/* Güç çubuğu ve sonuç yazısı (aynalanmaz) */}
      {p.aiming && (
        <g>
          <rect x={0} y={0.25} width={2} height={0.16} rx={0.08} fill="#fff" opacity={0.85} />
          <rect x={0} y={0.25} width={2 * p.pull} height={0.16} rx={0.08} fill={p.pull > 0.85 ? '#ef4444' : '#22c55e'} />
        </g>
      )}
      {p.flash && (
        <text x={W / 2 - 0.2} y={0.9} textAnchor="middle" fontSize={0.6} fontWeight={900} fill={p.flash === 'made' ? '#16a34a' : '#dc2626'} stroke="#fff" strokeWidth={0.02}>
          {p.flash === 'made' ? t('games.drag.made') : t('games.drag.miss')}
        </text>
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Arkadan görünüm (tepeden, potaya karşıdan): perspektif izdüşümü, piksel koordinatları

const VW = 360;
const VH = 320;
const F = 470; // odak uzaklığı (px)
const CAM_BACK = 4.5; // kamera atıcının ne kadar arkasında (m)
const CAM_H = 1.75; // kamera yüksekliği (m)
const HORIZON = 200; // ufuk çizgisi (px)

function BehindScene(p: SceneProps) {
  const { level, sky = 'day' } = p;
  const jersey = useJersey();
  const camX = level.launch.x - CAM_BACK;
  const proj = (depthX: number, h: number, z = 0) => {
    const d = Math.max(0.3, depthX - camX);
    return { x: VW / 2 + (F * z) / d, y: HORIZON + (F * (CAM_H - h)) / d, s: F / d };
  };
  const rimC = level.rim.x + RIM_GAP / 2;
  const baseX = rimC + 1.575; // dip çizgi
  const boardX = level.rim.x + RIM_GAP + BOARD_OFF;
  const poly = (pts: { x: number; y: number }[]) => pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  // Zemin çizgileri
  const paint = [proj(baseX, 0, -2.45), proj(baseX, 0, 2.45), proj(baseX - 5.8, 0, 2.45), proj(baseX - 5.8, 0, -2.45)];
  const arc: { x: number; y: number }[] = [];
  for (let a = -78; a <= 78; a += 6) {
    const r = (a * Math.PI) / 180;
    arc.push(proj(rimC - 6.75 * Math.cos(r), 0, 6.75 * Math.sin(r)));
  }
  const rim = proj(rimC, level.rim.y);
  const rimFront = proj(level.rim.x, level.rim.y);
  const rimBack = proj(level.rim.x + RIM_GAP, level.rim.y);
  const bTL = proj(boardX, level.rim.y + BOARD_H, -0.9);
  const bBR = proj(boardX, level.rim.y - 0.15, 0.9);
  const sqTL = proj(boardX, level.rim.y + 0.45, -0.295);
  const sqBR = proj(boardX, level.rim.y, 0.295);
  const pole = proj(boardX + 1.0, 0);
  const poleTop = proj(boardX + 1.0, level.rim.y + 0.6);
  const ballP = proj(p.ball.x, p.ball.y);
  const shadow = proj(p.ball.x, 0);
  const behindRim = p.ball.x > rimC;
  const rimRx = (F * 0.225) / (rimC - camX);
  const ballEl = <BallGlyph cx={ballP.x} cy={ballP.y} r={Math.max(3, BALL_R * 1.25 * ballP.s)} color={p.ballColor} />;
  const floorTop = HORIZON + (F * CAM_H) / (baseX + 3 - camX);
  return (
    <svg ref={p.svgRef} viewBox={`0 0 ${VW} ${VH}`} className="game-svg drag-svg" role="img" aria-label={t('games.drag.ariaBehind')} {...p.handlers}>
      <SharedDefs sky={sky} />
      <rect width={VW} height={VH} fill="url(#gymWall)" />
      <rect y={floorTop - 14} width={VW} height={14} fill={sky === 'storm' ? '#0f172a' : '#1e3a8a'} opacity={0.85} />
      <rect y={floorTop} width={VW} height={VH - floorTop} fill="url(#parquet)" />
      {Array.from({ length: 13 }, (_, i) => {
        const z = -6 + i;
        const a = proj(baseX + 3, 0, z);
        const b = proj(camX + 0.6, 0, z * 1.0);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#a8743a" strokeWidth={0.7} opacity={0.5} />;
      })}
      <polygon points={poly(paint)} fill="#c2410c" fillOpacity={0.35} stroke="#fff" strokeWidth={2} />
      <polyline points={poly(arc)} fill="none" stroke="#fff" strokeWidth={2.4} />
      {/* Direk ve pano */}
      <rect x={pole.x - 4} y={poleTop.y} width={8} height={pole.y - poleTop.y} fill="#475569" />
      <rect x={bTL.x} y={bTL.y} width={bBR.x - bTL.x} height={bBR.y - bTL.y} rx={2} fill="#f8fafc" fillOpacity={0.85} stroke="#0f172a" strokeWidth={2} />
      <rect x={sqTL.x} y={sqTL.y} width={sqBR.x - sqTL.x} height={sqBR.y - sqTL.y} fill="none" stroke="#dc2626" strokeWidth={1.6} />
      {behindRim && ballEl}
      {/* File */}
      <path
        d={`M ${rim.x - rimRx} ${rim.y} L ${rim.x - rimRx * 0.6} ${rim.y + 0.42 * rim.s} L ${rim.x + rimRx * 0.6} ${rim.y + 0.42 * rim.s} L ${rim.x + rimRx} ${rim.y} M ${rim.x - rimRx * 0.3} ${rim.y} L ${rim.x - rimRx * 0.2} ${rim.y + 0.42 * rim.s} M ${rim.x + rimRx * 0.3} ${rim.y} L ${rim.x + rimRx * 0.2} ${rim.y + 0.42 * rim.s}`}
        fill="none"
        stroke="#f8fafc"
        strokeWidth={1.2}
      />
      <ellipse cx={rim.x} cy={(rimFront.y + rimBack.y) / 2} rx={rimRx} ry={Math.max(1.5, Math.abs(rimFront.y - rimBack.y) / 2)} fill="none" stroke="#ea580c" strokeWidth={2.6} />
      <ellipse cx={shadow.x} cy={shadow.y} rx={Math.max(2, 0.18 * shadow.s)} ry={Math.max(1, 0.05 * shadow.s)} fill="#000" opacity={0.2} />
      {p.overlay}
      {/* Atıcı (arkadan, omuzdan yukarısı) */}
      <g transform={`translate(${VW / 2 - 50} ${VH + 30})`}>
        <rect x={-46} y={-96} width={92} height={110} rx={26} fill={jersey.color} />
        <text y={-40} textAnchor="middle" fontSize={32} fontWeight={900} fill="#fff">{jersey.number}</text>
        <circle cy={-118} r={25} fill="#3b2314" />
        <line x1={34} y1={-84} x2={p.released ? 70 : 52} y2={p.released ? -185 : -140} stroke="#8d5a3b" strokeWidth={15} strokeLinecap="round" />
        <line x1={-34} y1={-84} x2={p.released ? -4 : 30} y2={p.released ? -165 : -138} stroke="#8d5a3b" strokeWidth={15} strokeLinecap="round" />
      </g>
      {!behindRim && ballEl}
      <PowerMeter level={level} pull={p.aiming ? p.pull : null} last={p.lastPull ?? null} />
      <SideInset level={level} aim={p.aim ?? null} ball={p.flight ? p.ball : null} />
      {p.flash && (
        <text x={VW / 2} y={48} textAnchor="middle" fontSize={30} fontWeight={900} fill={p.flash === 'made' ? '#16a34a' : '#dc2626'} stroke="#fff" strokeWidth={1}>
          {p.flash === 'made' ? t('games.drag.made') : t('games.drag.miss')}
        </text>
      )}
    </svg>
  );
}

/** Karşıdan görünüm: dikey güç çubuğu. Yeşil bölge = sokan güç; beyaz ok = şu anki çekiş, gri çizgi = son atış. */
function PowerMeter({ level, pull, last }: { level: Level; pull: number | null; last: number | null }) {
  const zone = behindShownZone(level);
  const x = VW - 34;
  const top = 64;
  const bottom = 292;
  const yOf = (f: number) => bottom - f * (bottom - top);
  return (
    <g pointerEvents="none" className="power-meter">
      <text x={x + 9} y={top - 10} textAnchor="middle" fontSize={13} fontWeight={900} fill="#0f172a" stroke="#fff" strokeWidth={3} paintOrder="stroke">
        {t('games.drag.power')}
      </text>
      <rect x={x} y={top} width={18} height={bottom - top} rx={9} fill="#fff" fillOpacity={0.9} stroke="#0f172a" strokeWidth={2} />
      <rect x={x + 2} y={top + 2} width={14} height={(bottom - top) * 0.25} rx={7} fill="#fecaca" />
      {zone && <rect x={x + 2} y={yOf(zone.hi)} width={14} height={(zone.hi - zone.lo) * (bottom - top)} rx={4} fill="#22c55e" />}
      {pull !== null && <rect x={x + 5} y={yOf(pull)} width={8} height={bottom - 2 - yOf(pull)} rx={4} fill={zone && pull >= zone.lo && pull <= zone.hi ? '#15803d' : '#f97316'} opacity={0.9} />}
      {last !== null && <line x1={x - 6} x2={x + 24} y1={yOf(last)} y2={yOf(last)} stroke="#475569" strokeWidth={2.5} strokeDasharray="3 2" />}
      {pull !== null && <path d={`M ${x - 12} ${yOf(pull) - 7} L ${x - 2} ${yOf(pull)} L ${x - 12} ${yOf(pull) + 7} Z`} fill="#0f172a" stroke="#fff" strokeWidth={1.5} />}
    </g>
  );
}

/** Karşıdan görünüm: köşede küçük "yandan" pencere; topun yayı ne kadar gittiğini gösterir. */
function SideInset({ level, aim, ball }: { level: Level; aim: Aim | null; ball: Vec | null }) {
  const X = 8, Y = 8, W = 132, H = 76;
  const x0 = level.launch.x - 0.4;
  const x1 = level.rim.x + RIM_GAP + BOARD_OFF + 0.5;
  const yMax = 5.2;
  const sx = (x: number) => X + ((x - x0) / (x1 - x0)) * W;
  const sy = (y: number) => Y + H - 6 - (y / yMax) * (H - 10);
  const path = aim ? previewPath(level, aim.power, aim.angle, 2.5) : [];
  const boardX = level.rim.x + RIM_GAP + BOARD_OFF;
  return (
    <g pointerEvents="none">
      <rect x={X} y={Y} width={W} height={H} rx={8} fill="#f8fafc" fillOpacity={0.92} stroke="#0f172a" strokeWidth={1.5} />
      <text x={X + 6} y={Y + 13} fontSize={10} fontWeight={800} fill="#475569">{t('games.drag.sideView')}</text>
      <line x1={X + 4} x2={X + W - 4} y1={sy(0)} y2={sy(0)} stroke="#a8743a" strokeWidth={2} />
      <line x1={sx(boardX)} x2={sx(boardX)} y1={sy(level.rim.y - 0.15)} y2={sy(level.rim.y + BOARD_H)} stroke="#0f172a" strokeWidth={2} />
      <line x1={sx(level.rim.x)} x2={sx(level.rim.x + RIM_GAP)} y1={sy(level.rim.y)} y2={sy(level.rim.y)} stroke="#ea580c" strokeWidth={3} strokeLinecap="round" />
      <circle cx={sx(level.launch.x)} cy={sy(0.9)} r={4} fill="#dc2626" />
      {path.length > 1 && (
        <polyline points={path.map((q) => `${sx(q.x).toFixed(1)},${sy(q.y).toFixed(1)}`).join(' ')} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" />
      )}
      {ball && <circle cx={sx(ball.x)} cy={sy(ball.y)} r={3.5} fill="#e8701a" stroke="#7c2d12" strokeWidth={1} />}
    </g>
  );
}

/** Yan görünüm: dikey atış çubuğu (sağ kenarda). Yeşil bölgede bırakılan atış girer. */
function SideMeter({ level, value, last, W, H }: { level: Level; value: number | null; last: number | null; W: number; H: number }) {
  const zone = meterShownZone(level);
  const x = W - 0.75;
  const top = 0.55;
  const bottom = H - 0.25;
  const yOf = (f: number) => bottom - f * (bottom - top);
  const inZone = value !== null && zone && value >= zone.lo && value <= zone.hi;
  return (
    <g pointerEvents="none">
      <rect x={x} y={top} width={0.34} height={bottom - top} rx={0.17} fill="#fff" fillOpacity={0.92} stroke="#0f172a" strokeWidth={0.04} />
      {zone && <rect x={x + 0.04} y={yOf(zone.hi)} width={0.26} height={(zone.hi - zone.lo) * (bottom - top)} rx={0.06} fill="#22c55e" />}
      {value !== null && <rect x={x + 0.09} y={yOf(value)} width={0.16} height={Math.max(0.02, bottom - 0.04 - yOf(value))} rx={0.08} fill={inZone ? '#15803d' : '#f97316'} />}
      {last !== null && value === null && <line x1={x - 0.1} x2={x + 0.44} y1={yOf(last)} y2={yOf(last)} stroke="#475569" strokeWidth={0.05} strokeDasharray="0.08 0.05" />}
      {value !== null && <path d={`M ${x - 0.26} ${yOf(value) - 0.13} L ${x - 0.04} ${yOf(value)} L ${x - 0.26} ${yOf(value) + 0.13} Z`} fill="#0f172a" stroke="#fff" strokeWidth={0.03} />}
    </g>
  );
}

/** Uzay gökyüzü: sabit yerlerde yıldızlar ve bir gezegen. */
function Stars({ w, h }: { w: number; h: number }) {
  const pts = Array.from({ length: 40 }, (_, i) => ({ x: ((i * 37) % 100) / 100 * w - 0.2, y: ((i * 61) % 97) / 97 * h, r: i % 5 === 0 ? 0.035 : 0.018 }));
  return (
    <g pointerEvents="none">
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#fff" opacity={i % 3 === 0 ? 0.9 : 0.55} />)}
      <circle cx={w * 0.22} cy={h * 0.25} r={0.38} fill="#f59e0b" opacity={0.85} />
      <ellipse cx={w * 0.22} cy={h * 0.25} rx={0.62} ry={0.12} fill="none" stroke="#fde68a" strokeWidth={0.04} opacity={0.8} />
    </g>
  );
}
