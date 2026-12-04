import { CATEGORIES, builtinPlaySchema, type Category, type LocalizedText, type Play } from './schema';
import PLAYS_EN from '../i18n/plays.en.json';

/**
 * Eski oyunların metinleri JSON'da düz Türkçe; İngilizceleri i18n/plays.en.json'da (anahtar: Türkçe metin).
 * Yüklerken { tr, en } yapılır. Yeni oyunlar (40+) doğrudan iki dilli yazılır.
 */
const EN = PLAYS_EN as Record<string, string>;
export const withEn = (v: LocalizedText): LocalizedText => (typeof v === 'string' && EN[v] ? { tr: v, en: EN[v] } : v);
function localize(p: Play): Play {
  return {
    ...p,
    title: withEn(p.title),
    summary: withEn(p.summary),
    steps: p.steps.map((s) => ({
      ...s,
      text: withEn(s.text),
      ...(s.focusNote ? { focusNote: Object.fromEntries(Object.entries(s.focusNote).map(([k, v]) => [k, withEn(v as LocalizedText)])) as typeof s.focusNote } : {}),
    })),
  };
}

const modules = import.meta.glob<{ default: unknown }>('./*.json', { eager: true });

/** Bütün hazır oyunlar, dosya adına göre sıralı ve doğrulanmış. */
export const BUILTIN_PLAYS: Play[] = Object.keys(modules)
  .sort()
  .map((path) => {
    const res = builtinPlaySchema.safeParse(modules[path]!.default);
    if (!res.success) throw new Error(`${path}: ${res.error.message}`);
    return localize(res.data);
  });

export function groupByCategory(plays: Play[]): { category: Category; plays: Play[] }[] {
  return CATEGORIES.map((category) => ({ category, plays: plays.filter((p) => p.category === category) })).filter((g) => g.plays.length > 0);
}

export const findBuiltin = (id: string) => BUILTIN_PLAYS.find((p) => p.id === id);
