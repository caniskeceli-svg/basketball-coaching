/**
 * Boş Alan Avcısı — topsuz yerleşim. Sarı halkalı oyuncu sensin: süre bitmeden sürükleyip bırak.
 * Puan sahadan HESAPLANIR: arkadaşlarına uzaklık (≥ 3,5 m), toptan açık pas yolu, boyalı alanın
 * dışı. "Sürüş geliyor" turlarında topçunun sürüş yolunu da boşaltmalısın (alan açma).
 * Savunmacın bıraktığın yere doğru kayar; pas yolu onun yeni yerine göre değerlendirilir.
 */
import { rng, segDist } from '../draw';
import type { GameLogic, GameModule } from '../types';
import type { OffenseId } from '../../plays/schema';
import { BASKET, defenseFor, drawFeedback, drawPlayers, drawTac, formation, grade, inPaint, laneGap, lerp, nearest, newTac, OIDS, tacHud, tacOutcome, tickTac, TH, TK, toCourt, TW, type Pt, type Tac } from './tac';
import { token } from '../draw';

type S = Tac & { r: () => number; off: Record<OffenseId, Pt>; def: Record<string, Pt>; you: OffenseId; ball: OffenseId; drive: Pt | null; dragging: boolean; diff: number; spaced: number };

function setup(s: S) {
  s.off = formation(s.r);
  s.ball = 'O1';
  s.you = OIDS[1 + Math.floor(s.r() * 4)]!;
  // Başlangıçta seni kötü bir yere koy: bir arkadaşın dibi ya da boyalı alan.
  const mate = OIDS.find((id) => id !== s.you && id !== s.ball)!;
  s.off[s.you] = s.r() < 0.5 ? { x: s.off[mate].x + 0.9, y: s.off[mate].y + 0.4 } : { x: 7.5 + (s.r() - 0.5) * 2, y: 3.5 };
  s.def = defenseFor(s.off, s.ball);
  s.drive = s.r() < 0.35 + s.diff * 0.1 ? { x: BASKET.x + (s.r() - 0.5) * 2, y: BASKET.y + 1.2 } : null;
  s.timer = s.limit = 7 - s.diff;
}

export function evaluate(s: S, spot: Pt): { pts: number; text: string } {
  const mates = OIDS.filter((id) => id !== s.you).map((id) => s.off[id]);
  const spacing = nearest(spot, mates);
  // Savunmacın yeni yerin ile pota arasına %70 kayar.
  const myDef = s.def['D' + s.you.slice(1)]!;
  const movedDef = lerp(myDef, lerp(spot, BASKET, 0.22), 0.7);
  const defs = Object.entries(s.def).map(([k, v]) => (k === 'D' + s.you.slice(1) ? movedDef : v));
  const lane = laneGap(s.off[s.ball], spot, defs);
  let pts = 0;
  const notes: string[] = [];
  if (spacing >= 3.5) pts += 40; else if (spacing >= 2.6) { pts += 20; notes.push('yakın'); } else notes.push('kalabalık');
  if (lane >= 0.9) pts += 40; else notes.push('pas yolu kapalı');
  if (!inPaint(spot)) pts += 20; else notes.push('boyalıda');
  if (s.drive && segDist(spot.x, spot.y, s.off[s.ball].x, s.off[s.ball].y, s.drive.x, s.drive.y) < 2) { pts = Math.max(0, pts - 50); notes.push('sürüş yolunda'); }
  return { pts, text: notes.length ? notes.join(', ') : 'mükemmel boşluk!' };
}

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(10, 6), r: rng(seed), off: {} as Record<OffenseId, Pt>, def: {}, you: 'O2' as OffenseId, ball: 'O1' as OffenseId, drive: null, dragging: false, diff: difficulty, spaced: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    const p = input.pointer;
    if (p?.tapped) { const c = toCourt(p); if (Math.hypot(c.x - s.off[s.you].x, c.y - s.off[s.you].y) < 1.6) s.dragging = true; }
    if (s.dragging && p?.down) s.off[s.you] = toCourt(p);
    // klavye ile de taşınabilir
    const mv = 6 * dt;
    if (input.held.has('left')) s.off[s.you].x -= mv;
    if (input.held.has('right')) s.off[s.you].x += mv;
    if (input.held.has('up')) s.off[s.you].y -= mv;
    if (input.held.has('down')) s.off[s.you].y += mv;
    s.timer -= dt;
    const commit = (s.dragging && p?.released) || input.pressed.has('ok') || s.timer <= 0;
    if (commit) {
      s.dragging = false;
      const r = evaluate(s, s.off[s.you]);
      if (r.pts >= 80) s.spaced++;
      grade(s, r.pts, r.text);
      s.round++;
      if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s);
    }
  },
  draw: (g, s) => {
    drawTac(g, s, s.drive ? 'Sürüş geliyor! Yolu aç, boş alana kay' : 'Boş alana git: arkadaşlarından uzak, pas yolu açık');
    if (s.drive) {
      const b = s.off[s.ball];
      g.strokeStyle = 'rgba(220,38,38,0.6)'; g.lineWidth = 10; g.setLineDash([12, 8]);
      g.beginPath(); g.moveTo(b.x * TK, b.y * TK); g.lineTo(s.drive.x * TK, s.drive.y * TK); g.stroke(); g.setLineDash([]);
    }
    const b = s.off[s.ball], y = s.off[s.you];
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.setLineDash([4, 6]);
    g.beginPath(); g.moveTo(b.x * TK, b.y * TK); g.lineTo(y.x * TK, y.y * TK); g.stroke(); g.setLineDash([]);
    drawPlayers(g, s.off, s.def, { you: s.you, ball: s.ball });
    token(g, y.x * TK, y.y * TK, 13, '#dc2626', s.you.slice(1), '#facc15');
    drawFeedback(g, s);
  },
  over: (s) => { const o = tacOutcome(s, 1000, { goodSpots: s.spaced }); return o; },
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

/** Bot: ızgarada en iyi noktayı arar ve bırakır. */
function bot(s: S) {
  if (s.feedback) return { held: [], pressed: [] };
  let best: Pt = s.off[s.you], bp = -1;
  for (let x = 1; x < 14.5; x += 0.75) for (let y = 1; y < 10.5; y += 0.75) { const v = evaluate(s, { x, y }).pts; if (v > bp) { bp = v; best = { x, y }; } }
  s.off[s.you] = best;
  return { held: [], pressed: ['ok'] };
}

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [
    { action: 'left', label: '◀', keys: ['ArrowLeft', 'a'] }, { action: 'up', label: '▲', keys: ['ArrowUp', 'w'] },
    { action: 'down', label: '▼', keys: ['ArrowDown', 's'] }, { action: 'right', label: '▶', keys: ['ArrowRight', 'd'] },
    { action: 'ok', label: '✔', keys: [' ', 'Enter'] },
  ],
  bot,
};
export default mod;
