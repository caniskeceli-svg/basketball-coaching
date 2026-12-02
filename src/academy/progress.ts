import type { Answer } from '../stats/answers';
import { activeDays, dayStart, weekStart } from '../stats/answers';
import { ACADEMIES, UNITS } from './academies';
import { foundationsOf } from './skills';
import { findLesson, LESSONS } from './index';
import type { AcademyId, LessonInfo, SkillTag } from './types';

/**
 * Gelişim motoru (akademi, ileride MyCareer / Game Center / Coach Center ortak kullanır).
 * Yeni bir depolama alanı açılmaz: her şey mevcut iki yapıdan türetilir ya da onlara yazılır.
 *  - progress[profil]: sayı haritası, eşitlemede BÜYÜK değer kalır. Ders tamamlama (dersId → zaman),
 *    'ak:stars:<id>' (en iyi yıldız), 'ak:seen:<id>' (son açılış), 'ak:fav+:<id>' / 'ak:fav-:<id>'
 *    (favori ekleme / çıkarma zamanı), 'ak:goal:<xp>' (günlük hedefin seçildiği zaman).
 *  - answers[profil]: her soru cevabı. Akademi soruları q = 'ak:<ders>:<blok>' (+ ':h' ipucu,
 *    ':r' yanlıştan sonra doğru), IQ merkezi q = 'iq:<ders>:<blok>'. ok = ilk denemede doğru.
 * Puanlar uygulama içi eğitim performansıdır; gerçek sportif yetenek ya da zekâ ölçümü değildir.
 */
export type ProgressMap = Record<string, number>;

export const qKey = (src: 'ak' | 'iq', lessonId: string, block: number, flag?: 'h' | 'r') => `${src}:${lessonId}:${block}${flag ? ':' + flag : ''}`;
export function parseQ(q: string): { src: 'ak' | 'iq'; lesson: string; block: number; flag?: 'h' | 'r' } | null {
  const m = /^(ak|iq):([a-z0-9-]+):(\d+)(?::([hr]))?$/.exec(q);
  return m ? { src: m[1] as 'ak' | 'iq', lesson: m[2]!, block: Number(m[3]), flag: m[4] as 'h' | 'r' | undefined } : null;
}

export const isDone = (p: ProgressMap, id: string) => (p[id] ?? 0) > 0;
export const starsOf = (p: ProgressMap, id: string) => p['ak:stars:' + id] ?? 0;
export const isFav = (p: ProgressMap, id: string) => (p['ak:fav+:' + id] ?? 0) > (p['ak:fav-:' + id] ?? 0);
export const favKey = (id: string, on: boolean) => `ak:fav${on ? '+' : '-'}:${id}`;

/** Ders sonu yıldızı: ilk denemede doğru oranına göre (oyun içi). */
export const starsFor = (firstTry: number, total: number) => (total === 0 ? 3 : firstTry / total >= 0.9 ? 3 : firstTry / total >= 0.6 ? 2 : 1);

// ——— XP ve seviye ———————————————————————————————————————————

export const academyAnswers = (list: Answer[]) => list.filter((a) => parseQ(a.q));

export function xpOf(p: ProgressMap, answers: Answer[]): number {
  let xp = 0;
  for (const l of LESSONS) if (isDone(p, l.id)) xp += l.xp + 5 * Math.max(0, starsOf(p, l.id) - 1);
  for (const a of academyAnswers(answers)) if (a.ok && !a.q.endsWith(':r')) xp += 2;
  return xp;
}

/** Seviye n için gereken toplam XP: 60·n·(n−1)/2 → 0, 60, 180, 360… */
export const levelFloor = (n: number) => 30 * n * (n - 1);
export function levelOf(xp: number): { level: number; into: number; need: number } {
  let n = 1;
  while (levelFloor(n + 1) <= xp) n++;
  return { level: n, into: xp - levelFloor(n), need: levelFloor(n + 1) - levelFloor(n) };
}

// ——— Tamamlama ——————————————————————————————————————————————

export function academyProgress(p: ProgressMap, academy: AcademyId) {
  const list = LESSONS.filter((l) => l.academy === academy);
  const done = list.filter((l) => isDone(p, l.id)).length;
  return { done, total: list.length, pct: list.length ? Math.round((100 * done) / list.length) : 0, certificate: list.length > 0 && done === list.length };
}
export function unitProgress(p: ProgressMap, unitId: string) {
  const list = LESSONS.filter((l) => l.unit === unitId);
  const done = list.filter((l) => isDone(p, l.id)).length;
  return { done, total: list.length, complete: list.length > 0 && done === list.length };
}

// ——— Beceri durumu (uyarlamalı) —————————————————————————————————

