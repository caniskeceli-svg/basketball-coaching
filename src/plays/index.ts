import { CATEGORIES, playSchema, type Category, type Play } from './schema';

const modules = import.meta.glob<{ default: unknown }>('./*.json', { eager: true });

/** Bütün hazır oyunlar, dosya adına göre sıralı ve doğrulanmış. */
export const BUILTIN_PLAYS: Play[] = Object.keys(modules)
  .sort()
  .map((path) => {
    const res = playSchema.safeParse(modules[path]!.default);
    if (!res.success) throw new Error(`${path}: ${res.error.message}`);
    return res.data;
  });

export function groupByCategory(plays: Play[]): { category: Category; plays: Play[] }[] {
  return CATEGORIES.map((category) => ({ category, plays: plays.filter((p) => p.category === category) })).filter((g) => g.plays.length > 0);
}

export const findBuiltin = (id: string) => BUILTIN_PLAYS.find((p) => p.id === id);
