import { describe, expect, it } from 'vitest';
import tr from '../i18n/tr.json';
import en from '../i18n/en.json';
import { DRILLS, prepare, stateAt, drillDuration, type ActorId } from './drills';
import { assessmentEntries, badges, MAX_BONUS, sessionEntry, sessions, SKILL_IDS, training, weekCount, DAILY_CAP, GROUP_IDS, SKILL_GROUPS } from './model';

const DAY = 86_400_000;
const T0 = new Date(2026, 10, 2, 17, 0).getTime(); // Pazartesi
const many = (id: (typeof SKILL_IDS)[number], days: number[], perDay = 1) =>
  Object.assign({}, ...days.flatMap((d) => Array.from({ length: perDay }, (_, k) => sessionEntry(id, T0 + d * DAY + k * 60_000))));

describe('antrenman bonusu', () => {
  it('her 3 çalışma ⚡+1, en fazla +3; gerçek puan değişmez', () => {
    const p = { ...assessmentEntries({ layup: 50 }, 1, T0 - DAY), ...many('layup', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) };
    const tr0 = training(p, 'layup', T0 + 10 * DAY);
    expect(tr0).toMatchObject({ count: 11, bonus: MAX_BONUS, maxed: true });
    expect(training(many('layup', [0, 1]), 'layup', T0)).toMatchObject({ count: 2, bonus: 0, toward: 2 });
    expect(training(many('layup', [0, 1, 2, 3]), 'layup', T0)).toMatchObject({ bonus: 1, toward: 1 });
  });

  it('yeni değerlendirme bonusu sıfırlar', () => {
    const p = { ...many('passing', [0, 1, 2, 3, 4, 5]), ...assessmentEntries({ passing: 60 }, 1, T0 + 3 * DAY + 3_600_000) };
    expect(training(p, 'passing', T0 + 6 * DAY)).toMatchObject({ count: 2, bonus: 0 });
  });

  it('aynı beceride günde en fazla iki çalışma sayılır', () => {
    const p = many('jump', [0], 5);
    expect(sessions(p)).toHaveLength(DAILY_CAP);
    expect(training(p, 'jump', T0)).toMatchObject({ count: 2, today: 2 });
    expect(sessions({ ...p, ...many('speed', [0], 2) })).toHaveLength(4);
  });

  it('haftalık sayaç pazartesi başlar', () => {
    const list = sessions({ ...many('iq', [-1, 0, 2, 4]) });
    expect(weekCount(list, T0 + 5 * DAY)).toBe(3);
  });

  it('rozetler', () => {
    expect(badges([])).toEqual(new Set());
    const streak = sessions(many('focus', [0, 1, 2]));
    expect(badges(streak)).toEqual(new Set(['first', 'bolt', 'streak3']));
    const gap = sessions(many('focus', [0, 2, 4]));
    expect(badges(gap).has('streak3')).toBe(false);
    const all = sessions(Object.assign({}, ...GROUP_IDS.map((g, i) => many(SKILL_GROUPS[g][0], [i]))));
    expect(badges(all).has('allGroups')).toBe(true);
    expect(badges(all).has('week')).toBe(true);
  });
});

const dict = (j: unknown, path: string) => path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], j);

describe('animasyonlu çalışmalar', () => {
  it('her beceri için tutarlı bir animasyon ve iki dilde metin var', () => {
    for (const id of SKILL_IDS) {
      const d = DRILLS[id];
      expect(d.id).toBe(id);
      expect(d.reps).toBeGreaterThan(0);
      for (let i = 1; i < d.frames.length; i++) expect(d.frames[i]!.t, `${id} kare ${i}`).toBeGreaterThan(d.frames[i - 1]!.t);
      const used = new Set(d.frames.flatMap((f) => (f.step === undefined ? [] : [f.step])));
      expect([...used].sort(), id).toEqual(Array.from({ length: d.steps }, (_, i) => i));
      for (const j of [tr, en]) {
        expect(typeof dict(j, `skills.anim.${id}.title`), id).toBe('string');
        for (let s = 0; s < d.steps; s++) expect(typeof dict(j, `skills.anim.${id}.s${s}`), `${id}.s${s}`).toBe('string');
      }
      for (const f of d.frames) {
        for (const a of Object.keys(f.at ?? {})) expect(d.actors, `${id} oyuncu ${a}`).toContain(a as ActorId);
        if (typeof f.ball === 'string' && f.ball.length === 1) expect(d.actors).toContain(f.ball as ActorId);
        if (f.say && f.say !== 'echo') expect(typeof dict(tr, `skills.anim.say.${f.say}`)).toBe('string');
      }
    }
  });

  it('sahne her an sayısal ve saha içinde', () => {
    for (const id of SKILL_IDS) {
      const d = DRILLS[id];
      const prep = prepare(d);
      const total = drillDuration(d);
      for (let t = 0; t <= total * 1.5; t += 0.05) {
        const s = stateAt(d, prep, t);
        for (const a of s.actors) {
          expect(Number.isFinite(a.x) && Number.isFinite(a.y), `${id}@${t}`).toBe(true);
          expect(a.x).toBeGreaterThanOrEqual(-1);
          expect(a.x).toBeLessThanOrEqual(16);
          expect(a.y).toBeGreaterThanOrEqual(-1);
          expect(a.y).toBeLessThanOrEqual(14.5);
        }
        if (s.ball) expect(Number.isFinite(s.ball.x + s.ball.y + s.ball.h), `${id}@${t}`).toBe(true);
        expect(s.step).toBeLessThan(d.steps);
      }
    }
  });
});
