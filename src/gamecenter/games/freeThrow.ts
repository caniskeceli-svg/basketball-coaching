/**
 * Serbest Atış Yarışması — baskı altında rutin. Her atışta iki aşama:
 *  1) NEFES: ● basılı tut, titreyen odak çizgisini ortadaki sakin bölgede tut (seyirci gürültüsü
 *     ve maç baskısı arttıkça titreme artar). Ne kadar sakin kalırsan şut bölgesi o kadar geniş.
 *  2) ŞUT: ●'yi bırak; ölçer gidip gelir, tekrar ● ile yeşilde durdur.
 * 10 atış; son atışlarda baskı en yüksek. Seri ve isabet puanlanır.
 */
import { ball as drawBall, clamp, label, meter, rng, sideHoop, sidePlayer } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';
import { judge, made, newMeter, stepMeter, type Meter } from './shotkit';

const W = 480, H = 400, SHOTS = 10;
type S = { r: () => number; diff: number; n: number; phase: 'breath' | 'aim' | 'fly' | 'msg'; focus: number; fv: number; calm: number; breathT: number; meter: Meter; zone: [number, number]; anim: number; ok: boolean; makes: number; streak: number; best: number; msgT: number; done: boolean; cues: Cue[]; t: number; wait: number };
const pressure = (s: S) => 0.3 + (s.n / SHOTS) * 0.7 + (s.diff - 1) * 0.2;

const logic: GameLogic<S> = {
  width: W, height: H,
  create: ({ seed, difficulty }) => ({ r: rng(seed), diff: difficulty, n: 0, phase: 'breath', focus: 0.5, fv: 0, calm: 0, breathT: 0, meter: newMeter(1.3), zone: [0.6, 0.8], anim: 0, ok: false, makes: 0, streak: 0, best: 0, msgT: 0, done: false, cues: [], t: 0, wait: 0 }),
  step: (s, input, dt) => {
    if (s.done) return;
    s.t += dt;
    const hold = input.held.has('focus') || !!input.pointer?.down;
    if (s.phase === 'breath') {
      s.wait += dt;
      // Titreme: rastgele itme + baskı; basılı tutunca sakinleşme kuvveti merkeze çeker.
      s.fv += (s.r() - 0.5) * pressure(s) * 6 * dt + (hold ? (0.5 - s.focus) * 4 * dt : 0);
      s.fv *= hold ? 0.9 : 0.98;
      s.focus = clamp(s.focus + s.fv, 0, 1);
      if (hold) { s.breathT += dt; if (Math.abs(s.focus - 0.5) < 0.12) s.calm = Math.min(1, s.calm + dt * 0.7); }
      if ((!hold && s.breathT > 0.4) || s.breathT > 3 || s.wait > 6) {
        const w = 0.06 + 0.16 * s.calm - (s.diff - 1) * 0.02;
        s.zone = [0.7 - w / 2, 0.7 + w / 2];
        s.meter = newMeter(1.2 + pressure(s) * 0.8); s.phase = 'aim'; s.wait = 0;
      }
      return;
    }
    if (s.phase === 'aim') {
      stepMeter(s.meter, dt);
      s.wait += dt;
      if (input.pressed.has('focus') || input.pointer?.tapped || s.wait > 5) {
        const j = judge(s.meter.v, s.zone, s.r);
        s.ok = made(j); s.phase = 'fly'; s.anim = 0; s.cues.push('tick');
      }
      return;
    }
    if (s.phase === 'fly') {
      s.anim += dt / 0.8;
      if (s.anim >= 1) {
        s.n++;
        if (s.ok) { s.makes++; s.streak++; s.best = Math.max(s.best, s.streak); s.cues.push('swish'); } else { s.streak = 0; s.cues.push('rim'); }
        s.phase = 'msg'; s.msgT = 0.8;
      }
      return;
    }
    s.msgT -= dt;
    if (s.msgT <= 0) {
      if (s.n >= SHOTS) { s.done = true; s.cues.push(s.makes >= 7 ? 'win' : 'buzzer'); return; }
      s.phase = 'breath'; s.focus = 0.5 + (s.r() - 0.5) * 0.4; s.fv = 0; s.calm = 0; s.breathT = 0; s.wait = 0;
    }
  },
  draw: (g, s) => {
    g.fillStyle = '#1e293b'; g.fillRect(0, 0, W, H);
    // seyirci: baskıyla hareketlenir
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#ef4444', '#3b82f6', '#facc15', '#22c55e'][i % 4]!; g.fillRect((i * 12) % W, 30 + Math.sin(s.t * 6 * pressure(s) + i) * 4 * pressure(s) + (i % 3) * 14, 8, 10); }
    g.fillStyle = '#d97706'; g.fillRect(0, H - 60, W, 60);
    sideHoop(g, 360, 150, 46, 1, 0.8);
    sidePlayer(g, 140, H - 60, 110, '#dc2626', { facing: 1, arm: s.phase === 'fly' ? -1.3 : -0.9, label: '7' });
    if (s.phase === 'fly') { const t = s.anim; const x = 160 + (360 + 23 - 160) * t, y = H - 175 - Math.sin(t * Math.PI) * 120 + (150 - (H - 175)) * t + (s.ok ? 0 : t > 0.9 ? 10 : 0); drawBall(g, s.ok ? x : x + (t > 0.85 ? 18 : 0), y, 11, t * 8); }
    else drawBall(g, 160, H - 175, 11, 0);
    if (s.phase === 'breath') {
      meter(g, 90, 90, 300, 16, s.focus, [0.38, 0.62]);
      label(g, 'Nefes: ● basılı tut, çizgiyi ortada tut', W / 2, 80, 15);
      g.fillStyle = '#22d3ee'; g.fillRect(90, 112, 300 * s.calm, 6);
    }
    if (s.phase === 'aim') { meter(g, 90, 90, 300, 16, s.meter.v, s.zone); label(g, 'Şimdi: ● ile yeşilde bırak', W / 2, 80, 15); }
    if (s.phase === 'msg') label(g, s.ok ? 'GİRDİ!' : 'KAÇTI', W / 2, 200, 36, s.ok ? '#22c55e' : '#f87171');
    label(g, `${s.makes}/${s.n}  ·  ${Math.min(s.n + 1, SHOTS)}. atış`, W / 2, H - 20, 16);
  },
  over: (s) => s.done ? { score: s.makes * 100 + s.best * 20, rating: s.makes / SHOTS, won: s.makes >= 7, stats: { makes: s.makes, shots: SHOTS, bestStreak: s.best } } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'makes', value: `${s.makes}/${s.n}` }, { label: 'streak', value: s.streak }],
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [{ action: 'focus', label: '●', keys: [' ', 'k'] }],
  bot: (s) => {
    if (s.phase === 'breath') return { held: s.breathT < 1.4 ? ['focus'] : [], pressed: [] };
    if (s.phase === 'aim') { const c = (s.zone[0] + s.zone[1]) / 2; return { held: [], pressed: Math.abs(s.meter.v - c) < 0.03 ? ['focus'] : [] }; }
    return { held: [], pressed: [] };
  },
};
export default mod;
