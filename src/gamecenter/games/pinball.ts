/**
 * Basket Pinball — özgün basketbol temalı langırt. İki palet (◀ ▶), fırlatıcı (▼ basılı tut–bırak),
 * tamponlar, üstte pota hedefi (top çemberden aşağı geçerse büyük puan + kombo) ve B-A-S-K-E-T
 * şeritleri (hepsi yanınca çarpan artar). 3 top hakkı.
 */
import { ball as drawBall, burst, clamp, drawFx, label, rng, segDist, stepFx, type Floater, type Particle } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';

const W = 450, H = 700, R = 11, G = 900;
type Flipper = { px: number; py: number; len: number; rest: number; up: number; a: number; w: number; side: 1 | -1 };
type S = {
  r: () => number; x: number; y: number; vx: number; vy: number; inPlay: boolean; plunger: number; balls: number;
  score: number; mult: number; combo: number; comboT: number; letters: boolean[]; hoops: number;
  flippers: [Flipper, Flipper]; bumpers: { x: number; y: number; r: number; flash: number }[];
  parts: Particle[]; floats: Floater[]; cues: Cue[]; done: boolean; diff: number; t: number; drainT: number;
};
const WALLS: [number, number, number, number][] = [
  [20, 60, 20, 560], [20, 560, 140, 640], [W - 60, 120, W - 60, 560], [W - 60, 560, 310, 640],
  [20, 60, 120, 15], [120, 15, 330, 15], [330, 15, W - 20, 70], [W - 20, 70, W - 20, H],
  [W - 60, 120, W - 60, 120],
];
const LANES = [70, 120, 170, 220, 270, 320];
const HOOP = { x: 200, y: 150, w: 56 };

function flip(px: number, py: number, side: 1 | -1): Flipper {
  return { px, py, len: 70, rest: side === 1 ? 0.5 : Math.PI - 0.5, up: side === 1 ? -0.45 : Math.PI + 0.45, a: side === 1 ? 0.5 : Math.PI - 0.5, w: 0, side };
}
const tip = (f: Flipper) => ({ x: f.px + Math.cos(f.a) * f.len, y: f.py + Math.sin(f.a) * f.len });

function serve(s: S) { s.x = W - 40; s.y = H - 40; s.vx = 0; s.vy = 0; s.inPlay = false; s.plunger = 0; }

