import { describe, expect, it } from 'vitest';
import { BUILTIN_PLAYS } from './index';
import type { LocalizedText } from './schema';

const hasEn = (v: LocalizedText) => typeof v === 'object' && !!v.en && !!v.tr;

describe('taktik metinlerinin İngilizcesi', () => {
  it('her hazır taktiğin başlığı, özeti, adım metinleri ve odak notları iki dilli', () => {
    const missing: string[] = [];
    for (const p of BUILTIN_PLAYS) {
      if (!hasEn(p.title)) missing.push(`${p.id}: başlık`);
      if (!hasEn(p.summary)) missing.push(`${p.id}: özet`);
      p.steps.forEach((s, i) => {
        if (!hasEn(s.text)) missing.push(`${p.id}/${i}: metin`);
        for (const [k, v] of Object.entries(s.focusNote ?? {})) if (!hasEn(v as LocalizedText)) missing.push(`${p.id}/${i}: not ${k}`);
      });
    }
    expect(missing).toEqual([]);
  });
});
