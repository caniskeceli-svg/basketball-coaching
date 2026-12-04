/**
 * Şut oyunlarının ortak zamanlama ölçeri: iğne gidip gelir, ● ile durdurursun. Yeşil bölge
 * mesafeye, şut türüne ve zorluğa göre daralır; bölgenin ortası temiz isabet, kenarı çemberden
 * şanslı isabet. (Oyunların kuralları ayrı: HORSE, Around the World, Buzzer Beater.)
 */
import { clamp, dist, label, meter } from '../draw';
import { BASKET, TK, type Pt } from './tac';

export type Meter = { v: number; dir: number; speed: number };
export const newMeter = (speed: number): Meter => ({ v: 0, dir: 1, speed });
export function stepMeter(m: Meter, dt: number) {
  m.v += m.dir * m.speed * dt;
  if (m.v >= 1) { m.v = 1; m.dir = -1; }
  if (m.v <= 0) { m.v = 0; m.dir = 1; }
}
/** Yeşil bölge (merkez 0,7). Uzak şut ve yüksek zorluk dar bölge demek. */
export function zoneFor(spot: Pt, difficulty: number, kind: 'normal' | 'bank' | 'layup' = 'normal'): [number, number] {
  const d = dist(spot.x, spot.y, BASKET.x, BASKET.y);
  let w = clamp(0.26 - d * 0.017 - (difficulty - 1) * 0.03, 0.06, 0.26);
  if (kind === 'layup') w = 0.3 - (difficulty - 1) * 0.04;
  if (kind === 'bank') w *= 0.85;
  return [0.7 - w / 2, 0.7 + w / 2];
}
/** Sonuç: 'swish' (merkez), 'in' (bölge), 'rim' (kenara çok yakın, şansa bağlı), 'miss'. */
export function judge(v: number, z: [number, number], r: () => number): 'swish' | 'in' | 'rim' | 'miss' {
  const c = (z[0] + z[1]) / 2, w = (z[1] - z[0]) / 2;
  const off = Math.abs(v - c);
  if (off <= w * 0.3) return 'swish';
  if (off <= w) return 'in';
  if (off <= w + 0.05) return r() < 0.35 ? 'in' : 'rim';
  return 'miss';
}
export const made = (j: ReturnType<typeof judge>) => j === 'swish' || j === 'in';
export function drawMeter(g: CanvasRenderingContext2D, m: Meter, z: [number, number] | null, y: number, w: number) {
  meter(g, (15 * TK - w) / 2, y, w, 18, m.v, z);
}
/** Bot: iğne bölgenin ortasına gelince bas. */
export const botPress = (m: Meter, z: [number, number]) => Math.abs(m.v - (z[0] + z[1]) / 2) < m.speed / 60 + 0.004;
export function drawSpot(g: CanvasRenderingContext2D, p: Pt, text: string, color: string) {
  g.fillStyle = color; g.globalAlpha = 0.85;
  g.beginPath(); g.arc(p.x * TK, p.y * TK, 14, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  label(g, text, p.x * TK, p.y * TK + 5, 13, '#fff');
}
/** Atış animasyonu: (0..1) yay. */
export function shotBall(from: Pt, t: number): Pt & { lift: number } {
  return { x: from.x + (BASKET.x - from.x) * t, y: from.y + (BASKET.y - from.y) * t, lift: Math.sin(t * Math.PI) * 2.5 };
}
