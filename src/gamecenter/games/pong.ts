/**
 * Basketball Pong — özgün hızlı refleks oyunu. Sahanın iki ucunda birer savunmacı (raket) ve
 * arkasında pota. Topu kaçıran rakibe sayı verir. Topa vuruş anında ● basarsan "smaç vuruşu"
 * (daha hızlı ve sert açı). Uzun rallilerde top hızlanır. 7 sayı alan kazanır. 1 kişi bilgisayara
 * karşı ya da aynı cihazda 2 kişi.
 */
import { ball as drawBall, burst, clamp, drawFx, label, rng, stepFx, type Floater, type Particle } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';

const W = 420, H = 640, PW = 84, PH = 14, R = 10, TARGET = 7;
type Pad = { x: number; y: number; smash: number };
type S = { r: () => number; pads: [Pad, Pad]; x: number; y: number; vx: number; vy: number; score: [number, number]; rally: number; best: number; serve: number; players: 1 | 2; diff: number; done: boolean; parts: Particle[]; floats: Floater[]; cues: Cue[]; t: number; smashes: number };

function serveBall(s: S, toward: 0 | 1) {
  s.x = W / 2; s.y = H / 2; s.rally = 0;
  const a = (s.r() - 0.5) * 0.9;
  const sp = 260;
  s.vx = Math.sin(a) * sp; s.vy = (toward === 0 ? 1 : -1) * Math.cos(a) * sp;
  s.serve = 0.9;
}

