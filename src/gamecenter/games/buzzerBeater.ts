/**
 * Buzzer Beater — son saniye durumları. Her senaryoda kalan süre ve gereken sayı yazar
 * ("2 sayı gerideyiz, 3,2 sn"). Gelen pası tam zamanında yakala (● top elindeyken), sonra ya
 * ▲ ile potaya sür (süre akar, savunmacı yaklaşır) ya da ● ile şut ölçerini başlatıp yeşilde bırak.
 * Şut sirenden ÖNCE elden çıkmalı; üç sayı gerekiyorsa çizginin dışında kalmalısın.
 */
import { clamp, dist, label, rng, token, topCourt } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';
import { BASKET, lerp, TH, TK, TW, type Pt } from './tac';
import { botPress, drawMeter, judge, made, newMeter, shotBall, stepMeter, zoneFor, type Meter } from './shotkit';

type Case = { time: number; need: 1 | 2 | 3; spot: Pt };
const CASES: Case[] = [
  { time: 4.0, need: 2, spot: { x: 7.5, y: 7.5 } }, { time: 3.0, need: 3, spot: { x: 12.8, y: 6.8 } },
  { time: 2.4, need: 2, spot: { x: 3.0, y: 5.5 } }, { time: 5.0, need: 1, spot: { x: 10.5, y: 8.8 } },
  { time: 1.8, need: 3, spot: { x: 7.5, y: 9.2 } }, { time: 3.5, need: 2, spot: { x: 12.0, y: 3.0 } },
  { time: 2.2, need: 3, spot: { x: 1.0, y: 1.6 } }, { time: 4.5, need: 2, spot: { x: 4.4, y: 8.6 } },
];
type S = { r: () => number; diff: number; ci: number; c: Case; phase: 'pass' | 'live' | 'aim' | 'fly' | 'msg'; clock: number; passT: number; me: Pt; def: Pt; meter: Meter; zone: [number, number]; anim: number; ok: boolean; msg: string; msgT: number; wins: number; done: boolean; cues: Cue[]; released: number; wait: number };

