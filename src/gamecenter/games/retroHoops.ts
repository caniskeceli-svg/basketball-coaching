/**
 * Retro Hoops — HOOPS '88 (Carlos Sardo ve Eduardo Sardo, MIT) oyun mekaniğinden TypeScript'e
 * uyarlanmıştır: bas-tut-bırak güç ölçeri, açı ayarı, yan duvardan "Süper Şut", kombo çarpanı,
 * kombo büyüdükçe kayan pota ve aynı cihazda 2 kişilik düello. Kod Game SDK'ya göre yeniden
 * yazıldı; çizim ve sesler bu projede kodla üretilir. Lisans: THIRD_PARTY_NOTICES.md.
 */
import { ball, burst, drawFx, label, sidePlayer, stepFx, type Floater, type Particle } from '../draw';
import type { Cue, GameLogic, GameModule, GameOutcome, HudItem } from '../types';

const W = 800, H = 450;
const GRAVITY = 1500, BALL_R = 18, ROUND_TIME = 60, FLOOR_Y = H - 70;
const PLAYER_SPEED = 240, MAX_SHOT_V = 1500, MIN_SHOT_V = 320;
const DEG = Math.PI / 180, MIN_ANGLE = 25 * DEG, MAX_ANGLE = 82 * DEG, AIM_RATE = 1.4, CHARGE_RATE = 1.6;
const COLORS = ['#2ff3ff', '#ff4fd8'];

type Shooter = {
  id: 1 | 2; color: string; score: number; combo: number; best: number; scored: boolean;
  x: number; facing: number; walk: number;
  ball: { x: number; y: number; vx: number; vy: number; flying: boolean; live: boolean; rot: number; wall: boolean };
  aim: { angle: number; charging: boolean; power: number; dir: number };
};
type S = {
  time: number; players: 1 | 2; difficulty: number; shooters: Shooter[];
  hoop: { x: number; y: number; rimW: number; dir: number; speed: number };
  parts: Particle[]; floats: Floater[]; shake: number; flash: number; cues: Cue[];
  supers: number; makes: number; shots: number; done: boolean;
};

function hand(s: Shooter) { return { x: s.x + s.facing * 14, y: FLOOR_Y - 58 - 6 }; }
function reset(s: Shooter) {
  const h = hand(s);
  Object.assign(s.ball, { x: h.x, y: h.y, vx: 0, vy: 0, flying: false, live: false, rot: 0, wall: false });
  s.aim.charging = false; s.aim.power = 0;
}
function mk(id: 1 | 2, x: number): Shooter {
  const s: Shooter = { id, color: COLORS[id - 1]!, score: 0, combo: 1, best: 1, scored: false, x, facing: 1, walk: 0,
    ball: { x: 0, y: 0, vx: 0, vy: 0, flying: false, live: false, rot: 0, wall: false }, aim: { angle: 65 * DEG, charging: false, power: 0, dir: 1 } };
  reset(s);
  return s;
}
function hoopSpeed(st: S) {
  const maxCombo = Math.max(...st.shooters.map((s) => s.combo));
  const start = st.difficulty === 3 ? 1 : st.difficulty === 2 ? 2 : 3;
  st.hoop.speed = maxCombo >= start ? Math.min(40 + maxCombo * 14 * (0.6 + st.difficulty * 0.2), 190) : 0;
}

