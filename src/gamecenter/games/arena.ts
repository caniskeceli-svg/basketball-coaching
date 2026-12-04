/**
 * Üstten görünüş arcade yarım saha motoru (Jam Arena, Street Battle, Boss Battle ortak çekirdeği).
 * Birim metre; pota (7,5; 1,575). Özgün, deterministik (tohumlu) ve React'ten bağımsız.
 * Kurallar her oyunun modunda: süre/puan hedefi, turbo, ateşlenme, özel hareket, patron yetenekleri.
 */
import { burst, clamp, dist, drawFx, label, rng, segDist, stepFx, token, topCourt, type Floater, type Particle } from '../draw';
import type { Cue, Input } from '../types';

export const K = 40; // piksel/metre
export const BASKET = { x: 7.5, y: 1.575 };
export const AW = 15 * K, AH = 14 * K;

export type Body = {
  team: 0 | 1; num: number; x: number; y: number; vx: number; vy: number;
  human: boolean; speed: number; shooting: number; defense: number; reach: number;
  turbo: number; stun: number; jump: number; cooldown: number; color: string; name?: string;
};
export type BallState =
  | { k: 'held'; by: number }
  | { k: 'shot'; by: number; sx: number; sy: number; t: number; dur: number; made: boolean; pts: number; dunk: boolean }
  | { k: 'pass'; from: number; to: number; sx: number; sy: number; t: number; dur: number }
  | { k: 'loose'; x: number; y: number; vx: number; vy: number; t: number };

export type ArenaRules = {
  /** Sayı değerleri: street için 1/2. */
  inside: number; outside: number;
  /** Rakip ateşlenebilir mi, kullanıcı ateşlenir mi. */
  onFire: boolean;
  /** Pas düğmesi: 'pass' (takım) ya da 'cross' (çalım). */
  actionA: 'pass' | 'cross';
  makeItTakeIt: boolean;
  shotClock: number;
};

export type Arena = {
  rules: ArenaRules; r: () => number; bodies: Body[]; ball: BallState; offense: 0 | 1;
  score: [number, number]; cleared: boolean; clock: number; shotClock: number;
  streak: number; fire: number; meter: number; combo: number; dunks: number; steals: number; turnovers: number;
  ankle: number; threes: number; makes: number; shots: number;
  parts: Particle[]; floats: Floater[]; cues: Cue[]; shake: number; banner: { text: string; t: number } | null;
  difficulty: number; pause: number; events: string[];
};

export function makeBody(p: Partial<Body> & Pick<Body, 'team' | 'num' | 'x' | 'y' | 'color'>): Body {
  return { vx: 0, vy: 0, human: false, speed: 6.2, shooting: 0.6, defense: 0.5, reach: 1.1, turbo: 1, stun: 0, jump: 0, cooldown: 0, ...p };
}

export function createArena(seed: number, difficulty: number, rules: ArenaRules, bodies: Body[]): Arena {
  const a: Arena = { rules, r: rng(seed), bodies, ball: { k: 'held', by: 0 }, offense: 0, score: [0, 0], cleared: true, clock: 0, shotClock: rules.shotClock,
    streak: 0, fire: 0, meter: 0, combo: 0, dunks: 0, steals: 0, turnovers: 0, ankle: 0, threes: 0, makes: 0, shots: 0,
    parts: [], floats: [], cues: [], shake: 0, banner: null, difficulty, pause: 0, events: [] };
  checkBall(a, 0);
  return a;
}

const teamOf = (a: Arena, t: 0 | 1) => a.bodies.map((b, i) => [b, i] as const).filter(([b]) => b.team === t);
export const human = (a: Arena) => a.bodies.findIndex((b) => b.human);
const holderIdx = (a: Arena) => (a.ball.k === 'held' ? a.ball.by : -1);
const isThree = (x: number, y: number) => (y <= 2.99 ? x < 0.9 || x > 14.1 : dist(x, y, BASKET.x, BASKET.y) > 6.75);

