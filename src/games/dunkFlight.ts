/**
 * Smaç Uçuşu: potaya uçarken savunmacıların uzanan kollarından topu kaçır.
 * Oyun mekaniği cxong/Dunkman'dan (MIT, Ludum Dare 46) uyarlandı: kol savurma desenleri,
 * zorluk artışı, can ve dokunulmazlık süresi aynı mantıkla çalışır. Çizim ve dokunmatik
 * kontrol bu projeye özeldir. Bkz. THIRD_PARTY_NOTICES.md.
 *
 * Saf mantık: sabit 60 kare/sn adımlarla ilerler, test edilebilir.
 */
import { makeRng } from '../lib/geom';

export const WIDTH = 240;
export const HEIGHT = 136;
export const CX = WIDTH / 2;
export const CY = HEIGHT / 2;
/** Topun merkezden en fazla uzaklığı (orijinaldeki D). */
export const REACH = 40;
/** Çarpışma yarıçapları: orijinalden biraz küçük (8 yaşındaki bir çocuk için). */
export const BALL_R = 7;
export const HAND_R = 7;
const HIT_FRAMES = 60;
const SWEEP = Math.PI;

type Swipe = { x: number; y: number; th: number; w: number; h: number };
const H1: Swipe[] = [
  { x: WIDTH - 30, y: 40, th: Math.PI / 2, w: 60, h: 0 },
  { x: WIDTH - 15, y: HEIGHT / 2, th: Math.PI / 2, w: 60, h: 0 },
];
const H2: Swipe[] = [
  { x: WIDTH - 40, y: 30, th: Math.PI / 2, w: 80, h: 0 },
  { x: WIDTH - 20, y: 40, th: Math.PI / 2, w: 70, h: 50 },
  { x: WIDTH - 40, y: HEIGHT / 2, th: Math.PI / 2, w: 80, h: 0 },
  { x: WIDTH - 40, y: HEIGHT / 2, th: Math.PI / 2, w: 80, h: 0 },
];
const H3: Swipe[] = [
  { x: WIDTH - 40, y: 0, th: Math.PI / 2, w: 80, h: HEIGHT / 2 },
  { x: WIDTH - 30, y: HEIGHT / 2, th: Math.PI / 2, w: 60, h: HEIGHT / 2 },
];

const inoutquad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const outquad = (t: number) => 1 - (1 - t) * (1 - t);

export type Hand = { cx: number; cy: number; theta: number; w: number; h: number; speed: number; flip: number; counter: number; x: number; y: number };
export type DunkState = {
  frame: number;
  length: number;
  lives: number;
  ball: { x: number; y: number; sx: number; sy: number; ex: number; ey: number; lerp: number; hitc: number; angle: number };
  hands: Hand[];
  nextpat: number;
  rng: () => number;
  done: boolean;
  won: boolean;
  /** Bu karede top çarptı mı (ses/titreşim için). */
  hitNow: boolean;
};

export function createDunk(seed: number, opts: { seconds?: number; lives?: number } = {}): DunkState {
  return {
    frame: 0,
    length: Math.round((opts.seconds ?? 40) * 60),
    lives: opts.lives ?? 3,
    ball: { x: CX, y: CY, sx: CX, sy: CY, ex: CX, ey: CY, lerp: 8, hitc: 0, angle: 0 },
    hands: [],
    nextpat: 0,
    rng: makeRng(seed),
    done: false,
    won: false,
    hitNow: false,
  };
}

/** Hedef noktayı merkez çevresindeki daireye sığdırır. */
export function clampTarget(x: number, y: number): { x: number; y: number } {
  const dx = x - CX;
  const dy = y - CY;
  const d = Math.hypot(dx, dy);
  if (d <= REACH) return { x, y };
  return { x: CX + (dx / d) * REACH, y: CY + (dy / d) * REACH };
}

