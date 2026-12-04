/**
 * Taktik oyunlarının ortak kiti: üstten yarım saha, oyuncu jetonları, tur ve süre yönetimi,
 * geri bildirim yazısı ve uygulamanın adam adama kural motoruyla savunma yerleşimi.
 */
import { placeManToMan } from '../../engine/manToMan';
import { SPOTS } from '../../engine/spots';
import type { OffenseId } from '../../plays/schema';
import { clamp, dist, drawFx, label, segDist, token, topCourt, type Floater, type Particle } from '../draw';
import type { Cue } from '../types';

export const TK = 36;
export const TW = 15 * TK, TH = 14 * TK + 56;
export const BASKET = { x: 7.5, y: 1.575 };
export type Pt = { x: number; y: number };
export const OIDS: OffenseId[] = ['O1', 'O2', 'O3', 'O4', 'O5'];
export const SPOT_LIST: Pt[] = Object.values(SPOTS);

export type Tac = {
  round: number; rounds: number; timer: number; limit: number; points: number; feedback: { text: string; good: boolean; t: number } | null;
  parts: Particle[]; floats: Floater[]; cues: Cue[]; done: boolean; correct: number; t: number;
};
export const newTac = (rounds: number, limit: number): Tac => ({ round: 0, rounds, timer: limit, limit, points: 0, feedback: null, parts: [], floats: [], cues: [], done: false, correct: 0, t: 0 });

/** Turu puanlar ve geri bildirim gösterir. */
export function grade(t: Tac, pts: number, text: string) {
  t.points += pts;
  const good = pts >= 60;
  if (good) t.correct++;
  t.feedback = { text: `${pts > 0 ? '+' + pts : '0'} · ${text}`, good, t: 1.6 };
  t.cues.push(good ? 'score' : pts > 0 ? 'tick' : 'miss');
}
export function tickTac(t: Tac, dt: number): boolean {
  t.t += dt;
  if (t.feedback) { t.feedback.t -= dt; if (t.feedback.t <= 0) t.feedback = null; return false; }
  return true;
}

/** Adam adama yerleşim (5'e 5 tam kadro gerektirir). */
export function defenseFor(offense: Record<OffenseId, Pt>, ball: OffenseId): Record<string, Pt> {
  const p = placeManToMan({ offense, ball });
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.pos]));
}
export function laneGap(from: Pt, to: Pt, defenders: Pt[]): number {
  let gap = 99;
  for (const d of defenders) {
    if (dist(d.x, d.y, from.x, from.y) < 1.2) continue; // pasörün kendi savunmacısı
    if (dist(d.x, d.y, from.x, from.y) > dist(to.x, to.y, from.x, from.y) - 0.3) continue; // alıcının arkası
    gap = Math.min(gap, segDist(d.x, d.y, from.x, from.y, to.x, to.y));
  }
  return gap;
}
export const nearest = (p: Pt, list: Pt[]) => Math.min(99, ...list.map((q) => dist(p.x, p.y, q.x, q.y)));
export const inPaint = (p: Pt) => p.x > 5.05 && p.x < 9.95 && p.y < 5.8;
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const toCourt = (p: { x: number; y: number }): Pt => ({ x: clamp(p.x / TK, 0.3, 14.7), y: clamp(p.y / TK, 0.3, 13.7) });

/** Basit karıştırma. */
export function shuffle<T>(arr: T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
/** Rastgele 5'li hücum dizilişi (yarım saha noktalarından). */
export function formation(r: () => number): Record<OffenseId, Pt> {
  const spots = shuffle(SPOT_LIST, r).slice(0, 5).map((p) => ({ x: clamp(p.x + (r() - 0.5) * 0.8, 0.6, 14.4), y: clamp(p.y + (r() - 0.5) * 0.8, 0.8, 10.5) }));
  return Object.fromEntries(OIDS.map((id, i) => [id, spots[i]!])) as Record<OffenseId, Pt>;
}

export function drawTac(g: CanvasRenderingContext2D, t: Tac, prompt: string) {
  topCourt(g, TK, { floor: '#e8b77a', line: '#ffffff', paint: '#0f766e' });
  g.fillStyle = '#0f172a'; g.fillRect(0, 14 * TK, TW, 56);
  label(g, prompt, TW / 2, 14 * TK + 24, 16, '#f8fafc');
  // süre çubuğu
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(12, 14 * TK + 38, TW - 24, 8);
  g.fillStyle = t.timer / t.limit > 0.3 ? '#22c55e' : '#ef4444';
  g.fillRect(12, 14 * TK + 38, (TW - 24) * clamp(t.timer / t.limit, 0, 1), 8);
}
export function drawFeedback(g: CanvasRenderingContext2D, t: Tac) {
  drawFx(g, t.parts, t.floats);
  if (t.feedback) {
    g.fillStyle = t.feedback.good ? 'rgba(22,163,74,0.88)' : 'rgba(185,28,28,0.88)';
    g.fillRect(0, 14 * TK / 2 - 30, TW, 54);
    label(g, t.feedback.text, TW / 2, 14 * TK / 2 + 4, 18, '#fff');
  }
}
export function drawPlayers(g: CanvasRenderingContext2D, off: Record<string, Pt>, def: Record<string, Pt>, opts: { you?: string; ball?: string; dim?: boolean } = {}) {
  for (const [id, p] of Object.entries(def)) token(g, p.x * TK, p.y * TK, 12, '#1d4ed8', id.slice(1));
  for (const [id, p] of Object.entries(off)) {
    if (opts.you === id) { g.strokeStyle = '#facc15'; g.lineWidth = 4; g.beginPath(); g.arc(p.x * TK, p.y * TK, 19, 0, Math.PI * 2); g.stroke(); }
    token(g, p.x * TK, p.y * TK, 13, '#dc2626', id.slice(1));
  }
  if (opts.ball && off[opts.ball]) {
    const b = off[opts.ball]!;
    g.fillStyle = '#f97316'; g.strokeStyle = '#7c2d12'; g.lineWidth = 2;
    g.beginPath(); g.arc(b.x * TK + 12, b.y * TK + 10, 7, 0, Math.PI * 2); g.fill(); g.stroke();
  }
}
/** Dokunulan yere en yakın oyuncu (≥ 1,1 m içinde). */
export function pick(p: { x: number; y: number } | null, list: Record<string, Pt>): string | null {
  if (!p) return null;
  const c = toCourt(p);
  let best: string | null = null, bd = 1.3;
  for (const [id, q] of Object.entries(list)) { const d = dist(c.x, c.y, q.x, q.y); if (d < bd) { bd = d; best = id; } }
  return best;
}
export const tacOutcome = (t: Tac, max: number, extra: Record<string, number> = {}) => t.done ? {
  score: Math.round(t.points), rating: clamp(t.points / max, 0, 1), stats: { correct: t.correct, rounds: t.rounds, ...extra },
} : null;
export const tacHud = (t: Tac) => [{ label: 'round', value: `${Math.min(t.round + 1, t.rounds)}/${t.rounds}` }, { label: 'score', value: Math.round(t.points) }];
