import tr from './tr.json';
import en from './en.json';
import type { LocalizedText } from '../plays/schema';

type Dict = typeof tr;
type Join<K, P> = K extends string ? (P extends string ? `${K}.${P}` : never) : never;
type Paths<T> = { [K in keyof T]: T[K] extends string ? K : Join<K, Paths<T[K]>> }[keyof T];
export type TKey = Paths<Dict>;

export const LANGS = ['tr', 'en'] as const;
export type Lang = (typeof LANGS)[number];
const DICTS: Record<Lang, unknown> = { tr, en };
export const DEFAULT_LANG: Lang = 'tr';

let current: Lang = DEFAULT_LANG;
export const setLang = (l: Lang) => {
  current = l;
};
export const getLang = (): Lang => current;

/** Dil seçimi cihazda saklanır (kişisel veri değil). Açılışta main.tsx okur; değişince sayfa yenilenir. */
const LANG_KEY = 'basket-taktik.lang';
export function loadLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'en' || v === 'tr' ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}
export function saveLang(l: Lang) {
  try {
    localStorage.setItem(LANG_KEY, l);
  } catch {
    /* depolama yok: bu oturumda yine de geçerli */
  }
}

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in (node as Record<string, unknown>)) node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof node === 'string' ? node : undefined;
}

const usable = (s: string | undefined): s is string => !!s && s !== 'TODO';

/** Çeviri: önce seçili dil, eksikse Türkçe. {ad} biçimindeki yer tutucular doldurulur. */
export function t(key: TKey, params?: Record<string, string | number>): string {
  const raw = lookup(DICTS[current], key);
  let s = usable(raw) ? raw : lookup(DICTS[DEFAULT_LANG], key) ?? key;
  if (params) for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** Dinamik anahtar (ör. kategori adları) için güvenli olmayan sürüm. */
export const tDyn = (key: string, params?: Record<string, string | number>): string => t(key as TKey, params);

/** Oyun verisindeki metni seçili dile çözer. Düz metin Türkçe kabul edilir. */
export function lt(text: LocalizedText | undefined, lang = current): string {
  if (text === undefined) return '';
  if (typeof text === 'string') return text;
  return text[lang] || text[DEFAULT_LANG] || Object.values(text)[0] || '';
}

export function allKeys(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) => allKeys(v, prefix ? `${prefix}.${k}` : k));
}
