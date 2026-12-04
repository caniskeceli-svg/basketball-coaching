/**
 * Pas Arası — sen kanattaki adamını savunuyorsun (mavi, sarı halka). Topçu pas vermeden önce
 * gözüyle/omzuyla hedefini belli eder (ok). Pas sana yakın yoldan geliyorsa yola gir ve kes;
 * ama adamını bırakırsan ve pas ona giderse kolay sayı olur. 45 saniye: kesilen pas +, adamına
 * giden boş pas −. Pas yolu sahadan hesaplanır.
 */
import { clamp, dist, label, rng, segDist, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import { drawFeedback, drawTac, lerp, newTac, tickTac, TH, TK, toCourt, TW, type Pt, type Tac } from './tac';

type S = Tac & { r: () => number; me: Pt; man: Pt; others: Pt[]; holder: Pt; target: number; tele: number; flight: number; next: number; steals: number; allowed: number; total: number; diff: number; time: number };
const RECEIVERS: Pt[] = [{ x: 12.6, y: 6.6 }, { x: 2.4, y: 6.6 }, { x: 13.4, y: 1.8 }];

function plan(s: S) {
  s.target = Math.floor(s.r() * RECEIVERS.length);
  s.tele = 0.9 - s.diff * 0.2;
  s.flight = 0;
  s.next = 1.2 + s.r() * 1.2;
}
const targetPt = (s: S) => (s.target === 0 ? s.man : s.others[s.target - 1]!);

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(1, 45), r: rng(seed), me: { x: 11.6, y: 6.2 }, man: { ...RECEIVERS[0]! }, others: [{ ...RECEIVERS[1]! }, { ...RECEIVERS[2]! }], holder: { x: 7.5, y: 9.4 }, target: 0, tele: 0, flight: 0, next: 1.5, steals: 0, allowed: 0, total: 0, diff: difficulty, time: 45 } as S;
    plan(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done) return;
    tickTac(s, dt);
    s.time -= dt; s.timer = s.time;
    if (s.time <= 0) { s.done = true; s.cues.push('buzzer'); return; }
    // adamın kanatta hareket eder
    s.man = { x: 12.6 + Math.sin(s.t * 1.3) * 0.8, y: 6.6 + Math.cos(s.t * 0.9) * 0.9 };
    // kullanıcının hareketi
    const sp = 6.5 * dt;
    const p = input.pointer;
    if (p?.down) { const c = toCourt(p); s.me = lerp(s.me, c, Math.min(1, dt * 8)); }
    s.me.x = clamp(s.me.x + ((input.held.has('right') ? sp : 0) - (input.held.has('left') ? sp : 0)), 0.5, 14.5);
    s.me.y = clamp(s.me.y + ((input.held.has('down') ? sp : 0) - (input.held.has('up') ? sp : 0)), 0.5, 13.5);
    if (s.next > 0) { s.next -= dt; return; }
    if (s.tele > 0) { s.tele -= dt; return; }
    s.flight += dt / 0.55;
    const tg = targetPt(s);
    const bp = lerp(s.holder, tg, Math.min(1, s.flight));
    if (dist(s.me.x, s.me.y, bp.x, bp.y) < 0.75 && s.flight > 0.15) {
      s.steals++; s.total++; s.points += 100; s.cues.push('steal');
      s.floats.push({ x: s.me.x * TK, y: s.me.y * TK - 20, text: 'KESTİN!', life: 1, color: '#22c55e', size: 22 });
      plan(s); return;
    }
    if (s.flight >= 1) {
      s.total++;
      if (s.target === 0) {
        const guarded = dist(s.me.x, s.me.y, s.man.x, s.man.y) < 1.6 || segDist(s.me.x, s.me.y, s.holder.x, s.holder.y, s.man.x, s.man.y) < 1;
        if (!guarded) { s.allowed++; s.points = Math.max(0, s.points - 50); s.cues.push('miss'); s.floats.push({ x: s.man.x * TK, y: s.man.y * TK - 20, text: 'ADAMIN BOŞ!', life: 1, color: '#ef4444', size: 20 }); }
        else { s.points += 20; s.cues.push('tick'); }
      }
      plan(s);
    }
  },
  draw: (g, s) => {
    drawTac(g, s, 'Adamını tut; pas yoluna girip kes');
    if (s.time > 0) label(g, String(Math.ceil(s.time)), TW - 30, 30, 24, '#facc15');
    const tg = targetPt(s);
    if (s.next <= 0) {
      g.strokeStyle = 'rgba(250,204,21,0.8)'; g.lineWidth = 3; g.setLineDash([5, 6]);
      g.beginPath(); g.moveTo(s.holder.x * TK, s.holder.y * TK); g.lineTo(lerp(s.holder, tg, 0.35).x * TK, lerp(s.holder, tg, 0.35).y * TK); g.stroke(); g.setLineDash([]);
    }
    token(g, s.holder.x * TK, s.holder.y * TK, 13, '#dc2626', '1');
    token(g, s.man.x * TK, s.man.y * TK, 13, '#dc2626', '2');
    s.others.forEach((o, i) => token(g, o.x * TK, o.y * TK, 13, '#dc2626', String(i + 3)));
    token(g, s.me.x * TK, s.me.y * TK, 13, '#1d4ed8', '2', '#facc15');
    const bp = s.tele <= 0 && s.next <= 0 ? lerp(s.holder, tg, Math.min(1, s.flight)) : { x: s.holder.x + 0.3, y: s.holder.y + 0.3 };
    g.fillStyle = '#f97316'; g.beginPath(); g.arc(bp.x * TK, bp.y * TK, 7, 0, Math.PI * 2); g.fill();
    drawFeedback(g, s);
  },
  over: (s) => s.done ? { score: Math.round(s.points), rating: clamp(s.steals / 8 - s.allowed / 10, 0, 1), stats: { steals: s.steals, allowed: s.allowed, passes: s.total } } : null,
  cues: (s) => s.cues.splice(0),
  hud: (s) => [{ label: 'time', value: Math.ceil(Math.max(0, s.time)) }, { label: 'steals', value: s.steals }, { label: 'score', value: Math.round(s.points) }],
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [
    { action: 'left', label: '◀', keys: ['ArrowLeft', 'a'] }, { action: 'up', label: '▲', keys: ['ArrowUp', 'w'] },
    { action: 'down', label: '▼', keys: ['ArrowDown', 's'] }, { action: 'right', label: '▶', keys: ['ArrowRight', 'd'] },
  ],
  bot: (s) => {
    // Hedef adamınsa pas yoluna, değilse adamın yanında kal.
    const goal = s.next <= 0 && (s.target === 0 || s.target === 2) ? lerp(s.holder, targetPt(s), 0.55) : lerp(s.man, s.holder, 0.25);
    const held: string[] = [];
    if (goal.x - s.me.x > 0.2) held.push('right'); else if (goal.x - s.me.x < -0.2) held.push('left');
    if (goal.y - s.me.y > 0.2) held.push('down'); else if (goal.y - s.me.y < -0.2) held.push('up');
    return { held, pressed: [] };
  },
};
export default mod;
