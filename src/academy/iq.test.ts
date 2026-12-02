import { describe, expect, it } from 'vitest';
import { makeRng } from '../lib/geom';
import { IQ_MODES, itemsFor } from './ui/IQCenter';
import { roleItems } from './roleItems';
import { sceneFrame } from './scene';

describe('IQ Merkezi 2.0', () => {
  for (const m of IQ_MODES.filter((x) => x !== 'hatalar')) {
    it(`${m}: soru üretir`, () => {
      const items = itemsFor(m, makeRng(7), [], 3);
      expect(items.length).toBeGreaterThan(0);
      if (m !== 'gunun') expect(items.length).toBeGreaterThanOrEqual(5);
    });
  }
  it('görev soruları: tek doğru, vurgulu oyuncu sahnede, seçenekler farklı', () => {
    const items = roleItems(makeRng(3), 20);
    expect(items.length).toBeGreaterThanOrEqual(6);
    for (const it of items) {
      const b = it.b;
      if (b.t !== 'choice') throw new Error('choice bekleniyordu');
      expect(b.options.filter((o) => o.ok).length).toBe(1);
      expect(new Set(b.options.map((o) => o.text.tr)).size).toBe(b.options.length);
      const f = sceneFrame(b.scene!);
      expect(f?.players[b.you!]).toBeTruthy();
    }
  });
});
