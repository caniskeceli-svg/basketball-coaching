import { describe, expect, it } from 'vitest';
import { CATALOG, distinctGameCount } from './catalog';
import type { GameModule, Input } from './types';

/**
 * Her Game SDK oyunu botla başlangıçtan gerçek bitişe kadar oynanır (sabit adım, sınırlı süre).
 * Sırf açılması değil: bitiş sonucu, puan aralığı ve bot puanı denetlenir.
 */
const STEP = 1 / 60;
async function playThrough(mod: GameModule<unknown>, seed: number, difficulty: 1 | 2 | 3 = 1, players: 1 | 2 = 1, maxSeconds = 900) {
  const s = mod.logic.create({ seed, difficulty, players });
  let pointer: Input['pointer'] = null;
  for (let i = 0; i < maxSeconds * 60; i++) {
    const b = mod.bot ? mod.bot(s, i * STEP) : { held: [], pressed: [] };
    pointer = b.pointer ?? null;
    mod.logic.step(s, { held: new Set(b.held), pressed: new Set(b.pressed), pointer }, STEP);
    mod.logic.cues(s);
    const out = mod.logic.over(s);
    if (out) return { out, seconds: i * STEP, hud: mod.logic.hud(s) };
  }
  return null;
}

describe('Game Center kataloğu', () => {
  it('en az 30 farklı oyun (varyantlar tek sayılır)', () => {
    expect(distinctGameCount()).toBeGreaterThanOrEqual(30);
  });
  it('kimlikler benzersiz, her oyun en az bir kategoride', () => {
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
    for (const e of CATALOG) expect(e.categories.length).toBeGreaterThan(0);
  });
  it('iki kişilik kategorisindeki oyunlar gerçekten 2 oyuncuyu destekler', () => {
    for (const e of CATALOG.filter((x) => x.categories.includes('ikiKisilik'))) expect(e.players).toContain(2);
  });
});

for (const e of CATALOG.filter((x) => x.kind === 'sdk')) {
  describe(`oyun: ${e.id}`, () => {
    it('bot baştan sona oynar, gerçek bitiş ve geçerli sonuç', async () => {
      const mod = (await e.load!()) as GameModule<unknown>;
      expect(mod.bot, 'bot tanımlı olmalı').toBeTruthy();
      const results = [];
      for (const seed of [1, 2]) {
        const r = await playThrough(mod, seed);
        expect(r, `seed ${seed} bitmedi`).not.toBeNull();
        expect(r!.out.score).toBeGreaterThanOrEqual(0);
        expect(r!.out.score).toBeLessThanOrEqual(1_000_000);
        expect(r!.out.rating).toBeGreaterThanOrEqual(0);
        expect(r!.out.rating).toBeLessThanOrEqual(1);
        results.push(r!);
      }
      // Bot oyunu gerçekten oynuyor: en az bir koşuda puan ya da galibiyet.
      expect(results.some((r) => r.out.score > 0 || r.out.won), JSON.stringify(results.map((r) => r.out))).toBe(true);
    }, 60_000);
    it('hiçbir şey yapmamak iyi sonuç vermez', async () => {
      const mod = (await e.load!()) as GameModule<unknown>;
      const idle = { ...mod, bot: undefined };
      const r = await playThrough(idle, 3);
      if (r) expect(r.out.rating).toBeLessThan(0.5);
    }, 60_000);
    if (e.players.includes(2)) {
      it('iki kişilik mod başlar ve biter', async () => {
        const mod = (await e.load!()) as GameModule<unknown>;
        const r = await playThrough({ ...mod, bot: undefined }, 4, 1, 2);
        expect(r).not.toBeNull();
      }, 60_000);
    }
  });
}
