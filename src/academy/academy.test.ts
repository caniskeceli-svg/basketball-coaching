import { describe, expect, it } from 'vitest';
import raw from '../learn/path.json';
import { LESSONS, lessonsOf } from './index';
import { academyReport, isRealLesson, validateLessons } from './validate';

describe('akademi içeriği', () => {
  it('içerik doğrulaması temiz', () => {
    const issues = validateLessons(LESSONS);
    expect(issues.map((i) => `${i.lesson}: ${i.msg}`)).toEqual([]);
  });
  it('Rookie: 105 gerçek ders; diğer akademiler henüz ders içermiyor (tamamlanmış gösterilmez)', () => {
    const r = academyReport(LESSONS);
    expect(r.find((x) => x.id === 'rookie')).toMatchObject({ total: 105, real: 105 });
    for (const a of r.filter((x) => x.id === 'pro' || x.id === 'elite')) expect(a.total).toBe(0);
  });
  it('eski 17 dersin kimlikleri korunuyor (ilerleme kaybolmaz)', () => {
    const old = (raw as { lessons: { id: string }[] }[]).flatMap((u) => u.lessons.map((l) => l.id));
    expect(old).toHaveLength(17);
    for (const id of old) expect(LESSONS.some((l) => l.id === id), id).toBe(true);
  });
  it('sahte ders gerçek sayılmaz', () => {
    const fake = { ...lessonsOf('rookie')[0]!, id: 'sahte', blocks: [] };
    expect(isRealLesson(fake)).toBe(false);
    expect(validateLessons([fake]).length).toBeGreaterThan(0);
  });
  it('ders sırası 1..105, kategoriler 12 alanın hepsini kapsıyor', () => {
    const rk = lessonsOf('rookie');
    expect(rk.map((l) => l.order)).toEqual(rk.map((_, i) => i + 1));
    expect(new Set(rk.map((l) => l.cat)).size).toBe(12);
  });
});
