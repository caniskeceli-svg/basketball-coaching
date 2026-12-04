/**
 * Crazy Basketball — özgün, tek tuşlu, fizik tabanlı komik basketbol (yandan). Her oyuncunun tek
 * tuşu var: bas → zıpla ve kolunu kaldır; kol yukarıdayken topa değerse topu tutar, kol tepeye
 * gelince ya da tuşu bırakınca top kolun hızıyla fırlar. 5 sayı alan kazanır. Her sayıdan sonra
 * şaşırtıcı bir kural gelir (Ay çekimi, dev top, zıpzıp top, hızlı kollar). Aynı cihazda 2 kişi
 * ya da bilgisayara karşı.
 */
import { ball as drawBall, burst, clamp, drawFx, label, rng, sidePlayer, stepFx, type Floater, type Particle } from '../draw';
import type { GameLogic, GameModule } from '../types';

const W = 800, H = 450, FLOOR = H - 50, TARGET = 5;
const MODS = ['normal', 'moon', 'bigball', 'bouncy', 'fastarm'] as const;
type Mod = (typeof MODS)[number];
type P = { x: number; y: number; vx: number; vy: number; arm: number; armV: number; lean: number; dir: 1 | -1; color: string; holding: boolean; grounded: boolean; press: boolean };
type S = {
  r: () => number; t: number; p: [P, P]; b: { x: number; y: number; vx: number; vy: number; rot: number; owner: -1 | 0 | 1; r: number; cool: number };
  score: [number, number]; mod: Mod; banner: number; pause: number; players: 1 | 2; diff: number; done: boolean;
  parts: Particle[]; floats: Floater[]; cues: import('../types').Cue[]; throws: number; flips: number;
};
const rimL = { x: 70, y: 190 }, rimR = { x: W - 70, y: 190 }, RIM_W = 70;

function resetRound(s: S) {
  s.p[0] = { ...s.p[0], x: 260, y: FLOOR, vx: 0, vy: 0, arm: 0, armV: 0, lean: 0, holding: false, grounded: true };
  s.p[1] = { ...s.p[1], x: W - 260, y: FLOOR, vx: 0, vy: 0, arm: 0, armV: 0, lean: 0, holding: false, grounded: true };
  s.b = { x: W / 2, y: 120, vx: (s.r() - 0.5) * 60, vy: 0, rot: 0, owner: -1, r: s.mod === 'bigball' ? 26 : 16, cool: 0 };
  s.pause = 1;
}
const gravity = (s: S) => (s.mod === 'moon' ? 600 : 1300);
const shoulder = (p: P) => ({ x: p.x + p.dir * 4 + Math.sin(p.lean) * 50, y: p.y - 62 });
function hand(p: P) {
  const sh = shoulder(p);
  // kol açısı: 0 aşağı, π yukarı (öne doğru döner)
  const a = p.arm;
  return { x: sh.x + p.dir * Math.sin(a) * 38, y: sh.y + Math.cos(a) * 38 };
}

