import { describe, expect, it } from 'vitest';
import { choiceId, choiceOrder, initialSequence, matchesChoices } from './choices';
import type { Option } from './types';

const options: Option[] = [
  { id: 'pass', text: { tr: 'Pas', en: 'Pass' }, ok: true, why: { tr: 'Pas yolu açık', en: 'The lane is open' } },
  { id: 'shoot', text: { tr: 'Şut', en: 'Shoot' }, why: { tr: 'Savunmacı yakın', en: 'The defender is close' } },
  { id: 'cut', text: { tr: 'Kat', en: 'Cut' }, ok: true, why: { tr: 'Boş alan var', en: 'There is space' } },
];

describe('soru seçenekleri', () => {
  it('tohum değişince doğru cevabın konumu değişir, aynı tohum sıralamayı korur', () => {
    const positions = Array.from({ length: 32 }, (_, i) => choiceOrder(options, i * 1217 + 1).findIndex((op) => op.id === 'pass'));
    expect(new Set(positions).size).toBe(3);
    expect(choiceOrder(options, 177)).toEqual(choiceOrder(options, 177));
    expect(choiceOrder(options, 177).find((op) => op.id === 'pass')).toEqual(options[0]);
  });
  it('çoklu doğru cevap kimlikle değerlendirilir, tekrar ve eksik seçim kabul edilmez', () => {
    expect(matchesChoices(['cut', 'pass'], ['pass', 'cut'])).toBe(true);
    expect(matchesChoices(['pass'], ['pass', 'cut'])).toBe(false);
    expect(matchesChoices(['pass', 'pass'], ['pass', 'cut'])).toBe(false);
    expect(matchesChoices(['pass', 'shoot'], ['pass', 'cut'])).toBe(false);
  });
  it('iki dilli eski seçeneğin kimliği dil seçimine bağlı değildir', () => {
    const why = { tr: 'Boş alan var', en: 'There is space' };
    expect(choiceId({ text: { tr: 'Kat et', en: 'Cut' }, why })).toBe(choiceId({ text: { tr: 'Kat et', en: 'Make a cut' }, why }));
  });
  it('sıralama arayüzü bir permütasyon açar ve hazır cevap vermez', () => {
    for (let i = 0; i < 20; i++) {
      const order = initialSequence(4, i);
      expect(order).not.toEqual([0, 1, 2, 3]);
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
    }
  });
});
