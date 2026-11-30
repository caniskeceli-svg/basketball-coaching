import { describe, expect, it } from 'vitest';
import { CX, CY, REACH, createDunk, dunkScore, stepDunk, clampTarget, type DunkState } from './dunkFlight';

/** Basit oyuncu: 9 noktadan (merkez + daire üstü 8 yön) ellere en uzak olanı seçer. */
function dodger(s: DunkState) {
  const opts = [{ x: CX, y: CY }, ...Array.from({ length: 8 }, (_, i) => ({ x: CX + Math.cos((i * Math.PI) / 4) * REACH, y: CY + Math.sin((i * Math.PI) / 4) * REACH }))];
  let best = opts[0]!;
  let bestD = -1;
  for (const o of opts) {
    // Ellerin birkaç kare sonraki yerine bak.
    let d = 999;
    for (const h of s.hands) {
      for (let k = 0; k <= 14; k += 2) {
        const c = Math.min(Math.PI, h.counter + h.speed * k);
        const tt = (c / Math.PI < 0.5 ? 2 * (c / Math.PI) ** 2 : 1 - Math.pow(-2 * (c / Math.PI) + 2, 2) / 2) * Math.PI;
        d = Math.min(d, Math.hypot(Math.cos(h.theta + tt) * h.w + h.cx - o.x, Math.sin(h.theta + tt) * h.h + h.cy - o.y));
      }
    }
    d -= Math.hypot(o.x - s.ball.x, o.y - s.ball.y) * 0.05;
    if (d > bestD) {
      bestD = d;
      best = o;
    }
  }
  return best;
}

describe('Smaç Uçuşu (Dunkman uyarlaması)', () => {
  it('aynı tohum aynı oyun', () => {
    const run = (seed: number) => {
      const s = createDunk(seed, { seconds: 20 });
      while (!s.done) stepDunk(s, { x: CX, y: CY });
      return [s.frame, s.lives, s.won];
    };
    expect(run(7)).toEqual(run(7));
  });
  it('hiç kıpırdamayan oyuncu kaybeder', () => {
    for (const seed of [1, 2, 3]) {
      const s = createDunk(seed);
      while (!s.done) stepDunk(s, { x: CX, y: CY });
      expect(s.won).toBe(false);
      expect(dunkScore(s)).toBeLessThan(100);
    }
  });
  it('kaçan oyuncu smaçı yapabilir (oyun çözülebilir)', () => {
    let wins = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const s = createDunk(seed);
      while (!s.done) stepDunk(s, dodger(s));
      if (s.won) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(7);
  });
  it('top daireden dışarı çıkamaz', () => {
    const p = clampTarget(CX + 500, CY);
    expect(Math.hypot(p.x - CX, p.y - CY)).toBeCloseTo(REACH);
  });
});