const logic: GameLogic<S> = {
  width: W, height: H,
  create: ({ seed, players, difficulty }) => {
    const p0: P = { x: 260, y: FLOOR, vx: 0, vy: 0, arm: 0, armV: 0, lean: 0, dir: 1, color: '#dc2626', holding: false, grounded: true, press: false };
    const p1: P = { ...p0, x: W - 260, dir: -1, color: '#2563eb' };
    const s: S = { r: rng(seed), t: 0, p: [p0, p1], b: { x: 0, y: 0, vx: 0, vy: 0, rot: 0, owner: -1, r: 16, cool: 0 }, score: [0, 0], mod: 'normal', banner: 1.5, pause: 0, players, diff: difficulty, done: false, parts: [], floats: [], cues: [], throws: 0, flips: 0 };
    resetRound(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.t += dt;
    stepFx(s.parts, s.floats, dt, 500);
    s.banner = Math.max(0, s.banner - dt);
    if (s.pause > 0) { s.pause -= dt; return; }
    if (s.t > 180) { s.done = true; s.cues.push('buzzer'); return; }
    const g = gravity(s);
    const armRate = s.mod === 'fastarm' ? 16 : 10;
    const presses = [input.held.has('p1'), s.players === 2 ? input.held.has('p2') : cpu(s)];
    s.p.forEach((p, i) => {
      const pressed = presses[i]!;
      const tap = pressed && !p.press;
      p.press = pressed;
      if (tap && p.grounded) {
        // Topu tutan potasına, tutmayan topa doğru sıçrar (sarsak, eğlenceli hareket).
        const toward = s.b.owner === i ? p.dir : Math.sign(s.b.x - p.x) || p.dir;
        p.vy = -620 - s.r() * 80; p.vx = toward * (140 + s.r() * 80); p.grounded = false; s.cues.push('bounce');
      }
      p.armV = pressed ? armRate : -armRate * 0.8;
      p.arm = clamp(p.arm + p.armV * dt, 0, Math.PI * 0.95);
      // gövde yalpası: sarsak yay
      const leanT = pressed ? p.dir * 0.35 : 0;
      p.lean += (leanT - p.lean) * Math.min(1, dt * 4) + Math.sin(s.t * 7 + i) * 0.004;
      p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y >= FLOOR) { p.y = FLOOR; p.vy = 0; p.vx *= 0.85; p.grounded = true; }
      p.x = clamp(p.x, 120, W - 120);
      // Top tutma ve atma
      const h = hand(p);
      const b = s.b;
      if (b.owner === i) {
        b.x = h.x; b.y = h.y - 6;
        const top = p.arm > Math.PI * 0.78;
        if (top || !pressed) {
          // Bırakma açısı atışı belirler: ideal yay ~2,2 rad; erken/geç bırakmak kısa/uzun atar.
          const goal = p.dir > 0 ? rimR : rimL;
          const dx = goal.x - b.x, dy = goal.y - 10 - b.y;
          const T = 0.75 + Math.abs(dx) / 1100;
          const err = (p.arm - 2.2) * 0.45 + (s.r() - 0.5) * 0.08 + (pressed ? 0 : -0.12);
          b.vx = (dx / T) * (1 + err) + p.vx * 0.3;
          b.vy = (dy - 0.5 * g * T * T) / T * (1 + err * 0.3) + p.vy * 0.3;
          b.owner = -1; b.cool = 0.25; p.holding = false;
          s.cues.push('tick');
          if (i === 0) s.throws++;
        }
      } else if (b.cool <= 0 && p.arm > 0.25 && Math.hypot(b.x - h.x, b.y - h.y) < b.r + 22) {
        if (b.owner !== -1) { s.cues.push('steal'); s.p[b.owner]!.holding = false; }
        b.owner = i as 0 | 1; p.holding = true; s.cues.push('bounce');
      }
    });
    // Top fiziği
    const b = s.b;
    b.cool = Math.max(0, b.cool - dt);
    if (b.owner === -1) {
      const bounce = s.mod === 'bouncy' ? 0.92 : 0.7;
      b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * 0.0006;
      if (b.y > FLOOR - b.r) { b.y = FLOOR - b.r; b.vy = -Math.abs(b.vy) * bounce; b.vx *= 0.95; if (Math.abs(b.vy) > 80) s.cues.push('bounce'); }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.5; }
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * bounce; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * bounce; }
      // panyalar (dikey) ve çemberler
      for (const [rim, side] of [[rimL, -1], [rimR, 1]] as const) {
        const boardX = rim.x + side * (RIM_W / 2 + 6);
        if (b.y > rim.y - 90 && b.y < rim.y + 10 && Math.abs(b.x - boardX) < b.r) { b.x = boardX - side * b.r; b.vx = -b.vx * 0.6; s.cues.push('bounce'); }
        for (const px of [rim.x - RIM_W / 2, rim.x + RIM_W / 2]) {
          const dx = b.x - px, dy = b.y - rim.y, d = Math.hypot(dx, dy);
          if (d < b.r + 4 && d > 0) {
            const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
            b.x += nx * (b.r + 4 - d); b.y += ny * (b.r + 4 - d);
            b.vx = (b.vx - 2 * dot * nx) * 0.6; b.vy = (b.vy - 2 * dot * ny) * 0.6;
            s.cues.push('rim');
          }
        }
        // Sayı: aşağı doğru çember çizgisinden geçiş
        if (b.vy > 0 && Math.abs(b.x - rim.x) < RIM_W / 2 - 4 && b.y > rim.y - 2 && b.y < rim.y + 12) {
          const scorer = side === 1 ? 0 : 1;
          s.score[scorer]++;
          burst(s.parts, rim.x, rim.y + 10, scorer === 0 ? '#ef4444' : '#3b82f6', 30, 200, s.r);
          s.floats.push({ x: rim.x, y: rim.y - 20, text: 'SAYI!', life: 1.2, color: '#facc15', size: 30 });
          s.cues.push('swish');
          if (s.score[scorer] >= TARGET) { s.done = true; s.cues.push(scorer === 0 || s.players === 2 ? 'win' : 'lose'); return; }
          s.mod = MODS[Math.floor(s.r() * MODS.length)]!;
          s.banner = 1.6;
          resetRound(s);
          return;
        }
      }
    }
  },
  draw: (g, s) => {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, s.mod === 'moon' ? '#0b1026' : '#7dd3fc'); sky.addColorStop(1, s.mod === 'moon' ? '#312e81' : '#e0f2fe');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = s.mod === 'moon' ? '#64748b' : '#d97706'; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, FLOOR); g.lineTo(W / 2, H); g.stroke();
    for (const [rim, side] of [[rimL, -1], [rimR, 1]] as const) {
      g.strokeStyle = '#475569'; g.lineWidth = 8;
      g.beginPath(); g.moveTo(rim.x + side * (RIM_W / 2 + 30), FLOOR); g.lineTo(rim.x + side * (RIM_W / 2 + 30), rim.y - 60); g.lineTo(rim.x + side * (RIM_W / 2 + 6), rim.y - 60); g.stroke();
      g.fillStyle = '#f8fafc'; g.fillRect(rim.x + side * (RIM_W / 2 + 6) - 4, rim.y - 90, 8, 100);
      g.strokeStyle = '#ea580c'; g.lineWidth = 5; g.beginPath(); g.moveTo(rim.x - RIM_W / 2, rim.y); g.lineTo(rim.x + RIM_W / 2, rim.y); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2;
      for (let k = 0; k <= 4; k++) { const x0 = rim.x - RIM_W / 2 + (RIM_W * k) / 4; g.beginPath(); g.moveTo(x0, rim.y); g.lineTo(rim.x + (x0 - rim.x) * 0.5, rim.y + 30); g.stroke(); }
    }
    s.p.forEach((p, i) => {
      g.save();
      g.translate(p.x, p.y); g.rotate(p.lean * 0.6); g.translate(-p.x, -p.y);
      sidePlayer(g, p.x, p.y, 90, p.color, { facing: p.dir, arm: -Math.PI / 2 + p.arm * p.dir * (p.dir > 0 ? 1 : -1) * 1 + (p.dir < 0 ? Math.PI : 0), label: String(i + 1) });
      g.restore();
    });
    drawBall(g, s.b.x, s.b.y, s.b.r, s.b.rot);
    drawFx(g, s.parts, s.floats);
    label(g, `${s.score[0]}   ${s.score[1]}`, W / 2, 40, 34);
    if (s.banner > 0) label(g, MOD_LABEL[s.mod], W / 2, 120, 28, '#facc15');
  },
  over: (s) => s.done ? {
    score: s.players === 2 ? Math.max(...s.score) * 20 : s.score[0] * 20 + (s.score[0] > s.score[1] ? 50 : 0),
    rating: s.players === 2 ? 0.6 : Math.max(0, Math.min(1, (s.score[0] > s.score[1] ? 0.55 : 0.2) + (s.score[0] - s.score[1]) / 12)),
    won: s.players === 1 ? s.score[0] > s.score[1] : undefined,
    winner: s.players === 2 && s.score[0] !== s.score[1] ? (s.score[0] > s.score[1] ? 1 : 2) : undefined,
    stats: { p1: s.score[0], p2: s.score[1] },
    achievements: s.players === 1 && s.score[0] >= TARGET && s.score[1] === 0 ? ['crazy-sweep'] : [],
  } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'p1', value: s.score[0] }, { label: 'mod', value: MOD_SHORT[s.mod] }, { label: 'p2', value: s.score[1] }],
};
const MOD_LABEL: Record<Mod, string> = { normal: 'NORMAL', moon: 'AY ÇEKİMİ!', bigball: 'DEV TOP!', bouncy: 'ZIPZIP TOP!', fastarm: 'HIZLI KOLLAR!' };
const MOD_SHORT: Record<Mod, string> = { normal: '—', moon: '🌙', bigball: '⚪', bouncy: '⤴', fastarm: '💨' };