const logic: GameLogic<S> = {
  width: W, height: H,
  create: ({ seed, difficulty }) => {
    const s: S = { r: rng(seed), x: 0, y: 0, vx: 0, vy: 0, inPlay: false, plunger: 0, balls: 3, score: 0, mult: 1, combo: 0, comboT: 0,
      letters: Array(6).fill(false), hoops: 0, flippers: [flip(140, 640, 1), flip(310, 640, -1)],
      bumpers: [{ x: 130, y: 280, r: 24, flash: 0 }, { x: 270, y: 280, r: 24, flash: 0 }, { x: 200, y: 370, r: 22, flash: 0 }, { x: 95, y: 440, r: 16, flash: 0 }, { x: 305, y: 440, r: 16, flash: 0 }],
      parts: [], floats: [], cues: [], done: false, diff: difficulty, t: 0, drainT: 0 };
    serve(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.t += dt;
    stepFx(s.parts, s.floats, dt, 300);
    s.comboT = Math.max(0, s.comboT - dt);
    if (s.comboT === 0) s.combo = 0;
    for (const b of s.bumpers) b.flash = Math.max(0, b.flash - dt);
    const pl = input.pointer;
    const leftOn = input.held.has('left') || (!!pl && pl.down && pl.x < W / 2);
    const rightOn = input.held.has('right') || (!!pl && pl.down && pl.x >= W / 2);
    s.flippers.forEach((f, i) => {
      const on = i === 0 ? leftOn : rightOn;
      const target = on ? f.up : f.rest;
      const prev = f.a;
      const speed = 22 * dt;
      f.a += clamp(target - f.a, -speed, speed);
      f.w = (f.a - prev) / dt;
    });
    if (!s.inPlay) {
      if (input.held.has('launch') || (!!pl && pl.down && pl.y > H - 120 && pl.x > W - 80)) s.plunger = Math.min(1, s.plunger + dt * 1.2);
      else if (s.plunger > 0) { s.vy = -(700 + s.plunger * 700); s.inPlay = true; s.plunger = 0; s.cues.push('power'); }
      else if (s.t > 4 && !input.held.size) { s.plunger = 0.75; }
      return;
    }
    // Alt adımlarla fizik (tünelleme olmasın)
    const n = 4, h = dt / n;
    for (let k = 0; k < n; k++) {
      s.vy += G * (0.85 + s.diff * 0.1) * h;
      s.x += s.vx * h; s.y += s.vy * h;
      const sp = Math.hypot(s.vx, s.vy);
      if (sp > 1400) { s.vx *= 1400 / sp; s.vy *= 1400 / sp; }
      for (const [ax, ay, bx, by] of WALLS) collideSeg(s, ax, ay, bx, by, 0.6, 0, 0);
      for (const f of s.flippers) {
        const t = tip(f);
        const d = segDist(s.x, s.y, f.px, f.py, t.x, t.y);
        if (d < R + 6) {
          // temas noktasının yüzey hızı = ω × r
          const along = clamp(((s.x - f.px) * (t.x - f.px) + (s.y - f.py) * (t.y - f.py)) / (f.len * f.len), 0, 1);
          const cx = f.px + (t.x - f.px) * along, cy = f.py + (t.y - f.py) * along;
          const rx = cx - f.px, ry = cy - f.py;
          collideSeg(s, f.px, f.py, t.x, t.y, 0.4, -f.w * ry, f.w * rx);
        }
      }
      for (const b of s.bumpers) {
        const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy);
        if (d < b.r + R) {
          const nx = dx / d, ny = dy / d;
          s.x = b.x + nx * (b.r + R); s.y = b.y + ny * (b.r + R);
          const dot = s.vx * nx + s.vy * ny;
          s.vx = s.vx - 2 * dot * nx + nx * 260; s.vy = s.vy - 2 * dot * ny + ny * 260;
          b.flash = 0.2; add(s, 50, b.x, b.y - b.r - 8); s.cues.push('bounce');
        }
      }
    }
    // Şeritler
    if (s.y < 70 && s.y > 30) LANES.forEach((x, i) => { if (Math.abs(s.x - x) < 14 && !s.letters[i]) { s.letters[i] = true; add(s, 100, x, 50); s.cues.push('tick'); } });
    if (s.letters.every(Boolean)) { s.letters.fill(false); s.mult++; s.floats.push({ x: W / 2, y: 120, text: 'BASKET! x' + s.mult, life: 1.6, color: '#facc15', size: 28 }); s.cues.push('combo'); }
    // Pota hedefi: aşağı doğru geçiş
    if (s.vy > 0 && Math.abs(s.x - HOOP.x) < HOOP.w / 2 - 6 && Math.abs(s.y - HOOP.y) < 7) {
      s.combo++; s.comboT = 5; s.hoops++;
      add(s, 500 * s.combo, HOOP.x, HOOP.y - 20);
      burst(s.parts, HOOP.x, HOOP.y, '#f97316', 26, 200, s.r);
      s.cues.push(s.combo > 1 ? 'combo' : 'swish');
      s.vy *= 0.5;
    }
    // Pota çember uçları
    for (const px of [HOOP.x - HOOP.w / 2, HOOP.x + HOOP.w / 2]) {
      const dx = s.x - px, dy = s.y - HOOP.y, d = Math.hypot(dx, dy);
      if (d < R + 4 && d > 0) { const nx = dx / d, ny = dy / d, dot = s.vx * nx + s.vy * ny; s.x = px + nx * (R + 4); s.y = HOOP.y + ny * (R + 4); s.vx -= 2 * dot * nx; s.vy -= 2 * dot * ny; s.vx *= 0.8; s.vy *= 0.8; s.cues.push('rim'); }
    }
    // Düşme
    if (s.y > H + 20) {
      s.balls--; s.cues.push('miss');
      if (s.balls <= 0) { s.done = true; s.cues.push('buzzer'); } else serve(s);
    }
    // Takılı kalırsa (ör. tampon arasında) hafif sarsıntı
    if (Math.hypot(s.vx, s.vy) < 15) { s.drainT += dt; if (s.drainT > 3) { s.vy -= 300; s.vx += (s.r() - 0.5) * 200; s.drainT = 0; } } else s.drainT = 0;
  },
  draw: (g, s) => {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1e1b4b'); bg.addColorStop(1, '#7c2d12');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(249,115,22,0.18)'; g.beginPath(); g.arc(W / 2 - 20, 330, 120, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 5; g.lineCap = 'round';
    for (const [ax, ay, bx, by] of WALLS) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    LANES.forEach((x, i) => { label(g, 'BASKET'[i]!, x, 56, 18, s.letters[i] ? '#facc15' : 'rgba(255,255,255,0.35)'); });
    g.strokeStyle = '#ea580c'; g.lineWidth = 5; g.beginPath(); g.moveTo(HOOP.x - HOOP.w / 2, HOOP.y); g.lineTo(HOOP.x + HOOP.w / 2, HOOP.y); g.stroke();
    g.fillStyle = '#f8fafc'; g.fillRect(HOOP.x - 30, HOOP.y - 48, 60, 8);
    for (const b of s.bumpers) {
      g.fillStyle = b.flash > 0 ? '#fde047' : '#f97316';
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
    }
    g.strokeStyle = '#38bdf8'; g.lineWidth = 12;
    for (const f of s.flippers) { const t = tip(f); g.beginPath(); g.moveTo(f.px, f.py); g.lineTo(t.x, t.y); g.stroke(); }
    if (!s.inPlay) { g.fillStyle = '#facc15'; g.fillRect(W - 50, H - 25 + s.plunger * 0, 20, -s.plunger * 60 - 4); }
    drawBall(g, s.x, s.y, R, s.t * 4);
    drawFx(g, s.parts, s.floats);
    label(g, String(s.score), W / 2, 100, 26);
    label(g, '●'.repeat(s.balls), 70, H - 10, 16, '#f97316');
  },
  over: (s) => s.done ? { score: s.score, rating: Math.min(1, s.score / 6000), stats: { hoops: s.hoops, multiplier: s.mult }, achievements: s.hoops > 0 ? ['pinball-basket'] : [] } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'score', value: s.score }, { label: 'balls', value: s.balls }, { label: 'mult', value: 'x' + s.mult }],
};

