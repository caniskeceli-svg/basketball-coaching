/**
 * Ribaund Savaşı — yandan görünüm. Şut atılır, top çemberden seker. Topun düşeceği yeri oku
 * (◀ ▶ ile konumlan), rakip seni itmeye çalışırken ■ basılı tutarak onu kutula (kalçanla tut),
 * top tepeden inerken ● ile zıpla ve yakala. İlk 10 ribaund ya da 75 saniye.
 */
import { ball as drawBall, clamp, label, rng, sideHoop, sidePlayer } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';

const W = 640, H = 400, FLOOR = H - 50, G = 1100, TARGET = 10;
type Body = { x: number; vx: number; jump: number; vy: number };
type S = { r: () => number; diff: number; me: Body; foe: Body; bx: number; by: number; bvx: number; bvy: number; phase: 'shot' | 'live' | 'msg'; t: number; time: number; mine: number; theirs: number; boxT: number; msg: string; msgT: number; done: boolean; cues: Cue[]; landX: number };
const RIM = { x: 470, y: 180 };

function shot(s: S) {
  s.phase = 'shot'; s.t = 0;
  s.bx = 80 + s.r() * 60; s.by = FLOOR - 120;
  const tx = RIM.x + 10, ty = RIM.y;
  const T = 1.0;
  s.bvx = (tx - s.bx) / T; s.bvy = (ty - s.by - 0.5 * G * T * T) / T;
}
function predictLanding(s: S): number {
  // Basit ileri simülasyon: yakalama yüksekliğine (zemin-150) inişte x.
  let x = s.bx, y = s.by, vx = s.bvx, vy = s.bvy;
  for (let i = 0; i < 400; i++) { vy += G / 120; x += vx / 120; y += vy / 120; if (vy > 0 && y > FLOOR - 150) return x; if (x > W - 10) vx = -Math.abs(vx) * 0.7; }
  return x;
}

