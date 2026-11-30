import { describe, expect, it } from 'vitest';
import { dist, makeRng } from '../lib/geom';
import { BASKET } from '../court/dimensions';
import {
  CALLS, REF_SITUATIONS, SLALOM_LANES, distToThreeLine, isLaneOpen, isOppositeSide, makePassRound, makeRefQuiz, moveToward,
  pointsForShot, powerAt, randomShotSpot, reboundLanding, randomShooter, shotOutcome, slalomDefender, zoneHalfWidth,
} from './logic';

describe('Şut Ustası', () => {
  it('yeşil bölgede isabet, altında kısa, üstünde uzun', () => {
    expect(shotOutcome(0.6, 0.62, 0.1)).toBe('in');
    expect(shotOutcome(0.4, 0.62, 0.1)).toBe('short');
    expect(shotOutcome(0.9, 0.62, 0.1)).toBe('long');
  });
  it('seri yaptıkça bölge daralır ama kaybolmaz', () => {
    expect(zoneHalfWidth(0)).toBeGreaterThan(zoneHalfWidth(3));
    expect(zoneHalfWidth(50)).toBe(0.05);
  });
  it('güç 0 ile 1 arasında gider gelir', () => {
    for (let t = 0; t < 5; t += 0.05) {
      const p = powerAt(t, 0.8);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    }
  });
});

describe('Pas Yolu', () => {
  it('savunmacı pas yolundaysa kapalı', () => {
    expect(isLaneOpen({ x: 0, y: 0 }, { x: 10, y: 0 }, [{ x: 5, y: 0.5 }])).toBe(false);
    expect(isLaneOpen({ x: 0, y: 0 }, { x: 10, y: 0 }, [{ x: 5, y: 2 }])).toBe(true);
  });
  it('her turda en az bir açık yol var', () => {
    const rng = makeRng(4);
    for (let i = 0; i < 200; i++) {
      const r = makePassRound(rng, undefined, i % 10);
      const from = r.offense[r.holder]!;
      const open = r.offense.filter((_, k) => k !== r.holder && isLaneOpen(from, r.offense[k]!, r.defenders));
      expect(open.length).toBeGreaterThanOrEqual(1);
      expect(r.offense).toHaveLength(5);
    }
  });
});

describe('2 mi 3 mü?', () => {
  it('çizginin içi 2, dışı 3, köşeler doğru', () => {
    expect(pointsForShot({ x: 7.5, y: 5 })).toBe(2);
    expect(pointsForShot({ x: 7.5, y: 9.5 })).toBe(3);
    expect(pointsForShot({ x: 0.4, y: 1.0 })).toBe(3);
    expect(pointsForShot({ x: 1.6, y: 1.0 })).toBe(2);
    expect(pointsForShot({ x: 14.6, y: 2.0 })).toBe(3);
  });
  it('sorulan noktalar çizgiye çok yakın değil', () => {
    const rng = makeRng(2);
    for (let i = 0; i < 300; i++) expect(distToThreeLine(randomShotSpot(rng))).toBeGreaterThanOrEqual(0.7);
  });
});

describe('Ribaund Kap', () => {
  it('çoğu ribaund karşı tarafa düşer ve saha içinde kalır', () => {
    const rng = makeRng(11);
    let opposite = 0;
    const n = 500;
    for (let i = 0; i < n; i++) {
      const s = { x: 2.2, y: 6.2 };
      const l = reboundLanding(s, rng);
      if (isOppositeSide(s, l)) opposite++;
      expect(dist(l, BASKET)).toBeLessThan(4.2);
      expect(l.y).toBeGreaterThan(0.5);
    }
    expect(opposite / n).toBeGreaterThan(0.55);
    expect(randomShooter(rng).y).toBeGreaterThan(0);
  });
});

describe('Slalom', () => {
  it('savunmacılar kendi koridorlarında ve sahada kalır', () => {
    for (let t = 0; t < 30; t += 0.3) {
      SLALOM_LANES.forEach((y, i) => {
        const d = slalomDefender(i, t, 5);
        expect(d.y).toBe(y);
        expect(d.x).toBeGreaterThan(1);
        expect(d.x).toBeLessThan(14);
      });
    }
  });
  it('oyuncu en fazla verilen adım kadar ilerler', () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 10, y: 0 }, 1)).toEqual({ x: 1, y: 0 });
    expect(moveToward({ x: 0, y: 0 }, { x: 0.5, y: 0 }, 1)).toEqual({ x: 0.5, y: 0 });
  });
});

