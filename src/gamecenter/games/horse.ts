/**
 * HORSE — sırayla şut düellosu. Lider bir nokta seçer (sahaya dokun) ve atar; isabet ederse
 * rakip AYNI yerden atmak zorunda, kaçırırsa H-O-R-S-E harfi alır. Lider kaçırırsa sıra geçer.
 * Strateji: kolay yerden garanti mi, zor yerden rakibi zorlamak mı? Tüm harfleri alan kaybeder.
 * Bilgisayara karşı ya da aynı cihazda 2 kişi.
 */
import { dist, label, rng, token } from '../draw';
import type { Cue, GameLogic, GameModule } from '../types';
import { BASKET, TH, TK, toCourt, TW, type Pt } from './tac';
import { topCourt } from '../draw';
import { botPress, drawMeter, drawSpot, judge, made, newMeter, shotBall, stepMeter, zoneFor, type Meter } from './shotkit';

const WORD = 'HORSE';
type S = {
  r: () => number; players: 1 | 2; diff: number; letters: [number, number]; turn: 0 | 1; leader: 0 | 1; phase: 'choose' | 'aim' | 'fly' | 'msg';
  spot: Pt | null; matchSpot: Pt | null; meter: Meter; zone: [number, number]; anim: number; last: string; msgT: number; cues: Cue[]; done: boolean; turns: number; makes: number; shots: number; t: number; cpuDelay: number; wait: number;
};
const cpu = (s: S) => s.players === 1 && s.turn === 1;

