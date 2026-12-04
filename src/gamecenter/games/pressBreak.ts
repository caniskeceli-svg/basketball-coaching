/**
 * Baskıdan Kurtul — topu oyuna sok. Dip çizgidesin; arkadaşların boşa çıkmak için kat ediyor,
 * savunmacılar pas yollarını kapatmaya çalışıyor. 5 saniye sayacı bitmeden, pas yolu AÇIK olan
 * arkadaşına dokun. Pas yolu sahadan hesaplanır (savunmacı çizgiye 0,9 m'den yakınsa kesilir).
 * Kısa ve güvenli pas, beklemeden atılan riskli pastan iyidir.
 */
import { clamp, dist, label, rng, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import { drawFeedback, drawTac, grade, laneGap, lerp, newTac, pick, tacHud, tacOutcome, tickTac, TH, TK, TW, type Pt, type Tac } from './tac';

type Mate = { p: Pt; path: Pt[]; seg: number; t: number };
type S = Tac & { r: () => number; inb: Pt; mates: Mate[]; defs: Pt[]; diff: number; count: number; passes: number; steals: number };
const SPOTS: Pt[] = [{ x: 3, y: 3 }, { x: 12, y: 3 }, { x: 7.5, y: 6 }, { x: 2.5, y: 8.5 }, { x: 12.5, y: 8.5 }, { x: 7.5, y: 10.5 }, { x: 5, y: 1.5 }, { x: 10, y: 1.5 }];

function setup(s: S) {
  s.inb = { x: 3 + s.r() * 9, y: -0.2 };
  s.mates = [0, 1, 2].map(() => {
    const path = [SPOTS[Math.floor(s.r() * SPOTS.length)]!, SPOTS[Math.floor(s.r() * SPOTS.length)]!, SPOTS[Math.floor(s.r() * SPOTS.length)]!];
    return { p: { ...path[0]! }, path, seg: 1, t: 0 };
  });
  s.defs = s.mates.map((m) => ({ x: m.p.x + 0.6, y: m.p.y - 0.4 }));
  s.defs.push({ x: s.inb.x + 0.6, y: 0.9 }); // top çıkaranın savunmacısı
  s.timer = s.limit = 5;
}
const lanes = (s: S) => s.mates.map((m) => laneGap({ x: s.inb.x, y: 0.3 }, m.p, s.defs));

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(10, 5), r: rng(seed), inb: { x: 7.5, y: 0 }, mates: [], defs: [], diff: difficulty, count: 0, passes: 0, steals: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    s.timer -= dt;
    // Kat edenler noktalar arasında koşar, savunmacılar gecikmeyle takip eder (zorlukla daha sıkı).
    s.mates.forEach((m, i) => {
      const to = m.path[m.seg % m.path.length]!;
      m.p = lerp(m.p, to, Math.min(1, dt * 1.6));
      if (dist(m.p.x, m.p.y, to.x, to.y) < 0.3) m.seg++;
      const deny = lerp(m.p, { x: s.inb.x, y: 0.3 }, 0.12 + s.diff * 0.04);
      s.defs[i] = lerp(s.defs[i]!, deny, Math.min(1, dt * (1.2 + s.diff * 0.5)));
    });
    let done = false;
    const choose = (i: number) => {
      const gap = lanes(s)[i]!;
      const m = s.mates[i]!;
      const len = dist(s.inb.x, 0.3, m.p.x, m.p.y);
      if (gap >= 0.9) { s.passes++; grade(s, clamp(Math.round(70 + 30 * (s.timer / s.limit) - (len > 8 ? 20 : 0)), 50, 100), len > 8 ? 'uzun ama açık pas' : 'güvenli pas!'); }
      else { s.steals++; grade(s, 0, 'pas yolunda savunmacı vardı: top çalındı'); }
      done = true;
    };
    const id = pick(input.pointer, Object.fromEntries(s.mates.map((m, i) => [String(i), m.p])));
    if (id !== null) choose(Number(id));
    for (const k of ['1', '2', '3']) if (!done && input.pressed.has('m' + k)) choose(Number(k) - 1);
    if (!done && s.timer <= 0) { grade(s, 0, '5 saniye doldu: ihlal'); done = true; }
    if (done) { s.round++; if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s); }
  },
  draw: (g, s) => {
    drawTac(g, s, `Açık arkadaşa dokun · ${Math.ceil(s.timer)} sn`);
    const gaps = lanes(s);
    s.mates.forEach((m, i) => {
      g.strokeStyle = gaps[i]! >= 0.9 ? 'rgba(34,197,94,0.7)' : 'rgba(239,68,68,0.6)'; g.lineWidth = 3; g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(s.inb.x * TK, 0.3 * TK); g.lineTo(m.p.x * TK, m.p.y * TK); g.stroke(); g.setLineDash([]);
    });
    s.defs.forEach((d, i) => token(g, d.x * TK, d.y * TK, 12, '#1d4ed8', String(i + 1)));
    s.mates.forEach((m, i) => token(g, m.p.x * TK, m.p.y * TK, 13, '#dc2626', String(i + 2)));
    token(g, s.inb.x * TK, 0.35 * TK, 13, '#dc2626', '1', '#facc15');
    label(g, String(Math.ceil(s.timer)), TW - 30, 30, 26, '#facc15');
    drawFeedback(g, s);
  },
  over: (s) => tacOutcome(s, 1000, { passes: s.passes, steals: s.steals }),
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [{ action: 'm1', label: '2', keys: ['1'] }, { action: 'm2', label: '3', keys: ['2'] }, { action: 'm3', label: '4', keys: ['3'] }],
  bot: (s) => {
    if (s.feedback) return { held: [], pressed: [] };
    const gaps = lanes(s);
    const best = gaps.findIndex((g) => g >= 1.1);
    return { held: [], pressed: best >= 0 ? ['m' + (best + 1)] : s.timer < 0.4 ? ['m1'] : [] };
  },
};
export default mod;
