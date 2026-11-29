import { pointAlong, polyLength, smoothPath, sub, trimPoly, unit, type Point } from '../lib/geom';
import type { ArrowType } from '../plays/schema';

const toD = (pts: Point[]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(3)} ${p.y.toFixed(3)}`).join(' ');

/** Top sürme için zikzak çizgi (son kısım düz kalır ki ok ucu net görünsün). */
function zigzag(poly: Point[], amp = 0.2, wave = 0.55): Point[] {
  const total = polyLength(poly);
  const straight = Math.min(0.6, total * 0.25);
  const n = Math.max(2, Math.floor((total - straight) / (wave / 2)));
  const out: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const f = ((total - straight) * i) / n / total;
    const p = pointAlong(poly, f);
    const q = pointAlong(poly, Math.min(1, f + 0.01));
    const d = unit(sub(q, p));
    const side = i === 0 || i === n ? 0 : i % 2 ? 1 : -1;
    out.push({ x: p.x - d.y * amp * side, y: p.y + d.x * amp * side });
  }
  out.push(poly[poly.length - 1]!);
  return out;
}

export function ArrowShape({
  type,
  points,
  color,
  startTrim,
  endTrim,
  width = 0.09,
  opacity = 1,
}: {
  type: ArrowType;
  points: Point[];
  color: string;
  startTrim: number;
  endTrim: number;
  width?: number;
  opacity?: number;
}) {
  const poly = trimPoly(smoothPath(points), startTrim, endTrim);
  if (poly.length < 2) return null;
  const end = poly[poly.length - 1]!;
  const before = pointAlong(poly, Math.max(0, 1 - 0.3 / Math.max(0.3, polyLength(poly))));
  const dir = unit(sub(end, before));
  const nrm = { x: -dir.y, y: dir.x };
  const head = 0.42;
  let line = poly;
  if (type === 'dribble') line = zigzag(poly);
  const common = { fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (type === 'screen') {
    const bar = 0.45;
    return (
      <g opacity={opacity}>
        <path d={toD(line)} {...common} />
        <line x1={end.x + nrm.x * bar} y1={end.y + nrm.y * bar} x2={end.x - nrm.x * bar} y2={end.y - nrm.y * bar} stroke={color} strokeWidth={width * 1.8} strokeLinecap="round" />
      </g>
    );
  }
  // Ok ucu çizginin üzerine binmesin diye çizgiyi biraz kısalt.
  const shaft = trimPoly(line, 0, head * 0.6);
  const tip = end;
  const b1 = { x: end.x - dir.x * head + nrm.x * head * 0.5, y: end.y - dir.y * head + nrm.y * head * 0.5 };
  const b2 = { x: end.x - dir.x * head - nrm.x * head * 0.5, y: end.y - dir.y * head - nrm.y * head * 0.5 };
  return (
    <g opacity={opacity}>
      <path d={toD(shaft.length >= 2 ? shaft : line)} {...common} strokeDasharray={type === 'pass' ? '0.28 0.22' : undefined} />
      <path d={`M ${tip.x} ${tip.y} L ${b1.x} ${b1.y} L ${b2.x} ${b2.y} Z`} fill={color} />
    </g>
  );
}