const isThree = (p: Pt) => (p.y <= 2.99 ? p.x < 0.9 || p.x > 14.1 : dist(p.x, p.y, BASKET.x, BASKET.y) > 6.75);
function setup(s: S) {
  s.c = CASES[s.ci % CASES.length]!;
  s.phase = 'pass'; s.passT = 0; s.clock = s.c.time - (s.diff - 1) * 0.3;
  s.me = { ...s.c.spot }; s.def = lerp(s.c.spot, BASKET, 0.45);
  s.meter = newMeter(1.4 + s.diff * 0.3); s.wait = 0;
}
function finish(s: S, ok: boolean, text: string) { s.ok = ok; if (ok) s.wins++; s.msg = text; s.msgT = 1.6; s.phase = 'msg'; s.cues.push(ok ? 'win' : 'lose'); }

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { r: rng(seed), diff: difficulty, ci: 0, c: CASES[0]!, phase: 'pass', clock: 0, passT: 0, me: { x: 0, y: 0 }, def: { x: 0, y: 0 }, meter: newMeter(1), zone: [0.6, 0.8], anim: 0, ok: false, msg: '', msgT: 0, wins: 0, done: false, cues: [], released: 0, wait: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    const shootKey = input.pressed.has('shoot') || !!input.pointer?.tapped;
    if (s.phase === 'msg') {
      s.msgT -= dt;
      if (s.msgT <= 0) { s.ci++; if (s.ci >= CASES.length) { s.done = true; s.cues.push('buzzer'); } else setup(s); }
      return;
    }
    if (s.phase === 'pass') {
      // Pas 0,9 sn'de gelir; yakalama penceresi ±0,15 sn. Erken/geç yakalama süre kaybettirir.
      s.passT += dt;
      if (shootKey) {
        const off = s.passT - 0.9;
        if (Math.abs(off) < 0.15) { s.cues.push('tick'); } else { s.clock -= 0.5; s.cues.push('miss'); }
        s.phase = 'live';
      } else if (s.passT > 1.25) { s.clock -= 0.6; s.phase = 'live'; }
      return;
    }
    if (s.phase === 'fly') { s.anim += dt / 0.7; if (s.anim >= 1) finish(s, s.ok, s.ok ? 'SİRENLE GİRDİ!' : 'KAÇTI…'); return; }
    s.clock -= dt;
    s.def = lerp(s.def, lerp(s.me, BASKET, 0.15), Math.min(1, dt * (1 + s.diff * 0.5)));
    if (s.clock <= 0) { s.cues.push('buzzer'); finish(s, false, 'SİREN! Şut elden çıkmadı'); return; }
    if (s.phase === 'live') {
      s.wait += dt;
      if (input.held.has('drive')) s.me = lerp(s.me, BASKET, Math.min(1, dt * 0.9));
      if (shootKey || s.wait > 6) {
        const close = dist(s.def.x, s.def.y, s.me.x, s.me.y);
        s.zone = zoneFor(s.me, s.diff, dist(s.me.x, s.me.y, BASKET.x, BASKET.y) < 1.8 ? 'layup' : 'normal');
        if (close < 1.2) { const w = (s.zone[1] - s.zone[0]) * 0.3; s.zone = [s.zone[0] + w, s.zone[1] - w]; }
        s.meter.v = 0; s.meter.dir = 1; s.phase = 'aim';
      }
      return;
    }
    stepMeter(s.meter, dt);
    if (shootKey) {
      const pts = isThree(s.me) ? 3 : 2;
      const j = judge(s.meter.v, s.zone, s.r);
      s.ok = made(j) && pts >= s.c.need;
      if (made(j) && pts < s.c.need) { s.anim = 0; s.phase = 'fly'; s.ok = false; s.msg = ''; }
      s.released = s.clock; s.anim = 0; s.phase = 'fly';
      s.cues.push('tick');
    }
  },
  draw: (g, s) => {
    topCourt(g, TK, { floor: '#c7d2fe', line: '#fff', paint: '#4338ca' });
    g.fillStyle = '#0f172a'; g.fillRect(0, 14 * TK, TW, 56);
    label(g, `${s.c.need === 1 ? '1' : s.c.need} sayı lazım${s.c.need === 3 ? ' (üçlük!)' : ''}`, TW / 2, 14 * TK + 30, 17);
    label(g, clamp(s.clock, 0, 99).toFixed(1), TW / 2, 44, 40, s.clock < 1 ? '#ef4444' : '#facc15');
    token(g, s.def.x * TK, s.def.y * TK, 13, '#1d4ed8', '');
    token(g, s.me.x * TK, s.me.y * TK, 13, '#dc2626', '7', '#facc15');
    if (s.phase === 'pass') { const p = lerp({ x: 7.5, y: 12.5 }, s.me, Math.min(1, s.passT / 0.9)); g.fillStyle = '#f97316'; g.beginPath(); g.arc(p.x * TK, p.y * TK, 8, 0, Math.PI * 2); g.fill(); label(g, 'Yakala: ●', TW / 2, 12 * TK, 18); }
    if (s.phase === 'live') label(g, '▲ sür · ● şut', TW / 2, 12 * TK, 18);
    if (s.phase === 'aim') drawMeter(g, s.meter, s.zone, 14 * TK - 40, 300);
    if (s.phase === 'fly') { const b = shotBall(s.me, s.anim); g.fillStyle = '#f97316'; g.beginPath(); g.arc(b.x * TK, (b.y - b.lift) * TK, 8 + b.lift * 2, 0, Math.PI * 2); g.fill(); }
    if (s.phase === 'msg') label(g, s.msg, TW / 2, 7 * TK, 30, s.ok ? '#22c55e' : '#f87171');
    label(g, `${s.ci + 1}/${CASES.length}`, 40, 30, 18);
  },
  over: (s) => s.done ? { score: s.wins * 100, rating: s.wins / CASES.length, won: s.wins >= CASES.length / 2, stats: { wins: s.wins, cases: CASES.length } } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'round', value: `${Math.min(s.ci + 1, CASES.length)}/${CASES.length}` }, { label: 'wins', value: s.wins }],
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [{ action: 'drive', label: '▲', keys: ['ArrowUp', 'w'] }, { action: 'shoot', label: '●', keys: [' ', 'k'] }],
  bot: (s) => {
    if (s.phase === 'pass') return { held: [], pressed: Math.abs(s.passT - 0.9) < 0.02 ? ['shoot'] : [] };
    if (s.phase === 'live') {
      const three = s.c.need === 3;
      const far = dist(s.me.x, s.me.y, BASKET.x, BASKET.y);
      if (!three && far > 3 && s.clock > 1.4) return { held: ['drive'], pressed: [] };
      return { held: [], pressed: ['shoot'] };
    }
    if (s.phase === 'aim' && botPress(s.meter, s.zone)) return { held: [], pressed: ['shoot'] };
    return { held: [], pressed: [] };
  },
};
export default mod;
