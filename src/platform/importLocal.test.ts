import { describe, expect, it } from 'vitest';
import { emptyData, type AppData } from '../state/store';
import { applyImport, buildImport, importEvents, importSummary } from './importLocal';

const local = (): AppData => ({
  ...emptyData(),
  profiles: [{ id: 'p-1', name: 'Deneme', jersey: '7', position: 3, teamColor: 'blue', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1 }],
  activeId: 'p-1',
  progress: { 'p-1': {
    'r-mini-kurallar': 1762000000000, 'ak:stars:r-mini-kurallar': 3, 'ak:seen:r-mini-kurallar': 1761999000000,
    'sk:s:1762000000000:layup': 1, 'sk:v:1762000000000:layup': 70, 'sk:r:1762000000000': 1, xp: 120,
  } },
  games: { 'p-1': { smac: { best: 42, played: 3, last: 1762000500000 } } },
  answers: { 'p-1': [{ i: 'a1', t: 1762000100000, s: 'quiz', k: 'off', p: 3, q: 'sit:1', ok: 1 }] },
});
const managed = (): AppData => ({
  ...emptyData(),
  profiles: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Oyuncu', jersey: '', position: null, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 2 }],
  activeId: '11111111-1111-4111-8111-111111111111',
});
const PID = '11111111-1111-4111-8111-111111111111';

describe('yerel profil aktarımı', () => {
  it('yetenek puanları hariç ilerlemeyi, oyunları, cevapları ve tercihleri taşır', () => {
    const imp = buildImport(local(), 'p-1')!;
    expect(Object.keys(imp.progress)).not.toContain('sk:v:1762000000000:layup');
    expect(Object.keys(imp.progress)).not.toContain('sk:r:1762000000000');
    expect(importSummary(imp)).toEqual({ lessons: 1, games: 3, answers: 1 });
    const d = applyImport(managed(), PID, imp);
    expect(d.progress[PID]).toMatchObject({ 'r-mini-kurallar': 1762000000000, xp: 120, 'sk:s:1762000000000:layup': 1 });
    expect(d.games[PID]?.smac).toEqual({ best: 42, played: 3, last: 1762000500000 });
    expect(d.answers[PID]).toHaveLength(1);
    expect(d.profiles[0]).toMatchObject({ id: PID, name: 'Oyuncu', jersey: '7', position: 3, teamColor: 'blue' });
    // Tekrar uygulamak değiştirmez.
    expect(applyImport(d, PID, imp).progress[PID]).toEqual(d.progress[PID]);
  });

  it('sunucu kurallarına uyan sabit kimlikli olaylar üretir', () => {
    const now = 1765000000000;
    const events = importEvents(buildImport(local(), 'p-1')!, now);
    const again = importEvents(buildImport(local(), 'p-1')!, now);
    expect(events.map((e) => e.id)).toEqual(again.map((e) => e.id));
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
    for (const e of events) {
      expect(e.id).toMatch(/^[A-Za-z0-9-]{1,40}$/);
      expect(e.ref).toMatch(/^[A-Za-z0-9][A-Za-z0-9:_.+-]{0,119}$/);
      expect(e.at).toBeGreaterThanOrEqual(946684800000);
      expect(e.at).toBeLessThanOrEqual(now);
    }
    expect(events.find((e) => e.kind === 'lesson_done')).toMatchObject({ ref: 'r-mini-kurallar', at: 1762000000000 });
    expect(events.find((e) => e.kind === 'lesson_open')).toMatchObject({ ref: 'r-mini-kurallar' });
    expect(events.filter((e) => e.kind === 'game')).toHaveLength(3);
    expect(events.filter((e) => e.kind === 'game').map((e) => e.value)).toEqual([42, 0, 0]);
    expect(events.find((e) => e.kind === 'answer')).toMatchObject({ id: 'a1', ref: 'sit:1', value: 1 });
    expect(events.some((e) => e.ref.startsWith('sk:v:') || e.ref.startsWith('sk:r:'))).toBe(false);
    expect(events.some((e) => e.ref === 'sk:s:1762000000000:layup')).toBe(true);
  });
});