function begin(s: S, who: 0 | 1, matching: boolean) {
  s.turn = who;
  s.phase = matching ? 'aim' : 'choose';
  s.spot = matching ? s.matchSpot : null;
  if (matching && s.spot) s.zone = zoneFor(s.spot, s.diff);
  s.meter = newMeter(0.9 + s.diff * 0.25);
  s.cpuDelay = 0.8;
  s.wait = 0;
}
function shot(s: S) {
  const j = judge(s.meter.v, s.zone, s.r);
  // Bilgisayarın isabet oranı zorlukla artar.
  const ok = cpu(s) ? s.r() < (0.42 + s.diff * 0.12) * (1 - dist(s.spot!.x, s.spot!.y, BASKET.x, BASKET.y) / 14) + 0.15 : made(j);
  s.phase = 'fly'; s.anim = 0;
  s.last = ok ? (j === 'swish' ? 'SWISH!' : 'GİRDİ!') : j === 'rim' ? 'ÇEMBER…' : 'KAÇTI';
  if (s.turn === 0) { s.shots++; if (ok) s.makes++; }
  (s as S & { ok: boolean }).ok = ok;
  s.cues.push(ok ? 'swish' : 'rim');
}
function resolve(s: S) {
  const ok = (s as S & { ok: boolean }).ok;
  const matching = s.turn !== s.leader;
  s.turns++;
  if (s.turns > 40) { s.done = true; s.cues.push('buzzer'); return; }
  if (!matching) {
    if (ok) { s.matchSpot = s.spot; begin(s, s.turn === 0 ? 1 : 0, true); }
    else { s.leader = s.leader === 0 ? 1 : 0; begin(s, s.leader, false); }
  } else {
    if (!ok) { s.letters[s.turn]++; s.cues.push('miss'); }
    if (s.letters[s.turn]! >= WORD.length || s.turns > 40) { s.done = true; s.cues.push(s.letters[0] < s.letters[1] ? 'win' : 'lose'); return; }
    begin(s, s.leader, false);
  }
}

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, players, difficulty }) => {
    const s = { r: rng(seed), players, diff: difficulty, letters: [0, 0], turn: 0, leader: 0, phase: 'choose', spot: null, matchSpot: null, meter: newMeter(1), zone: [0.6, 0.8], anim: 0, last: '', msgT: 0, cues: [], done: false, turns: 0, makes: 0, shots: 0, t: 0, cpuDelay: 0, wait: 0 } as S;
    begin(s, 0, false);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.t += dt;
    if (s.phase === 'fly') { s.anim += dt / 0.8; if (s.anim >= 1) { s.phase = 'msg'; s.msgT = 0.7; } return; }
    if (s.phase === 'msg') { s.msgT -= dt; if (s.msgT <= 0) resolve(s); return; }
    if (s.phase === 'choose') {
      if (cpu(s)) {
        s.cpuDelay -= dt;
        if (s.cpuDelay <= 0) { const a = s.r() * Math.PI, d = 2 + s.r() * (2 + s.diff * 1.8); s.spot = { x: BASKET.x + Math.cos(a) * d, y: BASKET.y + Math.sin(a) * d }; s.zone = zoneFor(s.spot, s.diff); s.phase = 'aim'; s.cpuDelay = 0.7; }
        return;
      }
      const p = input.pointer;
      s.wait += dt;
      if (p?.tapped) { const c = toCourt(p); if (c.y < 11) { s.spot = c; s.zone = zoneFor(c, s.diff); s.phase = 'aim'; s.wait = 0; s.cues.push('tick'); } }
      // Seçmeyen oyuncu için 8 sn sonra serbest atış çizgisi (oyun hep ilerler).
      if (input.pressed.has('shoot') || input.pressed.has('p2shoot') || s.wait > 8) { s.spot = { x: 7.5, y: 5.8 }; s.zone = zoneFor(s.spot, s.diff); s.phase = 'aim'; s.wait = 0; }
      return;
    }
    stepMeter(s.meter, dt);
    if (cpu(s)) { s.cpuDelay -= dt; if (s.cpuDelay <= 0) shot(s); return; }
    const p2 = s.players === 2 && s.turn === 1;
    s.wait += dt;
    if (input.pressed.has(p2 ? 'p2shoot' : 'shoot') || input.pointer?.tapped || s.wait > 7) shot(s);
  },
  draw: (g, s) => {
    topCourt(g, TK);
    g.fillStyle = '#0f172a'; g.fillRect(0, 14 * TK, TW, 56);
    const who = s.players === 2 ? `${s.turn + 1}. oyuncu` : s.turn === 0 ? 'Sen' : 'Bilgisayar';
    const msg = s.phase === 'choose' ? `${who}: şut yerini seç (sahaya dokun)` : s.phase === 'aim' ? `${who}: ● ile yeşilde bırak` : s.last;
    label(g, msg, TW / 2, 14 * TK + 34, 16);
    if (s.spot) drawSpot(g, s.spot, s.turn !== s.leader ? 'AYNI' : '★', s.turn === 0 ? '#dc2626' : '#2563eb');
    if (s.spot) token(g, s.spot.x * TK, s.spot.y * TK + 22, 11, s.turn === 0 ? '#dc2626' : '#2563eb', String(s.turn + 1));
    if (s.phase === 'aim') drawMeter(g, s.meter, s.zone, 14 * TK - 40, 300);
    if (s.phase === 'fly' && s.spot) { const b = shotBall(s.spot, s.anim); g.fillStyle = '#f97316'; g.beginPath(); g.arc(b.x * TK, (b.y - b.lift) * TK, 8 + b.lift * 2, 0, Math.PI * 2); g.fill(); }
    ([0, 1] as const).forEach((i) => {
      const txt = WORD.split('').map((c, k) => (k < s.letters[i] ? c : '·')).join(' ');
      label(g, (s.players === 2 ? `P${i + 1} ` : i === 0 ? 'SEN ' : 'CPU ') + txt, i === 0 ? 120 : TW - 120, 30, 18, i === 0 ? '#fca5a5' : '#93c5fd');
    });
    if (s.phase === 'msg') label(g, s.last, TW / 2, 7 * TK, 40, '#facc15');
  },
  over: (s) => s.done ? {
    score: Math.max(0, (WORD.length - s.letters[0]) * 20 + s.makes * 5 + (s.letters[0] < s.letters[1] ? 50 : 0)),
    rating: s.players === 2 ? 0.6 : Math.max(0, Math.min(1, (s.letters[1] - s.letters[0]) / 5 + 0.4)),
    won: s.players === 1 ? s.letters[0] < s.letters[1] : undefined,
    winner: s.players === 2 ? (s.letters[0] < s.letters[1] ? 1 : 2) : undefined,
    stats: { makes: s.makes, shots: s.shots, lettersYou: s.letters[0], lettersRival: s.letters[1] },
  } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'you', value: WORD.slice(0, s.letters[0]) || '—' }, { label: 'rival', value: WORD.slice(0, s.letters[1]) || '—' }],
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [{ action: 'shoot', label: '●', keys: [' ', 'k'] }, { action: 'p2shoot', label: '●', keys: ['Enter', 'l'], player: 2 }],
  bot: (s) => {
    if (s.turn !== 0) return { held: [], pressed: [] };
    if (s.phase === 'choose') return { held: [], pressed: [], pointer: { x: 7.5 * TK, y: 5 * TK, down: true, tapped: true, released: false } };
    if (s.phase === 'aim' && botPress(s.meter, s.zone)) return { held: [], pressed: ['shoot'] };
    return { held: [], pressed: [] };
  },
};
export default mod;
