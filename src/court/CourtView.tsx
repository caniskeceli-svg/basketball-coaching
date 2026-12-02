import { useRef, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { clamp, dist, type Point } from '../lib/geom';
import { boundsFor, viewBoxFor, type CourtKind } from './dimensions';
import { CourtMarkings } from './CourtMarkings';
import { ArrowShape } from './ArrowShape';
import { PLAYER_IDS, isOffense, type ArrowType, type PlayerId, type PlayerPositions } from '../plays/schema';
import { paletteFor, type CourtPalette } from '../state/theme';
import { useAppState } from '../state/AppState';
import { t } from '../i18n';

export type ArrowDraw = { key: string; type: ArrowType; points: Point[]; faded?: boolean };
export type Ghost = { key: string; id: PlayerId; pos: Point };

export type CourtViewProps = {
  court: CourtKind;
  players: PlayerPositions;
  ball?: Point | null;
  arrows?: ArrowDraw[];
  highlightId?: PlayerId | null;
  /** Vurgulu oyuncunun üstündeki yazı: verilmezse "<ad> · Sen buradasın", false ise hiç yazı yok. */
  youLabel?: string | false;
  ghosts?: Ghost[];
  /** Oyuncunun yanında kısa etiket (ör. savunma nedeni). */
  labels?: Partial<Record<PlayerId, string>>;
  /** Sürüklenebilir/dokunulabilir oyuncular. */
  interactiveIds?: readonly PlayerId[];
  onPlayerTap?: (id: PlayerId) => void;
  onDragStart?: (id: PlayerId, p: Point) => void;
  onDragMove?: (id: PlayerId, p: Point) => void;
  onDragEnd?: (id: PlayerId, p: Point) => void;
  onCourtTap?: (p: Point) => void;
  /** Ek SVG (metre koordinatında), oyuncuların altına çizilir. */
  underlay?: ReactNode;
  overlay?: ReactNode;
  ariaLabel?: string;
};

export const playerRadius = (court: CourtKind) => (court === 'full' ? 0.78 : 0.56);
const MIN_TOUCH_PX = 26; // yarıçap → en az 52 px dokunma hedefi

function PlayerGlyph({ id, p, r, pal, highlighted, ghost }: { id: PlayerId; p: Point; r: number; pal: CourtPalette; highlighted: boolean; ghost?: boolean }) {
  const off = isOffense(id);
  const n = id.slice(1);
  const fs = r * 1.15;
  return (
    <g transform={`translate(${p.x} ${p.y})`} opacity={ghost ? 0.55 : 1} className={ghost ? 'ghost' : undefined}>
      {highlighted && !ghost && (
        <>
          <circle r={r * 1.75} fill={pal.highlight} opacity={0.35} className="pulse" />
          <circle r={r * 1.32} fill="none" stroke={pal.highlight} strokeWidth={r * 0.22} />
        </>
      )}
      {ghost && <circle r={r * 1.25} fill="none" stroke="#16a34a" strokeWidth={0.1} strokeDasharray="0.25 0.18" />}
      {pal.glyphs === 'kid' ? (
        <>
          <circle r={r} fill={off ? pal.offenseFill : pal.defenseFill} stroke={pal.offenseStroke} strokeWidth={r * 0.13} />
          <text y={fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={800} fill={off ? pal.offenseText : pal.defenseText}>
            {n}
          </text>
          {!off && <circle r={r * 0.82} fill="none" stroke="#fff" strokeWidth={r * 0.06} strokeDasharray={`${r * 0.25} ${r * 0.18}`} />}
        </>
      ) : off ? (
        <>
          <circle r={r * 0.92} fill={pal.offenseFill} stroke={pal.offenseStroke} strokeWidth={r * 0.14} />
          <text y={fs * 0.36} textAnchor="middle" fontSize={fs * 0.95} fontWeight={700} fill={pal.offenseText}>
            {n}
          </text>
        </>
      ) : (
        <>
          <circle r={r} fill="#fbfbf8" opacity={0.01} />
          <g stroke={pal.defenseStroke} strokeWidth={r * 0.2} strokeLinecap="round">
            <line x1={-r * 0.62} y1={-r * 0.62} x2={r * 0.62} y2={r * 0.62} />
            <line x1={-r * 0.62} y1={r * 0.62} x2={r * 0.62} y2={-r * 0.62} />
          </g>
          <text x={r * 0.72} y={r * 0.95} fontSize={fs * 0.7} fontWeight={700} fill={pal.defenseText}>
            {n}
          </text>
        </>
      )}
    </g>
  );
}

function Ball({ p, pal }: { p: Point; pal: CourtPalette }) {
  return (
    <g transform={`translate(${p.x} ${p.y})`} pointerEvents="none">
      <circle r={0.3} fill={pal.ball} stroke="#7c2d12" strokeWidth={0.05} />
      <path d="M -0.3 0 L 0.3 0 M 0 -0.3 L 0 0.3" stroke="#7c2d12" strokeWidth={0.035} />
      <path d="M -0.2 -0.22 Q 0 0 -0.2 0.22 M 0.2 -0.22 Q 0 0 0.2 0.22" fill="none" stroke="#7c2d12" strokeWidth={0.035} />
    </g>
  );
}

type Box = { x: number; y: number; w: number; h: number };
function Pill({ x, y, text, bg, fg, fs, box }: { x: number; y: number; text: string; bg: string; fg: string; fs: number; box: Box }) {
  const w = Math.max(1, text.length * fs * 0.56 + fs * 0.9);
  const h = fs * 1.45;
  const cx = clamp(x, box.x + w / 2 + 0.05, box.x + box.w - w / 2 - 0.05);
  const cy = clamp(y, box.y + h / 2 + 0.05, box.y + box.h - h / 2 - 0.05);
  return (
    <g transform={`translate(${cx} ${cy})`} pointerEvents="none">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} opacity={0.94} />
      <text y={fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={700} fill={fg}>
        {text}
      </text>
    </g>
  );
}

export function CourtView(props: CourtViewProps) {
  const { court, players, ball, arrows = [], highlightId, ghosts = [], labels, interactiveIds = [] } = props;
  const { profile, settings } = useAppState();
  const pal = paletteFor(settings.theme, profile?.teamColor ?? 'red');
  const vb = viewBoxFor(court);
  const r = playerRadius(court);
  const svgRef = useRef<SVGSVGElement>(null);
  const gesture = useRef<{ id: PlayerId; pointerId: number; sx: number; sy: number; dragging: boolean; last: Point } | null>(null);
  const interactive = interactiveIds.length > 0 || !!props.onCourtTap;
  const bounds = boundsFor(court);

  const toCourt = (e: RPointerEvent): { p: Point; scale: number } | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const sp = svg.createSVGPoint();
    sp.x = e.clientX;
    sp.y = e.clientY;
    const q = sp.matrixTransform(m.inverse());
    return { p: { x: clamp(q.x, bounds.minX, bounds.maxX), y: clamp(q.y, bounds.minY, bounds.maxY) }, scale: m.a };
  };

  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    if (!interactive || gesture.current || !e.isPrimary || e.button !== 0) return;
    const c = toCourt(e);
    if (!c) return;
    const hit = Math.max(r * 1.3, MIN_TOUCH_PX / c.scale);
    let best: PlayerId | null = null;
    let bestD = Infinity;
    for (const id of interactiveIds) {
      const pp = players[id];
      if (!pp) continue;
      const d = dist(pp, c.p);
      if (d < hit && d < bestD) {
        best = id;
        bestD = d;
      }
    }
    if (best) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { id: best, pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, dragging: false, last: c.p };
    } else props.onCourtTap?.(c.p);
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    const c = toCourt(e);
    if (!c) return;
    g.last = c.p;
    if (!g.dragging && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 6) {
      g.dragging = true;
      props.onDragStart?.(g.id, c.p);
    }
    if (g.dragging) props.onDragMove?.(g.id, c.p);
  };
  const onUp = (e: RPointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    gesture.current = null;
    if (g.dragging) props.onDragEnd?.(g.id, toCourt(e)?.p ?? g.last);
    else props.onPlayerTap?.(g.id);
  };

  // Önce savunma, sonra hücum: hücumcunun numarası hep görünsün. Vurgulu oyuncu en üstte.
  const order = [...PLAYER_IDS.filter((id) => !isOffense(id)), ...PLAYER_IDS.filter(isOffense)].filter((id) => players[id] && id !== highlightId);
  if (highlightId && players[highlightId]) order.push(highlightId);
  const hp = highlightId ? players[highlightId] : undefined;
  const fs = court === 'full' ? 0.62 : 0.5;
  const name = profile?.name?.trim();

  return (
    <svg
      ref={svgRef}
      className={`court court-${court}${interactive ? ' court-interactive' : ''}`}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={props.ariaLabel ?? t('court.aria')}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={(e) => { if (gesture.current?.pointerId === e.pointerId) gesture.current = null; }}
    >
      <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill={pal.outside} />
      <CourtMarkings court={court} pal={pal} />
      {props.underlay}
      <g>
        {arrows.map((a) => (
          <ArrowShape
            key={a.key}
            type={a.type}
            points={a.points}
            color={a.type === 'pass' ? pal.passArrow : pal.arrow}
            startTrim={r * 1.05}
            endTrim={a.type === 'pass' ? r * 1.1 : r * 1.05}
            width={court === 'full' ? 0.12 : 0.09}
            opacity={a.faded ? 0.35 : 0.9}
          />
        ))}
      </g>
      {ghosts.map((g) => (
        <PlayerGlyph key={g.key} id={g.id} p={g.pos} r={r} pal={pal} highlighted={false} ghost />
      ))}
      {labels &&
        order.map((id) => {
          const l = labels[id];
          const p = players[id];
          if (!l || !p || id === highlightId) return null;
          return <Pill key={'l' + id} x={p.x} y={p.y + r + fs * 1.0} text={l} bg={id === highlightId ? pal.highlight : '#111827'} fg={id === highlightId ? '#111827' : '#ffffff'} fs={fs * 0.8} box={vb} />;
        })}

      {order.map((id) => (
        <PlayerGlyph key={id} id={id} p={players[id]!} r={r} pal={pal} highlighted={id === highlightId} />
      ))}
      {ball && <Ball p={ball} pal={pal} />}
      {/* Vurgulu oyuncunun etiketleri en üstte: başka oyuncuların altında kalmasın. */}
      {hp && (
        <g pointerEvents="none">
          {labels?.[highlightId!] && (
            <Pill x={hp.x} y={hp.y + r * 1.75 + fs * 0.7} text={labels[highlightId!]!} bg={pal.highlight} fg="#111827" fs={fs * 0.8} box={vb} />
          )}
          {props.youLabel !== false && (
            <Pill x={hp.x} y={hp.y - r * 1.75 - fs * 0.9} text={props.youLabel ?? (name ? `${name} · ${t('player.youAreHere')}` : t('player.youAreHere'))} bg={pal.highlight} fg="#111827" fs={fs} box={vb} />
          )}
        </g>
      )}
      {props.overlay}
    </svg>
  );
}
