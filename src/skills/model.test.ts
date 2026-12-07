import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { emptyData, setProgressMax, type AppData } from '../state/store';
import { mergeData } from '../sync/merge';
import { findEntry } from '../gamecenter/catalog';
import { CATEGORY_IDS } from '../academy/types';
import {
  assessmentEntries, assessments, delta, deleteEntry, focusSkills, goalEntry, goals, groupScore, levelOf, overall, PLAN, SKILL_IDS,
} from './model';

const PID = 'p1';
const PROFILE: AppData['profiles'][number] = { id: PID, name: 'Deneme Oyuncu', jersey: '7', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1 };
const base = (): AppData => ({ ...emptyData(), profiles: [PROFILE], activeId: PID });
const write = (d: AppData, entries: Record<string, number>) => Object.entries(entries).reduce((acc, [k, v]) => setProgressMax(acc, PID, k, v), d);
const T1 = 1_760_000_000_000;
const T2 = 1_765_000_000_000;

describe('Yetenek kartı modeli', () => {
  it('değerlendirmeleri okur, sıralar ve puanı 1–99 aralığında tutar', () => {
    const p = { ...assessmentEntries({ layup: 60, passing: 120 as number }, 1, T2), ...assessmentEntries({ layup: 50 }, 2, T1), 'sk:v:123:layup': 5, 'sk:v:1760000000000:bilinmeyen': 3 };
    const list = assessments(p);
    expect(list.map((a) => a.at)).toEqual([T1, T2]);
    expect(list[0]).toMatchObject({ rater: 2, values: { layup: 50 } });
    expect(list[1]!.values).toEqual({ layup: 60, passing: 99 });
    expect(delta(list, 'layup')).toBe(10);
    expect(delta(list, 'passing')).toBeNull();
  });

  it('silinen değerlendirme görünmez', () => {
    const p = { ...assessmentEntries({ layup: 50 }, 1, T1), ...assessmentEntries({ layup: 70 }, 1, T2), ...deleteEntry(T2) };
    expect(assessments(p).map((a) => a.at)).toEqual([T1]);
  });

  it('genel ve grup puanı yalnız verilen özelliklerin ortalamasıdır', () => {
    const [a] = assessments(assessmentEntries({ layup: 40, midRange: 60, speed: 80 }, 1, T1));
    expect(groupScore(a, 'shooting')).toBe(50);
    expect(groupScore(a, 'mental')).toBeNull();
    expect(overall(a)).toBe(60);
    expect(levelOf(1)).toBe('start');
    expect(levelOf(55)).toBe('good');
    expect(levelOf(99)).toBe('elite');
  });

  it('odak: seçilen hedefler önce; yoksa farklı gruplardan en düşükler', () => {
    const values = Object.fromEntries(SKILL_IDS.map((id) => [id, 70]));
    const [a] = assessments(assessmentEntries({ ...values, layup: 30, midRange: 31, passing: 35, iq: 40 }, 1, T1));
    expect(focusSkills({}, a)).toEqual(['layup', 'passing', 'iq']);
    let p: Record<string, number> = {};
    p = { ...p, ...goalEntry(p, 'jump', true, T1) };
    expect(goals(p)).toEqual(['jump']);
    expect(focusSkills(p, a)).toEqual(['jump']);
    p = { ...p, ...goalEntry(p, 'jump', false, T1) }; // aynı milisaniyede bile kaldırma kazanır
    expect(goals(p)).toEqual([]);
    p = { ...p, ...goalEntry(p, 'jump', true, T1) };
    expect(goals(p)).toEqual(['jump']);
  });

  it('iki cihazın değerlendirmeleri eşitlemede birleşir ve silme korunur', () => {
    const a = write(base(), assessmentEntries({ layup: 50 }, 1, T1));
    const b = write(write(base(), assessmentEntries({ layup: 65 }, 2, T2)), goalEntry(undefined, 'freeThrow', true, T2));
    const m = mergeData(a, b);
    const list = assessments(m.progress[PID]);
    expect(list.map((x) => x.values.layup)).toEqual([50, 65]);
    expect(goals(m.progress[PID])).toEqual(['freeThrow']);
    const deleted = mergeData(write(m, deleteEntry(T1)), m);
    expect(assessments(deleted.progress[PID]).map((x) => x.at)).toEqual([T2]);
  });

  it('plan bağlantıları gerçek oyunlara ve akademi kategorilerine gider', () => {
    for (const id of SKILL_IDS) {
      for (const g of PLAN[id].games) expect(findEntry(g), `${id} → ${g}`).toBeTruthy();
      expect(CATEGORY_IDS as readonly string[]).toContain(PLAN[id].category);
    }
  });

  it('sunucudaki beceri listesi uygulamayla aynı', () => {
    const dir = join(__dirname, '../../supabase/migrations');
    const file = readdirSync(dir).sort().filter((f) => /platform_private\.skill_ids\(\)\r?\nreturns/.test(readFileSync(join(dir, f), 'utf8'))).at(-1)!;
    const sql = readFileSync(join(dir, file), 'utf8');
    const list = /select array\[([^\]]+)\]/.exec(sql)![1]!.match(/'([A-Za-z]+)'/g)!.map((x) => x.slice(1, -1));
    expect(list).toEqual(SKILL_IDS);
  });

  it('değerlendiren rolü 1 veli, 2 okul, 3 yönetici', () => {
    expect(assessments({ ...assessmentEntries({ layup: 50 }, 3, T1) })[0]!.rater).toBe(3);
    expect(assessments({ 'sk:r:1760000000000': 9, 'sk:v:1760000000000:layup': 40 })[0]!.rater).toBe(1);
  });
});
