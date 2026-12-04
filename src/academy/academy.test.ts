import { describe, expect, it } from 'vitest';
import raw from '../learn/path.json';
import { LESSONS, lessonsOf } from './index';
import { academyReport, isRealLesson, validateLessons } from './validate';

describe('akademi içeriği', () => {
  it('içerik doğrulaması temiz', () => {
    const issues = validateLessons(LESSONS);
    expect(issues.map((i) => `${i.lesson}: ${i.msg}`)).toEqual([]);
  });
  it('dört akademi 105, All-Star 117 tamamlanabilir ders içeriyor', () => {
    const r = academyReport(LESSONS);
    expect(r.find((x) => x.id === 'rookie')).toMatchObject({ total: 105, real: 105 });
    expect(r.find((x) => x.id === 'rising')).toMatchObject({ total: 105, real: 105 });
    expect(r.find((x) => x.id === 'allstar')).toMatchObject({ total: 117, real: 117 });
    expect(r.find((x) => x.id === 'pro')).toMatchObject({ total: 105, real: 105 });
    expect(r.find((x) => x.id === 'elite')).toMatchObject({ total: 105, real: 105 });
  });
  it('All-Star eklerinde sekiz temel beceri, dört set ve ayrı değerlendirme bulunur', () => {
    const added = lessonsOf('allstar').filter((lesson) => ['as13', 'as14'].includes(lesson.unit));
    expect(added.map((lesson) => lesson.cat).filter((cat) => cat === 'skills')).toHaveLength(8);
    expect(added.map((lesson) => lesson.cat).filter((cat) => cat === 'sets')).toHaveLength(4);
    expect(added.every((lesson) => lesson.blocks.some((block) => block.t === 'draw' || block.t === 'pass' || block.t === 'order'))).toBe(true);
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
  it.each(['pro', 'elite'] as const)('%s 12 konu ve çeşitli etkileşimler içeriyor', (academy) => {
    const list = lessonsOf(academy);
    expect(new Set(list.map((lesson) => lesson.cat)).size).toBe(12);
    expect(list.map((lesson) => lesson.order)).toEqual(list.map((_, index) => index + 1));
    const types = new Set(list.flatMap((lesson) => lesson.blocks.map((block) => block.t)));
    expect([...types]).toEqual(expect.arrayContaining(['learn', 'watch', 'choice', 'order', 'pass', 'scenario', 'drill']));
  });
});