/** Bilgisayar ve bot: topa yakınken bas, topu tutunca potaya dönükken bırak. */
function decide(s: S, i: 0 | 1): boolean {
  const p = s.p[i], b = s.b;
  const h = hand(p);
  const d = Math.hypot(b.x - h.x, b.y - h.y);
  if (b.owner === i) {
    const goal = i === 0 ? rimR : rimL;
    const dx = Math.abs(goal.x - p.x);
    return p.arm < (dx > 380 ? 2.0 : dx > 250 ? 2.3 : 2.6);
  }
  const lvl = i === 1 ? s.diff : 2;
  if (d < 70 + lvl * 15) return s.r() < 0.55 + lvl * 0.12;
  // Uzaktaysa topa doğru sek sek: kısa basışlar.
  return p.grounded && ((s.t * (1.5 + lvl * 0.5) + i * 0.37) % 1) < 0.25;
}
const cpu = (s: S) => decide(s, 1);

const mod: GameModule<S> = {
  logic,
  buttons: [
    { action: 'p1', label: '🔴', keys: ['a', 'w', ' '] },
    { action: 'p2', label: '🔵', keys: ['ArrowUp', 'l', 'Enter'], player: 2 },
  ],
  bot: (s) => ({ held: decide(s, 0) ? ['p1'] : [], pressed: [] }),
};
export default mod;
