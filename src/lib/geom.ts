export type Point = { x: number; y: number };

export const pt = (x: number, y: number): Point => ({ x, y });
export const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: Point, k: number): Point => ({ x: a.x * k, y: a.y * k });
export const len = (a: Point): number => Math.hypot(a.x, a.y);
export const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpPt = (a: Point, b: Point, t: number): Point => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

/** Birim vektör. Sıfır vektörde verilen yedek yönü döndürür. */
export function unit(a: Point, fallback: Point = { x: 0, y: -1 }): Point {
  const l = len(a);
  return l < 1e-9 ? fallback : { x: a.x / l, y: a.y / l };
}

/** p noktasının a-b doğru parçasına uzaklığı. */
export function distToSegment(p: Point, a: Point, b: Point): number {
  const ab = sub(b, a);
  const l2 = ab.x * ab.x + ab.y * ab.y;
  if (l2 < 1e-12) return dist(p, a);
  const t = clamp(((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / l2, 0, 1);
  return dist(p, { x: a.x + ab.x * t, y: a.y + ab.y * t });
}

/** Üçgen içinde mi (kenarlar dahil, küçük toleransla). */
export function inTriangle(p: Point, a: Point, b: Point, c: Point, tol = 1e-6): boolean {
  const s = (p1: Point, p2: Point, p3: Point) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = s(p, a, b);
  const d2 = s(p, b, c);
  const d3 = s(p, c, a);
  const hasNeg = d1 < -tol || d2 < -tol || d3 < -tol;
  const hasPos = d1 > tol || d2 > tol || d3 > tol;
  return !(hasNeg && hasPos);
}

export const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Catmull-Rom eğrisi ile kontrol noktalarından geçen yumuşak bir çoklu çizgi üretir. */
export function smoothPath(points: Point[], samplesPerSegment = 12): Point[] {
  if (points.length < 3) return points.slice();
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;
    for (let s = 0; s < samplesPerSegment; s++) {
      const t = s / samplesPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(points[points.length - 1]!);
  return out;
}

export function polyLength(poly: Point[]): number {
  let l = 0;
  for (let i = 1; i < poly.length; i++) l += dist(poly[i - 1]!, poly[i]!);
  return l;
}

/** Çoklu çizgi üzerinde, yay uzunluğunun f oranındaki nokta (0..1). */
export function pointAlong(poly: Point[], f: number): Point {
  if (poly.length === 0) return { x: 0, y: 0 };
  if (poly.length === 1 || f <= 0) return poly[0]!;
  const total = polyLength(poly);
  if (f >= 1 || total < 1e-9) return poly[poly.length - 1]!;
  let target = total * f;
  for (let i = 1; i < poly.length; i++) {
    const a = poly[i - 1]!;
    const b = poly[i]!;
    const d = dist(a, b);
    if (target <= d) return lerpPt(a, b, d < 1e-9 ? 0 : target / d);
    target -= d;
  }
  return poly[poly.length - 1]!;
}

/** Çoklu çizginin başından ve sonundan verilen uzunlukları keser. */
export function trimPoly(poly: Point[], startTrim: number, endTrim: number): Point[] {
  const total = polyLength(poly);
  if (total <= startTrim + endTrim + 0.05) return [];
  const a = startTrim / total;
  const b = 1 - endTrim / total;
  const out: Point[] = [pointAlong(poly, a)];
  let acc = 0;
  for (let i = 1; i < poly.length; i++) {
    acc += dist(poly[i - 1]!, poly[i]!);
    const f = acc / total;
    if (f > a && f < b) out.push(poly[i]!);
  }
  out.push(pointAlong(poly, b));
  return out;
}

/** Basit, tohumlu rastgele sayı üreteci (mulberry32). */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(rng: () => number, values: readonly T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
