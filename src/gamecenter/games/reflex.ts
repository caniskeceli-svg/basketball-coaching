/**
 * Refleks Challenge — ortadasın; dört arkadaşından biri sana pas atacak. Pası gören yöne tam
 * zamanında bas (yön tuşu ya da o arkadaşa dokun). Bazıları PAS FİNTİ yapar: topu bırakmaz,
 * tepki verirsen puan kaybedersin. 45 saniye; hızlı tepki ve seri puanı artırır.
 */
import { clamp, label, rng, token } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';

const W = 420, H = 460;
const DIRS = ['up', 'right', 'down', 'left'] as const;
type Dir = (typeof DIRS)[number];
const POS: Record<Dir, { x: number; y: number }> = { up: { x: W / 2, y: 70 }, right: { x: W - 70, y: H / 2 }, down: { x: W / 2, y: H - 70 }, left: { x: 70, y: H / 2 } };
type S = { r: () => number; diff: number; time: number; dir: Dir; fake: boolean; phase: 'wait' | 'wind' | 'fly' | 'gap'; t: number; dur: number; score: number; streak: number; best: number; catches: number; fakesIgnored: number; errors: number; flash: { text: string; good: boolean; t: number } | null; done: boolean; cues: Cue[] };

function next(s: S) {
  s.dir = DIRS[Math.floor(s.r() * 4)]!;
  s.fake = s.r() < 0.22 + s.diff * 0.06;
  s.phase = 'wait'; s.t = 0; s.dur = 0.4 + s.r() * 0.8;
}

const logic: GameLogic<S> = {
  width: W, height: H,
  create: ({ seed, difficulty }) => { const s = { r: rng(seed), diff: difficulty, time: 45, dir: 'up', fake: false, phase: 'wait', t: 0, dur: 1, score: 0, streak: 0, best: 0, catches: 0, fakesIgnored: 0, errors: 0, flash: null, done: false, cues: [] } as S; next(s); return s; },
  step: (s, input, dt) => {
    if (s.done) return;
    s.time -= dt;
    if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
    if (s.time <= 0) { s.done = true; s.cues.push('buzzer'); return; }
    s.t += dt;
    let reacted: Dir | null = null;
    for (const d of DIRS) if (input.pressed.has(d)) reacted = d;
    const p = input.pointer;
    if (p?.tapped) for (const d of DIRS) if (Math.hypot(POS[d].x - p.x, POS[d].y - p.y) < 60) reacted = d;
    const say = (text: string, good: boolean) => { s.flash = { text, good, t: 0.6 }; };
    const flight = clamp(0.75 - s.diff * 0.12, 0.35, 0.75);
    if (s.phase === 'wait') { if (reacted) { s.score = Math.max(0, s.score - 20); s.errors++; s.streak = 0; say('erken!', false); s.cues.push('miss'); } if (s.t > s.dur) { s.phase = 'wind'; s.t = 0; } return; }
    if (s.phase === 'wind') {
      // Kol hazırlığı 0,35 sn; fintse burada iptal olur.
      if (reacted) { if (s.fake) { s.score = Math.max(0, s.score - 30); s.errors++; s.streak = 0; say('finte geldin!', false); s.cues.push('miss'); next(s); return; } }
      if (s.t > 0.35) { if (s.fake) { s.fakesIgnored++; s.score += 15; say('fint! kıpırdamadın', true); s.phase = 'gap'; s.t = 0; } else { s.phase = 'fly'; s.t = 0; s.cues.push('tick'); } }
      return;
    }
    if (s.phase === 'fly') {
      if (reacted) {
        if (reacted === s.dir) {
          const quick = clamp(1 - s.t / flight, 0, 1);
          s.streak++; s.best = Math.max(s.best, s.streak); s.catches++;
          s.score += Math.round(40 + 40 * quick + Math.min(30, s.streak * 3));
          say(quick > 0.6 ? 'şimşek!' : 'yakaladın', true); s.cues.push(s.streak % 5 === 0 ? 'combo' : 'score');
        } else { s.score = Math.max(0, s.score - 20); s.errors++; s.streak = 0; say('yanlış yön', false); s.cues.push('miss'); }
        s.phase = 'gap'; s.t = 0; return;
      }
      if (s.t > flight) { s.errors++; s.streak = 0; say('kaçırdın', false); s.cues.push('miss'); s.phase = 'gap'; s.t = 0; }
      return;
    }
    if (s.t > 0.35) next(s);
  },
  draw: (g, s) => {
    g.fillStyle = '#0f766e'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H / 2, 120, 0, Math.PI * 2); g.stroke();
    for (const d of DIRS) {
      const p = POS[d];
      const active = d === s.dir && (s.phase === 'wind' || s.phase === 'fly');
      token(g, p.x, p.y, 22, '#dc2626', d === 'up' ? '▲' : d === 'down' ? '▼' : d === 'left' ? '◀' : '▶', active ? '#facc15' : undefined);
    }
    token(g, W / 2, H / 2, 24, '#1d4ed8', '7', '#facc15');
    const p = POS[s.dir];
    if (s.phase === 'wind') { g.fillStyle = '#f97316'; g.beginPath(); g.arc(p.x + (W / 2 - p.x) * 0.12, p.y + (H / 2 - p.y) * 0.12, 9, 0, Math.PI * 2); g.fill(); }
    if (s.phase === 'fly') { const k = Math.min(1, s.t / clamp(0.75 - s.diff * 0.12, 0.35, 0.75)); g.fillStyle = '#f97316'; g.beginPath(); g.arc(p.x + (W / 2 - p.x) * k, p.y + (H / 2 - p.y) * k, 9, 0, Math.PI * 2); g.fill(); }
    label(g, String(s.score), W / 2, 30, 24);
    label(g, String(Math.ceil(s.time)), W - 30, 30, 20, '#facc15');
    if (s.flash) label(g, s.flash.text, W / 2, H / 2 + 60, 22, s.flash.good ? '#86efac' : '#fca5a5');
  },
  over: (s) => s.done ? { score: s.score, rating: clamp(s.catches / 25 - s.errors / 40, 0, 1), stats: { catches: s.catches, fakesIgnored: s.fakesIgnored, errors: s.errors, bestStreak: s.best } } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'score', value: s.score }, { label: 'streak', value: s.streak }, { label: 'time', value: Math.ceil(Math.max(0, s.time)) }],
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [
    { action: 'left', label: '◀', keys: ['ArrowLeft', 'a'] }, { action: 'up', label: '▲', keys: ['ArrowUp', 'w'] },
    { action: 'down', label: '▼', keys: ['ArrowDown', 's'] }, { action: 'right', label: '▶', keys: ['ArrowRight', 'd'] },
  ],
  bot: (s) => ({ held: [], pressed: s.phase === 'fly' && s.t > 0.12 && s.t < 0.15 ? [s.dir] : [] }),
};
export default mod;
