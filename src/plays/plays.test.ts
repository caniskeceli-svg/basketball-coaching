import { describe, expect, it } from 'vitest';
import { BUILTIN_PLAYS, findBuiltin } from './index';
import { lintBuiltinPlay, sentenceCount } from './lint';
import { playSchema } from './schema';
import { buildTimeline, finalFrame, sampleTimeline } from '../anim/timeline';
import { dist } from '../lib/geom';
import { copyOf } from '../editor/ops';
import { decodePlay, encodePlay } from '../share/link';

const base = {
  id: 'deneme',
  title: 'Deneme',
  category: 'set',
  court: 'half',
  difficulty: 1,
  summary: 'Özet',
  steps: [
    {
      players: { O1: { x: 7.5, y: 9 }, O2: { x: 12, y: 6 }, O3: { x: 3, y: 6 }, O4: { x: 1, y: 1 }, O5: { x: 10, y: 2 } },
      ball: 'O1',
      text: 'Merhaba.',
    },
  ],
};

describe('oyun şeması', () => {
  it('en az 110 benzersiz taktik ve iki ileri akademiye 30 yeni animasyon', () => {
    expect(BUILTIN_PLAYS.length).toBeGreaterThanOrEqual(110);
    expect(new Set(BUILTIN_PLAYS.map((play) => play.id)).size).toBe(BUILTIN_PLAYS.length);
    expect(BUILTIN_PLAYS.filter((p) => p.academy === 'rising').length).toBeGreaterThanOrEqual(15);
    expect(BUILTIN_PLAYS.filter((p) => p.academy === 'allstar').length).toBeGreaterThanOrEqual(15);
    expect(BUILTIN_PLAYS.filter((p) => p.academy === 'pro' || p.academy === 'elite')).toHaveLength(30);
  });
  it('geçerli bir oyunu kabul eder ve varsayılanları doldurur', () => {
    const p = playSchema.parse(base);
    expect(p.team).toBe('offense');
    expect(p.steps[0]!.arrows).toEqual([]);
  });
  it('yeni kütüphane taktikleri eski kayıt ve paylaşım biçimlerine sığar', () => {
    const original = findBuiltin('elite-xout')!;
    expect(original.academy).toBe('elite');
    const copied = copyOf(original, 'benim-ters-kapanis', 'Ters kapanış');
    expect(playSchema.parse(copied).academy).toBeUndefined();
    const shared = decodePlay(encodePlay(original));
    expect(shared).not.toBeNull();
    expect(shared?.steps).toHaveLength(original.steps.length);
  });
  it('bilinmeyen alanları atar (kişisel veri sızmasın)', () => {
    const p = playSchema.parse({ ...base, owner: 'Ali' }) as Record<string, unknown>;
    expect(p.owner).toBeUndefined();
  });
  it('yanlış kategori, zorluk ve sahayı reddeder', () => {
    expect(playSchema.safeParse({ ...base, category: 'alan' }).success).toBe(false);
    expect(playSchema.safeParse({ ...base, difficulty: 4 }).success).toBe(false);
    expect(playSchema.safeParse({ ...base, court: 'quarter' }).success).toBe(false);
  });
  it('eksik hücumcuyu reddeder', () => {
    const s = structuredClone(base);
    delete (s.steps[0]!.players as Record<string, unknown>).O3;
    expect(playSchema.safeParse(s).success).toBe(false);
  });
  it('pas okunun hedefi oyuncu olmalı, koşu okunun hedefi nokta', () => {
    const mk = (arrow: unknown) => ({ ...base, steps: [{ ...base.steps[0], arrows: [arrow] }] });
    expect(playSchema.safeParse(mk({ type: 'pass', from: 'O1', to: 'O2' })).success).toBe(true);
    expect(playSchema.safeParse(mk({ type: 'pass', from: 'O1', to: { x: 1, y: 1 } })).success).toBe(false);
    expect(playSchema.safeParse(mk({ type: 'pass', from: 'O1', to: 'O1' })).success).toBe(false);
    expect(playSchema.safeParse(mk({ type: 'cut', from: 'O1', to: 'O2' })).success).toBe(false);
    expect(playSchema.safeParse(mk({ type: 'screen', from: 'O1', to: { x: 1, y: 1 }, order: 2 })).success).toBe(true);
    expect(playSchema.safeParse(mk({ type: 'kick', from: 'O1' })).success).toBe(false);
  });
  it('yarım sahada orta çizgiyi geçen oyuncuyu reddeder', () => {
    const s = structuredClone(base);
    s.steps[0]!.players.O1 = { x: 7.5, y: 20 };
    expect(playSchema.safeParse(s).success).toBe(false);
    expect(playSchema.safeParse({ ...s, court: 'full' }).success).toBe(true);
  });
  it('sahanın çok dışındaki koordinatı reddeder', () => {
    const s = structuredClone(base);
    s.steps[0]!.players.O1 = { x: -5, y: 3 };
    expect(playSchema.safeParse(s).success).toBe(false);
  });
});

describe('hazır oyunlar', () => {
  it('en az bir oyun var ve id’ler benzersiz', () => {
    expect(BUILTIN_PLAYS.length).toBeGreaterThan(0);
    expect(new Set(BUILTIN_PLAYS.map((p) => p.id)).size).toBe(BUILTIN_PLAYS.length);
  });
  for (const play of BUILTIN_PLAYS) {
    it(`${play.id} içerik kurallarına uyuyor`, () => {
      expect(lintBuiltinPlay(play)).toEqual([]);
    });
    it(`${play.id} animasyonu her adımın sonunda doğru yere varıyor`, () => {
      play.steps.forEach((s, i) => {
        const tl = buildTimeline(i ? play.steps[i - 1]! : null, s);
        const end = sampleTimeline(tl, tl.duration + 0.01);
        const fin = finalFrame(s);
        for (const [id, p] of Object.entries(s.players)) {
          if (p) expect(dist(end.players[id as 'O1']!, p)).toBeLessThan(1e-6);
        }
        if (fin.ball && end.ball) expect(dist(end.ball, fin.ball)).toBeLessThan(1e-6);
      });
    });
  }
});

describe('cümle sayacı', () => {
  it('cümleleri sayar', () => {
    expect(sentenceCount('Bir. İki!')).toBe(2);
    expect(sentenceCount('Tek cümle')).toBe(1);
    expect(sentenceCount('Bir. İki. Üç?')).toBe(3);
    expect(sentenceCount("1, 2'ye pas verir.")).toBe(1);
    expect(sentenceCount('2. Koş! Hızlı ol.')).toBe(2);
    expect(sentenceCount('Bağır: "Top bende!", "Ben 2\'deyim!" diye.')).toBe(1);
  });
});