export type Mastery = { tag: SkillTag; n: number; ok: number; rate: number; status: 'unknown' | 'weak' | 'ok' | 'strong' };
/** En az bu kadar ilk deneme cevabı olmadan bir beceri hakkında hüküm verilmez. */
export const MIN_EVIDENCE = 4;

function firstAttempts(answers: Answer[]) {
  return answers.flatMap((answer) => {
    const question = parseQ(answer.q);
    return question && !question.flag ? [{ answer, question, key: `${question.lesson}:${question.block}` }] : [];
  }).sort((a, b) => a.answer.t - b.answer.t || a.answer.i.localeCompare(b.answer.i));
}

export function mastery(answers: Answer[], recent = 60): Mastery[] {
  const attempts = firstAttempts(answers);
  const detailed = new Set(attempts.filter(({ answer }) => answer.e?.length).map(({ key }) => key));
  const perTag = new Map<SkillTag, Map<string, 0 | 1>>();
  for (const { answer, question, key } of attempts) {
    const lesson = findLesson(question.lesson);
    if (!lesson) continue;
    const block = lesson.blocks[question.block];
    const scenario = block?.t === 'scenario' ? block.id : undefined;
    const layout = block?.t === 'place' && 'play' in block.from ? `yer:${block.from.play}:${block.from.step}`
      : block?.t === 'place' && 'situation' in block.from ? `yer:${block.from.situation}` : key;
    const marks = answer.e?.length ? answer.e.map((m) => ({
      key: m.kind === 'scenario' && scenario ? `senaryo:${scenario}:${m.key}` : `${key}:${m.kind}:${m.key}`,
      ok: m.ok,
    })) : detailed.has(key) ? [] : [{ key: scenario ? `senaryo:${scenario}:h1` : layout, ok: answer.ok }];
    for (const tag of lesson.tags) {
      const recentByItem = perTag.get(tag) ?? new Map<string, 0 | 1>();
      for (const mark of marks) {
        recentByItem.delete(mark.key);
        recentByItem.set(mark.key, mark.ok);
      }
      perTag.set(tag, recentByItem);
    }
  }
  return [...perTag.entries()].map(([tag, evidence]) => {
    const items = [...evidence.values()].slice(-recent);
    const n = items.length;
    const ok = items.filter(Boolean).length;
    const rate = n ? ok / n : 0;
    const status: Mastery['status'] = n < MIN_EVIDENCE ? 'unknown' : rate >= 0.8 ? 'strong' : rate < 0.55 && n - ok >= 2 ? 'weak' : 'ok';
    return { tag, n, ok, rate, status };
  });
}

// ——— Hata kütüphanesi ve aralıklı tekrar —————————————————————————

export type Mistake = { lesson: string; block: number; at: number; times: number };

/** İlk denemede yanlış yapılan ve sonra (başka bir oturumda) ilk denemede doğru yapılmamış sorular. */
export function mistakes(answers: Answer[]): Mistake[] {
  const m = new Map<string, Mistake & { fixed: boolean; session?: string }>();
  for (const a of academyAnswers(answers).sort((x, y) => x.t - y.t)) {
    const q = parseQ(a.q)!;
    if (q.flag === 'r' || (q.flag === 'h' && a.ok)) continue;
    const k = `${q.lesson}:${q.block}`;
    const cur = m.get(k);
    if (!a.ok) m.set(k, { lesson: q.lesson, block: q.block, at: a.t, times: (cur?.times ?? 0) + 1, fixed: false, session: a.g });
    else if (cur && !cur.fixed && a.t > cur.at && (!cur.session || cur.session !== a.g)) cur.fixed = true;
  }
  return [...m.values()].filter((x) => !x.fixed && findLesson(x.lesson)).map(({ fixed: _f, session: _s, ...x }) => x).sort((a, b) => b.at - a.at);
}

const DAY = 86400000;
/** Leitner kutuları: tekrar aralıkları (gün). */
export const INTERVALS = [1, 3, 7, 16, 35];

