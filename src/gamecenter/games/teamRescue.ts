/**
 * Takımını Kurtar — savunma koordinasyonu. Mavi takım sizsiniz. Bir hücumcu adamını geçip potaya
 * sürüyor: 1) YARDIM: sürüşü durdurmak için doğru savunmacıya dokun (top tarafından uzak, potaya en
 * yakın "yardım tarafı" savunmacısı). 2) DÖNÜŞ: top yardımcının bıraktığı oyuncuya çıkınca, o
 * oyuncuya en yakın savunmacıya dokun (geçilen savunmacı ya da bir sonraki). Seçimler sahadaki
 * mesafelerden hesaplanır.
 */
import { dist, label, rng, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import type { OffenseId } from '../../plays/schema';
import { BASKET, defenseFor, drawFeedback, drawTac, formation, grade, lerp, newTac, pick, tacHud, tacOutcome, tickTac, TH, TK, TW, type Pt, type Tac } from './tac';

type S = Tac & { r: () => number; off: Record<OffenseId, Pt>; def: Record<string, Pt>; driver: OffenseId; drivePt: Pt; stage: 'help' | 'recover'; helper: string | null; kick: OffenseId | null; diff: number; helps: number; recovers: number };

function setup(s: S) {
  s.off = formation(s.r);
  s.driver = (['O1', 'O2', 'O3'] as OffenseId[])[Math.floor(s.r() * 3)]!;
  s.def = defenseFor(s.off, s.driver);
  s.drivePt = lerp(s.off[s.driver], BASKET, 0.55);
  // sürücü savunmacısını geçti: savunmacı arkada kalır
  s.def['D' + s.driver.slice(1)] = lerp(s.off[s.driver], { x: s.off[s.driver].x, y: s.off[s.driver].y + 2 }, 0.6);
  s.stage = 'help'; s.helper = null; s.kick = null;
  s.timer = s.limit = 3 - s.diff * 0.4;
}
/** Doğru yardımcı: sürücünün adamı hariç, sürüş noktasına en yakın savunmacı (yardım tarafından). */
export function bestHelper(s: S): string {
  const own = 'D' + s.driver.slice(1);
  return Object.entries(s.def).filter(([k]) => k !== own).sort((a, b) => dist(a[1].x, a[1].y, s.drivePt.x, s.drivePt.y) - dist(b[1].x, b[1].y, s.drivePt.x, s.drivePt.y))[0]![0];
}
export function bestRecover(s: S): string {
  const open = s.off[s.kick!];
  return Object.entries(s.def).filter(([k]) => k !== s.helper).sort((a, b) => dist(a[1].x, a[1].y, open.x, open.y) - dist(b[1].x, b[1].y, open.x, open.y))[0]![0];
}

function chooseHelp(s: S, id: string) {
  const right = bestHelper(s);
  const own = 'D' + s.driver.slice(1);
  s.helper = id;
  if (id === right) { s.helps++; grade(s, 50, 'doğru yardım: sürüş durdu'); }
  else if (id === own) grade(s, 0, 'geçilen savunmacı yetişemez; yardım yan taraftan gelmeli');
  else grade(s, 20, 'yardım geldi ama daha yakın bir arkadaş vardı');
  s.def[id] = lerp(s.def[id]!, s.drivePt, 0.85);
  s.kick = ('O' + id.slice(1)) as OffenseId;
  s.stage = 'recover';
  s.timer = s.limit = 2.6 - s.diff * 0.3;
}
function chooseRecover(s: S, id: string) {
  const right = bestRecover(s);
  if (id === right) { s.recovers++; grade(s, 50, 'dönüş zamanında: boş adam kalmadı'); }
  else grade(s, 0, 'boştaki oyuncuya daha yakın bir savunmacı vardı');
  s.round++;
  if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s);
}

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(8, 3), r: rng(seed), off: {} as Record<OffenseId, Pt>, def: {}, driver: 'O1' as OffenseId, drivePt: { x: 0, y: 0 }, stage: 'help', helper: null, kick: null, diff: difficulty, helps: 0, recovers: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    s.timer -= dt;
    if (s.stage === 'help') s.off[s.driver] = lerp(s.off[s.driver], s.drivePt, Math.min(1, dt * 1.2));
    const id = pick(input.pointer, s.def) ?? (['1', '2', '3', '4', '5'].map((n) => (input.pressed.has('d' + n) ? 'D' + n : null)).find(Boolean) ?? null);
    if (id) { if (s.stage === 'help') chooseHelp(s, id); else chooseRecover(s, id); return; }
    if (s.timer <= 0) {
      if (s.stage === 'help') { grade(s, 0, 'kimse yardım etmedi: kolay sayı'); s.round++; if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s); }
      else chooseRecover(s, '—');
    }
  },
  draw: (g, s) => {
    drawTac(g, s, s.stage === 'help' ? '1) Yardıma kim gitmeli? Savunmacıya dokun' : '2) Top boştakine gitti: kim dönmeli?');
    const d0 = s.off[s.driver];
    g.strokeStyle = 'rgba(220,38,38,0.7)'; g.lineWidth = 6; g.setLineDash([10, 8]);
    g.beginPath(); g.moveTo(d0.x * TK, d0.y * TK); g.lineTo(s.drivePt.x * TK, s.drivePt.y * TK); g.stroke(); g.setLineDash([]);
    for (const [id, p] of Object.entries(s.def)) token(g, p.x * TK, p.y * TK, 13, id === s.helper ? '#0ea5e9' : '#1d4ed8', id.slice(1), '#bfdbfe');
    for (const [id, p] of Object.entries(s.off)) token(g, p.x * TK, p.y * TK, 12, '#dc2626', id.slice(1));
    const ballAt = s.stage === 'recover' && s.kick ? s.off[s.kick] : s.off[s.driver];
    g.fillStyle = '#f97316'; g.beginPath(); g.arc(ballAt.x * TK + 12, ballAt.y * TK + 10, 7, 0, Math.PI * 2); g.fill();
    if (s.stage === 'recover' && s.kick) label(g, 'BOŞ!', s.off[s.kick].x * TK, s.off[s.kick].y * TK - 20, 16, '#facc15');
    drawFeedback(g, s);
  },
  over: (s) => tacOutcome(s, 800, { helps: s.helps, recovers: s.recovers }),
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: ['1', '2', '3', '4', '5'].map((n) => ({ action: 'd' + n, label: n, keys: [n] })),
  bot: (s) => {
    if (s.feedback || s.timer > s.limit - 0.3) return { held: [], pressed: [] };
    const id = s.stage === 'help' ? bestHelper(s) : bestRecover(s);
    return { held: [], pressed: ['d' + id.slice(1)] };
  },
};
export default mod;
