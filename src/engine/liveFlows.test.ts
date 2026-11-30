import { describe, expect, it } from 'vitest';
import { LIVE_FLOWS, flowFocus, stationaryScore, flowDuration, frameEvent, sampleFlow, scoreTick, spotQuality, REACT_GRACE } from './liveFlows';
import { placeManToMan } from './manToMan';
import { dist } from '../lib/geom';
import { OFFENSE_IDS } from '../plays/schema';

describe('Canlı izle akışları', () => {
  it('dört akış, her biri en az 6 kare', () => {
    expect(LIVE_FLOWS).toHaveLength(4);
    for (const f of LIVE_FLOWS) expect(f.frames.length).toBeGreaterThanOrEqual(6);
  });

  for (const f of LIVE_FLOWS) {
    it(`${f.id}: hareket kesintisiz, oyuncular sahada, savunma her an yerleşiyor`, () => {
      const total = flowDuration(f);
      let prev = sampleFlow(f, 0);
      for (let t = 0.05; t <= total; t += 0.05) {
        const s = sampleFlow(f, t);
        for (const id of OFFENSE_IDS) {
          expect(dist(prev.offense[id], s.offense[id])).toBeLessThan(0.5); // ışınlanma yok
          expect(s.offense[id].x).toBeGreaterThan(0);
          expect(s.offense[id].x).toBeLessThan(15);
          expect(s.offense[id].y).toBeLessThan(14);
        }
        const d = placeManToMan({ offense: s.offense, ball: s.holder });
        expect(Object.keys(d)).toHaveLength(5);
        prev = s;
      }
      expect(sampleFlow(f, total + 1).done).toBe(true);
    });
  }

  it('pas havadayken savunma alıcıya göre kayar, top yolda', () => {
    const f = LIVE_FLOWS[0]!; // ters-cevir: 1. karede O1 → O2 pası
    const t = f.frames[0]!.dur + 0.2;
    const s = sampleFlow(f, t);
    expect(s.holder).toBe('O2');
    expect(s.lastBallChange).toBeCloseTo(f.frames[0]!.dur, 5);
    expect(dist(s.ball, s.offense.O2)).toBeGreaterThan(1);
  });

  it('olay anlatımı', () => {
    const f = LIVE_FLOWS[1]!; // kanat-surus
    expect(frameEvent(f, 0).kind).toBe('start');
    expect(frameEvent(f, 1)).toEqual({ kind: 'pass', from: 'O1', to: 'O2' });
    expect(frameEvent(f, 2)).toEqual({ kind: 'drive', who: 'O2' });
  });
});

describe('Sen savun puanlaması', () => {
  it('doğru yer, yakın, uzak', () => {
    expect(spotQuality({ x: 0, y: 0 }, { x: 1, y: 0 })).toBe('good');
    expect(spotQuality({ x: 0, y: 0 }, { x: 2, y: 0 })).toBe('ok');
    expect(spotQuality({ x: 0, y: 0 }, { x: 4, y: 0 })).toBe('bad');
  });
  it('top değişince tepki süresi tanınır', () => {
    expect(scoreTick({ x: 0, y: 0 }, { x: 9, y: 0 }, 5 + REACT_GRACE / 2, 5)).toEqual({ counted: 0, good: 0 });
    expect(scoreTick({ x: 0, y: 0 }, { x: 0.5, y: 0 }, 7, 5)).toEqual({ counted: 1, good: 1 });
  });
});

describe('Sen savun anlamlı mı?', () => {
  for (const f of LIVE_FLOWS) {
    it(`${f.id}: varsayılan pozisyonda kıpırdamayan savunmacı yarım puanın altında kalır`, () => {
      expect(stationaryScore(f, flowFocus(f))).toBeLessThan(0.5);
    });
  }
});
