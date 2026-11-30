import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, PATH } from './index';
import { findBuiltin } from '../plays';
import { GUIDED } from '../engine/scenarioTasks';
import { placeCandidates } from '../quiz/generate';
import { sentenceCount } from '../plays/lint';
import { lt } from '../i18n';

describe('öğrenme yolu', () => {
  it('5 ünite, 17 ders, id\'ler benzersiz', () => {
    expect(PATH).toHaveLength(5);
    expect(ALL_LESSONS).toHaveLength(17);
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(ALL_LESSONS.length);
  });
  for (const l of ALL_LESSONS) {
    it(`${l.id}: oyun, alıştırma ve karar soruları tutarlı`, () => {
      const play = findBuiltin(l.play);
      expect(play, l.play).toBeDefined();
      expect(sentenceCount(lt(l.why))).toBeLessThanOrEqual(2);
      if (l.practice?.kind === 'guided') expect(GUIDED.some((g) => g.id === (l.practice as { id: string }).id)).toBe(true);
      if (l.practice?.kind === 'place') {
        const steps = l.practice.steps;
        const c = placeCandidates(play!).filter((x) => steps.includes(x.stepIndex));
        expect(c.length, `alıştırma sorusu yok: ${l.id}`).toBeGreaterThanOrEqual(l.practice.count);
      }
      for (const d of l.decisions) {
        const p = findBuiltin(d.play);
        expect(p, d.play).toBeDefined();
        const step = p!.steps[d.step];
        expect(step, `${d.play} adım ${d.step}`).toBeDefined();
        expect(step!.players[d.you], `${d.you} sahada yok`).toBeDefined();
        expect(sentenceCount(lt(d.why))).toBeLessThanOrEqual(2);
        expect(lt(d.question).length).toBeLessThan(120);
      }
    });
  }
});
