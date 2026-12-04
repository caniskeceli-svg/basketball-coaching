/**
 * Around the World — üçlük çizgisi çevresinde 7 nokta, sırayla. İsabet seni bir sonraki noktaya
 * taşır. Kaçırınca karar senin: "Kal" (aynı noktadan tekrar) ya da "Şans" (hemen ikinci atış:
 * girerse ilerlersin, kaçarsa en başa dönersin). 75 saniyede tamamla; kalan süre bonus.
 */
import { label, rng, topCourt, token } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';
import { BASKET, TH, TK, TW, type Pt } from './tac';
import { botPress, drawMeter, drawSpot, judge, made, newMeter, shotBall, stepMeter, zoneFor, type Meter } from './shotkit';

const SPOTS: Pt[] = [-90, -60, -30, 0, 30, 60, 90].map((deg) => {
  const a = ((deg + 90) * Math.PI) / 180;
  return { x: BASKET.x - Math.cos(a) * 5.2, y: BASKET.y + Math.sin(a) * 5.2 };
});
type S = { r: () => number; diff: number; idx: number; phase: 'aim' | 'fly' | 'choice'; meter: Meter; zone: [number, number]; anim: number; ok: boolean; chance: boolean; time: number; done: boolean; cues: Cue[]; makes: number; shots: number; chances: number; best: number; msg: string; msgT: number };

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { r: rng(seed), diff: difficulty, idx: 0, phase: 'aim', meter: newMeter(1.1 + difficulty * 0.25), zone: zoneFor(SPOTS[0]!, difficulty), anim: 0, ok: false, chance: false, time: 75, done: false, cues: [], makes: 0, shots: 0, chances: 0, best: 0, msg: '', msgT: 0 } as S;
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.time -= dt;
    s.msgT = Math.max(0, s.msgT - dt);
    if (s.time <= 0) { s.done = true; s.cues.push('buzzer'); return; }
    if (s.phase === 'fly') {
      s.anim += dt / 0.7;
      if (s.anim < 1) return;
      if (s.ok) {
        s.idx++; s.best = Math.max(s.best, s.idx); s.msg = 'GİRDİ!'; s.msgT = 0.7;
        if (s.idx >= SPOTS.length) { s.done = true; s.cues.push('win'); return; }
        s.phase = 'aim';
      } else if (s.chance) { s.idx = 0; s.chance = false; s.msg = 'ŞANS KAÇTI: BAŞA!'; s.msgT = 1; s.phase = 'aim'; s.cues.push('miss'); }
      else { s.phase = 'choice'; s.msg = 'KAÇTI'; s.msgT = 0.6; }
      s.zone = zoneFor(SPOTS[s.idx]!, s.diff);
      s.meter.v = 0; s.meter.dir = 1;
      return;
    }
    if (s.phase === 'choice') {
      if (input.pressed.has('stay')) { s.chance = false; s.phase = 'aim'; }
      if (input.pressed.has('chance')) { s.chance = true; s.chances++; s.phase = 'aim'; s.cues.push('power'); }
      return;
    }
    stepMeter(s.meter, dt);
    if (input.pressed.has('shoot') || input.pointer?.tapped) {
      const j = judge(s.meter.v, s.zone, s.r);
      s.ok = made(j); s.shots++; if (s.ok) s.makes++;
      s.anim = 0; s.phase = 'fly';
      s.cues.push(s.ok ? (j === 'swish' ? 'swish' : 'score') : 'rim');
      if (!s.ok || s.chance) { /* chance sonucu fly sonunda */ }
      if (s.ok && s.chance) s.chance = false;
    }
  },
  draw: (g, s) => {
    topCourt(g, TK);
    g.fillStyle = '#0f172a'; g.fillRect(0, 14 * TK, TW, 56);
    SPOTS.forEach((p, i) => drawSpot(g, p, String(i + 1), i < s.idx ? '#16a34a' : i === s.idx ? '#facc15' : '#64748b'));
    const sp = SPOTS[Math.min(s.idx, SPOTS.length - 1)]!;
    token(g, sp.x * TK, sp.y * TK + 22, 11, '#dc2626', '7');
    if (s.phase === 'aim') drawMeter(g, s.meter, s.zone, 14 * TK - 40, 300);
    if (s.phase === 'fly') { const b = shotBall(sp, s.anim); g.fillStyle = '#f97316'; g.beginPath(); g.arc(b.x * TK, (b.y - b.lift) * TK, 8 + b.lift * 2, 0, Math.PI * 2); g.fill(); }
    label(g, s.phase === 'choice' ? 'Kaçtı! Kal (tekrar) mı, Şans (risk) mı?' : s.chance ? 'ŞANS ATIŞI: kaçarsa başa!' : `Nokta ${s.idx + 1}/7 · ● ile yeşilde bırak`, TW / 2, 14 * TK + 34, 16);
    label(g, String(Math.ceil(s.time)), TW - 30, 30, 26, '#facc15');
    if (s.msgT > 0) label(g, s.msg, TW / 2, 9 * TK, 34, '#facc15');
  },
  over: (s) => s.done ? {
    score: s.best * 100 + (s.idx >= SPOTS.length ? Math.round(Math.max(0, s.time)) * 10 : 0),
    rating: Math.min(1, s.best / 7 + (s.idx >= 7 ? 0.2 : 0)),
    won: s.idx >= SPOTS.length,
    stats: { spots: s.best, makes: s.makes, shots: s.shots, chances: s.chances },
  } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'spot', value: `${Math.min(s.idx + 1, 7)}/7` }, { label: 'time', value: Math.ceil(Math.max(0, s.time)) }],
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [{ action: 'shoot', label: '●', keys: [' ', 'k'] }, { action: 'stay', label: '↻', keys: ['1', 'j'] }, { action: 'chance', label: '🎲', keys: ['2', 'l'] }],
  bot: (s) => {
    if (s.phase === 'choice') return { held: [], pressed: [s.idx >= 4 ? 'stay' : 'chance'] };
    if (s.phase === 'aim' && botPress(s.meter, s.zone)) return { held: [], pressed: ['shoot'] };
    return { held: [], pressed: [] };
  },
};
export default mod;