const logic: GameLogic<S> = {
  width: W, height: H,
  create: ({ seed, players, difficulty }) => {
    const s: S = { r: rng(seed), pads: [{ x: W / 2, y: H - 40, smash: 0 }, { x: W / 2, y: 40, smash: 0 }], x: 0, y: 0, vx: 0, vy: 0, score: [0, 0], rally: 0, best: 0, serve: 0, players, diff: difficulty, done: false, parts: [], floats: [], cues: [], t: 0, smashes: 0 };
    serveBall(s, s.r() < 0.5 ? 0 : 1);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.t += dt;
    stepFx(s.parts, s.floats, dt, 0);
    const speed = 420;
    const [p1, p2] = s.pads;
    const pl = input.pointer;
    const m1 = (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0);
    if (pl && pl.down && pl.y > H / 2) p1.x += clamp(pl.x - p1.x, -speed * dt, speed * dt);
    else p1.x += m1 * speed * dt;
    if (input.pressed.has('smash')) p1.smash = 0.25;
    if (s.players === 2) {
      const m2 = (input.held.has('p2right') ? 1 : 0) - (input.held.has('p2left') ? 1 : 0);
      if (pl && pl.down && pl.y < H / 2) p2.x += clamp(pl.x - p2.x, -speed * dt, speed * dt);
      else p2.x += m2 * speed * dt;
      if (input.pressed.has('p2smash')) p2.smash = 0.25;
    } else {
      // Bilgisayar: topun geleceği yeri tahmin eder; zorluk hız ve hatayı belirler.
      const aim = s.vy < 0 ? s.x + s.vx * ((s.y - p2.y) / -s.vy) * (0.5 + s.diff * 0.15) : W / 2;
      const cs = (200 + s.diff * 70) * dt;
      p2.x += clamp(clamp(aim, PW / 2, W - PW / 2) - p2.x, -cs, cs);
      if (s.vy < 0 && s.y < 120 && s.r() < 0.02 * s.diff) p2.smash = 0.25;
    }
    for (const p of s.pads) { p.x = clamp(p.x, PW / 2 + 6, W - PW / 2 - 6); p.smash = Math.max(0, p.smash - dt); }
    if (s.serve > 0) { s.serve -= dt; return; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < R + 6) { s.x = R + 6; s.vx = Math.abs(s.vx); s.cues.push('bounce'); }
    if (s.x > W - R - 6) { s.x = W - R - 6; s.vx = -Math.abs(s.vx); s.cues.push('bounce'); }
    s.pads.forEach((p, i) => {
      const dir = i === 0 ? -1 : 1;
      const hitY = i === 0 ? p.y - PH / 2 - R : p.y + PH / 2 + R;
      const moving = i === 0 ? s.vy > 0 : s.vy < 0;
      if (moving && Math.abs(s.y - hitY) < 10 && Math.abs(s.x - p.x) < PW / 2 + R) {
        const off = (s.x - p.x) / (PW / 2);
        const sp = Math.min(900, Math.hypot(s.vx, s.vy) * 1.06 + 10) * (p.smash > 0 ? 1.35 : 1);
        const ang = off * (p.smash > 0 ? 1.05 : 0.85);
        s.vx = Math.sin(ang) * sp; s.vy = dir * Math.cos(ang) * sp;
        s.y = hitY;
        s.rally++; s.best = Math.max(s.best, s.rally);
        if (p.smash > 0) { s.cues.push('dunk'); burst(s.parts, s.x, s.y, '#f97316', 14, 180, s.r); if (i === 0) s.smashes++; } else s.cues.push('hit');
        if (s.rally % 5 === 0) s.floats.push({ x: W / 2, y: H / 2, text: 'RALLİ ' + s.rally, life: 1, color: '#facc15', size: 22 });
      }
    });
    if (s.y > H + R || s.y < -R) {
      const scorer = s.y > H ? 1 : 0;
      s.score[scorer]++;
      s.cues.push(scorer === 0 ? 'swish' : 'miss');
      s.floats.push({ x: W / 2, y: scorer === 0 ? 80 : H - 80, text: 'SAYI!', life: 1, color: scorer === 0 ? '#ef4444' : '#3b82f6', size: 30 });
      if (s.score[scorer] >= TARGET) { s.done = true; s.cues.push('buzzer'); return; }
      serveBall(s, scorer === 0 ? 1 : 0);
    }
  },
  draw: (g, s) => {
    g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d97706'; g.fillRect(6, 6, W - 12, H - 12);
    g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.strokeRect(6, 6, W - 12, H - 12);
    g.beginPath(); g.moveTo(6, H / 2); g.lineTo(W - 6, H / 2); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, 50, 0, Math.PI * 2); g.stroke();
    for (const y of [16, H - 16]) { g.strokeStyle = '#ea580c'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, y, 14, 0, Math.PI * 2); g.stroke(); }
    s.pads.forEach((p, i) => {
      g.fillStyle = p.smash > 0 ? '#facc15' : i === 0 ? '#dc2626' : '#2563eb';
      g.beginPath(); g.roundRect(p.x - PW / 2, p.y - PH / 2, PW, PH, 7); g.fill();
    });
    drawBall(g, s.x, s.y, R, s.t * 6);
    drawFx(g, s.parts, s.floats);
    label(g, String(s.score[1]), 30, H / 2 - 16, 26, '#93c5fd');
    label(g, String(s.score[0]), 30, H / 2 + 36, 26, '#fca5a5');
  },
  over: (s) => s.done ? {
    score: s.players === 2 ? Math.max(...s.score) * 10 + s.best : s.score[0] * 10 + s.best * 2 + (s.score[0] > s.score[1] ? 40 : 0),
    rating: s.players === 2 ? 0.6 : clamp((s.score[0] > s.score[1] ? 0.55 : 0.15) + (s.score[0] - s.score[1]) / 16, 0, 1),
    won: s.players === 1 ? s.score[0] > s.score[1] : undefined,
    winner: s.players === 2 ? (s.score[0] > s.score[1] ? 1 : 2) : undefined,
    stats: { p1: s.score[0], p2: s.score[1], bestRally: s.best, smashes: s.smashes },
    achievements: s.best >= 12 ? ['pong-rally'] : [],
  } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'p1', value: s.score[0] }, { label: 'rally', value: s.rally }, { label: 'p2', value: s.score[1] }],
};

const mod: GameModule<S> = {
  logic,
  pointer: true,
  buttons: [
    { action: 'left', label: '◀', keys: ['ArrowLeft', 'a'] },
    { action: 'smash', label: '●', keys: [' ', 'w', 'ArrowUp'] },
    { action: 'right', label: '▶', keys: ['ArrowRight', 'd'] },
    { action: 'p2left', label: '◀', keys: ['j'], player: 2 },
    { action: 'p2smash', label: '●', keys: ['i'], player: 2 },
    { action: 'p2right', label: '▶', keys: ['l'], player: 2 },
  ],
  bot: (s) => {
    const p = s.pads[0];
    const target = s.vy > 0 ? s.x + s.vx * ((p.y - s.y) / s.vy) : W / 2;
    let tx = target;
    while (tx < 0 || tx > W) tx = tx < 0 ? -tx : 2 * W - tx;
    const held = Math.abs(tx - p.x) > 8 ? [tx < p.x ? 'left' : 'right'] : [];
    const pressed = s.vy > 0 && p.y - s.y < 40 && p.y - s.y > 0 ? ['smash'] : [];
    return { held, pressed };
  },
};
export default mod;