describe('Hakem Ol', () => {
  it('her soruda doğru cevap ve iki farklı yanlış seçenek', () => {
    const qs = makeRefQuiz(makeRng(3));
    expect(qs).toHaveLength(10);
    expect(new Set(qs.map((q) => q.id)).size).toBe(10);
    for (const q of qs) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options.every((o) => CALLS.includes(o))).toBe(true);
    }
  });
  it('her karar türü en az bir durumda geçiyor', () => {
    for (const c of CALLS) expect(Object.values(REF_SITUATIONS)).toContain(c);
  });
});

import { aimFromPull } from './DragShootCourt';
import { ATTEMPTS, ZONE, dunkPoints, judgeDunk, judgeJump } from './DunkGame';
import { BALLS_PER_RACK, ballPoints } from './ThreePointGame';
import { MAX_POWER, MIN_POWER } from './hoopPhysics';

describe('Sürükle-fırlat nişan', () => {
  it('geri ve aşağı çekmek ileri ve yukarı atar; çok çekmek tam güç', () => {
    const a = aimFromPull(-100, 100, 400);
    expect(a.angle).toBeCloseTo(45, 5);
    expect(a.power).toBeGreaterThan(MIN_POWER);
    expect(aimFromPull(-1000, 1000, 400).power).toBeCloseTo(MAX_POWER, 5);
    expect(aimFromPull(100, 0, 400).angle).toBe(85); // ters yöne çekmek dik atış
  });
});

describe('Smaç Zamanı', () => {
  it('zıplama ve smaç değerlendirmesi', () => {
    expect(judgeJump(ZONE.from - 0.1)).toBe('early');
    expect(judgeJump(ZONE.to + 0.1)).toBe('late');
    expect(judgeJump((ZONE.from + ZONE.to) / 2)).toBe('perfect');
    expect(judgeDunk(0.5)).toBe('perfect');
    expect(judgeDunk(0.4)).toBe('ok');
    expect(judgeDunk(0.1)).toBe('miss');
    expect(dunkPoints('perfect', 'perfect')).toBe(3);
    expect(dunkPoints('ok', 'ok')).toBe(1);
    expect(dunkPoints('perfect', 'miss')).toBe(0);
    expect(ATTEMPTS).toBe(8);
  });
});

describe('Üçlük Yarışması', () => {
  it('her sepetin son topu 2 sayı', () => {
    expect(ballPoints(BALLS_PER_RACK - 1)).toBe(2);
    expect(ballPoints(0)).toBe(1);
  });
});

import { CHARGE_TIME, isCharged, strikeTimes, thunderPoints } from './ThunderGame';
import { CHAPTERS, chapterPassed } from './likeStory';

describe('Funderstruck', () => {
  it('yıldırımlar düzenli aralıklarla gelir, elektrik birkaç saniye sürer', () => {
    const s = strikeTimes(5, 60);
    expect(s[0]).toBe(3);
    expect(s.length).toBeGreaterThanOrEqual(6);
    for (let i = 1; i < s.length; i++) expect(s[i]! - s[i - 1]!).toBeGreaterThanOrEqual(6);
    expect(isCharged(s, s[1]! + 1)).toBe(true);
    expect(isCharged(s, s[1]! + CHARGE_TIME + 0.1)).toBe(s.some((x) => s[1]! + CHARGE_TIME + 0.1 >= x && s[1]! + CHARGE_TIME + 0.1 < x + CHARGE_TIME));
    expect(thunderPoints(true, true)).toBe(3);
    expect(thunderPoints(true, false)).toBe(1);
    expect(thunderPoints(false, true)).toBe(0);
  });
});

describe('Like hikâyesi', () => {
  it('5 bölüm, hedefler tutarlı', () => {
    expect(CHAPTERS.map((c) => c.key)).toEqual(['keskinGoz', 'simsekHiz', 'ucanSmac', 'uclukYagmuru', 'buyukMac']);
    expect(chapterPassed(0, 3)).toBe(true);
    expect(chapterPassed(0, 2)).toBe(false);
    expect(chapterPassed(4, 1)).toBe(true);
  });
});
