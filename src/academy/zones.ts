import { BASKET, COURT, MIDLINE_X, PAINT_HALF_WIDTH } from '../court/dimensions';
import { dist, type Point } from '../lib/geom';
import type { ZoneId } from './types';

/** Üç sayı çizgisinin dışı mı? (FIBA: köşede 6,6 m düz çizgi, yayda 6,75 m) */
export function outsideThree(p: Point): boolean {
  if (p.y > 14) return false;
  const straight = p.x < COURT.threeSideDist || p.x > COURT.width - COURT.threeSideDist;
  const belowArcStart = p.y <= BASKET.y + 1.4; // köşe bölgesi: yan çizgiye paralel düz kısım
  if (belowArcStart) return straight;
  return dist(p, BASKET) > COURT.threeRadius;
}

/**
 * Bir nokta istenen bölgede mi? Yarım sahada pota üstte (y küçük). `ballX` top tarafı / yardım
 * tarafı için topun x'i (orta çizgi x = 7,5).
 */
export function inZone(zone: ZoneId, p: Point, ballX = MIDLINE_X): boolean {
  const onCourt = p.x >= 0 && p.x <= COURT.width && p.y >= 0 && p.y <= COURT.length;
  switch (zone) {
    case 'outOfBounds':
      return !onCourt;
    case 'paint':
      return Math.abs(p.x - MIDLINE_X) <= PAINT_HALF_WIDTH && p.y >= 0 && p.y <= COURT.freeThrowDist;
    case 'restricted':
      return dist(p, BASKET) <= COURT.restrictedRadius + 0.3;
    case 'ftLine':
      return Math.abs(p.y - COURT.freeThrowDist) <= 0.7 && Math.abs(p.x - MIDLINE_X) <= PAINT_HALF_WIDTH + 0.3;
    case 'threeOut':
      return onCourt && p.y <= 14 && outsideThree(p);
    case 'threeIn':
      return onCourt && p.y <= 14 && !outsideThree(p);
    case 'frontcourt':
      return onCourt && p.y < 14;
    case 'backcourt':
      return onCourt && p.y > 14;
    case 'centerCircle':
      return dist(p, { x: MIDLINE_X, y: 14 }) <= COURT.centerCircleRadius + 0.3;
    case 'corner':
      return onCourt && p.y <= 3.2 && (p.x <= 2.6 || p.x >= COURT.width - 2.6);
    case 'wing':
      return onCourt && p.y > 3.2 && p.y <= 9 && (p.x <= 4.2 || p.x >= COURT.width - 4.2);
    case 'top':
      return onCourt && Math.abs(p.x - MIDLINE_X) <= 3 && p.y >= 7.4 && p.y <= 11.5;
    case 'ballSide':
      return onCourt && p.y <= 14 && (ballX < MIDLINE_X ? p.x < MIDLINE_X : p.x > MIDLINE_X);
    case 'helpSide':
      return onCourt && p.y <= 14 && (ballX < MIDLINE_X ? p.x > MIDLINE_X : p.x < MIDLINE_X);
  }
}

/** Bölgenin "doğru cevap" gösterimi için örnek bir iç nokta. */
export function zoneSample(zone: ZoneId, ballX = MIDLINE_X): Point {
  const m: Record<ZoneId, Point> = {
    paint: { x: 7.5, y: 3.5 },
    restricted: { x: 7.5, y: 2.2 },
    ftLine: { x: 7.5, y: 5.8 },
    threeOut: { x: 7.5, y: 10.2 },
    threeIn: { x: 7.5, y: 6.5 },
    frontcourt: { x: 7.5, y: 8 },
    backcourt: { x: 7.5, y: 20 },
    centerCircle: { x: 7.5, y: 14 },
    corner: { x: 1.2, y: 1.6 },
    wing: { x: 2.2, y: 6.4 },
    top: { x: 7.5, y: 9.2 },
    outOfBounds: { x: -0.6, y: 6 },
    ballSide: { x: ballX < 7.5 ? 3 : 12, y: 6 },
    helpSide: { x: ballX < 7.5 ? 12 : 3, y: 6 },
  };
  return m[zone];
}
