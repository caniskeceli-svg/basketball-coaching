import { describe, expect, it } from 'vitest';
import { FILMS, trailerUrl } from './data';

describe('basketbol filmleri', () => {
  it('50 film, hepsi farklı, bilgiler tam', () => {
    expect(FILMS).toHaveLength(50);
    expect(new Set(FILMS.map((f) => f.title)).size).toBe(50);
    for (const f of FILMS) {
      expect(f.year).toBeGreaterThan(1970);
      expect(f.year).toBeLessThanOrEqual(2026);
      expect(f.desc.length).toBeGreaterThan(20);
      expect(trailerUrl(f)).toMatch(/^https:\/\/www\.youtube\.com\/results\?search_query=[^&]+$/);
    }
  });
});
