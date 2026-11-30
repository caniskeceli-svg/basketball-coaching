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

import { BEHIND_ANGLE, aimFromPullBehind } from './DragShootCourt';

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
