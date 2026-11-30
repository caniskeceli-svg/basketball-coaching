import { add, clamp, dist, distToSegment, lerpPt, scale, sub, unit, type Point } from '../lib/geom';
import { BASKET, COURT, MIDLINE_X, THREE_STRAIGHT_END_Y } from '../court/dimensions';

type Rng = () => number;
const pick = <T,>(rng: Rng, a: readonly T[]): T => a[Math.floor(rng() * a.length)]!;
const shuffle = <T,>(rng: Rng, a: readonly T[]): T[] => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

// ---------------------------------------------------------------------------
// Şut Ustası: güç çubuğu yeşil bölgedeyken bas.

export type ShotKind = 'close' | 'freeThrow' | 'three';
export const SHOT_ORDER: ShotKind[] = ['close', 'freeThrow', 'three'];
export const SHOT_POINTS: Record<ShotKind, number> = { close: 2, freeThrow: 1, three: 3 };
/** Uzak şut daha çok güç ister; yeşil bölgenin ortası. */
export const SHOT_TARGET: Record<ShotKind, number> = { close: 0.45, freeThrow: 0.62, three: 0.8 };
export const SHOTS_PER_GAME = 9;

/** Yeşil bölgenin yarı genişliği: üst üste isabet ettikçe daralır (min 0.05). */
export const zoneHalfWidth = (streak: number) => Math.max(0.05, 0.12 - streak * 0.015);

export type ShotOutcome = 'in' | 'short' | 'long';
export function shotOutcome(power: number, target: number, half: number): ShotOutcome {
  if (Math.abs(power - target) <= half) return 'in';
  return power < target ? 'short' : 'long';
}

/** Güç çubuğu 0→1→0 gider gelir. t saniye, hız (tur/sn). */
export const powerAt = (t: number, speed: number) => {
  const x = (t * speed) % 2;
  return x <= 1 ? x : 2 - x;
};

// ---------------------------------------------------------------------------
// Pas Yolu: açık pas yolunu bul.

export const LANE_RADIUS = 0.9;

export function isLaneOpen(from: Point, to: Point, defenders: Point[], r = LANE_RADIUS): boolean {
  return defenders.every((d) => distToSegment(d, from, to) > r);
}

export type PassRound = { offense: Point[]; holder: number; defenders: Point[] };

const PASS_SPOTS: Point[] = [
  { x: 7.5, y: 9 }, { x: 12.9, y: 6.4 }, { x: 2.1, y: 6.4 }, { x: 0.9, y: 1.4 }, { x: 14.1, y: 1.4 },
  { x: 10.3, y: 2.6 }, { x: 4.7, y: 2.6 }, { x: 10.6, y: 9.4 }, { x: 4.4, y: 9.4 },
];

/** Bir tur: 5 hücumcu, top birinde, savunmacılar bazı pas yollarını kapatır ama en az biri hep açık. */
export function makePassRound(rng: Rng, holderPos?: Point, level = 0): PassRound {
  for (let attempt = 0; attempt < 50; attempt++) {
    const spots = shuffle(rng, PASS_SPOTS).slice(0, 5).map((p) => ({ x: clamp(p.x + (rng() - 0.5), 0.6, 14.4), y: clamp(p.y + (rng() - 0.5), 0.8, 13) }));
    if (holderPos) spots[0] = holderPos;
    const holder = 0;
    const others = shuffle(rng, [1, 2, 3, 4]);
    const blockCount = Math.min(3, 2 + Math.floor(level / 4));
    const defenders = others.slice(0, blockCount).map((i) => {
      const a = spots[holder]!;
      const b = spots[i]!;
      const mid = lerpPt(a, b, 0.4 + rng() * 0.2);
      const n = unit({ x: -(b.y - a.y), y: b.x - a.x });
      return add(mid, scale(n, (rng() - 0.5) * 0.6));
    });
    const open = [1, 2, 3, 4].filter((i) => isLaneOpen(spots[holder]!, spots[i]!, defenders));
    const tooClose = defenders.some((d) => spots.some((s) => dist(s, d) < 1.0));
    if (open.length >= 1 && !tooClose) return { offense: spots, holder, defenders };
  }
  // Çok nadir: savunmasız tur
  return { offense: PASS_SPOTS.slice(0, 5), holder: 0, defenders: [] };
}

// ---------------------------------------------------------------------------
// 2 mi 3 mü?

/** Bu noktadan atılan şut kaç sayı? (Çizginin üstü 2 sayıdır.) */
export function pointsForShot(p: Point): 2 | 3 {
  if (p.y <= THREE_STRAIGHT_END_Y) return p.x < COURT.threeSideDist || p.x > COURT.width - COURT.threeSideDist ? 3 : 2;
  return dist(p, BASKET) > COURT.threeRadius ? 3 : 2;
}

