import { dist, type Point } from '../../lib/geom';
import { BASKET, COURT, THREE_STRAIGHT_END_Y } from '../../court/dimensions';

export { BASKET };
export const RIM_HEIGHT = 3.05;
/** Yarım saha sınırları (oyuncular bu kutuda kalır). */
export const BOUNDS = { minX: 0.3, maxX: COURT.width - 0.3, minY: 0.3, maxY: COURT.halfLength - 0.3 };
/** Top kontrolü (check) noktası: tepede, üç sayı çizgisinin dışında. */
export const CHECK_SPOT: Point = { x: 7.5, y: 9.4 };

/** Hücumda boşluk için kullanılan noktalar. */
export const SPACING_SPOTS: Point[] = [
  { x: 2.3, y: 6.2 }, // sol kanat
  { x: 12.7, y: 6.2 }, // sağ kanat
  { x: 1.0, y: 1.7 }, // sol köşe
  { x: 14.0, y: 1.7 }, // sağ köşe
  { x: 7.5, y: 8.9 }, // tepe
  { x: 4.3, y: 8.3 }, // sol omuz
  { x: 10.7, y: 8.3 }, // sağ omuz
];

/** Şut 2 mi 3 mü (FIBA çizgisi; köşede düz kısım). */
export function shotPoints(p: Point): 2 | 3 {
  if (p.y <= THREE_STRAIGHT_END_Y) return p.x < COURT.threeSideDist || p.x > COURT.width - COURT.threeSideDist ? 3 : 2;
  return dist(p, BASKET) > COURT.threeRadius ? 3 : 2;
}

export const clampToCourt = (p: Point): Point => ({
  x: Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, p.x)),
  y: Math.min(BOUNDS.maxY, Math.max(BOUNDS.minY, p.y)),
});
