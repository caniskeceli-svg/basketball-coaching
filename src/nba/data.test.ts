import { describe, expect, it } from 'vitest';
import tr from '../i18n/tr.json';
import { POSITIONS } from '../plays/schema';
import { STARS, TEAMS, starVideos, teamById, teamVideos } from './data';

describe('NBA verisi', () => {
  it('30 takım, kimlikler tekil, renkler geçerli', () => {
    expect(TEAMS).toHaveLength(30);
    expect(new Set(TEAMS.map((t) => t.id)).size).toBe(30);
    for (const t of TEAMS) for (const c of t.colors) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
  });
  it('her pozisyonda efsane ve bugünün yıldızı var, metinler hazır', () => {
    for (const n of POSITIONS) expect(STARS.filter((s) => s.position === n).length).toBeGreaterThanOrEqual(3);
    expect(new Set(STARS.map((s) => s.id)).size).toBe(STARS.length);
    const texts = tr.nba.stars as Record<string, Record<string, string>>;
    for (const s of STARS) {
      expect(teamById(s.team), s.id).toBeTruthy();
      for (const k of ['from', 'fact1', 'fact2', 'move']) expect(texts[s.id]?.[k], `${s.id}.${k}`).toBeTruthy();
    }
  });
  it('video linkleri sadece YouTube araması', () => {
    for (const s of STARS) for (const v of starVideos(s)) expect(v.url).toMatch(/^https:\/\/www\.youtube\.com\/results\?search_query=[^&]+$/);
    for (const t of TEAMS) for (const v of teamVideos(t)) expect(v.url).toMatch(/^https:\/\/www\.youtube\.com\/results\?search_query=/);
    // Türkçe harfler aramada sadeleşir.
    expect(starVideos(STARS.find((s) => s.id === 'alperen')!)[0]!.url).toContain('Alperen%20Sengun');
  });
});
