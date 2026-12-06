import type { SkillId } from './model';

/**
 * Animasyonlu çalışma gösterimleri. Koordinatlar yarım saha metresi (x 0–15, y 0–14, pota üstte
 * (7.5, 1.575)). Her kare bir zaman noktasıdır; konumlar ve top bir sonraki kareye doğru
 * ara değerlenir. Hareket özellikleri (yay, sektirme, sıçrama, bakış, sayaç) kareden başlayan
 * bölüme, efektler (`fx`) karenin anına aittir. Metinler `skills.anim.<beceri>.s<n>` anahtarlarında.
 */
export type Vec = readonly [number, number];
export type ActorId = 'p' | 'a' | 'b' | 'd';
export type Holder = ActorId | 'rim' | 'board' | Vec;
export type Fx = 'swish' | 'miss' | 'catch' | 'hit' | 'steal' | 'check' | 'soft' | 'bounce' | 'star';
export type Say = 'next' | 'left' | 'right' | 'eyes' | 'one' | 'two' | 'echo';

export type Frame = {
  t: number;
  at?: Partial<Record<ActorId, Vec>>;
  ball?: Holder;
  /** Bu kareden sonrakine topun yay yüksekliği (m). */
  arc?: number;
  dribble?: boolean;
  jump?: ActorId;
  crouch?: boolean;
  wobble?: boolean;
  timer?: boolean;
  pulse?: boolean;
  look?: Vec | 'rim' | 'sign';
  step?: number;
  fx?: Fx;
  fxAt?: Holder;
  say?: Say;
  /** Konuşma balonunun sahibi (varsayılan çocuk). */
  sayOn?: ActorId;
  sign?: string;
};

export type Unit = 'rep' | 'set';
export type DrillAnim = {
  id: SkillId;
  actors: ActorId[];
  steps: number;
  reps: number;
  unit: Unit;
  hand?: 'L';
  cones?: Vec[];
  coneLabels?: string[];
  wall?: [Vec, Vec];
  signAt?: Vec;
  frames: Frame[];
};

type Key = Omit<Frame, 't'>;
/** Göreli sürelerle kare listesi: [süre, kare] — ilk kare 0 anındadır. */
function seq(first: Key, ...rest: [number, Key][]): Frame[] {
  let t = 0;
  return [{ t: 0, ...first }, ...rest.map(([dt, k]) => ({ t: (t += dt), ...k }))];
}

const RIM: Vec = [7.5, 1.575];
const UNDER: Vec = [7.5, 2.5];
const spot = (deg: number, r = 4.2): Vec => [+(7.5 + r * Math.cos((deg * Math.PI) / 180)).toFixed(2), +(1.575 + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)];

const FIVE = [170, 130, 90, 50, 10].map((d) => spot(d));

function midRangeFrames(): Frame[] {
  const out: [number, Key][] = [];
  FIVE.forEach((s, i) => {
    if (i > 0) out.push([0.7, { at: { p: s }, step: 2 }]);
    out.push([0.45, { ball: 'p', fx: 'catch', step: 1 }]);
    out.push([0.15, { arc: 2.2 }]);
    out.push([0.75, { ball: 'rim', fx: 'swish' }]);
    out.push([0.4, { ball: 'a' }]);
  });
  out.push([0.7, { at: { p: FIVE[0]! }, step: 2 }]);
  return seq({ at: { p: FIVE[0]!, a: [7.5, 3.0] }, ball: 'a', step: 0 }, [0.9, { step: 0 }], ...out);
}

const ZIG: Vec[] = [[5, 12], [9.5, 10], [5, 8], [9.5, 6], [5, 4]];
const zigPath = (side: number): Vec[] => ZIG.map(([x, y], i) => [x + (i % 2 === 0 ? 0.8 : -0.8) * side, y] as Vec);