export const retroLogic: GameLogic<S> = {
  width: W, height: H,
  create: ({ players, difficulty }) => {
    const st: S = { time: ROUND_TIME, players, difficulty, shooters: players === 2 ? [mk(1, 160), mk(2, W - 160)] : [mk(1, 200)],
      hoop: { x: W / 2, y: 170, rimW: 90, dir: 1, speed: 0 }, parts: [], floats: [], shake: 0, flash: 0, cues: [], supers: 0, makes: 0, shots: 0, done: false };
    hoopSpeed(st);
    return st;
  },
  step: (st, input, dt) => {
    if (st.done) return;
    st.time -= dt;
    if (st.time <= 0) { st.time = 0; st.done = true; st.cues.push('buzzer'); return; }
    const h = st.hoop;
    if (h.speed > 0) {
      h.x += h.dir * h.speed * dt;
      const m = h.rimW / 2 + 40;
      if (h.x < m) { h.x = m; h.dir = 1; }
      if (h.x > W - m) { h.x = W - m; h.dir = -1; }
    }
    for (const sh of st.shooters) {
      const p = sh.id === 1 ? '' : 'p2';
      const k = (a: string) => input.held.has(p + a);
      const move = (k('right') ? 1 : 0) - (k('left') ? 1 : 0);
      sh.x = Math.max(20, Math.min(W - 20, sh.x + move * PLAYER_SPEED * dt));
      if (move) sh.walk += dt * 10;
      sh.facing = h.x >= sh.x ? 1 : -1;
      if (k('up')) sh.aim.angle = Math.min(MAX_ANGLE, sh.aim.angle + AIM_RATE * dt);
      if (k('down')) sh.aim.angle = Math.max(MIN_ANGLE, sh.aim.angle - AIM_RATE * dt);
      const shootHeld = k('shoot');
      if (shootHeld && !sh.aim.charging && !sh.ball.flying) { sh.aim.charging = true; sh.aim.power = 0; sh.aim.dir = 1; }
      if (sh.aim.charging) {
        sh.aim.power += sh.aim.dir * CHARGE_RATE * dt;
        if (sh.aim.power >= 1) { sh.aim.power = 1; sh.aim.dir = -1; }
        if (sh.aim.power <= 0) { sh.aim.power = 0; sh.aim.dir = 1; }
        if (!shootHeld) {
          // Bırak: şut
          const v = MIN_SHOT_V + (MAX_SHOT_V - MIN_SHOT_V) * sh.aim.power;
          sh.ball.vx = Math.cos(sh.aim.angle) * v * sh.facing;
          sh.ball.vy = -Math.sin(sh.aim.angle) * v;
          sh.ball.flying = true; sh.ball.live = true; sh.scored = false; sh.aim.charging = false; sh.aim.power = 0;
          st.shots++;
          st.cues.push('tick');
        }
      }
      const b = sh.ball;
      if (!b.flying) { const hp = hand(sh); b.x = hp.x; b.y = hp.y; b.rot += dt * 2; continue; }
      b.vy += GRAVITY * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * 0.0008;
      if (b.x < BALL_R) { b.x = BALL_R; b.vx *= -0.6; if (b.live) b.wall = true; st.cues.push('bounce'); }
      if (b.x > W - BALL_R) { b.x = W - BALL_R; b.vx *= -0.6; if (b.live) b.wall = true; st.cues.push('bounce'); }
      // Çember uçları
      for (const px of [h.x - h.rimW / 2, h.x + h.rimW / 2]) {
        const dx = b.x - px, dy = b.y - h.y, d = Math.hypot(dx, dy), min = BALL_R + 5;
        if (d < min && d > 0) {
          const nx = dx / d, ny = dy / d;
          b.x += nx * (min - d); b.y += ny * (min - d);
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * 0.62; b.vy = (b.vy - 2 * dot * ny) * 0.62;
          st.cues.push('rim');
        }
      }
      // Panya
      const boardX = h.x + h.rimW / 2 + 6;
      if (b.x + BALL_R > boardX && b.x < boardX + 14 && b.y > h.y - 110 && b.y < h.y && b.vx > 0) { b.x = boardX - BALL_R; b.vx *= -0.55; st.cues.push('bounce'); }
      // Sayı
      const half = h.rimW / 2 - 4;
      if (b.live && b.vy > 0 && b.x > h.x - half && b.x < h.x + half && b.y > h.y - 4 && b.y < h.y + 14) {
        b.live = false; sh.scored = true;
        const swish = Math.abs(b.x - h.x) < half * 0.5 && Math.abs(b.vx) < 220;
        let base = swish ? 3 : 2;
        if (b.wall) { base += 5; st.supers++; }
        const pts = base * sh.combo;
        sh.score += pts; st.makes++;
        if (b.wall) {
          st.flash = 0.8; st.shake = 18;
          for (const c of ['#ffe24b', '#2ff3ff', '#ff4fd8', '#fff']) burst(st.parts, h.x, h.y + 24, c, 16, 220);
          st.floats.push({ x: h.x, y: h.y, text: 'SÜPER +' + pts, life: 1.4, color: '#ffe24b', size: 30 });
          st.cues.push('power');
        } else {
          burst(st.parts, h.x, h.y + 26, sh.color, swish ? 24 : 14);
          st.floats.push({ x: h.x, y: h.y + 30, text: '+' + pts, life: 1, color: swish ? '#2ff3ff' : sh.color, size: 24 });
          st.shake = swish ? 10 : 6;
          st.cues.push(swish ? 'swish' : 'score');
        }
        sh.combo++;
        sh.best = Math.max(sh.best, sh.combo - 1);
        if (sh.combo > 2) st.cues.push('combo');
        b.vx *= 0.3;
        hoopSpeed(st);
      }
      if (b.y >= FLOOR_Y - BALL_R) {
        b.y = FLOOR_Y - BALL_R; b.vy *= -0.5; b.vx *= 0.7;
        if (Math.abs(b.vy) < 60) {
          if (!sh.scored && sh.combo > 1) { sh.combo = 1; hoopSpeed(st); st.cues.push('miss'); }
          reset(sh);
        } else st.cues.push('bounce');
      }
    }
    stepFx(st.parts, st.floats, dt, 600);
    st.flash = Math.max(0, st.flash - dt * 2.2);
    st.shake = Math.max(0, st.shake - dt * 40);
  },
  draw: (g, st) => {
    g.save();
    if (st.shake) g.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
    // CRT neon arka plan
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1a0b3d'); bg.addColorStop(1, '#3b0a4f');
    g.fillStyle = bg; g.fillRect(-20, -20, W + 40, H + 40);
    g.strokeStyle = 'rgba(255,79,216,0.25)'; g.lineWidth = 1;
    for (let x = -W; x < W * 2; x += 60) { g.beginPath(); g.moveTo(W / 2, FLOOR_Y); g.lineTo(x, H); g.stroke(); }
    g.fillStyle = '#20113f'; g.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    g.strokeStyle = '#2ff3ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(W, FLOOR_Y); g.stroke();
    // pota
    const h = st.hoop;
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.strokeStyle = '#ff4fd8'; g.lineWidth = 3;
    g.fillRect(h.x + h.rimW / 2 + 6, h.y - 110, 14, 120); g.strokeRect(h.x + h.rimW / 2 + 6, h.y - 110, 14, 120);
    g.strokeStyle = '#ff8a3c'; g.lineWidth = 6; g.beginPath(); g.moveTo(h.x - h.rimW / 2, h.y); g.lineTo(h.x + h.rimW / 2, h.y); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2;
    for (let i = 0; i <= 6; i++) { const x0 = h.x - h.rimW / 2 + (h.rimW * i) / 6; g.beginPath(); g.moveTo(x0, h.y); g.lineTo(h.x + (x0 - h.x) * 0.5, h.y + 40); g.stroke(); }
    for (const sh of st.shooters) {
      sidePlayer(g, sh.x, FLOOR_Y, 70, sh.color, { facing: sh.facing, arm: sh.ball.flying ? -1.2 : -0.6 - sh.aim.angle * 0.3, label: String(sh.id) });
      if (!sh.ball.flying) {
        // nişan yayı
        g.strokeStyle = sh.color; g.globalAlpha = 0.5; g.setLineDash([6, 8]);
        const hp = hand(sh), v = MIN_SHOT_V + (MAX_SHOT_V - MIN_SHOT_V) * (sh.aim.charging ? sh.aim.power : 0.55);
        g.beginPath(); g.moveTo(hp.x, hp.y);
        for (let t = 0.05; t < 0.35; t += 0.05) g.lineTo(hp.x + Math.cos(sh.aim.angle) * v * sh.facing * t, hp.y - Math.sin(sh.aim.angle) * v * t + GRAVITY * t * t / 2);
        g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        if (sh.aim.charging) {
          g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(sh.x - 40, FLOOR_Y + 14, 80, 10);
          g.fillStyle = sh.aim.power > 0.85 ? '#ff4fd8' : '#ffe24b'; g.fillRect(sh.x - 40, FLOOR_Y + 14, 80 * sh.aim.power, 10);
        }
      }
      ball(g, sh.ball.x, sh.ball.y, BALL_R, sh.ball.rot);
      if (sh.combo > 2) label(g, 'x' + sh.combo, sh.x, FLOOR_Y - 120, 18, '#ffe24b');
    }
    drawFx(g, st.parts, st.floats);
    if (st.flash > 0) { g.fillStyle = `rgba(255,255,255,${st.flash * 0.5})`; g.fillRect(0, 0, W, H); }
    // tarama çizgileri
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
    label(g, String(Math.ceil(st.time)), W / 2, 40, 30, '#2ff3ff');
    g.restore();
  },
  over: (st): GameOutcome | null => {
    if (!st.done) return null;
    const [a, b] = st.shooters;
    if (st.players === 2 && a && b) {
      return { score: a.score, rating: Math.min(1, Math.max(a.score, b.score) / 60), winner: a.score === b.score ? undefined : a.score > b.score ? 1 : 2,
        stats: { p1: a.score, p2: b.score }, achievements: st.supers > 0 ? ['retro-super'] : [] };
    }
    const ach = [];
    if (st.supers > 0) ach.push('retro-super');
    if ((a?.best ?? 0) >= 5) ach.push('retro-combo5');
    return { score: a?.score ?? 0, rating: Math.min(1, (a?.score ?? 0) / 60), stats: { makes: st.makes, shots: st.shots, supers: st.supers, bestCombo: a?.best ?? 0 }, achievements: ach };
  },
  cues: (st) => st.cues.splice(0),
  hud: (st): HudItem[] => st.players === 2
    ? [{ label: 'p1', value: st.shooters[0]!.score }, { label: 'time', value: Math.ceil(st.time) }, { label: 'p2', value: st.shooters[1]!.score }]
    : [{ label: 'score', value: st.shooters[0]!.score }, { label: 'combo', value: 'x' + st.shooters[0]!.combo }, { label: 'time', value: Math.ceil(st.time) }],
};