/** Top yeni hücuma tepede verilir (check). */
export function checkBall(a: Arena, team: 0 | 1) {
  a.offense = team;
  a.cleared = true;
  a.shotClock = a.rules.shotClock;
  const off = teamOf(a, team);
  const def = teamOf(a, team === 0 ? 1 : 0);
  off.forEach(([b], i) => { b.x = off.length === 1 ? 7.5 : i === 0 ? 7.5 : 11.8; b.y = off.length === 1 ? 9.2 : i === 0 ? 9.4 : 6.2; b.vx = b.vy = 0; });
  def.forEach(([b], i) => { const m = off[i]?.[0] ?? off[0]![0]; b.x = m.x + (BASKET.x - m.x) * 0.18; b.y = m.y - 1.2; b.vx = b.vy = 0; });
  // Kullanıcı hücumdaysa top ona, değilse rakibin ilk oyuncusuna.
  const h = off.find(([b]) => b.human) ?? off[0]!;
  a.ball = { k: 'held', by: h[1] };
  a.pause = 0.8;
}

function chance(a: Arena, shooter: Body, x: number, y: number): number {
  const d = dist(x, y, BASKET.x, BASKET.y);
  let p = d < 1.6 ? 0.78 : d < 3.5 ? 0.6 : d < 6.75 ? 0.46 : 0.36;
  p *= 0.75 + shooter.shooting * 0.5;
  const defenders = a.bodies.filter((b) => b.team !== shooter.team);
  const close = Math.min(...defenders.map((b) => dist(b.x, b.y, x, y)));
  if (close < 1.2) p *= 0.5; else if (close < 2) p *= 0.78;
  if (shooter.human && a.fire > 0) p = Math.min(0.95, p * 1.35);
  return clamp(p, 0.05, 0.95);
}

function shoot(a: Arena, idx: number, dunk: boolean) {
  const s = a.bodies[idx]!;
  if (!a.cleared) { a.floats.push({ x: s.x * K, y: s.y * K - 20, text: 'ÇIKAR!', life: 0.9, color: '#facc15' }); return; }
  const three = !dunk && isThree(s.x, s.y);
  let p = chance(a, s, s.x, s.y);
  if (dunk) p = clamp(0.92 - (Math.min(...a.bodies.filter((b) => b.team !== s.team).map((b) => dist(b.x, b.y, s.x, s.y))) < 0.9 ? 0.35 : 0), 0.4, 0.97);
  // Blok: yakındaki zıplayan savunmacı
  const blocker = a.bodies.find((b) => b.team !== s.team && b.jump > 0 && dist(b.x, b.y, s.x, s.y) < b.reach + 0.3);
  if (blocker && a.r() < 0.45 + blocker.defense * 0.4) {
    a.ball = { k: 'loose', x: s.x, y: s.y, vx: (a.r() - 0.5) * 8, vy: 4 + a.r() * 3, t: 0 };
    a.cues.push('hit'); a.shake = 6;
    a.floats.push({ x: s.x * K, y: s.y * K - 20, text: 'BLOK!', life: 1, color: '#f43f5e', size: 22 });
    a.events.push(blocker.human ? 'block-by-user' : 'blocked');
    return;
  }
  const made = a.r() < p;
  const d = dist(s.x, s.y, BASKET.x, BASKET.y);
  const pts = three ? a.rules.outside : a.rules.inside;
  a.ball = { k: 'shot', by: idx, sx: s.x, sy: s.y, t: 0, dur: dunk ? 0.35 : 0.55 + d * 0.06, made, pts, dunk };
  if (s.human) a.shots++;
  s.jump = dunk ? 0.6 : 0.35;
  a.cues.push(dunk ? 'power' : 'tick');
}

function score(a: Arena, b: BallState & { k: 'shot' }) {
  const s = a.bodies[b.by]!;
  a.score[s.team] += b.pts;
  a.cues.push(b.dunk ? 'dunk' : b.pts > a.rules.inside ? 'swish' : 'score');
  burst(a.parts, BASKET.x * K, BASKET.y * K, b.dunk ? '#f97316' : '#facc15', b.dunk ? 40 : 18, b.dunk ? 260 : 160, a.r);
  if (b.dunk) { a.shake = 14; a.banner = { text: 'SMAÇ!', t: 1.2 }; if (s.human) a.dunks++; }
  a.floats.push({ x: BASKET.x * K, y: BASKET.y * K + 30, text: '+' + b.pts, life: 1, color: '#fff', size: 26 });
  if (s.human) {
    a.makes++;
    if (b.pts > a.rules.inside) a.threes++;
    a.streak++;
    a.combo++;
    a.meter = Math.min(1, a.meter + 0.25);
    if (a.rules.onFire && a.streak >= 3 && a.fire <= 0) { a.fire = 20; a.banner = { text: 'ATEŞLENDİN!', t: 1.6 }; a.cues.push('combo'); a.events.push('onfire'); }
  } else if (s.team !== a.bodies[human(a)]?.team) { a.streak = 0; a.fire = 0; }
  a.events.push(s.team === 0 ? 'score-home' : 'score-away');
  const next = a.rules.makeItTakeIt ? s.team : (s.team === 0 ? 1 : 0);
  checkBall(a, next);
}