/** Kanattan sektirerek turnike; side 1 sağdan (sağ el), -1 soldan (sol el). */
function layupFrames(side: 1 | -1): Frame[] {
  const x = (v: number) => +(7.5 + (v - 7.5) * side).toFixed(2);
  const P = (a: number, b: number): Vec => [x(a), b];
  return seq(
    { at: { p: P(11.6, 6.8), a: P(9.9, 1.1) }, ball: 'p', step: 0, dribble: true },
    [1.2, { at: { p: P(9.7, 3.9) }, step: 1 }],
    [0.35, { at: { p: P(9.0, 3.0) } }],
    [0.35, { at: { p: P(8.5, 2.4) }, jump: 'p', arc: 0.9 }],
    [0.45, { ball: 'board', fx: 'hit', step: 2 }],
    [0.25, { ball: 'rim', fx: 'swish' }],
    [0.35, { ball: UNDER }],
    [0.45, { ball: 'a', fx: 'catch' }],
    [1.0, { at: { p: P(11.6, 6.8) } }],
    [0.5, { ball: 'p', fx: 'catch' }],
    [0.5, {}],
  );
}

export const DRILLS: Record<SkillId, DrillAnim> = {
  layup: { id: 'layup', actors: ['p', 'a'], steps: 3, reps: 10, unit: 'rep', frames: layupFrames(1) },
  layupLeft: { id: 'layupLeft', actors: ['p', 'a'], steps: 3, reps: 10, unit: 'rep', hand: 'L', frames: layupFrames(-1) },
  closeShot: {
    id: 'closeShot', actors: ['p'], steps: 3, reps: 20, unit: 'rep',
    frames: seq(
      { at: { p: [8.9, 2.7] }, ball: 'p', step: 0 },
      [0.5, { arc: 1.2 }],
      [0.55, { ball: 'board', fx: 'hit' }],
      [0.25, { ball: 'rim', fx: 'swish' }],
      [0.35, { ball: UNDER, step: 1 }],
      [0.6, { at: { p: [6.1, 2.7] }, ball: 'p', fx: 'catch' }],
      [0.3, { arc: 1.2, step: 2 }],
      [0.55, { ball: 'board', fx: 'hit' }],
      [0.25, { ball: 'rim', fx: 'swish' }],
      [0.35, { ball: UNDER, step: 1 }],
      [0.6, { at: { p: [8.9, 2.7] }, ball: 'p', fx: 'catch' }],
      [0.6, {}],
    ),
  },
  midRange: { id: 'midRange', actors: ['p', 'a'], steps: 3, reps: 25, unit: 'rep', cones: FIVE, coneLabels: ['1', '2', '3', '4', '5'], frames: midRangeFrames() },
  longShot: {
    id: 'longShot', actors: ['p', 'a'], steps: 3, reps: 20, unit: 'rep',
    frames: seq(
      { at: { p: [7.5, 3.8], a: [6.2, 2.4] }, ball: 'p', step: 0 },
      [0.4, { arc: 1.8 }], [0.6, { ball: 'rim', fx: 'swish' }], [0.4, { ball: 'a' }], [0.45, { ball: 'p', fx: 'catch' }],
      [0.2, { arc: 1.8 }], [0.6, { ball: 'rim', fx: 'swish' }], [0.4, { ball: 'a', step: 1 }],
      [0.6, { at: { p: [7.5, 5.4] } }], [0.45, { ball: 'p', fx: 'catch' }],
      [0.2, { arc: 2.3 }], [0.7, { ball: 'rim', fx: 'swish' }], [0.4, { ball: 'a' }], [0.45, { ball: 'p', fx: 'catch' }],
      [0.2, { arc: 2.3 }], [0.7, { ball: 'rim', fx: 'swish' }], [0.4, { ball: 'a', step: 1 }],
      [0.6, { at: { p: [7.5, 7.2] } }], [0.45, { ball: 'p', fx: 'catch' }],
      [0.2, { arc: 2.8, step: 2 }], [0.8, { ball: 'rim', fx: 'miss' }], [0.45, { ball: [9.4, 3.4] }], [0.4, { ball: 'a' }],
      [0.6, { at: { p: [7.5, 5.4] } }], [0.45, { ball: 'p', fx: 'catch' }], [0.6, {}],
    ),
  },
  freeThrow: {
    id: 'freeThrow', actors: ['p', 'a'], steps: 4, reps: 10, unit: 'rep',
    frames: seq(
      { at: { p: [7.5, 7.7], a: [8.4, 2.6] }, ball: 'p', step: 0, pulse: true },
      [1.4, { step: 1, dribble: true }],
      [1.0, { step: 2, look: 'rim' }],
      [0.9, { step: 3, arc: 2.6 }],
      [0.8, { ball: 'rim', fx: 'swish' }],
      [0.4, { ball: 'a' }],
      [0.6, { ball: 'p', fx: 'catch' }],
      [0.5, {}],
    ),
  },
  dribbleStrong: {
    id: 'dribbleStrong', actors: ['p'], steps: 3, reps: 3, unit: 'set', signAt: [14.3, 6.5],
    frames: seq(
      { at: { p: [9.5, 6.5] }, ball: 'p', step: 0, look: 'sign', sign: '7' },
      [1.2, { step: 1, dribble: true, look: 'sign', timer: true }],
      [2.4, { step: 2, dribble: true, look: 'sign' }],
      [1.0, { at: { p: [9.5, 9.5] }, dribble: true, look: 'sign' }],
      [1.0, { at: { p: [9.5, 6.5] }, dribble: true, look: 'sign' }],
      [1.0, { at: { p: [9.5, 3.8] }, dribble: true, look: 'sign' }],
      [1.0, { at: { p: [9.5, 6.5] }, fx: 'check' }],
      [0.6, {}],
    ),
  },
  dribbleWeak: {
    id: 'dribbleWeak', actors: ['p'], steps: 3, reps: 3, unit: 'set', hand: 'L',
    frames: seq(
      { at: { p: [4, 12] }, ball: 'p', step: 0, dribble: true },
      [3.2, { at: { p: [4, 5] }, step: 1, dribble: true }],
      [1.6, { at: { p: [4, 12] }, step: 2, dribble: true }],
      [1.8, { dribble: true }],
      [0.4, { fx: 'check' }],
      [0.6, {}],
    ),
  },
  drive: {
    id: 'drive', actors: ['p', 'd'], steps: 3, reps: 10, unit: 'rep',
    frames: seq(
      { at: { p: [9.8, 7.2], d: [9.3, 5.9] }, ball: 'p', step: 0 },
      [0.9, { step: 1, dribble: true }],
      [0.6, { at: { p: [10.9, 5.6], d: [9.7, 5.6] }, dribble: true }],
      [0.6, { at: { p: [9.6, 3.6], d: [10.0, 4.9] }, step: 2 }],
      [0.35, { at: { p: [8.6, 2.5] }, jump: 'p', arc: 0.9 }],
      [0.45, { ball: 'board', fx: 'hit' }],
      [0.25, { ball: 'rim', fx: 'swish' }],
      [0.4, { ball: UNDER }],
      [0.5, { ball: 'p', at: { p: [8.4, 3.3] }, fx: 'catch', dribble: true }],
      [1.1, { at: { p: [9.8, 7.2], d: [9.3, 5.9] } }],
      [0.5, {}],
    ),
  },
  passing: {
    id: 'passing', actors: ['p'], steps: 3, reps: 60, unit: 'rep', wall: [[14.6, 4.5], [14.6, 9.5]],
    frames: seq(
      { at: { p: [10.2, 7] }, ball: 'p', step: 0 },
      [0.5, {}],
      [0.4, { ball: [14.35, 7], fx: 'hit' }],
      [0.45, { ball: 'p', fx: 'catch', step: 1 }],
      [0.5, {}],
      [0.4, { ball: [14.35, 7], fx: 'hit' }],
      [0.45, { ball: 'p', fx: 'catch', step: 2 }],
      [0.5, {}],
      [0.3, { ball: [13.0, 7], fx: 'bounce' }],
      [0.2, { ball: [14.35, 7.4], fx: 'hit' }],
      [0.45, { ball: 'p', fx: 'catch' }],
      [0.7, {}],
    ),
  },
  onBallD: {
    id: 'onBallD', actors: ['p'], steps: 3, reps: 4, unit: 'set', cones: [[3.6, 7], [11.4, 7]],
    frames: seq(
      { at: { p: [4.3, 7] }, step: 0, crouch: true },
      [1.0, { step: 1, crouch: true }],
      [1.6, { at: { p: [10.7, 7] }, step: 2, crouch: true, fx: 'check' }],
      [0.4, { step: 1, crouch: true }],
      [1.6, { at: { p: [4.3, 7] }, step: 2, crouch: true, fx: 'check' }],
      [0.6, { crouch: true }],
    ),
  },
  rebound: {
    id: 'rebound', actors: ['p'], steps: 3, reps: 15, unit: 'rep',
    frames: seq(
      { at: { p: [7.5, 3.6] }, ball: 'p', step: 0, crouch: true },
      [0.6, { arc: 1.4 }],
      [0.6, { ball: 'board', fx: 'hit', step: 1, jump: 'p' }],
      [0.55, { ball: 'p', fx: 'catch', at: { p: [7.5, 3.0] } }],
      [0.4, { step: 2, crouch: true }],
      [1.2, { at: { p: [7.5, 3.6] } }],
      [0.5, {}],
    ),
  },
  stealBlock: {
    id: 'stealBlock', actors: ['p', 'a', 'b'], steps: 3, reps: 2, unit: 'set',
    frames: seq(
      { at: { p: [7.5, 10.2], a: [3.3, 7.5], b: [11.7, 7.5] }, ball: 'a', step: 0, look: [7.5, 7.5] },
      [0.6, {}],
      [0.8, { ball: 'b', fx: 'catch', step: 1, at: { p: [7.5, 9.3] } }],
      [0.6, {}],
      [0.8, { ball: 'a', fx: 'catch' }],
      [0.6, { step: 2 }],
      [0.45, { ball: [7.5, 7.5], at: { p: [7.5, 7.8] }, fx: 'steal' }],
      [0.4, { ball: 'p' }],
      [0.6, { at: { p: [7.5, 10.2] }, ball: 'p' }],
      [0.5, { ball: 'a' }],
      [0.5, {}],
    ),
  },
  speed: {
    id: 'speed', actors: ['p'], steps: 3, reps: 6, unit: 'rep', cones: [[4, 13.2], [4, 3.2]],
    frames: seq(
      { at: { p: [4, 13.2] }, step: 0, crouch: true },
      [1.0, { step: 1 }],
      [1.1, { at: { p: [4, 3.2] }, step: 2, fx: 'check' }],
      [3.0, { at: { p: [4, 13.2] }, timer: true }],
      [0.5, {}],
    ),
  },
  agility: {
    id: 'agility', actors: ['p'], steps: 2, reps: 4, unit: 'set', cones: ZIG,
    frames: seq(
      { at: { p: [7.2, 13.4] }, step: 0 },
      ...zigPath(1).map((v): [number, Key] => [0.55, { at: { p: v } }]),
      [0.6, { at: { p: [7.2, 2.6] }, fx: 'check' }],
      [1.4, { at: { p: [7.2, 13.4] }, ball: 'p', step: 1 }],
      ...zigPath(1).map((v): [number, Key] => [0.7, { at: { p: v }, dribble: true }]),
      [0.7, { at: { p: [7.2, 2.6] }, fx: 'check', dribble: true }],
      [0.6, {}],
    ),
  },
  endurance: {
    id: 'endurance', actors: ['p'], steps: 3, reps: 5, unit: 'set',
    frames: seq(
      { at: { p: [1, 13] }, step: 0, timer: true },
      [1.2, { at: { p: [1, 1] }, timer: true }],
      [1.2, { at: { p: [14, 1] }, timer: true }],
      [1.2, { at: { p: [14, 13] }, timer: true }],
      [1.2, { at: { p: [1, 13] }, step: 1, timer: true, pulse: true }],
      [2.8, { at: { p: [1, 5] }, timer: true, pulse: true }],
      [1.6, { at: { p: [1, 13] }, step: 2, fx: 'check' }],
      [1.0, {}],
    ),
  },
  jump: {
    id: 'jump', actors: ['p'], steps: 3, reps: 10, unit: 'rep',
    frames: seq(
      { at: { p: [7.5, 8] }, step: 0, crouch: true },
      [0.8, { step: 1, jump: 'p' }],
      [0.7, { step: 2, crouch: true, fx: 'soft' }],
      [0.6, { step: 0, crouch: true }],
      [0.5, { step: 1, jump: 'p' }],
      [0.7, { step: 2, crouch: true, fx: 'soft' }],
      [0.8, {}],
    ),
  },
  balance: {
    id: 'balance', actors: ['p'], steps: 3, reps: 4, unit: 'set',
    frames: seq(
      { at: { p: [7.5, 8] }, step: 0, wobble: true, timer: true, say: 'left' },
      [2.6, { step: 1, wobble: true, timer: true, say: 'right', fx: 'check' }],
      [2.6, { step: 2, wobble: true, timer: true, say: 'eyes', fx: 'check' }],
      [2.6, { fx: 'star' }],
      [0.8, {}],
    ),
  },
  iq: {
    id: 'iq', actors: ['p', 'a', 'd'], steps: 3, reps: 10, unit: 'rep',
    frames: seq(
      { at: { p: [10.2, 7.4], a: [12.3, 3.6], d: [9.6, 6.4] }, ball: 'p', step: 0 },
      [0.6, {}],
      [0.5, { ball: 'a', fx: 'catch', step: 1 }],
      [0.9, { at: { p: [8.4, 3.0], d: [9.3, 5.4] }, step: 2 }],
      [0.45, { ball: 'p', fx: 'catch' }],
      [0.25, { arc: 1.0 }],
      [0.45, { ball: 'board', fx: 'hit' }],
      [0.25, { ball: 'rim', fx: 'swish' }],
      [0.4, { ball: UNDER }],
      [0.9, { at: { p: [10.2, 7.4], d: [9.6, 6.4] }, ball: 'p' }],
      [0.6, {}],
    ),
  },
  focus: {
    id: 'focus', actors: ['p', 'a'], steps: 3, reps: 3, unit: 'set', signAt: [7.5, 2.9],
    frames: seq(
      { at: { p: [7.5, 9.5], a: [7.5, 3.8] }, ball: 'p', step: 0, dribble: true, look: 'sign', sign: '3' },
      [1.2, { step: 1, dribble: true, look: 'sign', say: 'echo' }],
      [1.0, { dribble: true, look: 'sign', sign: '8' }],
      [0.8, { dribble: true, look: 'sign', say: 'echo' }],
      [1.0, { dribble: true, look: 'sign', sign: '5', step: 2 }],
      [0.8, { dribble: true, look: 'sign', say: 'echo' }],
      [1.0, { fx: 'check', sign: '5' }],
      [0.6, {}],
    ),
  },
  teamwork: {
    id: 'teamwork', actors: ['p', 'a', 'b'], steps: 3, reps: 10, unit: 'rep',
    frames: seq(
      { at: { p: [7.5, 8.6], a: [2.6, 4.2], b: [12.4, 4.2] }, ball: 'p', step: 0 },
      [0.6, {}],
      [0.6, { ball: 'a', fx: 'catch', say: 'one', sayOn: 'a' }],
      [0.6, { step: 1 }],
      [0.8, { ball: 'b', fx: 'catch', say: 'two', sayOn: 'b' }],
      [0.5, { step: 2, arc: 2.2 }],
      [0.8, { ball: 'rim', fx: 'swish' }],
      [0.5, { ball: UNDER }],
      [0.8, { ball: 'p' }],
      [0.6, {}],
    ),
  },
  confidence: {
    id: 'confidence', actors: ['p', 'a'], steps: 3, reps: 10, unit: 'rep',
    frames: seq(
      { at: { p: [11, 5.2], a: [3.6, 6] }, ball: 'p', step: 0 },
      [0.4, { arc: 2.2 }],
      [0.75, { ball: 'rim', fx: 'miss' }],
      [0.45, { ball: [9.8, 3], say: 'next', step: 1 }],
      [0.5, { ball: 'a' }],
      [1.2, { at: { p: [7.5, 12.5] } }],
      [0.6, { step: 2 }],
      [1.1, { at: { p: [4.4, 4.6] } }],
      [0.45, { ball: 'p', fx: 'catch' }],
      [0.2, { arc: 2.2 }],
      [0.75, { ball: 'rim', fx: 'swish' }],
      [0.4, { ball: 'a' }],
      [1.1, { at: { p: [11, 5.2] } }],
      [0.4, { ball: 'p' }],
      [0.4, {}],
    ),
  },
  discipline: {
    id: 'discipline', actors: ['p'], steps: 4, reps: 3, unit: 'set', cones: [[3, 10.5], [7.5, 6.5], [12, 10.5]], coneLabels: ['1', '2', '3'],
    frames: seq(
      { at: { p: [7.5, 13.3] }, ball: [7.9, 6.5], step: 0 },
      [1.0, { at: { p: [3.4, 10.3] }, pulse: true, timer: true }],
      [1.6, { fx: 'check', step: 1 }],
      [1.0, { at: { p: [7.1, 6.9] } }],
      [0.3, { ball: 'p', dribble: true, timer: true }],
      [1.6, { fx: 'check', step: 2 }],
      [1.0, { at: { p: [11.6, 10.3] }, ball: 'p' }],
      [0.2, { arc: 3 }],
      [1.0, { ball: 'rim', fx: 'swish' }],
      [0.5, { ball: UNDER, fx: 'check', fxAt: 'p', step: 3 }],
      [1.2, { fx: 'star', fxAt: 'p' }],
      [0.8, {}],
    ),
  },
};

