import { describe, expect, it } from 'vitest';
import { FIT_OPTIONS, SKILLS, TOUR_PLAYS, ZONES } from './positionTour';
import { lintBuiltinPlay } from '../plays/lint';
import { buildTimeline, finalFrame, sampleTimeline } from '../anim/timeline';
import { dist } from '../lib/geom';
import { POSITIONS } from '../plays/schema';
import tr from '../i18n/tr.json';

describe('pozisyon turu', () => {
  for (const n of POSITIONS) {
    it(`${n}: mini oyun kurallara uyar, animasyon doğru biter, metinler hazır`, () => {
      const play = TOUR_PLAYS[n];
      expect(lintBuiltinPlay(play)).toEqual([]);
      play.steps.forEach((s, i) => {
        const tl = buildTimeline(i ? play.steps[i - 1]! : null, s);
        const end = sampleTimeline(tl, tl.duration + 0.01);
        const fin = finalFrame(s);
        for (const id of ['O1', 'O2', 'O3', 'O4', 'O5'] as const) expect(dist(end.players[id]!, fin.players[id]!)).toBeLessThan(1e-6);
      });
      // Bu pozisyonun oyuncusu mini oyunda gerçekten bir şey yapıyor (topa dokunuyor ya da hareket ediyor).
      const id = `O${n}`;
      expect(play.steps.some((s) => s.ball === id || s.arrows.some((a) => a.from === id))).toBe(true);
      expect(ZONES[n].length).toBeGreaterThan(0);
      expect(SKILLS[n].length).toBe(4);
      const p = (tr.tour.pos as Record<string, Record<string, string>>)[String(n)]!;
      for (const k of ['name', 'tagline', 'where', 'does1', 'does2', 'does3', 'defense', 'fact']) expect(p[k], `${n}.${k}`).toBeTruthy();
    });
  }
  it('beceri adları ve "sana uyar" seçenekleri çevrilmiş', () => {
    for (const s of new Set(Object.values(SKILLS).flat())) expect((tr.tour.skills as Record<string, string>)[s]).toBeTruthy();
    expect(new Set(FIT_OPTIONS.map((o) => o.position)).size).toBe(5);
    for (const o of FIT_OPTIONS) expect((tr.tour.fit.options as Record<string, string>)[o.key]).toBeTruthy();
  });
});