export function turnover(a: Arena, toIdx: number, x: number, y: number) {
  const prev = a.offense;
  a.ball = { k: 'held', by: toIdx };
  a.offense = a.bodies[toIdx]!.team;
  a.cleared = !isInsideArc(x, y) || a.offense === prev;
  a.shotClock = a.rules.shotClock;
  if (a.offense !== prev) {
    if (a.bodies[toIdx]!.human) { a.steals++; a.events.push('steal-by-user'); }
    if (prev === a.bodies[human(a)]?.team) { a.turnovers++; a.streak = 0; a.events.push('turnover'); }
  }
}
const isInsideArc = (x: number, y: number) => !isThree(x, y);

/** Kullanıcı girdisi: yön, A (pas/çalım ya da savunmada çalma), B (şut/blok), C (turbo), S (özel). */
export function stepArena(a: Arena, input: Input, dt: number, ai: (a: Arena, i: number) => { mx: number; my: number; A?: boolean; B?: boolean; C?: boolean }) {
  a.clock += dt;
  stepFx(a.parts, a.floats, dt, 400);
  a.shake = Math.max(0, a.shake - dt * 30);
  if (a.banner) { a.banner.t -= dt; if (a.banner.t <= 0) a.banner = null; }
  if (a.pause > 0) { a.pause -= dt; return; }
  a.fire = Math.max(0, a.fire - dt);
  a.shotClock -= dt;
  const hi = human(a);
  if (a.shotClock <= 0 && a.ball.k === 'held') {
    const def = teamOf(a, a.offense === 0 ? 1 : 0)[0]!;
    a.cues.push('buzzer');
    a.floats.push({ x: 7.5 * K, y: 6 * K, text: 'SÜRE!', life: 1.2, color: '#f87171', size: 26 });
    if (a.offense === a.bodies[hi]?.team) { a.turnovers++; a.streak = 0; }
    checkBall(a, def[0].team);
    return;
  }
  a.bodies.forEach((b, i) => {
    b.stun = Math.max(0, b.stun - dt); b.jump = Math.max(0, b.jump - dt); b.cooldown = Math.max(0, b.cooldown - dt);
    let mx = 0, my = 0, A = false, B = false, C = false;
    if (b.human) {
      mx = (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0);
      my = (input.held.has('down') ? 1 : 0) - (input.held.has('up') ? 1 : 0);
      A = input.pressed.has('a'); B = input.pressed.has('b'); C = input.held.has('c');
    } else ({ mx, my, A = false, B = false, C = false } = ai(a, i));
    if (b.stun > 0) { mx = my = 0; A = B = false; }
    const len = Math.hypot(mx, my) || 1;
    const turbo = C && b.turbo > 0.05;
    if (turbo) b.turbo = Math.max(0, b.turbo - dt * 0.45); else b.turbo = Math.min(1, b.turbo + dt * 0.2);
    const sp = b.speed * (turbo ? 1.45 : 1) * (holderIdx(a) === i ? 0.88 : 1) * (b.human && a.fire > 0 ? 1.1 : 1);
    b.vx += ((mx / len) * sp - b.vx) * Math.min(1, dt * 10);
    b.vy += ((my / len) * sp - b.vy) * Math.min(1, dt * 10);
    b.x = clamp(b.x + b.vx * dt, 0.4, 14.6);
    b.y = clamp(b.y + b.vy * dt, 0.4, 13.6);
    const holder = holderIdx(a) === i;
    if (holder) {
      if (!a.cleared && !isInsideArc(b.x, b.y)) { a.cleared = true; a.cues.push('tick'); }
      if (B) shoot(a, i, turbo && dist(b.x, b.y, BASKET.x, BASKET.y) < 1.9);
      else if (A && b.cooldown <= 0) {
        if (a.rules.actionA === 'pass') {
          const mate = a.bodies.findIndex((m, j) => j !== i && m.team === b.team);
          if (mate >= 0) {
            const m = a.bodies[mate]!;
            a.ball = { k: 'pass', from: i, to: mate, sx: b.x, sy: b.y, t: 0, dur: Math.max(0.18, dist(b.x, b.y, m.x, m.y) / 18) };
            a.cues.push('tick');
          }
        } else crossover(a, i);
      }
    } else if (b.team !== a.offense) {
      // Savunma: A çalma (turbo ile itme), B blok için zıplama
      const h = holderIdx(a);
      if (A && b.cooldown <= 0 && h >= 0) {
        const t = a.bodies[h]!;
        b.cooldown = 0.6;
        if (dist(b.x, b.y, t.x, t.y) < b.reach + 0.2) {
          const p = (turbo ? 0.42 : 0.22) + b.defense * 0.25 - t.shooting * 0.08;
          if (a.r() < p) {
            if (turbo) { t.stun = 0.9; a.shake = 8; a.floats.push({ x: t.x * K, y: t.y * K - 20, text: 'İTTİ!', life: 0.8, color: '#fb923c' }); }
            a.cues.push('steal');
            turnover(a, i, b.x, b.y);
          } else { b.stun = 0.35; a.cues.push('miss'); }
        }
      }
      if (B && b.jump <= 0) b.jump = 0.45;
    }
  });
  // Top
  const ball = a.ball;
  if (ball.k === 'shot') {
    ball.t += dt;
    if (ball.t >= ball.dur) {
      if (ball.made) score(a, ball);
      else {
        a.cues.push('rim');
        a.ball = { k: 'loose', x: BASKET.x + (a.r() - 0.5) * 2, y: BASKET.y + 1, vx: (a.r() - 0.5) * 7, vy: 3 + a.r() * 4, t: 0 };
        if (a.bodies[ball.by]!.human) { a.streak = 0; a.combo = 0; }
      }
    }
  } else if (ball.k === 'pass') {
    ball.t += dt;
    const to = a.bodies[ball.to]!;
    const px = ball.sx + (to.x - ball.sx) * Math.min(1, ball.t / ball.dur), py = ball.sy + (to.y - ball.sy) * Math.min(1, ball.t / ball.dur);
    const thief = a.bodies.findIndex((b) => b.team !== to.team && segDist(b.x, b.y, ball.sx, ball.sy, to.x, to.y) < 0.55 && dist(b.x, b.y, px, py) < 0.8);
    if (thief >= 0 && a.r() < 0.06 + a.bodies[thief]!.defense * 0.05) { a.cues.push('steal'); turnover(a, thief, px, py); }
    else if (ball.t >= ball.dur) a.ball = { k: 'held', by: ball.to };
  } else if (ball.k === 'loose') {
    ball.t += dt;
    ball.x = clamp(ball.x + ball.vx * dt, 0.3, 14.7); ball.y = clamp(ball.y + ball.vy * dt, 0.3, 13.7);
    ball.vx *= 1 - dt * 1.6; ball.vy *= 1 - dt * 1.6;
    const lb = ball;
    const grab = a.bodies.map((b, i) => [dist(b.x, b.y, lb.x, lb.y) - (b.human ? 0.15 : 0), i] as const).sort((p, q) => p[0] - q[0])[0]!;
    if (grab[0] < 0.7 && lb.t > 0.15) { a.cues.push('bounce'); turnover(a, grab[1], lb.x, lb.y); }
  }
}

