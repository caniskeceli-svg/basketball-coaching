import { describe, expect, it } from 'vitest';
import tr from './tr.json';
import en from './en.json';
import { allKeys, lt, setLang, t } from './index';

describe('i18n', () => {
  it('en.json, tr.json ile aynı anahtarlara sahip', () => {
    expect(allKeys(en).sort()).toEqual(allKeys(tr).sort());
  });
  it('yer tutucuları doldurur', () => {
    expect(t('home.helloName', { name: 'X' })).toContain('X');
  });
  it('İngilizce eksiksiz: "TODO" kalmadı ve yer tutucular aynı', () => {
    const flat = (o: unknown, p = ''): [string, string][] =>
      typeof o === 'string' ? [[p, o]] : Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => flat(v, p ? `${p}.${k}` : k));
    const trMap = new Map(flat(tr));
    const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
    for (const [k, v] of flat(en)) {
      expect(v, k).not.toBe('TODO');
      expect(v.trim(), k).not.toBe('');
      expect(ph(v), k).toBe(ph(trMap.get(k) ?? ''));
    }
  });
  it('dil seçimi uygulanır ve iki dilli metin çözülür', () => {
    setLang('en');
    expect(t('nav.watch')).toBe('Watch');
    expect(lt({ tr: 'Merhaba', en: 'Hello' })).toBe('Hello');
    expect(lt('Merhaba')).toBe('Merhaba');
    setLang('tr');
    expect(lt({ tr: 'Merhaba', en: 'Hello' })).toBe('Merhaba');
  });
});
