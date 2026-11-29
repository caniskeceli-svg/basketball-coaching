import { describe, expect, it } from 'vitest';
import { dist, distToSegment, inTriangle, type Point } from '../lib/geom';
import { BASKET } from '../court/dimensions';
import { MAN_TO_MAN_CONFIG } from './config';
import { ballInCorner, ballInMiddle, isOnePassAway, isPostPlayer, placeManToMan, sideOf, DEFENSE_SCHEMES } from './manToMan';
import type { OffenseState } from './types';

const SPOTS = {
  top: { x: 7.5, y: 9 },
  rWing: { x: 12.9, y: 6.4 },
  lWing: { x: 2.1, y: 6.4 },
  lCorner: { x: 0.8, y: 1.4 },
  rCorner: { x: 14.2, y: 1.4 },
  rBlock: { x: 10.3, y: 2.4 },
  lBlock: { x: 4.7, y: 2.4 },
};

const mk = (o: Partial<OffenseState['offense']>, ball: OffenseState['ball']): OffenseState => ({
  offense: {
    O1: SPOTS.top,
    O2: SPOTS.rWing,
    O3: SPOTS.lWing,
    O4: SPOTS.lCorner,
    O5: SPOTS.rBlock,
    ...o,
  },
  ball,
});

describe('taraf ayrımı (hayali orta çizgi)', () => {
  it('orta çizgiye göre sol/sağ', () => {
    expect(sideOf({ x: 3, y: 5 })).toBe('left');
    expect(sideOf({ x: 12, y: 5 })).toBe('right');
    expect(sideOf({ x: 7.4, y: 5 })).toBe('left');
    expect(ballInMiddle({ x: 7.9, y: 9 })).toBe(true);
    expect(ballInMiddle({ x: 2.1, y: 6.4 })).toBe(false);
  });
  it('top tarafındaki adam bir pas uzakta, karşı taraftaki iki pas uzakta', () => {
    const ball = SPOTS.lWing;
    expect(isOnePassAway(SPOTS.lCorner, ball)).toBe(true);
    expect(isOnePassAway(SPOTS.top, ball)).toBe(true); // tepe ortada sayılır
    expect(isOnePassAway(SPOTS.rWing, ball)).toBe(false);
    expect(isOnePassAway(SPOTS.rCorner, ball)).toBe(false);
  });
  it('top tepedeyken kanatlar bir pas, köşeler iki pas uzakta', () => {
    expect(isOnePassAway(SPOTS.rWing, SPOTS.top)).toBe(true);
    expect(isOnePassAway(SPOTS.lWing, SPOTS.top)).toBe(true);
    expect(isOnePassAway(SPOTS.rCorner, SPOTS.top)).toBe(false);
  });
  it('pivot ve köşe tespiti', () => {
    expect(isPostPlayer(SPOTS.rBlock)).toBe(true);
    expect(isPostPlayer(SPOTS.rWing)).toBe(false);
    expect(ballInCorner(SPOTS.lCorner)).toBe(true);
    expect(ballInCorner(SPOTS.lWing)).toBe(false);
  });
});

