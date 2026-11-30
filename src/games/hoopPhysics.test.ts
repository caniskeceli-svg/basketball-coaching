import { describe, expect, it } from 'vitest';
import { CORNER_THREE_LEVEL, LEVELS, MAX_POWER, MIN_POWER, THREE_POINT_LEVEL, previewPath, simulateShot, type Level } from './hoopPhysics';

// Orijinal projedeki testlerin özü: belirlenimci fizik, her seviye çözülebilir ve aşırı kolay değil.
function sweep(level: Level) {
  const out = [];
  for (let a = 20; a <= 80; a += 2) for (let p = MIN_POWER; p <= MAX_POWER + 1e-9; p += 0.25) out.push(simulateShot(level, p, a));
  return out;
}

describe('şut fiziği', () => {
  it('aynı atış, aynı sonuç', () => {
    expect(simulateShot(LEVELS[1]!, 12, 60)).toEqual(simulateShot(LEVELS[1]!, 12, 60));
  });
  it('her seviye çözülebilir, ama bedava değil', () => {
    for (const lv of [...LEVELS, THREE_POINT_LEVEL, CORNER_THREE_LEVEL]) {
      const all = sweep(lv);
      const rate = all.filter((r) => r.made).length / all.length;
      expect(rate, lv.name).toBeGreaterThan(0.003);
      expect(rate, lv.name).toBeLessThan(0.2);
    }
  });
  it('önizleme atıcının elinden başlar ve ileri gider', () => {
    const pts = previewPath(LEVELS[0]!, 9, 60);
    expect(pts[0]).toEqual(LEVELS[0]!.launch);
    expect(pts.length).toBeGreaterThan(5);
    expect(pts[pts.length - 1]!.x).toBeGreaterThan(LEVELS[0]!.launch.x);
  });
});

import { BEHIND_ANGLE, BEHIND_POWER, aimFromPullBehind } from './DragShootCourt';

describe('Üçlük Yarışması: karşıdan atış', () => {
  it('sabit açıyla sokulabilen güç aralığı var ve çocuğun çekebileceği aralıkta', () => {
    const makes: number[] = [];
    for (let p = MIN_POWER; p <= MAX_POWER; p += 0.05) if (simulateShot(THREE_POINT_LEVEL, p, BEHIND_ANGLE).made) makes.push(p);
    expect(makes.length).toBeGreaterThan(2);
    // aşağı çekme (px) → güç: 320 px yüksek sahnede sokan güce ulaşılabilir
    const full = aimFromPullBehind(1000, 320).power;
    expect(full).toBeGreaterThan(Math.max(...makes));
    expect(aimFromPullBehind(0, 320).power).toBeLessThan(Math.min(...makes));
  });
});

import { assistBehindPull, behindMakeZone, behindShownZone } from './DragShootCourt';
describe('karşıdan atış güç çubuğu', () => {
  it('yeşil bölge var, çubuğun ortasında ve çocuğun tutturabileceği genişlikte', () => {
    const z = behindMakeZone(THREE_POINT_LEVEL)!;
    expect(z).toBeTruthy();
    expect(z.hi - z.lo).toBeGreaterThan(0.03);
    expect(z.lo).toBeGreaterThan(0.15);
    expect(z.hi).toBeLessThan(0.9);
    // bölgenin ortası gerçekten sokar
    const mid = (z.lo + z.hi) / 2;
    expect(simulateShot(THREE_POINT_LEVEL, BEHIND_POWER.min + mid * (BEHIND_POWER.max - BEHIND_POWER.min), BEHIND_ANGLE).made).toBe(true);
  });
  it('gösterilen yeşil bölgenin her yerinden bırakılan atış girer, dışı girmez', () => {
    const s = behindShownZone(THREE_POINT_LEVEL)!;
    expect(s.hi - s.lo).toBeGreaterThan(0.15);
    const power = (f: number) => BEHIND_POWER.min + assistBehindPull(THREE_POINT_LEVEL, f) * (BEHIND_POWER.max - BEHIND_POWER.min);
    for (let f = s.lo; f <= s.hi; f += 0.005) expect(simulateShot(THREE_POINT_LEVEL, power(f), BEHIND_ANGLE).made, `f=${f}`).toBe(true);
    expect(simulateShot(THREE_POINT_LEVEL, power(s.lo - 0.05), BEHIND_ANGLE).missSide).toBe('short');
    expect(simulateShot(THREE_POINT_LEVEL, power(Math.min(1, s.hi + 0.05)), BEHIND_ANGLE).made).toBe(false);
  });
});

import { METER, meterPower, meterShownZone, meterValue } from './DragShootCourt';
describe('Üçlük Yarışması: basılı tut, yeşilde bırak', () => {
  it('çubuk 0→1→0 gider gelir', () => {
    expect(meterValue(0)).toBe(0);
    expect(meterValue(METER.period / 2)).toBeCloseTo(1);
    expect(meterValue(METER.period / 4)).toBeCloseTo(0.5);
  });
  for (const [name, level] of [['kanat/tepe', THREE_POINT_LEVEL], ['köşe', CORNER_THREE_LEVEL]] as const) {
    it(`${name}: yeşil bölgenin her yerinden atış girer, bölge yeterince geniş, dışı girmez`, () => {
      const z = meterShownZone(level)!;
      expect(z.hi - z.lo).toBeGreaterThan(0.15);
      expect(z.lo).toBeGreaterThan(0.2);
      expect(z.hi).toBeLessThan(0.85);
      for (let v = z.lo; v <= z.hi; v += 0.005) expect(simulateShot(level, meterPower(level, v), METER.angle).made, `v=${v}`).toBe(true);
      expect(simulateShot(level, meterPower(level, z.lo - 0.08), METER.angle).made).toBe(false);
      expect(simulateShot(level, meterPower(level, z.hi + 0.08), METER.angle).made).toBe(false);
    });
  }
});
