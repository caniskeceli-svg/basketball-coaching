import { BASKET, COURT, THREE_STRAIGHT_END_Y } from '../../court/dimensions';
import type { Point } from '../../lib/geom';

/**
 * Perspektifli izdüşüm: kamera yarım sahanın arkasında, potaya doğru bakar (pota üstte).
 * Saha metresi (x, y, z) → ekran pikseli. Hem retro (B) hem modern (C) görünüm kullanır.
 */
export type Projection = { w: number; h: number; top: number; bottom: number; nearScale: number; farScale: number; /** Kameranın gösterdiği derinlik (m): oyun çoğunlukla üç sayı çizgisi civarında. */ depthMax: number };

export function makeProjection(w: number, h: number, opts: Partial<Projection> = {}): Projection {
  return { w, h, top: h * 0.2, bottom: h * 0.96, nearScale: w / 16.5, farScale: w / 24, depthMax: 11.5, ...opts };
}

/** y (0 = dip çizgi) → derinlik oranı (0 = pota, 1 = kameranın alt kenarı). */
const depth = (p: Projection, y: number) => Math.min(1.4, Math.max(-0.1, y / p.depthMax));

export function scaleAt(p: Projection, y: number): number {
  const d = depth(p, y);
  return p.farScale + (p.nearScale - p.farScale) * d;
}

export function project(p: Projection, x: number, y: number, z = 0): { x: number; y: number; s: number } {
  const d = depth(p, y);
  const s = scaleAt(p, y);
  // Uzak kısım biraz sıkışık (perspektif): eğri bir derinlik.
  const sy = p.top + (p.bottom - p.top) * (d * 0.82 + d * d * 0.18);
  return { x: p.w / 2 + (x - COURT.width / 2) * s, y: sy - z * s * 0.82, s };
}

/** Saha çizgileri (metre cinsinden çoklu çizgiler). */
export function courtLines(): Point[][] {
  const W = COURT.width;
  const H = COURT.halfLength;
  const lines: Point[][] = [];
  lines.push([{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }, { x: 0, y: 0 }]);
  const pw = COURT.paintWidth / 2;
  lines.push([{ x: 7.5 - pw, y: 0 }, { x: 7.5 - pw, y: COURT.freeThrowDist }, { x: 7.5 + pw, y: COURT.freeThrowDist }, { x: 7.5 + pw, y: 0 }]);
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 28) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / n;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
  lines.push(arc(7.5, COURT.freeThrowDist, COURT.freeThrowCircleRadius, 0, Math.PI));
  // Üç sayı çizgisi: köşelerde düz, sonra yay.
  const side = COURT.threeSideDist;
  const a0 = Math.atan2(THREE_STRAIGHT_END_Y - BASKET.y, W - side - BASKET.x);
  const a1 = Math.PI - a0;
  lines.push([{ x: side, y: 0 }, { x: side, y: THREE_STRAIGHT_END_Y }, ...arc(BASKET.x, BASKET.y, COURT.threeRadius, a1, a0, 40), { x: W - side, y: 0 }]);
  lines.push(arc(7.5, H, COURT.centerCircleRadius, Math.PI, 2 * Math.PI));
  lines.push(arc(BASKET.x, BASKET.y, COURT.restrictedRadius, 0, Math.PI, 16));
  return lines;
}

/** Çoklu çizgiyi sık örnekler (perspektifte eğri çizgiler düzgün görünsün). */
export function densify(line: Point[], step = 0.15): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i]!;
    const b = line[i + 1]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let k = 0; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  out.push(line[line.length - 1]!);
  return out;
}
