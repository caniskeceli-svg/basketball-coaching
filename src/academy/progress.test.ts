import { describe, expect, it } from 'vitest';
import type { Answer } from '../stats/answers';
import { LESSONS } from './index';
import * as P from './progress';

const DAY = 86400000;
let n = 0;
const ans = (q: string, ok: 0 | 1, t: number, g = 's1'): Answer => ({ i: 'a' + n++, t, s: 'ders', k: 'karar', p: 0, q, ok, g });

describe('gelişim motoru', () => {
  it('aynı soru, IQ tekrarı ve ipucuyla doğru cevap bağımsız kanıtı şişirmez', () => {
    const l = LESSONS.find((x) => x.tags.includes('spacing'))!;
    const same = Array.from({ length: 5 }, (_, i) => ans(P.qKey(i % 2 ? 'ak' : 'iq', l.id, 1), 1, i, 'tur-' + i));
    same.push(ans(P.qKey('ak', l.id, 2, 'h'), 1, 6), ans(P.qKey('ak', l.id, 3, 'r'), 1, 7));
    expect(P.mastery(same).find((m) => m.tag === 'spacing')).toMatchObject({ n: 1, status: 'unknown' });
  });

  it('soru anahtarları', () => {
    expect(P.parseQ(P.qKey('ak', 'r-bosluk', 3, 'h'))).toEqual({ src: 'ak', lesson: 'r-bosluk', block: 3, flag: 'h' });
    expect(P.parseQ('sit:abc')).toBeNull();
  });
  it('seviye eşikleri artan', () => {
    expect(P.levelOf(0).level).toBe(1);
    expect(P.levelOf(60).level).toBe(2);
    expect(P.levelOf(179).level).toBe(2);
    expect(P.levelOf(180).level).toBe(3);
  });
  it('tek yanlıştan beceri zayıf sayılmaz; birden çok kanıt gerekir', () => {
    const l = LESSONS.find((x) => x.tags.includes('spacing'))!;
    expect(P.mastery([ans(P.qKey('ak', l.id, 1), 0, 1)]).find((m) => m.tag === 'spacing')?.status).toBe('unknown');
    const many = [0, 1, 2, 3, 4].map((i) => ans(P.qKey('ak', l.id, i), 0, i + 1));
    expect(P.mastery(many).find((m) => m.tag === 'spacing')?.status).toBe('weak');
    expect(P.recommendations({}, many).some((r) => r.why === 'spacing')).toBe(true);
  });
  it('hata kütüphanesi: sonraki oturumda doğru yapılan hata düşer, ":r" düzeltme sayılmaz', () => {
    const l = LESSONS[0]!;
    const a = [ans(P.qKey('ak', l.id, 2), 0, 10), ans(P.qKey('ak', l.id, 2, 'r'), 1, 11)];
    a.push(ans(P.qKey('iq', l.id, 2, 'h'), 1, 12, 'ipucu'), ans(P.qKey('ak', l.id, 2), 1, 13));
    expect(P.mistakes(a)).toHaveLength(1);
    a.push(ans(P.qKey('ak', l.id, 2), 1, 20, 's2'));
    expect(P.mistakes(a)).toHaveLength(0);
  });
  it('aralıklı tekrar: başarılı oturumlar aralığı büyütür', () => {
    const l = LESSONS[0]!;
    const p = { [l.id]: 1000 };
    const good = [0, 1, 2].map((i) => ans(P.qKey('ak', l.id, i), 1, 1000 + i, 'g1'));
    expect(P.reviewDue(p, good, 1000 + 2 * DAY)).toHaveLength(0); // kutu 1 → 3 gün
    expect(P.reviewDue(p, good, 1000 + 4 * DAY)).toHaveLength(1);
    const early = ans(P.qKey('ak', l.id, 0), 1, 1000 + DAY, 'erken');
    expect(P.reviewDue({ [l.id]: early.t }, [...good, early], 1000 + 4 * DAY)[0]?.box).toBe(1);
    const spaced = ans(P.qKey('ak', l.id, 0), 1, 1000 + 4 * DAY, 'zamaninda');
    expect(P.reviewDue({ [l.id]: spaced.t }, [...good, early, spaced], 1000 + 12 * DAY)[0]?.box).toBe(2);
  });
  it('favori: ekleme/çıkarma zamanı karşılaştırılır (eşitlemede büyük değer kalır)', () => {
    expect(P.isFav({ 'ak:fav+:x': 5 }, 'x')).toBe(true);
    expect(P.isFav({ 'ak:fav+:x': 5, 'ak:fav-:x': 6 }, 'x')).toBe(false);
  });
  it('akademi ilerlemesi ve sertifika', () => {
    const all = Object.fromEntries(LESSONS.filter((l) => l.academy === 'rookie').map((l) => [l.id, 1]));
    expect(P.academyProgress(all, 'rookie')).toMatchObject({ pct: 100, certificate: true });
    expect(P.academyProgress(all, 'rising').certificate).toBe(false); // içeriği olmayan akademi tamamlanmış görünmez
  });
  it('görevler ve IQ puanı', () => {
    const now = Date.UTC(2026, 11, 1, 12);
    expect(P.quests({}, [], now).filter((q) => !q.weekly)).toHaveLength(3);
    expect(P.iqScore([])).toBeNull();
    const l = LESSONS[5]!;
    const list = Array.from({ length: 12 }, (_, i) => ans(P.qKey('iq', l.id, i % 3), 1, i));
    expect(P.iqScore(list)).toBeNull();
    expect(P.iqScore(LESSONS.slice(0, 12).map((lesson, i) => ans(P.qKey('iq', lesson.id, 0), 1, i)))).toBe(100);
  });
  it('koç ataması referansları', () => {
    expect(P.parseRef('lesson:r-bosluk')).toEqual({ kind: 'lesson', id: 'r-bosluk' });
    expect(P.parseRef('x:y')).toBeNull();
  });
});

import { foundationsOf, SKILL_EDGES } from './skills';
import { SKILL_TAGS } from './types';
describe('beceri haritası', () => {
  it('kenarlar geçerli kavramlar ve döngü yok', () => {
    for (const [a, b] of SKILL_EDGES) {
      expect(SKILL_TAGS).toContain(a);
      expect(SKILL_TAGS).toContain(b);
    }
    for (const t of SKILL_TAGS) expect(foundationsOf(t)).not.toContain(t);
  });
  it('motion hücumu: boşluk ve kat etme temelleri üzerinden', () => {
    const f = foundationsOf('motion');
    expect(f).toEqual(expect.arrayContaining(['cutting', 'spacing', 'offball']));
  });
  it('zayıf kavramın ölçülmemiş temeli için önce temel ders önerilir', () => {
    const l = LESSONS.find((x) => x.tags.includes('cutting'))!;
    const wrong = [0, 1, 2, 3, 4].map((i) => ans(P.qKey('ak', l.id, i), 0, i + 1));
    const recs = P.recommendations({}, wrong);
    expect(recs.some((r) => r.base)).toBe(true);
  });
});
