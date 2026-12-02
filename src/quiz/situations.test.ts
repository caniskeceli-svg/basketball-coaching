import { describe, expect, it } from 'vitest';
import { dist } from '../lib/geom';
import { sentenceCount } from '../plays/lint';
import { POSITIONS, type LocalizedText } from '../plays/schema';
import { lt } from '../i18n';
import { BUILTIN_PLAYS } from '../plays';
import { SITUATIONS, SITUATION_DEFS } from './situations';
import { generateQuiz, isCorrect, makeSituationQuestion } from './generate';

describe('quiz durumları', () => {
  it('30 durum, her pozisyona 6 (4 hücum + 2 savunma), kimlikler tekil', () => {
    expect(SITUATIONS).toHaveLength(30);
    expect(new Set(SITUATION_DEFS.map((d) => d.id)).size).toBe(30);
    for (const n of POSITIONS) {
      const mine = SITUATIONS.filter((s) => s.position === n);
      expect(mine.filter((s) => s.team === 'offense')).toHaveLength(4);
      expect(mine.filter((s) => s.team === 'defense')).toHaveLength(2);
    }
  });

  for (const s of SITUATIONS) {
    it(`${s.id}: yerler tutarlı, metin kısa`, () => {
      const q = makeSituationQuestion(s);
      // Başlangıç yanlış, hedef doğru.
      expect(isCorrect(q, s.start)).toBe(false);
      expect(dist(s.start, s.target)).toBeGreaterThan(s.radius + 0.8);
      expect(isCorrect(q, s.target)).toBe(true);
      // Yarım sahada.
      for (const p of [s.target, ...Object.values(s.players)]) {
        expect(p!.x).toBeGreaterThanOrEqual(0);
        expect(p!.x).toBeLessThanOrEqual(15);
        expect(p!.y).toBeGreaterThanOrEqual(0);
        expect(p!.y).toBeLessThanOrEqual(14);
      }
      // Hedef başka bir oyuncunun üstünde değil (savunmada adamına yakın olması doğal).
      for (const [id, p] of Object.entries(s.players)) {
        if (id === s.mover) continue;
        const guarded = s.team === 'defense' && id === `O${s.position}`;
        if (!guarded) expect(dist(p!, s.target), `${id}`).toBeGreaterThan(1.0);
      }
      // Top bir hücumcudaysa o hücumcu sahada.
      if (typeof s.ball === 'string') expect(s.players[s.ball]).toBeTruthy();
      for (const lang of ['tr', 'en'] as const) {
        const tx = (v: LocalizedText) => (typeof v === 'string' ? v : v[lang] ?? '');
        expect(tx(s.text), `${s.id} ${lang}`).not.toBe('');
        expect(sentenceCount(tx(s.text))).toBeLessThanOrEqual(3);
        expect(sentenceCount(tx(s.explanation))).toBeLessThanOrEqual(2);
      }
      // Her durumun İngilizcesi var.
      expect(typeof s.title === 'object' && typeof s.text === 'object' && typeof s.explanation === 'object', s.id).toBe(true);
      expect(lt(s.title).length).toBeLessThanOrEqual(26);
    });
  }

  it('quiz oturumlarında durum soruları gelir ve tekrar etmez', () => {
    for (let seed = 1; seed < 20; seed++) {
      const qs = generateQuiz({ seed, plays: BUILTIN_PLAYS, position: 4 });
      const sit = qs.filter((q) => q.kind === 'situation');
      expect(sit.length).toBeGreaterThanOrEqual(3);
      expect(new Set(sit.map((q) => (q.kind === 'situation' ? q.situationId : ''))).size).toBe(sit.length);
    }
  });
});
