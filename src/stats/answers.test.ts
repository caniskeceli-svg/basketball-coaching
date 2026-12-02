import { exportBackup, exportPublicPlays } from '../state/backup';
import { describe, expect, it } from 'vitest';
import { activeDays, cleanAnswers, hardest, lastTwoWeeks, MAX_ANSWERS, mergeAnswers, sessions, tally, weekly, type Answer } from './answers';
import * as store from '../state/store';
import { mergeData, toRemote } from '../sync/merge';
import { questionLabel } from './labels';

const DAY = 86_400_000;
const now = new Date(2026, 10, 30, 18, 0).getTime();
let n = 0;
const ans = (o: Partial<Answer> = {}): Answer => ({ i: `x${n++}`, t: now, s: 'quiz', k: 'off', p: 3, q: 'sit:dip-cizgi', ok: 1, g: 'g1', ...o });

describe('cevap istatistikleri', () => {
  it('bozuk kayıtları atar, tekrarları ayıklar, sınırı uygular', () => {
    const a = ans();
    expect(cleanAnswers([a, a, { i: 'bad' }, null])).toEqual([a]);
    const many = Array.from({ length: MAX_ANSWERS + 50 }, (_, i) => ans({ t: i }));
    const kept = cleanAnswers(many);
    expect(kept).toHaveLength(MAX_ANSWERS);
    expect(kept[0]!.t).toBe(50);
  });

  it('iki cihazın kayıtları birleşir', () => {
    const a = [ans({ t: 1 }), ans({ t: 3 })];
    const b = [a[0]!, ans({ t: 2 })];
    expect(mergeAnswers(a, b).map((x) => x.t)).toEqual([1, 2, 3]);
  });

  it('haftalık, son 7 gün, seri ve zorlandığı konular', () => {
    const list = [
      ans({ t: now, ok: 1 }),
      ans({ t: now - DAY, ok: 0 }),
      ans({ t: now - 2 * DAY, ok: 1 }),
      ans({ t: now - 9 * DAY, ok: 0, q: 'rol:deny' }),
      ans({ t: now - 10 * DAY, ok: 0, q: 'rol:deny' }),
      ans({ t: now - 10 * DAY, ok: 1, q: 'rol:deny' }),
    ];
    expect(tally(list)).toEqual({ n: 6, ok: 3 });
    const w = weekly(list, now, 8);
    expect(w).toHaveLength(8);
    expect(w.reduce((s, x) => s + x.tally.n, 0)).toBe(6);
    const { recent, before } = lastTwoWeeks(list, now);
    expect(recent).toEqual({ n: 3, ok: 2 });
    expect(before).toEqual({ n: 3, ok: 1 });
    expect(activeDays(list, now)).toEqual({ days: 5, streak: 3 });
    expect(hardest(list)[0]!.q).toBe('rol:deny');
    expect(sessions(list)).toHaveLength(1);
  });

  it('cevaplar kişisel yedekte ve eşitlemede kalır, paylaşım dosyasına girmez, profil silinince kalkar', () => {
    let d = store.emptyData();
    d = store.upsertProfile(d, { id: 'p1', name: 'A Test Oyuncusu', jersey: '7', position: null, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1 });
    d = store.recordAnswer(d, 'p1', { s: 'quiz', k: 'def', p: 2, q: 'rol:onBall', ok: 1 }, now);
    expect(d.answers.p1).toHaveLength(1);
    const backup = exportBackup(d);
    expect(backup).toContain('A Test Oyuncusu');
    expect(JSON.parse(backup).answers.p1).toHaveLength(1);
    const shared = exportPublicPlays(d.myPlays, (n) => 'Taktik ' + n);
    expect(shared).not.toContain('A Test Oyuncusu');
    expect(JSON.parse(shared)).not.toHaveProperty('answers');
    const other = store.recordAnswer(d, 'p1', { s: 'ders', k: 'karar', p: 1, q: 'ders:bosluk:karar1', ok: 0 }, now + 5);
    const merged = mergeData(d, toRemote(other));
    expect(merged.answers.p1).toHaveLength(2);
    expect(store.salvage(JSON.parse(JSON.stringify(merged)))!.data.answers.p1).toHaveLength(2);
    expect(store.removeProfile(merged, 'p1').answers.p1).toBeUndefined();
  });

  it('soru anahtarları okunur adlara çevrilir', () => {
    expect(questionLabel('rol:deny')).toContain('Pası kapat');
    expect(questionLabel('sit:dip-cizgi')).toContain('Dip çizgiden sür');
  });
});
