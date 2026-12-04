import { ACADEMIES, UNITS } from './academies';
import { LEGACY_LESSONS } from './content/rookie/legacy';
import u1 from './content/rookie/u1';
import u2 from './content/rookie/u2';
import u3 from './content/rookie/u3';
import u4 from './content/rookie/u4';
import u5 from './content/rookie/u5';
import u6 from './content/rookie/u6';
import u7 from './content/rookie/u7';
import u8 from './content/rookie/u8';
import u9 from './content/rookie/u9';
import u10 from './content/rookie/u10';
import u11 from './content/rookie/u11';
import { rs1, rs2, rs3 } from './content/rising/a';
import { rs4, rs5, rs6, rs7 } from './content/rising/b';
import { rs8, rs9, rs10, rs11 } from './content/rising/c';
import { as1, as2, as3, as4 } from './content/allstar/a';
import { as5, as6, as7, as8 } from './content/allstar/b';
import { as9, as10, as11, as12 } from './content/allstar/c';
import { foundationLessons, foundationPractice, setLessons } from './content/allstar/foundations';
import { proFoundation } from './content/pro/foundation';
import { proOffense } from './content/pro/offense';
import { proDefense } from './content/pro/defense';
import { proGame } from './content/pro/game';
import { proTeam } from './content/pro/team';
import { eliteFoundation } from './content/elite/foundation';
import { eliteOffense } from './content/elite/offense';
import { eliteDefense } from './content/elite/defense';
import { eliteGame } from './content/elite/game';
import { eliteAnalysis } from './content/elite/analysis';
import { PRACTICE } from './content/practice';
import type { AcademyId, Lesson, LessonInfo } from './types';

/** XP: zorluk ve süreye göre (oyun içi puan; gerçek beceri ölçüsü değildir). */
export const lessonXp = (l: Lesson) => 10 * l.diff + 2 * Math.min(l.min, 6);

/** Eski dersleri ünitelerine, belirtilen dersten sonra yerleştirir. */
function assemble(): LessonInfo[] {
  const byUnit = new Map<string, Lesson[]>();
  const levels = [
    u1, u2, u3, u4, u5, u6, u7, u8, u9, u10, u11,
    rs1, rs2, rs3, rs4, rs5, rs6, rs7, rs8, rs9, rs10, rs11,
    as1, as2, as3, as4, as5, as6, as7, as8, as9, as10, as11, as12, foundationLessons, setLessons,
    proFoundation, proOffense, proDefense, proGame, proTeam,
    eliteFoundation, eliteOffense, eliteDefense, eliteGame, eliteAnalysis,
  ];
  for (const l of levels.flat()) {
    if (!byUnit.has(l.unit)) byUnit.set(l.unit, []);
    byUnit.get(l.unit)!.push(l);
  }
  // Önce "after"ı olmayanlar ünite başına; sonra zincir halinde eklenenler sırayla yerleşir.
  for (const { after, ...l } of LEGACY_LESSONS) {
    const list = byUnit.get(l.unit) ?? [];
    const i = after ? list.findIndex((x) => x.id === after) : -1;
    list.splice(i + 1, 0, l);
    byUnit.set(l.unit, list);
  }
  const out: LessonInfo[] = [];
  const perAcademy = new Map<string, number>();
  for (const u of UNITS)
    for (const l of byUnit.get(u.id) ?? []) {
      const n = (perAcademy.get(l.academy) ?? 0) + 1;
      perAcademy.set(l.academy, n);
      const practice = [...(PRACTICE[l.id] ?? []), ...(foundationPractice[l.id] ?? [])];
      const version = foundationPractice[l.id] ? 3 : 2;
      out.push({ ...l, ...(practice.length ? { blocks: [...l.blocks, ...practice], v: Math.max(l.v, version) } : {}), order: n, xp: lessonXp(l) });
    }
  return out;
}

export const LESSONS: LessonInfo[] = assemble();
const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
export const findLesson = (id: string) => BY_ID.get(id);
export const lessonsOf = (academy: AcademyId) => LESSONS.filter((l) => l.academy === academy);
export const unitsOf = (academy: AcademyId) => UNITS.filter((u) => u.academy === academy);
export const lessonsOfUnit = (unitId: string) => LESSONS.filter((l) => l.unit === unitId);
export const nextLessonOf = (id: string) => {
  const l = BY_ID.get(id);
  if (!l) return undefined;
  return LESSONS.find((x) => x.academy === l.academy && x.order === l.order + 1);
};
export { ACADEMIES, UNITS };