export const RIM_POS = RIM;
export const BOARD_POS: Vec = [7.5, 1.25];
export const drillDuration = (d: DrillAnim) => d.frames[d.frames.length - 1]!.t;

export type ActorState = { id: ActorId; x: number; y: number; lift: number; crouch: boolean };
export type FxState = { kind: Fx; x: number; y: number; age: number };
export type DrillState = {
  actors: ActorState[];
  ball: { x: number; y: number; h: number } | null;
  step: number;
  look: Vec | null;
  timer: number | null;
  pulse: boolean;
  say: Say | null;
  sayOn: ActorId;
  sign: string | null;
  fx: FxState[];
};

const FX_LIFE = 0.7;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Karelerden ileri taşınmış konum ve top sahibi tabloları (bileşen başına bir kez hesaplanır). */
export function prepare(d: DrillAnim) {
  const pos: Record<ActorId, Vec>[] = [];
  const holders: (Holder | null)[] = [];
  const steps: number[] = [];
  const signs: (string | null)[] = [];
  let cur = {} as Record<ActorId, Vec>;
  let holder: Holder | null = null;
  let step = 0;
  let sign: string | null = null;
  for (const f of d.frames) {
    cur = { ...cur, ...(f.at as Record<ActorId, Vec>) };
    if (f.ball !== undefined) holder = f.ball;
    if (f.step !== undefined) step = f.step;
    if (f.sign !== undefined) sign = f.sign;
    pos.push(cur);
    holders.push(holder);
    steps.push(step);
    signs.push(sign);
  }
  return { pos, holders, steps, signs };
}
export type Prepared = ReturnType<typeof prepare>;