/** Bir dersin tekrar zamanı: tamamlanmış derslerde, son oturumların başarısına göre. */
export function reviewDue(p: ProgressMap, answers: Answer[], now: number): { lesson: LessonInfo; due: number; box: number }[] {
  const sessions = new Map<string, { t: number; n: number; ok: number }[]>();
  const bySession = new Map<string, { lesson: string; t: number; items: Map<string, 0 | 1> }>();
  for (const { answer, question, key } of firstAttempts(answers)) {
    if (question.src !== 'ak') continue;
    const group = (answer.g ?? answer.i) + '|' + question.lesson;
    const session = bySession.get(group) ?? { lesson: question.lesson, t: answer.t, items: new Map() };
    if (!session.items.has(key)) {
      session.items.set(key, answer.ok);
      session.t = answer.t;
    }
    bySession.set(group, session);
  }
  for (const s of bySession.values()) sessions.set(s.lesson, [...(sessions.get(s.lesson) ?? []), { t: s.t, n: s.items.size, ok: [...s.items.values()].filter(Boolean).length }]);
  const out: { lesson: LessonInfo; due: number; box: number }[] = [];
  for (const l of LESSONS) {
    if (!isDone(p, l.id)) continue;
    const list = (sessions.get(l.id) ?? []).sort((a, b) => a.t - b.t);
    let box = 0;
    let due = p[l.id]! + DAY;
    list.forEach((s, i) => {
      if (i > 0 && s.t < due) return;
      box = s.ok / s.n >= 0.8 ? Math.min(INTERVALS.length - 1, box + 1) : 0;
      due = s.t + INTERVALS[box]! * DAY;
    });
    out.push({ lesson: l, due, box });
  }
  return out.filter((x) => x.due <= now).sort((a, b) => a.due - b.due);
}

/** Önerilen sonraki ders: sırada ilk tamamlanmamış (yol takibi). */
export function nextInPath(p: ProgressMap, academy: AcademyId): LessonInfo | undefined {
  return LESSONS.find((l) => l.academy === academy && !isDone(p, l.id));
}

/**
 * Kişisel öneriler: zayıf kavramlara ait dersler; ayrıca o kavramın TEMELLERİ zayıf ya da
 * ölçülmemişse önce temel dersler (hangi akademiden olursa olsun, kolaydan zora).
 */
export function recommendations(p: ProgressMap, answers: Answer[], limit = 4): { lesson: LessonInfo; why: SkillTag; base?: SkillTag }[] {
  const ms = mastery(answers);
  const status = (t: SkillTag) => ms.find((m) => m.tag === t)?.status ?? 'unknown';
  const weak = ms.filter((m) => m.status === 'weak').sort((a, b) => a.rate - b.rate);
  const out: { lesson: LessonInfo; why: SkillTag; base?: SkillTag }[] = [];
  const order = (a: LessonInfo, b: LessonInfo) => Number(isDone(p, a.id)) - Number(isDone(p, b.id)) || a.diff - b.diff || (ACAD_ORDER[a.academy] ?? 0) - (ACAD_ORDER[b.academy] ?? 0) || a.order - b.order;
  for (const w of weak) {
    // Önce zayıf ya da hiç ölçülmemiş temel kavram (en yakın olan).
    const base = foundationsOf(w.tag).find((f) => status(f) === 'weak' || status(f) === 'unknown');
    if (base) {
      const l = LESSONS.filter((x) => x.tags.includes(base) && !out.some((o) => o.lesson.id === x.id)).sort(order)[0];
      if (l) out.push({ lesson: l, why: w.tag, base });
    }
    const cands = LESSONS.filter((l) => l.tags.includes(w.tag) && !out.some((o) => o.lesson.id === l.id)).sort(order);
    for (const l of cands.slice(0, 2)) out.push({ lesson: l, why: w.tag });
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}

const ACAD_ORDER: Record<string, number> = { rookie: 0, rising: 1, allstar: 2, pro: 3, elite: 4 };

/** Son açılan dersler. */
export function recentLessons(p: ProgressMap, limit = 6): LessonInfo[] {
  return Object.entries(p)
    .filter(([k]) => k.startsWith('ak:seen:'))
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => findLesson(k.slice(8)))
    .filter((l): l is LessonInfo => !!l)
    .slice(0, limit);
}

// ——— Rozetler, görevler, hedef ——————————————————————————————————

export type Badge = { id: string; icon: string; earned: boolean };
export function badges(p: ProgressMap, answers: Answer[], now: number): Badge[] {
  const done = LESSONS.filter((l) => isDone(p, l.id)).length;
  const ac = academyAnswers(answers);
  const streak = activeDays(answers, now).streak;
  const scen = ac.filter((a) => a.k === 'karar' && a.ok && findLesson(parseQ(a.q)!.lesson)?.blocks[parseQ(a.q)!.block]?.t === 'scenario').length;
  const m = mastery(answers);
  const strong = (t: SkillTag) => m.some((x) => x.tag === t && x.status === 'strong');
  const fixed = ac.filter((a) => a.q.endsWith(':r')).length;
  const list: Badge[] = [
    { id: 'ilk-ders', icon: '🏀', earned: done >= 1 },
    { id: 'on-ders', icon: '🔟', earned: done >= 10 },
    { id: 'elli-ders', icon: '⭐', earned: done >= 50 },
    { id: 'seri-3', icon: '🔥', earned: streak >= 3 },
    { id: 'seri-7', icon: '🌟', earned: streak >= 7 },
    { id: 'senaryo-5', icon: '🎮', earned: scen >= 5 },
    { id: 'iq-50', icon: '🧠', earned: ac.filter((a) => a.q.startsWith('iq:')).length >= 50 },
    { id: 'hata-avcisi', icon: '🔁', earned: fixed >= 10 },
    { id: 'pas-ustasi', icon: '🤝', earned: strong('passTarget') },
    { id: 'savunma-ustasi', icon: '🛡️', earned: strong('manDefense') },
    { id: 'bosluk-ustasi', icon: '🌌', earned: strong('spacing') },
  ];
  for (const u of UNITS) list.push({ id: 'unite:' + u.id, icon: u.icon, earned: unitProgress(p, u.id).complete });
  for (const a of ACADEMIES) list.push({ id: 'akademi:' + a.id, icon: '🎓', earned: academyProgress(p, a.id).certificate });
  return list;
}

