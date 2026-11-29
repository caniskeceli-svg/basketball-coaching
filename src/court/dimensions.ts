import type { Point } from '../lib/geom';

/**
 * FIBA saha ölçüleri (metre). Koordinat sistemi:
 * x: 0 → 15 (sol yan çizgiden sağa), y: 0 → 28 (üstteki dip çizgiden aşağı).
 * Hücum her zaman üstteki potaya hücum eder. Yarım saha y: 0 → 14.
 */
export const COURT = {
  width: 15,
  length: 28,
  halfLength: 14,
  basketFromBaseline: 1.575,
  rimRadius: 0.225,
  backboardFromBaseline: 1.2,
  backboardWidth: 1.8,
  threeRadius: 6.75,
  threeSideDist: 0.9,
  paintWidth: 4.9,
  freeThrowDist: 5.8,
  freeThrowCircleRadius: 1.8,
  centerCircleRadius: 1.8,
  restrictedRadius: 1.25,
  lineWidth: 0.05,
} as const;

export const MIDLINE_X = COURT.width / 2;
export const BASKET: Point = { x: MIDLINE_X, y: COURT.basketFromBaseline };
export const BASKET_FAR: Point = { x: MIDLINE_X, y: COURT.length - COURT.basketFromBaseline };
export const PAINT_HALF_WIDTH = COURT.paintWidth / 2;

/** Üç sayı çizgisinin düz kısmının bittiği y (yayla kesişim). */
export const THREE_STRAIGHT_END_Y =
  COURT.basketFromBaseline +
  Math.sqrt(COURT.threeRadius ** 2 - (MIDLINE_X - COURT.threeSideDist) ** 2);

export type CourtKind = 'half' | 'full';

/** Görünüm kutusu (metre): saha dışında da biraz yer bırakır (çizgi dışı atışlar için). */
export function viewBoxFor(court: CourtKind): { x: number; y: number; w: number; h: number } {
  const m = 1.0;
  const h = court === 'half' ? COURT.halfLength + 0.6 : COURT.length;
  return { x: -m, y: -1.2, w: COURT.width + 2 * m, h: h + 1.2 + (court === 'half' ? 0 : 1.6) };
}

/** Oyuncuların konabileceği sınırlar. */
export function boundsFor(court: CourtKind): { minX: number; maxX: number; minY: number; maxY: number } {
  return {
    minX: -0.7,
    maxX: COURT.width + 0.7,
    minY: -0.7,
    maxY: court === 'half' ? COURT.halfLength : COURT.length + 0.7,
  };
}