const isActor = (h: Holder): h is ActorId => typeof h === 'string' && h.length === 1;

function resolve(d: DrillAnim, h: Holder, at: Record<ActorId, Vec>): Vec {
  if (h === 'rim') return RIM;
  if (h === 'board') return BOARD_POS;
  if (isActor(h)) {
    const p = at[h] ?? RIM;
    return [p[0] + (h === 'p' && d.hand === 'L' ? -0.42 : 0.42), p[1] + 0.12];
  }
  return h;
}

/** t anındaki sahne (t çalışma süresi içinde döner). */
export function stateAt(d: DrillAnim, prep: Prepared, time: number): DrillState {
  const total = drillDuration(d);
  const t = total > 0 ? ((time % total) + total) % total : 0;
  const fr = d.frames;
  let i = 0;
  while (i < fr.length - 2 && fr[i + 1]!.t <= t) i++;
  const a = fr[i]!;
  const b = fr[Math.min(i + 1, fr.length - 1)]!;
  const span = Math.max(1e-6, b.t - a.t);
  const u = Math.min(1, Math.max(0, (t - a.t) / span));
  const ease = u * u * (3 - 2 * u);
  const pa = prep.pos[i]!;
  const pb = prep.pos[Math.min(i + 1, fr.length - 1)]!;
  const at = {} as Record<ActorId, Vec>;
  const actors: ActorState[] = d.actors.map((id) => {
    const s = pa[id] ?? [7.5, 7];
    const e = pb[id] ?? s;
    let x = lerp(s[0], e[0], ease);
    const y = lerp(s[1], e[1], ease);
    if (id === 'p' && a.wobble) x += Math.sin(time * 9) * 0.07;
    at[id] = [x, y];
    return { id, x, y, lift: a.jump === id ? Math.sin(Math.PI * u) : 0, crouch: id === 'p' && !!a.crouch };
  });

  let ball: DrillState['ball'] = null;
  const ha = prep.holders[i] ?? null;
  const hb = prep.holders[Math.min(i + 1, fr.length - 1)] ?? null;
  if (ha !== null) {
    const same = hb === null || (isActor(ha) && ha === hb);
    const from = same ? resolve(d, ha, at) : resolve(d, ha, pa);
    const to = same ? from : resolve(d, hb!, pb);
    const bu = same ? 0 : u;
    let h = 0;
    if (a.arc) h = a.arc * 4 * bu * (1 - bu);
    else if (a.dribble) {
      const k = Math.max(1, Math.round(span * 2.4));
      h = 0.9 * Math.abs(Math.cos(Math.PI * k * u));
    }
    const lift = isActor(ha) && same ? actors.find((x) => x.id === ha)?.lift ?? 0 : 0;
    ball = { x: lerp(from[0], to[0], bu), y: lerp(from[1], to[1], bu), h: h + lift * 1.2 };
  }

  const fx: FxState[] = [];
  for (let j = 0; j < fr.length; j++) {
    const f = fr[j]!;
    if (!f.fx) continue;
    const age = t - f.t;
    if (age < 0 || age > FX_LIFE) continue;
    const where = f.fxAt ?? (f.fx === 'swish' || f.fx === 'miss' ? 'rim' : f.fx === 'check' || f.fx === 'soft' || f.fx === 'star' ? 'p' : prep.holders[j] ?? 'p');
    const [x, y] = isActor(where) ? prep.pos[j]![where] ?? RIM : resolve(d, where, prep.pos[j]!);
    fx.push({ kind: f.fx, x, y, age: age / FX_LIFE });
  }

  return {
    actors,
    ball,
    step: prep.steps[i] ?? 0,
    look: a.look === 'rim' ? RIM : a.look === 'sign' ? d.signAt ?? null : a.look ?? null,
    timer: a.timer ? u : null,
    pulse: !!a.pulse,
    say: a.say ?? null,
    sayOn: a.sayOn ?? 'p',
    sign: prep.signs[i] ?? null,
    fx,
  };
}

/** Bir adımın ilk görüldüğü an (adım noktalarına tıklayınca atlamak için). */
export const stepStart = (d: DrillAnim, prep: Prepared, step: number) => d.frames[prep.steps.indexOf(step)]?.t ?? 0;