function addHand(s: DunkState, sw: Swipe) {
  const tt = s.frame;
  s.nextpat = 100 - (tt * 30) / s.length;
  const speedDiv = 110 - (tt * 20) / s.length;
  let { x, w, y, h } = sw;
  if (s.rng() < 0.5) {
    x = WIDTH - x;
    w = -w;
  }
  if (s.rng() < 0.5) {
    y = HEIGHT - y;
    h = -h;
  }
  let flip = 0;
  if (w > 0) flip += 1;
  if (h > 0) flip += 2;
  s.hands.push({ cx: x, cy: y, theta: sw.th, w, h, speed: Math.PI / speedDiv, flip, counter: 0, x, y });
}

const pick = <T,>(s: DunkState, a: T[]) => a[Math.floor(s.rng() * a.length)]!;
function addTwo(s: DunkState, a: Swipe[]) {
  const first = pick(s, a);
  let second = pick(s, a);
  for (let i = 0; i < 10 && second === first; i++) second = pick(s, a);
  addHand(s, first);
  addHand(s, second);
}

function spawn(s: DunkState) {
  const tt = s.frame;
  if (s.nextpat > 0) {
    s.nextpat -= 1;
    return;
  }
  if (tt <= 100) return;
  // Orijinalde 500 karelik 11 dilim; burada oyun süresine ölçeklenir.
  const phase = Math.floor((tt / s.length) * 11);
  switch (phase) {
    case 0: addHand(s, pick(s, H1)); break;
    case 1: addHand(s, pick(s, H2)); break;
    case 2: addHand(s, pick(s, H2)); addHand(s, pick(s, H1)); break;
    case 3: addTwo(s, H2); break;
    case 4: addHand(s, pick(s, H3)); break;
    case 5:
    case 6: addHand(s, pick(s, H3)); addHand(s, pick(s, H2)); break;
    case 7: addHand(s, pick(s, H2)); addTwo(s, H1); break;
    case 8: addTwo(s, H2); addHand(s, pick(s, H1)); break;
    default: addHand(s, pick(s, H3)); addHand(s, pick(s, H2)); addHand(s, pick(s, H1));
  }
}

/** Bir kare ilerletir. target: topun gitmek istediği nokta (clampTarget ile sınırlanır). */
export function stepDunk(s: DunkState, target: { x: number; y: number }): DunkState {
  if (s.done) return s;
  s.hitNow = false;
  s.frame += 1;
  const b = s.ball;
  const tg = clampTarget(target.x, target.y);
  if (Math.abs(b.ex - tg.x) > 0.5 || Math.abs(b.ey - tg.y) > 0.5) {
    b.lerp = 0;
    b.sx = b.x;
    b.sy = b.y;
    b.ex = tg.x;
    b.ey = tg.y;
  }
  if (b.lerp < 8) {
    b.lerp += 1;
    const t = outquad(b.lerp / 8);
    b.x = b.sx + (b.ex - b.sx) * t;
    b.y = b.sy + (b.ey - b.sy) * t;
  }
  b.angle += 0.12;
  if (b.hitc > 0) b.hitc -= 1;

  spawn(s);
  for (const h of s.hands) {
    h.counter += h.speed;
    const t = inoutquad(Math.min(1, h.counter / SWEEP)) * SWEEP;
    h.x = Math.cos(h.theta + t) * h.w + h.cx;
    h.y = Math.sin(h.theta + t) * h.h + h.cy;
  }
  const onBall = (h: Hand) => Math.hypot(h.x - b.x, h.y - b.y) < HAND_R + BALL_R && b.hitc === 0;
  const hitter = s.hands.find(onBall);
  if (hitter) {
    b.hitc = HIT_FRAMES;
    s.lives -= 1;
    s.hitNow = true;
  }
  s.hands = s.hands.filter((h) => h.counter <= SWEEP && h !== hitter);
  if (s.lives <= 0) {
    s.done = true;
    s.won = false;
  } else if (s.frame >= s.length) {
    s.done = true;
    s.won = true;
  }
  return s;
}

export const dunkProgress = (s: DunkState) => Math.min(1, s.frame / s.length);
/** Puan: smaç olursa 100 + kalan can başına 20; olmazsa ulaşılan yüzde. */
export const dunkScore = (s: DunkState) => (s.won ? 100 + 20 * s.lives : Math.floor(dunkProgress(s) * 100));
