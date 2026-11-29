import type { Point } from '../lib/geom';
import type { OffenseId } from '../plays/schema';

/** Yarım sahada sık kullanılan hücum noktaları (4 dış 1 iç temel diziliş). */
export const SPOTS = {
  top: { x: 7.5, y: 9 },
  rWing: { x: 12.9, y: 6.4 },
  lWing: { x: 2.1, y: 6.4 },
  lCorner: { x: 0.8, y: 1.4 },
  rCorner: { x: 14.2, y: 1.4 },
  rBlock: { x: 10.3, y: 2.4 },
  lBlock: { x: 4.7, y: 2.4 },
  rSlot: { x: 10.6, y: 8.6 },
  lSlot: { x: 4.4, y: 8.6 },
  rElbow: { x: 10.1, y: 5.8 },
  lElbow: { x: 4.9, y: 5.8 },
} as const satisfies Record<string, Point>;

export const BASE_FORMATION: Record<OffenseId, Point> = {
  O1: SPOTS.top,
  O2: SPOTS.rWing,
  O3: SPOTS.lWing,
  O4: SPOTS.lCorner,
  O5: SPOTS.rBlock,
};