describe('adam adama yerleşim', () => {
  it('her savunmacı kendi numarasını tutar ve 5 savunmacı döner', () => {
    const r = placeManToMan(mk({}, 'O1'));
    expect(Object.keys(r).sort()).toEqual(['D1', 'D2', 'D3', 'D4', 'D5']);
    for (const p of Object.values(r)) expect(p.guarding.slice(1)).toBe(p.id.slice(1));
  });

  it('topa sahip adam: adamı ile pota arasında, ~1 m', () => {
    for (const ballAt of ['O1', 'O2', 'O3'] as const) {
      const s = mk({}, ballAt);
      const r = placeManToMan(s);
      const d = r[`D${ballAt.slice(1)}` as 'D1'];
      const man = s.offense[ballAt];
      expect(d.role).toBe('onBall');
      expect(dist(d.pos, man)).toBeCloseTo(MAN_TO_MAN_CONFIG.onBallDist, 5);
      expect(distToSegment(d.pos, man, BASKET)).toBeLessThan(1e-6);
      expect(dist(d.pos, BASKET)).toBeLessThan(dist(man, BASKET));
    }
  });

  it('bir pas uzakta: pas yolunda, adamına topun tarafından yakın', () => {
    const s = mk({}, 'O3'); // top sol kanatta, O4 sol köşede
    const d = placeManToMan(s).D4;
    expect(d.role).toBe('deny');
    expect(distToSegment(d.pos, s.offense.O4, s.offense.O3)).toBeLessThan(0.6);
    expect(dist(d.pos, s.offense.O3)).toBeLessThan(dist(s.offense.O4, s.offense.O3));
    expect(dist(d.pos, s.offense.O4)).toBeLessThan(2);
  });

  it('yardım tarafı: top kanatta → orta çizgiye kayar, top–adam–pota üçgeninde durur', () => {
    const s = mk({}, 'O3'); // top sol kanatta, O2 sağ kanatta
    const d = placeManToMan(s).D2;
    expect(d.role).toBe('helpMidline');
    expect(d.pos.x).toBeCloseTo(MAN_TO_MAN_CONFIG.midlineX, 5);
    expect(inTriangle(d.pos, s.offense.O3, s.offense.O2, BASKET)).toBe(true);
    // Hem topu hem adamını görebilecek kadar ikisinin arasındaki çizgiye yakın.
    expect(distToSegment(d.pos, s.offense.O3, s.offense.O2)).toBeLessThanOrEqual(MAN_TO_MAN_CONFIG.helpDrop + 1e-6);
  });

  it('yardım tarafı: top ortaya yakınken boyalı alanın kenarına kayar', () => {
    const s = mk({ O1: { x: 5.2, y: 8.8 } }, 'O1'); // top sol tepede (orta bandın dışında ama kanatta değil)
    const d = placeManToMan(s).D2;
    expect(d.role).toBe('helpPaint');
    expect(d.pos.x).toBeCloseTo(MAN_TO_MAN_CONFIG.midlineX + MAN_TO_MAN_CONFIG.paintHalfWidth, 5);
  });

  it('top tepedeyken köşedeki adamın savunmacısı boyalının kenarında yardımda', () => {
    const s = mk({ O5: SPOTS.rCorner }, 'O1');
    const d = placeManToMan(s).D5;
    expect(d.role).toBe('helpPaint');
    expect(Math.abs(d.pos.x - MAN_TO_MAN_CONFIG.midlineX)).toBeCloseTo(MAN_TO_MAN_CONFIG.paintHalfWidth, 5);
    expect(d.pos.y).toBeLessThan(s.offense.O1.y);
  });

  it('pivot, top yukarıdayken: arkasında, pota tarafında', () => {
    const s = mk({}, 'O1');
    const d = placeManToMan(s).D5;
    expect(d.role).toBe('postBehind');
    expect(dist(d.pos, BASKET)).toBeLessThan(dist(s.offense.O5, BASKET));
    expect(distToSegment(d.pos, s.offense.O5, BASKET)).toBeLessThan(1e-6);
  });

  it('pivot, top dip köşedeyken: yanında ve top tarafında', () => {
    const s = mk({ O4: SPOTS.rCorner }, 'O4'); // top sağ köşede, pivot sağ pota yanında
    const d = placeManToMan(s).D5;
    expect(d.role).toBe('postSide');
    expect(d.pos.x).toBeGreaterThan(s.offense.O5.x); // top tarafı (sağ)
    expect(dist(d.pos, s.offense.O5)).toBeCloseTo(MAN_TO_MAN_CONFIG.postSideDist, 5);
  });

  it('yardım tarafındaki pivot için yardım kuralı geçerli', () => {
    const s = mk({}, 'O3'); // top sol kanatta, pivot sağ pota yanında
    const d = placeManToMan(s).D5;
    expect(d.role === 'helpMidline' || d.role === 'helpPaint').toBe(true);
    expect(d.pos.x).toBeLessThan(s.offense.O5.x);
  });

  it('top el değiştirince roller değişir', () => {
    const a = placeManToMan(mk({}, 'O3'));
    const b = placeManToMan(mk({}, 'O2'));
    expect(a.D2.role).toBe('helpMidline');
    expect(b.D2.role).toBe('onBall');
    expect(b.D3.role).toBe('helpMidline');
  });

  it('saf: girdiyi değiştirmez, aynı girdide aynı sonuç', () => {
    const s = mk({}, 'O2');
    const copy = structuredClone(s);
    const r1 = placeManToMan(s);
    const r2 = placeManToMan(s);
    expect(s).toEqual(copy);
    expect(r1).toEqual(r2);
  });

  it('ayarlar dışarıdan değiştirilebilir', () => {
    const s = mk({}, 'O1');
    const r = placeManToMan(s, { ...MAN_TO_MAN_CONFIG, onBallDist: 2 });
    expect(dist(r.D1.pos, s.offense.O1)).toBeCloseTo(2, 5);
  });

  it('savunmacılar saha içinde kalır', () => {
    const extreme = mk({ O1: { x: 0.2, y: 0.3 }, O2: { x: 14.8, y: 0.3 }, O3: { x: 7.5, y: 1.6 }, O4: { x: 0.2, y: 13.5 }, O5: { x: 14.8, y: 13.5 } }, 'O1');
    for (const p of Object.values(placeManToMan(extreme))) {
      expect(p.pos.x).toBeGreaterThanOrEqual(0);
      expect(p.pos.x).toBeLessThanOrEqual(15);
      expect(p.pos.y).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(p.pos.y)).toBe(true);
    }
  });

  it('rastgele dizilimlerde her savunmacı adamına makul uzaklıkta', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 300; i++) {
      const p = (): Point => ({ x: 0.5 + rnd() * 14, y: 0.5 + rnd() * 13 });
      const s = mk({ O1: p(), O2: p(), O3: p(), O4: p(), O5: p() }, (['O1', 'O2', 'O3', 'O4', 'O5'] as const)[i % 5]!);
      for (const d of Object.values(placeManToMan(s))) {
        expect(dist(d.pos, s.offense[d.guarding])).toBeLessThanOrEqual(MAN_TO_MAN_CONFIG.helpMaxFromMan + 1e-6);
      }
    }
  });

  it('kayıtlı savunma tipi sadece adam adama', () => {
    expect(Object.keys(DEFENSE_SCHEMES)).toEqual(['man-to-man']);
  });
});