function add(s: S, pts: number, x: number, y: number) {
  const v = pts * s.mult;
  s.score += v;
  s.floats.push({ x, y, text: '+' + v, life: 0.8, color: '#fff', size: 16 });
}
function collideSeg(s: S, ax: number, ay: number, bx: number, by: number, rest: number, svx: number, svy: number) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((s.x - ax) * dx + (s.y - ay) * dy) / l2, 0, 1);
  const cx = ax + dx * t, cy = ay + dy * t;
  const ex = s.x - cx, ey = s.y - cy, d = Math.hypot(ex, ey);
  const min = R + 3;
  if (d >= min || d === 0) return;
  const nx = ex / d, ny = ey / d;
  s.x = cx + nx * min; s.y = cy + ny * min;
  const rvx = s.vx - svx, rvy = s.vy - svy;
  const dot = rvx * nx + rvy * ny;
  if (dot < 0) { s.vx = s.vx - (1 + rest) * dot * nx; s.vy = s.vy - (1 + rest) * dot * ny; }
}

const mod: GameModule<S> = {
  logic,
  pointer: true,
  buttons: [
    { action: 'left', label: '◀', keys: ['ArrowLeft', 'z', 'a'] },
    { action: 'launch', label: '▼', keys: ['ArrowDown', ' ', 's'] },
    { action: 'right', label: '▶', keys: ['ArrowRight', 'm', 'd'] },
  ],
  bot: (s) => {
    if (!s.inPlay) return { held: s.plunger < 0.8 ? ['launch'] : [], pressed: [] };
    const held: string[] = [];
    if (s.y > 560 && s.vy > 0) held.push(s.x < W / 2 - 5 ? 'left' : 'right');
    return { held, pressed: [] };
  },
};
export default mod;