export type Quest = { id: string; target: number; have: number; done: boolean; weekly: boolean };

export function quests(p: ProgressMap, answers: Answer[], now: number): Quest[] {
  const d0 = dayStart(now);
  const w0 = weekStart(now);
  const lessonsSince = (t0: number) => LESSONS.filter((l) => (p[l.id] ?? 0) >= t0).length;
  const ac = academyAnswers(answers);
  const since = (t0: number) => ac.filter((a) => a.t >= t0);
  const iq = (t0: number) => since(t0).filter((a) => a.q.startsWith('iq:')).length;
  const fixed = (t0: number) => since(t0).filter((a) => a.q.endsWith(':r') || (a.ok && a.q.startsWith('iq:') && a.g?.startsWith('rev'))).length;
  const days = new Set(since(w0).map((a) => dayStart(a.t))).size;
  const goal = dailyGoal(p);
  const xpToday = lessonsSince(d0) * 25 + since(d0).filter((a) => a.ok).length * 2;
  // Günlük üç görev: tarihe göre dönen havuzdan (her gün aynı cihazda aynı görevler).
  const pool: Omit<Quest, 'done' | 'weekly'>[] = [
    { id: 'ders1', target: 1, have: lessonsSince(d0) },
    { id: 'iq5', target: 5, have: iq(d0) },
    { id: 'tekrar1', target: 1, have: fixed(d0) },
    { id: 'ders2', target: 2, have: lessonsSince(d0) },
    { id: 'iq10', target: 10, have: iq(d0) },
  ];
  const k = Math.floor(d0 / DAY);
  const daily = [{ id: 'hedef', target: goal, have: xpToday }, pool[k % pool.length]!, pool[(k + 2) % pool.length]!];
  const weekly = [
    { id: 'hafta-ders5', target: 5, have: lessonsSince(w0) },
    { id: 'hafta-iq30', target: 30, have: iq(w0) },
    { id: 'hafta-gun4', target: 4, have: days },
  ];
  return [...daily.map((q) => ({ ...q, weekly: false })), ...weekly.map((q) => ({ ...q, weekly: true }))].map((q) => ({ ...q, have: Math.min(q.have, q.target), done: q.have >= q.target }));
}

export const GOALS = [20, 40, 60, 100];
/** Günlük XP hedefi: en son seçilen. */
export function dailyGoal(p: ProgressMap): number {
  let best = 40;
  let at = 0;
  for (const g of GOALS) {
    const t = p['ak:goal:' + g] ?? 0;
    if (t > at) {
      at = t;
      best = g;
    }
  }
  return best;
}

/** Uygulama içi Basketbol IQ puanı (0–100): son 80 farklı sorunun yardımsız ilk denemesi. */
export function iqScore(answers: Answer[]): number | null {
  const distinct = new Map<string, Answer>();
  for (const { answer, key } of firstAttempts(answers)) {
    distinct.delete(key);
    distinct.set(key, answer);
  }
  const list = [...distinct.values()].slice(-80);
  if (list.length < 10) return null;
  let w = 0;
  let s = 0;
  list.forEach((a, i) => {
    const ww = 0.5 + i / list.length; // yeni cevaplar biraz daha ağır
    const diff = findLesson(parseQ(a.q)!.lesson)?.diff ?? 1;
    w += ww * diff;
    s += ww * diff * a.ok;
  });
  return Math.round((100 * s) / w);
}

// ——— Koç ataması için içerik referansları (bu fazda hesap sistemi yok) ——————————

export type ContentRef = `lesson:${string}` | `scenario:${string}` | `play:${string}` | `iq:${string}`;
export type Assignment = { id: string; ref: ContentRef; due?: number; note?: string };
export function parseRef(ref: string): { kind: 'lesson' | 'scenario' | 'play' | 'iq'; id: string } | null {
  const m = /^(lesson|scenario|play|iq):([a-z0-9-]+)$/.exec(ref);
  return m ? { kind: m[1] as 'lesson', id: m[2]! } : null;
}