/** Test ve prova botu: potaya göre gereken gücü hesaplar, o güçte bırakır. */
function bot(st: S) {
  const sh = st.shooters[0]!;
  const h = st.hoop;
  const targetX = h.x - 220;
  const held: string[] = [];
  if (Math.abs(sh.x - targetX) > 12 && !sh.aim.charging) held.push(sh.x < targetX ? 'right' : 'left');
  else if (!sh.ball.flying) {
    const hp = hand(sh);
    const dx = Math.abs(h.x - hp.x), dy = hp.y - h.y;
    const a = sh.aim.angle;
    const v = Math.sqrt((GRAVITY * dx * dx) / (2 * Math.cos(a) ** 2 * (dx * Math.tan(a) - dy)));
    const want = (v - MIN_SHOT_V) / (MAX_SHOT_V - MIN_SHOT_V);
    if (!sh.aim.charging || sh.aim.power < want - 0.004 || sh.aim.dir < 0) held.push('shoot');
  }
  return { held, pressed: [] };
}

const mod: GameModule<S> = {
  logic: retroLogic,
  buttons: [
    { action: 'left', label: '◀', keys: ['a', 'ArrowLeft'] },
    { action: 'right', label: '▶', keys: ['d', 'ArrowRight'] },
    { action: 'up', label: '⤴', keys: ['w', 'ArrowUp'] },
    { action: 'down', label: '⤵', keys: ['s', 'ArrowDown'] },
    { action: 'shoot', label: '●', keys: [' ', 'f'] },
    { action: 'p2left', label: '◀', keys: ['j'], player: 2 },
    { action: 'p2right', label: '▶', keys: ['l'], player: 2 },
    { action: 'p2up', label: '⤴', keys: ['i'], player: 2 },
    { action: 'p2down', label: '⤵', keys: ['k'], player: 2 },
    { action: 'p2shoot', label: '●', keys: ['Enter', 'h'], player: 2 },
  ],
  bot,
};
export default mod;
