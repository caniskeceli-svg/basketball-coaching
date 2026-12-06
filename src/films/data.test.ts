import { describe, expect, it } from 'vitest';
import { FILMS, filmId, isWatched, trailerUrl, watchEntry } from './data';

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

  it('izleme işareti profil ilerlemesinde, son işlem kazanır', () => {
    const ids = FILMS.map(filmId);
    expect(new Set(ids).size).toBe(FILMS.length);
    for (const id of ids) expect('fw:' + id).toMatch(/^[A-Za-z0-9][A-Za-z0-9:_.+-]{0,119}$/);
    const f = FILMS[0]!;
    let p: Record<string, number> = {};
    expect(isWatched(p, f)).toBe(false);
    p = { ...p, ...watchEntry(p, f, true, 100) };
    expect(isWatched(p, f)).toBe(true);
    p = { ...p, ...watchEntry(p, f, false, 100) }; // aynı milisaniye de kaldırır
    expect(isWatched(p, f)).toBe(false);
    p = { ...p, ...watchEntry(p, f, true, 50) }; // saat geride olsa da yeniden işaretler
    expect(isWatched(p, f)).toBe(true);
    expect(isWatched(p, FILMS[1]!)).toBe(false);
  });
});
