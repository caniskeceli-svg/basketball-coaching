import type { Point } from '../../lib/geom';
import { SPOTS } from '../../engine/spots';
import type { PlayerId, PlayerPositions } from '../../plays/schema';
import type { AcademyId, Block, Lesson, Option, Scene, Tx } from '../types';
import type { Action } from '../branch';

/** İçerik yazımı için kısa yardımcılar. */
export const tx = (tr: string, en: string): Tx => ({ tr, en });
export const ok = (tr: string, en: string, whyTr: string, whyEn: string): Option => ({ text: { tr, en }, ok: true, why: { tr: whyTr, en: whyEn } });
export const no = (tr: string, en: string, whyTr: string, whyEn: string): Option => ({ text: { tr, en }, why: { tr: whyTr, en: whyEn } });
/** Seçeneğe sahadaki sonucunu ekler (branch.ts hesaplar ve animasyonla gösterir). */
export const br = (o: Option, act: Action[], risky?: true): Option => ({ ...o, act, ...(risky ? { risky } : {}) });
export const learn = (tr: string, en: string, scene?: Scene, you?: PlayerId): Block => ({ t: 'learn', text: { tr, en }, ...(scene ? { scene } : {}), ...(you ? { you } : {}) });
export const P = (x: number, y: number): Point => ({ x, y });
export const S = SPOTS;
export const step = (play: string, n: number): Scene => ({ play, step: n });
export const sit = (situation: string): Scene => ({ situation });
/** Elle diziliş: yarım saha. */
export const scene = (players: PlayerPositions, ball: PlayerId | Point | null, court: 'half' | 'full' = 'half'): Scene => ({ players, ball, court });

type Def = Omit<Lesson, 'academy' | 'unit' | 'v' | 'review' | 'src'> & { src?: string[]; v?: number };

/** Bir ünitenin derslerini yazar: akademi, ünite, sürüm ve inceleme durumu ortak. */
export function unit(academy: AcademyId, unitId: string, defs: Def[]): Lesson[] {
  return defs.map((d) => ({ ...d, academy, unit: unitId, v: d.v ?? 1, review: 'internal', src: d.src ?? ['app-team'] }));
}
