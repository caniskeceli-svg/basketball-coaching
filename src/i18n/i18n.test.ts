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
  it('eksik çeviride Türkçeye döner', () => {
    setLang('en');
    expect(t('nav.watch')).toBe(tr.nav.watch);
    expect(lt({ tr: 'Merhaba', en: 'Hello' })).toBe('Hello');
    expect(lt('Merhaba')).toBe('Merhaba');
    setLang('tr');
    expect(lt({ tr: 'Merhaba', en: 'Hello' })).toBe('Merhaba');
  });
});
