import { describe, expect, it } from 'vitest';
import { GOOD, PERFECT, expire, judgeTap, makeChart, multiplier, notePoints } from './dribble';

describe('Top Sürme Ritmi', () => {
  it('nota dizisi sıralı, hızlanıyor ve hareket etiketleri var', () => {
    const c = makeChart(5);
    expect(c.length).toBeGreaterThan(60);
    for (let i = 1; i < c.length; i++) expect(c[i]!.t).toBeGreaterThan(c[i - 1]!.t);
    const early = c[5]!.t - c[4]!.t;
    const late = c[c.length - 1]!.t - c[c.length - 2]!.t;
    expect(late).toBeLessThan(early);
    expect(c.some((n) => n.move === 'cross')).toBe(true);
    expect(c.filter((n) => n.move === 'speed')).toHaveLength(1);
    expect(makeChart(5)).toEqual(makeChart(5));
  });
  it('zamanlama: tam, iyi, kaçtı; yanlış el sayılmaz', () => {
    const c = makeChart(1);
    const n0 = c[0]!;
    const wrong = n0.lane === 'L' ? 'R' : 'L';
    expect(judgeTap(c, n0.t, wrong).kind).toBe('none');
    expect(judgeTap(c, n0.t + PERFECT / 2, n0.lane).kind).toBe('perfect');
    const n1 = c[1]!;
    expect(judgeTap(c, n1.t - (PERFECT + GOOD) / 2, n1.lane).kind).toBe('good');
    expect(expire(c, c[3]!.t + GOOD + 0.01)).toBe(2);
  });
  it('seri çarpanı', () => {
    expect(multiplier(0)).toBe(1);
    expect(multiplier(8)).toBe(2);
    expect(multiplier(100)).toBe(4);
    expect(notePoints('perfect', 16)).toBe(6);
  });
});