/** Çalım: yanal patlama; önündeki savunmacı yanlış tarafa giderse sendeler (ayak bileği kıran). */
export function crossover(a: Arena, i: number) {
  const b = a.bodies[i]!;
  b.cooldown = 0.45;
  const side = b.x < 7.5 ? 1 : -1;
  b.vx += side * 9;
  a.cues.push('bounce');
  const d = a.bodies.find((x) => x.team !== b.team);
  if (!d) return;
  const front = dist(d.x, d.y, b.x, b.y) < 1.6 && d.y < b.y;
  if (front) {
    const p = 0.25 + a.combo * 0.06 - d.defense * 0.18 + a.meter * 0.1;
    a.combo++;
    if (a.r() < p) {
      d.stun = 0.8; a.ankle++;
      a.meter = Math.min(1, a.meter + 0.34);
      a.floats.push({ x: d.x * K, y: d.y * K - 24, text: 'SENDELEDİ!', life: 1, color: '#38bdf8', size: 20 });
      a.cues.push('combo'); a.events.push('ankle');
    } else a.meter = Math.min(1, a.meter + 0.08);
  }
}

/** Basit yapay zekâ: hücumda açığı/sürüşü seçer, savunmada adamı ile pota arasında kalır. */
export function arenaAI(level: number) {
  return (a: Arena, i: number) => {
    const b = a.bodies[i]!;
    const h = holderIdx(a);
    if (a.ball.k === 'loose') return { mx: a.ball.x - b.x, my: a.ball.y - b.y, C: true };
    if (a.ball.k === 'shot' || a.ball.k === 'pass') {
      if (b.team !== a.offense && a.ball.k === 'shot') return { mx: BASKET.x - b.x, my: BASKET.y + 1.5 - b.y, B: dist(b.x, b.y, a.ball.sx, a.ball.sy) < 1.4 && a.r() < 0.05 * level };
      return { mx: 0, my: 0 };
    }
    if (b.team === a.offense) {
      if (h === i) {
        if (!a.cleared) return { mx: 7.5 - b.x, my: 9.6 - b.y };
        const d = dist(b.x, b.y, BASKET.x, BASKET.y);
        const close = Math.min(...a.bodies.filter((x) => x.team !== b.team).map((x) => dist(x.x, x.y, b.x, b.y)));
        const mate = a.bodies.findIndex((m, j) => j !== i && m.team === b.team);
        const late = a.shotClock < 4;
        if (d < 1.7) return { mx: 0, my: 0, B: true, C: true };
        if ((close > 2.2 && d < 7.5) || late) return { mx: 0, my: 0, B: a.r() < 0.12 };
        if (mate >= 0 && close < 1.1 && a.r() < 0.03) return { mx: 0, my: 0, A: true };
        // Kullanıcının takım arkadaşı topu sık sık kullanıcıya verir (oyun kullanıcıda kalır).
        if (mate >= 0 && a.bodies[mate]!.human && a.r() < 0.03) return { mx: 0, my: 0, A: true };
        if (a.rules.actionA === 'cross' && close < 1.4 && a.r() < 0.015 * level) return { mx: BASKET.x - b.x, my: BASKET.y - b.y, A: true };
        const ang = a.clock * 0.9 + i;
        return { mx: BASKET.x + Math.sin(ang) * 3 - b.x, my: BASKET.y + 2.6 - b.y, C: d > 5 && a.r() < 0.4 };
      }
      const spot = a.bodies[h]?.x ?? 7.5;
      return { mx: (spot < 7.5 ? 12 : 3) - b.x, my: 4.5 - b.y };
    }
    // Savunma
    const man = a.bodies.find((m) => m.team !== b.team && (h < 0 || a.bodies.indexOf(m) === h || a.bodies.filter((x) => x.team === b.team).length > 1)) ?? a.bodies[h]!;
    const target = h >= 0 && a.bodies.filter((x) => x.team === b.team).length > 1 && a.bodies[h] !== man ? man : a.bodies[h] ?? man;
    const gx = target.x + (BASKET.x - target.x) * 0.22, gy = target.y + (BASKET.y - target.y) * 0.22;
    const near = h >= 0 && dist(b.x, b.y, a.bodies[h]!.x, a.bodies[h]!.y) < 1.2;
    const hb = h >= 0 ? a.bodies[h]! : null;
    const block = !!hb && near && dist(hb.x, hb.y, BASKET.x, BASKET.y) < 3 && a.r() < 0.04 * level;
    return { mx: gx - b.x, my: gy - b.y, A: near && a.r() < 0.012 * level, B: block, C: dist(b.x, b.y, gx, gy) > 2 };
  };
}