const logic: GameLogic<S> = {
  width: W, height: H,
  create: ({ seed, difficulty }) => {
    const s: S = { r: rng(seed), diff: difficulty, me: { x: 380, vx: 0, jump: 0, vy: 0 }, foe: { x: 430, vx: 0, jump: 0, vy: 0 }, bx: 0, by: 0, bvx: 0, bvy: 0, phase: 'shot', t: 0, time: 75, mine: 0, theirs: 0, boxT: 0, msg: '', msgT: 0, done: false, cues: [], landX: 400 };
    shot(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.time -= dt;
    if (s.time <= 0 || s.mine >= TARGET || s.theirs >= TARGET) { s.done = true; s.cues.push(s.mine > s.theirs ? 'win' : 'buzzer'); return; }
    if (s.phase === 'msg') { s.msgT -= dt; if (s.msgT <= 0) shot(s); return; }
    // Oyuncular
    const box = input.held.has('box');
    const mv = (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0);
    s.me.x = clamp(s.me.x + mv * (box ? 120 : 260) * dt, 300, W - 40);
    if (input.pressed.has('jump') && s.me.jump === 0) { s.me.vy = 560; s.me.jump = 0.001; s.cues.push('bounce'); }
    // Rakip: düşüş noktasına koşar, seni iter; kutulama itmeyi azaltır.
    const target = s.phase === 'live' || s.t > 0.6 ? s.landX : 430;
    const foeSpeed = 150 + s.diff * 50;
    s.foe.x += clamp(target - s.foe.x, -foeSpeed * dt, foeSpeed * dt);
    const gap = s.foe.x - s.me.x;
    if (Math.abs(gap) < 34) {
      const push = (box ? 40 : 160 + s.diff * 40) * dt * Math.sign(gap || 1);
      s.me.x -= push; s.foe.x += box ? push * 0.6 : 0;
      if (box) s.boxT += dt;
    }
    s.foe.x = clamp(s.foe.x, 300, W - 40);
    for (const b of [s.me, s.foe]) if (b.jump > 0) { b.vy -= G * dt; b.jump = Math.max(0, b.jump + b.vy * dt); if (b.jump === 0) b.vy = 0; }
    // Top
    s.t += dt;
    s.bvy += G * dt; s.bx += s.bvx * dt; s.by += s.bvy * dt;
    if (s.phase === 'shot' && s.bvy > 0 && Math.abs(s.bx - RIM.x) < 50 && s.by > RIM.y - 10) {
      // Çember: rastgele açıyla sekme
      s.phase = 'live';
      s.bvx = -(120 + s.r() * 320) * (s.r() < 0.25 ? -0.6 : 1); s.bvy = -(250 + s.r() * 300);
      s.cues.push('rim');
      s.landX = predictLanding(s);
    }
    if (s.bx > W - 10) { s.bx = W - 10; s.bvx = -Math.abs(s.bvx) * 0.7; }
    if (s.phase === 'live') {
      if (s.foe.jump === 0 && s.bvy > 0 && Math.abs(s.foe.x - s.bx) < 80 && s.by > FLOOR - 260 && s.r() < 0.06 * s.diff) { s.foe.vy = 520; s.foe.jump = 0.001; }
      const reach = (b: Body) => Math.abs(b.x - s.bx) < 34 && Math.abs(FLOOR - 150 - b.jump - s.by) < 40;
      const meR = reach(s.me) && s.me.jump > 30, foeR = reach(s.foe);
      if (meR || foeR) {
        const mine = meR && (!foeR || s.me.jump >= s.foe.jump);
        if (mine) s.mine++; else s.theirs++;
        s.msg = mine ? 'RİBAUND!' : 'RAKİP ALDI'; s.msgT = 0.9; s.phase = 'msg';
        s.cues.push(mine ? 'score' : 'miss');
      } else if (s.by > FLOOR) {
        const mine = Math.abs(s.me.x - s.bx) < Math.abs(s.foe.x - s.bx);
        if (mine) s.mine++; else s.theirs++;
        s.msg = mine ? 'YERDEN KAPTIN' : 'RAKİP KAPTI'; s.msgT = 0.9; s.phase = 'msg'; s.cues.push('bounce');
      }
    }
  },
  draw: (g, s) => {
    g.fillStyle = '#0c4a6e'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b45309'; g.fillRect(0, FLOOR, W, H - FLOOR);
    sideHoop(g, RIM.x - 23, RIM.y, 46, 1, 0.9);
    sidePlayer(g, s.foe.x, FLOOR, 120, '#2563eb', { facing: -1, jump: s.foe.jump, arm: s.foe.jump > 0 ? -1.4 : -0.4 });
    sidePlayer(g, s.me.x, FLOOR, 120, '#dc2626', { facing: 1, jump: s.me.jump, arm: s.me.jump > 0 ? -1.4 : -0.4, label: '7' });
    if (s.phase !== 'msg') drawBall(g, s.bx, s.by, 12, s.t * 6);
    if (s.diff === 1 && s.phase === 'live') { g.fillStyle = 'rgba(250,204,21,0.5)'; g.beginPath(); g.ellipse(s.landX, FLOOR + 6, 26, 6, 0, 0, Math.PI * 2); g.fill(); }
    label(g, `${s.mine} - ${s.theirs}`, W / 2, 34, 28);
    label(g, String(Math.ceil(s.time)), W - 34, 34, 22, '#facc15');
    if (s.phase === 'msg') label(g, s.msg, W / 2, 120, 32, '#facc15');
  },
  over: (s) => s.done ? { score: s.mine * 30 + Math.round(s.boxT) * 2, rating: clamp(s.mine / (s.mine + s.theirs || 1), 0, 1) * (s.mine >= 3 ? 1 : 0.5), won: s.mine > s.theirs, stats: { rebounds: s.mine, against: s.theirs, boxOutSeconds: Math.round(s.boxT) } } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'you', value: s.mine }, { label: 'rival', value: s.theirs }, { label: 'time', value: Math.ceil(Math.max(0, s.time)) }],
};

const mod: GameModule<S> = {
  logic,
  buttons: [
    { action: 'left', label: '◀', keys: ['ArrowLeft', 'a'] }, { action: 'right', label: '▶', keys: ['ArrowRight', 'd'] },
    { action: 'box', label: '■', keys: ['Shift', 'j', 's'] }, { action: 'jump', label: '●', keys: [' ', 'k', 'w'] },
  ],
  bot: (s) => {
    const held: string[] = [];
    const want = s.phase === 'live' ? s.landX : 420;
    if (want - s.me.x > 8) held.push('right'); else if (want - s.me.x < -8) held.push('left');
    if (Math.abs(s.foe.x - s.me.x) < 40) held.push('box');
    const pressed = s.phase === 'live' && s.bvy > 0 && Math.abs(s.me.x - s.bx) < 40 && s.by > FLOOR - 330 && s.by < FLOOR - 230 ? ['jump'] : [];
    return { held, pressed };
  },
};
export default mod;
