import type { Point } from '../lib/geom';
import type { DefenseId, OffenseId } from '../plays/schema';

/** Hücumun anlık durumu (yarım saha, pota üstte). */
export type OffenseState = {
  offense: Record<OffenseId, Point>;
  ball: OffenseId;
};

export type DefenderRole = 'onBall' | 'deny' | 'helpMidline' | 'helpPaint' | 'postBehind' | 'postSide';

export type DefenderPlacement = {
  id: DefenseId;
  guarding: OffenseId;
  pos: Point;
  role: DefenderRole;
};

/**
 * Genişletilebilir savunma tipi arayüzü. Şimdilik sadece adam adama var;
 * başka bir savunma eklemek için bu arayüzü uygulayan yeni bir nesne yeterli.
 */
export interface DefenseScheme {
  id: string;
  place(state: OffenseState): Record<DefenseId, DefenderPlacement>;
}
