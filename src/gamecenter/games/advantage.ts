/**
 * Sayısal Üstünlük — 2'ye 1 ve 3'e 2 hızlı hücumlar. Topçu (sen) potaya otomatik ilerler; savunmacı
 * bir anda sana ya da koşucuna karar verir. Doğru an ve doğru seçim: savunmacı sana geldiyse
 * koşucuya pas (arkadaşa dokun), seni bırakıp koşucuya gittiyse potaya bitir (potaya dokun / ●).
 * Erken pas kesilebilir, savunmacının içine turnike bloklanır.
 */
import { dist, label, rng, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import { BASKET, drawFeedback, drawTac, grade, laneGap, lerp, newTac, tacHud, tacOutcome, tickTac, TH, TK, toCourt, TW, type Pt, type Tac } from './tac';

type S = Tac & { r: () => number; mates: Pt[]; matesEnd: Pt[]; me: Pt; def: Pt[]; commitAt: number; commitTo: number; three: boolean; diff: number; progress: number };

function setup(s: S) {
  s.three = s.round % 2 === 1;
  s.me = { x: 7.5, y: 12.5 };
  s.mates = s.three ? [{ x: 2.5, y: 12 }, { x: 12.5, y: 12 }] : [{ x: s.r() < 0.5 ? 3 : 12, y: 12.3 }];
  s.matesEnd = s.mates.map((m) => ({ x: m.x < 7.5 ? 3.2 : 11.8, y: 2.6 }));
  s.def = s.three ? [{ x: 7.5, y: 6.5 }, { x: 7.5, y: 3 }] : [{ x: 7.5, y: 4.5 }];
  s.commitAt = 0.25 + s.r() * 0.35;
  s.commitTo = s.r() < 0.5 ? -1 : Math.floor(s.r() * s.mates.length); // -1: sana
  s.progress = 0;
  s.timer = s.limit = 3.2 - s.diff * 0.3;
}
/** Savunmanın o anki kararına göre doğru hamle. */
export function right(s: S): 'pass' | 'finish' | 'wait' {
  if (s.progress < s.commitAt) return 'wait';
  return s.commitTo === -1 ? 'pass' : 'finish';
}

function act(s: S, a: 'pass' | 'finish', mate = 0) {
  const want = right(s);
  if (want === 'wait') { grade(s, 10, a === 'pass' ? 'erken pas: savunmacı henüz karar vermedi' : 'erken atış: savunmacı seni bekliyordu'); return; }
  if (a === want) {
    if (a === 'pass') {
      const lane = laneGap(s.me, s.mates[mate]!, s.def);
      if (s.commitTo === -1 && lane > 0.6) grade(s, 100, 'savunmacı sana geldi → koşucu boş!');
      else grade(s, 60, 'doğru fikir, açı biraz dar');
    } else grade(s, 100, 'savunmacı koşucuyu aldı → bitir!');
  } else grade(s, 0, a === 'pass' ? 'savunmacı koşucunun önündeydi' : 'savunmacının içine girdin');
}

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(10, 3), r: rng(seed), mates: [], matesEnd: [], me: { x: 7.5, y: 12 }, def: [], commitAt: 0.4, commitTo: -1, three: false, diff: difficulty, progress: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    s.timer -= dt;
    s.progress = Math.min(1, 1 - s.timer / s.limit);
    const meEnd = { x: 7.5, y: 2.4 };
    const cur = lerp({ x: 7.5, y: 12.5 }, meEnd, s.progress);
    s.me = cur;
    s.mates = s.mates.map((m, i) => lerp(m, s.matesEnd[i]!, Math.min(1, dt * 1.4)));
    // Savunmacı karar verince hedefine kayar.
    if (s.progress >= s.commitAt) {
      const tgt = s.commitTo === -1 ? lerp(s.me, BASKET, 0.25) : lerp(s.mates[s.commitTo]!, BASKET, 0.2);
      s.def[0] = lerp(s.def[0]!, tgt, Math.min(1, dt * 4));
    } else s.def[0] = lerp(s.def[0]!, { x: 7.5 + Math.sin(s.t * 4) * 0.6, y: s.def[0]!.y }, 0.2);
    if (s.def[1]) s.def[1] = lerp(s.def[1], { x: 7.5, y: 2.6 }, 0.05);
    let done = false;
    const p = input.pointer;
    if (p?.tapped) {
      const c = toCourt(p);
      const mi = s.mates.findIndex((m) => dist(m.x, m.y, c.x, c.y) < 1.5);
      if (mi >= 0) { act(s, 'pass', mi); done = true; }
      else if (dist(c.x, c.y, BASKET.x, BASKET.y) < 2.2) { act(s, 'finish'); done = true; }
    }
    if (!done && input.pressed.has('pass')) { act(s, 'pass', 0); done = true; }
    if (!done && input.pressed.has('finish')) { act(s, 'finish'); done = true; }
    if (!done && s.timer <= 0) { grade(s, 0, 'karar veremeden savunma yerleşti'); done = true; }
    if (done) { s.round++; if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s); }
  },
  draw: (g, s) => {
    drawTac(g, s, s.three ? '3\'e 2: savunmayı oku' : '2\'ye 1: savunmacı kime gidiyor?');
    g.strokeStyle = 'rgba(250,204,21,0.8)'; g.lineWidth = 4; g.beginPath(); g.arc(BASKET.x * TK, BASKET.y * TK, 34, 0, Math.PI * 2); g.stroke();
    s.def.forEach((d, i) => token(g, d.x * TK, d.y * TK, 13, '#1d4ed8', String(i + 1)));
    s.mates.forEach((m, i) => token(g, m.x * TK, m.y * TK, 13, '#dc2626', String(i + 2)));
    token(g, s.me.x * TK, s.me.y * TK, 13, '#dc2626', '1', '#facc15');
    g.fillStyle = '#f97316'; g.beginPath(); g.arc(s.me.x * TK + 12, s.me.y * TK + 10, 7, 0, Math.PI * 2); g.fill();
    if (s.progress >= s.commitAt && !s.feedback) label(g, '!', s.def[0]!.x * TK, s.def[0]!.y * TK - 20, 22, '#facc15');
    drawFeedback(g, s);
  },
  over: (s) => tacOutcome(s, 1000),
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [{ action: 'pass', label: '➶', keys: ['j', '1'] }, { action: 'finish', label: '●', keys: ['k', '2', ' '] }],
  bot: (s) => {
    if (s.feedback) return { held: [], pressed: [] };
    const w = right(s);
    if (w === 'wait' || s.progress < s.commitAt + 0.12) return { held: [], pressed: [] };
    return { held: [], pressed: [w === 'pass' ? 'pass' : 'finish'] };
  },
};
export default mod;
