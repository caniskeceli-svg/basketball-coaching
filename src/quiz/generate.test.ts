import { describe, expect, it } from 'vitest';
import { dist } from '../lib/geom';
import { placeManToMan } from '../engine/manToMan';
import { BUILTIN_PLAYS } from '../plays';
import { CORRECT_RADIUS, generateQuiz, isCorrect, makeDefenseQuestion, offenseCandidates } from './generate';
import { makeRng } from '../lib/geom';
import { OFFENSE_IDS, type OffenseId } from '../plays/schema';

describe('quiz üretimi', () => {
  it('aynı tohumla aynı sorular', () => {
    const a = generateQuiz({ seed: 42, plays: BUILTIN_PLAYS, position: 3 });
    const b = generateQuiz({ seed: 42, plays: BUILTIN_PLAYS, position: 3 });
    expect(a).toEqual(b);
    expect(a).toHaveLength(10);
  });

  it('seçilen pozisyona öncelik verir', () => {
    for (let seed = 1; seed < 20; seed++) {
      const qs = generateQuiz({ seed, plays: BUILTIN_PLAYS, position: 2 });
      expect(qs.every((q) => q.position === 2)).toBe(true);
      expect(qs.some((q) => q.kind === 'defense')).toBe(true);
    }
  });

  it('"bütün pozisyonlar" farklı pozisyonlar sorar', () => {
    const qs = generateQuiz({ seed: 5, plays: BUILTIN_PLAYS, position: null, count: 30 });
    expect(new Set(qs.map((q) => q.position)).size).toBeGreaterThan(2);
  });

  it('savunma sorusunun doğru cevabı kural motorundan gelir', () => {
    const rng = makeRng(9);
    for (let i = 0; i < 50; i++) {
      const q = makeDefenseQuestion(rng, ((i % 5) + 1) as 1);
      if (q.kind !== 'defense') throw new Error();
      const offense = Object.fromEntries(OFFENSE_IDS.map((id) => [id, q.players[id]!])) as Record<OffenseId, { x: number; y: number }>;
      const placed = placeManToMan({ offense, ball: q.ballHolder });
      expect(placed[q.playerId as 'D1'].pos).toEqual(q.target);
    }
  });

  it('başlangıç yeri her zaman yanlış (hedefe uzak)', () => {
    for (let seed = 1; seed < 40; seed++) {
      for (const q of generateQuiz({ seed, plays: BUILTIN_PLAYS, position: null })) {
        expect(dist(q.start, q.target)).toBeGreaterThan(CORRECT_RADIUS);
        expect(isCorrect(q, q.start)).toBe(false);
        expect(isCorrect(q, q.target)).toBe(true);
      }
    }
  });

  it('1,2 m eşiği', () => {
    const q = generateQuiz({ seed: 1, plays: BUILTIN_PLAYS, position: 1, count: 1 })[0]!;
    expect(isCorrect(q, { x: q.target.x + 1.1, y: q.target.y })).toBe(true);
    expect(isCorrect(q, { x: q.target.x + 1.3, y: q.target.y })).toBe(false);
  });

  it('hücum soruları oyun adımlarından gelir', () => {
    const c = offenseCandidates(BUILTIN_PLAYS);
    expect(c.length).toBeGreaterThan(0);
    const qs = generateQuiz({ seed: 3, plays: BUILTIN_PLAYS, position: 1, count: 20 }).filter((q) => q.kind === 'offense');
    for (const q of qs) {
      if (q.kind !== 'offense') continue;
      const play = BUILTIN_PLAYS.find((p) => p.id === q.playId)!;
      expect(play.steps.some((s) => dist(s.players[q.playerId as 'O1'], q.target) < 1e-9)).toBe(true);
    }
  });
});