/** Noktanın üç sayı çizgisine uzaklığı (karışık durumları sormamak için). */
export function distToThreeLine(p: Point): number {
  if (p.y <= THREE_STRAIGHT_END_Y) return Math.min(Math.abs(p.x - COURT.threeSideDist), Math.abs(p.x - (COURT.width - COURT.threeSideDist)));
  return Math.abs(dist(p, BASKET) - COURT.threeRadius);
}

export function randomShotSpot(rng: Rng): Point {
  for (;;) {
    const p = { x: 0.4 + rng() * 14.2, y: 0.5 + rng() * 10.5 };
    if (dist(p, BASKET) < 1.2) continue;
    if (distToThreeLine(p) >= 0.7) return p;
  }
}

// ---------------------------------------------------------------------------
// Ribaund Kap: kaçan şut çoğunlukla karşı tarafa düşer.

export const CATCH_RADIUS = 1.8;

export function reboundLanding(shooter: Point, rng: Rng): Point {
  const away = unit(sub(BASKET, shooter), { x: 0, y: 1 });
  const opposite = rng() < 0.7;
  const d = opposite ? 2.2 + rng() * 1.4 : 1.4 + rng() * 1.0;
  let dir = opposite ? away : scale(away, -1);
  // biraz saçılma
  const ang = (rng() - 0.5) * 0.7;
  dir = { x: dir.x * Math.cos(ang) - dir.y * Math.sin(ang), y: dir.x * Math.sin(ang) + dir.y * Math.cos(ang) };
  const p = add(BASKET, scale(dir, d));
  return { x: clamp(p.x, 0.6, 14.4), y: clamp(p.y, 0.7, 10) };
}

export function randomShooter(rng: Rng): Point {
  const spots: Point[] = [
    { x: 1.0, y: 1.4 }, { x: 14.0, y: 1.4 }, { x: 2.2, y: 6.2 }, { x: 12.8, y: 6.2 }, { x: 7.5, y: 8.8 }, { x: 4.6, y: 8.0 }, { x: 10.4, y: 8.0 },
  ];
  const s = pick(rng, spots);
  return { x: s.x + (rng() - 0.5) * 0.8, y: s.y + (rng() - 0.5) * 0.8 };
}

/** Karşı taraf mı? (öğretici ipucu için) */
export const isOppositeSide = (shooter: Point, landing: Point) => Math.sign(shooter.x - MIDLINE_X) !== Math.sign(landing.x - MIDLINE_X);

// ---------------------------------------------------------------------------
// Slalom: savunmacılar sağa sola gider; çarpmadan potaya ulaş.

export const SLALOM_START: Point = { x: 7.5, y: 26.4 };
export const SLALOM_GOAL_Y = 4.2;
export const SLALOM_HIT = 1.15;
export const SLALOM_LANES = [21.5, 16.5, 11.5, 7.0];

export function slalomDefender(i: number, t: number, run: number): Point {
  const speed = 0.9 + run * 0.18 + i * 0.12;
  const phase = i * 1.7;
  const amp = 5.6;
  return { x: MIDLINE_X + amp * Math.sin(t * speed + phase), y: SLALOM_LANES[i]! };
}

export function moveToward(p: Point, target: Point, maxStep: number): Point {
  const d = dist(p, target);
  if (d <= maxStep) return target;
  return add(p, scale(unit(sub(target, p)), maxStep));
}

// ---------------------------------------------------------------------------
// Hakem Ol

export const CALLS = ['travel', 'double', 'foul', 'out', 'threeSec', 'ok'] as const;
export type Call = (typeof CALLS)[number];

/** Durum kimliği → doğru karar. Metinler i18n'de: games.hakem.q.<id>.text / .why */
export const REF_SITUATIONS: Record<string, Call> = {
  steps3: 'travel',
  runNoDribble: 'travel',
  doubleStop: 'double',
  twoHands: 'double',
  paint5s: 'threeSec',
  paintLong: 'threeSec',
  armHit: 'foul',
  push: 'foul',
  charge: 'foul',
  lineStep: 'out',
  ballOut: 'out',
  pivot: 'ok',
  walkDribble: 'ok',
  armsUp: 'ok',
  bounceStop: 'ok',
};

export type RefQuestion = { id: string; answer: Call; options: Call[] };

export function makeRefQuiz(rng: Rng, count = 10): RefQuestion[] {
  return shuffle(rng, Object.keys(REF_SITUATIONS))
    .slice(0, count)
    .map((id) => {
      const answer = REF_SITUATIONS[id]!;
      const wrong = shuffle(rng, CALLS.filter((c) => c !== answer)).slice(0, 2);
      return { id, answer, options: shuffle(rng, [answer, ...wrong]) };
    });
}