/** Testlerin ve "otomatik" provanın kullanıcı botu: kullanıcının oyuncusunu AI gibi oynatır. */
export function arenaBot(a: Arena): { held: string[]; pressed: string[] } {
  const i = human(a);
  if (i < 0) return { held: [], pressed: [] };
  const d = arenaAI(2)(a, i);
  const held: string[] = [];
  if (d.mx > 0.3) held.push('right'); else if (d.mx < -0.3) held.push('left');
  if (d.my > 0.3) held.push('down'); else if (d.my < -0.3) held.push('up');
  if (d.C) held.push('c');
  const pressed: string[] = [];
  if (d.A) pressed.push('a');
  if (d.B) pressed.push('b');
  return { held, pressed };
}

export function drawArena(g: CanvasRenderingContext2D, a: Arena, opts: { floor?: string; paint?: string; line?: string } = {}) {
  g.save();
  if (a.shake) g.translate((a.r() - 0.5) * a.shake, (a.r() - 0.5) * a.shake);
  topCourt(g, K, { floor: opts.floor ?? '#e8b77a', line: opts.line ?? '#ffffff', paint: opts.paint ?? '#c2410c' });
  const hi = human(a);
  a.bodies.forEach((b, i) => {
    const y = b.y * K - (b.jump > 0 ? 10 : 0);
    if (b.human && a.fire > 0) burst(a.parts, b.x * K, b.y * K, a.r() < 0.5 ? '#f97316' : '#facc15', 1, 50, a.r);
    if (b.human) { g.strokeStyle = '#facc15'; g.lineWidth = 3; g.beginPath(); g.arc(b.x * K, y, 18, 0, Math.PI * 2); g.stroke(); }
    token(g, b.x * K, y, 13, b.stun > 0 ? '#94a3b8' : b.color, String(b.num));
    if (b.stun > 0) label(g, '✦', b.x * K, y - 18, 14, '#fde047');
    if (i === hi) { g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(b.x * K - 16, y + 17, 32, 4); g.fillStyle = '#22d3ee'; g.fillRect(b.x * K - 16, y + 17, 32 * b.turbo, 4); }
  });
  const ball = a.ball;
  let bx = 0, by = 0, lift = 0;
  if (ball.k === 'held') { const b = a.bodies[ball.by]!; bx = b.x + 0.25; by = b.y + 0.25; }
  else if (ball.k === 'shot') { const t = Math.min(1, ball.t / ball.dur); bx = ball.sx + (BASKET.x - ball.sx) * t; by = ball.sy + (BASKET.y - ball.sy) * t; lift = Math.sin(t * Math.PI) * (ball.dunk ? 0.6 : 2.2); }
  else if (ball.k === 'pass') { const to = a.bodies[ball.to]!; const t = Math.min(1, ball.t / ball.dur); bx = ball.sx + (to.x - ball.sx) * t; by = ball.sy + (to.y - ball.sy) * t; }
  else { bx = ball.x; by = ball.y; }
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(bx * K, by * K + 4, 7, 3, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f97316'; g.strokeStyle = '#7c2d12'; g.lineWidth = 2;
  g.beginPath(); g.arc(bx * K, (by - lift) * K, 7 + lift * 2, 0, Math.PI * 2); g.fill(); g.stroke();
  drawFx(g, a.parts, a.floats);
  if (!a.cleared && a.ball.k === 'held' && a.bodies[a.ball.by]?.human) label(g, '↑ ÜÇLÜĞÜN DIŞINA ÇIKAR', 7.5 * K, 13.2 * K, 16, '#facc15');
  if (a.banner) label(g, a.banner.text, 7.5 * K, 6 * K, 44, '#facc15');
  g.restore();
}

export const ARENA_BUTTONS = (aLabel: string) => [
  { action: 'left', label: '◀', keys: ['ArrowLeft', 'a'] },
  { action: 'up', label: '▲', keys: ['ArrowUp', 'w'] },
  { action: 'down', label: '▼', keys: ['ArrowDown', 's'] },
  { action: 'right', label: '▶', keys: ['ArrowRight', 'd'] },
  { action: 'a', label: aLabel, keys: ['j', 'z'] },
  { action: 'b', label: '●', keys: ['k', 'x', ' '] },
  { action: 'c', label: '⚡', keys: ['l', 'Shift', 'c'] },
];
