import { makeRng, shuffle } from '../lib/geom';
import type { Option } from './types';

/** Eski seçenekler kaynak metninden kimlik alır. Yeni seçenekler metinden bağımsız kimlik verebilir. */
export function choiceId(option: Option): string {
  if (option.id) return option.id;
  return 'metin:' + option.text.tr.normalize('NFC');
}

export function choiceOrder(options: readonly Option[], seed: number) {
  return shuffle(makeRng(seed), options.map((option) => ({ ...option, id: choiceId(option) })));
}

export function matchesChoices(selected: readonly string[], correct: readonly string[]): boolean {
  return selected.length === correct.length && new Set(selected).size === selected.length && selected.every((id) => correct.includes(id));
}

/** Sıralama sorusu açıldığında cevabı gösterecek dizilişle başlamasın. */
export function initialSequence(size: number, seed: number): number[] {
  const order = shuffle(makeRng(seed), Array.from({ length: size }, (_, i) => i));
  if (size > 1 && order.every((value, index) => value === index)) order.push(order.shift()!);
  return order;
}
