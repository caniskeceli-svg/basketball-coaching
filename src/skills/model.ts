/**
 * Yetenek kartı: veli veya koçun gerçek sahada gözleyip verdiği puanlar (1–99, yaşa göre).
 * Oyun skorları bu puanları DEĞİŞTİRMEZ; uygulama içi geri bildirim ile gerçek değerlendirme ayrıdır.
 *
 * Kayıt profilin `progress` haritasında sayısal anahtarlardadır (eşitleme anahtar bazında büyük
 * değeri alır, sunucu şeması değişmez):
 *   sk:v:<zaman>:<özellik> = puan   (her kayıt yeni bir değerlendirme; düzeltme = yeni değerlendirme)
 *   sk:r:<zaman>           = değerlendiren (1 veli, 2 okul/koç, 3 yönetici)
 * Değerlendirme anahtarlarını yalnız Yönetim panelindeki yetkili hesaplar sunucuda yazar
 * (`platform_skill_save`); oyuncu cihazı bunları geçmiş eşitlemesiyle alır.
 *   sk:x:<zaman>           = 1 → değerlendirme silindi
 *   sk:g:<özellik> / sk:ug:<özellik> = odak hedefi seçme / kaldırma zamanı (son işlem kazanır)
 */

export const SKILL_GROUPS = {
  // `layup` eski birleşik "Turnike ve yakın şut" kimliğidir; kayıtlar korunsun diye "Sağ turnike" olarak sürer.
  shooting: ['layup', 'layupLeft', 'closeShot', 'midRange', 'longShot', 'freeThrow'],
  ball: ['dribbleStrong', 'dribbleWeak', 'drive', 'passing'],
  defense: ['onBallD', 'rebound', 'stealBlock'],
  physical: ['speed', 'agility', 'endurance', 'jump', 'balance'],
  mental: ['iq', 'focus', 'teamwork', 'confidence', 'discipline'],
} as const;
export type SkillGroup = keyof typeof SKILL_GROUPS;
export type SkillId = (typeof SKILL_GROUPS)[SkillGroup][number];
export const GROUP_IDS = Object.keys(SKILL_GROUPS) as SkillGroup[];
export const SKILL_IDS = GROUP_IDS.flatMap((g) => [...SKILL_GROUPS[g]]) as SkillId[];
export const groupOf = (id: SkillId): SkillGroup => GROUP_IDS.find((g) => (SKILL_GROUPS[g] as readonly string[]).includes(id))!;

export const MIN_RATING = 1;
export const MAX_RATING = 99;
export const MAX_GOALS = 3;
/** Değerlendiren: 1 veli, 2 okul/koç, 3 platform yöneticisi (sunucu hesabından belirlenir). */
export type Rater = 1 | 2 | 3;

/** Puan aralıkları (yaşa göre okunur). */
export const LEVELS = [
  { id: 'start', min: 1 },
  { id: 'growing', min: 40 },
  { id: 'good', min: 55 },
  { id: 'strong', min: 70 },
  { id: 'elite', min: 85 },
] as const;
export type LevelId = (typeof LEVELS)[number]['id'];
export const levelOf = (v: number): LevelId => [...LEVELS].reverse().find((l) => v >= l.min)!.id;

type Progress = Record<string, number>;
export type Assessment = { at: number; rater: Rater; values: Partial<Record<SkillId, number>> };

const VALUE = /^sk:v:(\d{10,14}):([A-Za-z]+)$/;
const isSkill = (s: string): s is SkillId => (SKILL_IDS as string[]).includes(s);
const clampRating = (v: number) => Math.max(MIN_RATING, Math.min(MAX_RATING, Math.round(v)));

/** Silinmemiş değerlendirmeler, eskiden yeniye. */
export function assessments(progress: Progress | undefined): Assessment[] {
  const map = new Map<number, Assessment>();
  for (const [k, v] of Object.entries(progress ?? {})) {
    const m = VALUE.exec(k);
    if (!m || !isSkill(m[2]!) || !Number.isFinite(v)) continue;
    const at = Number(m[1]);
    if ((progress?.[`sk:x:${at}`] ?? 0) > 0) continue;
    const r = progress?.[`sk:r:${at}`];
    const a = map.get(at) ?? { at, rater: (r === 2 || r === 3 ? r : 1) as Rater, values: {} };
    a.values[m[2] as SkillId] = clampRating(v);
    map.set(at, a);
  }
  return [...map.values()].sort((a, b) => a.at - b.at);
}

/** Bir değerlendirmeyi yazmak için anahtarlar (tek seferde uygulanır). */
export function assessmentEntries(values: Partial<Record<SkillId, number>>, rater: Rater, at: number): Progress {
  const out: Progress = { [`sk:r:${at}`]: rater };
  for (const id of SKILL_IDS) {
    const v = values[id];
    if (v !== undefined && Number.isFinite(v)) out[`sk:v:${at}:${id}`] = clampRating(v);
  }
  return out;
}
export const deleteEntry = (at: number): Progress => ({ [`sk:x:${at}`]: 1 });

export const average = (vals: (number | undefined)[]): number | null => {
  const xs = vals.filter((v): v is number => v !== undefined);
  return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;
};
export const overall = (a: Assessment | undefined) => (a ? average(SKILL_IDS.map((id) => a.values[id])) : null);
export const groupScore = (a: Assessment | undefined, g: SkillGroup) => (a ? average(SKILL_GROUPS[g].map((id) => a.values[id])) : null);

/** Son ve bir önceki değerlendirmeye göre değişim (yalnız iki tarafta da puan varsa). */
export function delta(list: Assessment[], id: SkillId): number | null {
  const last = list[list.length - 1]?.values[id];
  if (last === undefined) return null;
  for (let i = list.length - 2; i >= 0; i--) {
    const prev = list[i]!.values[id];
    if (prev !== undefined) return last - prev;
  }
  return null;
}

export const isGoal = (p: Progress | undefined, id: SkillId) => (p?.[`sk:g:${id}`] ?? 0) > (p?.[`sk:ug:${id}`] ?? 0);
export const goals = (p: Progress | undefined) => SKILL_IDS.filter((id) => isGoal(p, id));
export function goalEntry(p: Progress | undefined, id: SkillId, on: boolean, now: number): Progress {
  const last = Math.max(p?.[`sk:g:${id}`] ?? 0, p?.[`sk:ug:${id}`] ?? 0);
  return { [on ? `sk:g:${id}` : `sk:ug:${id}`]: Math.max(now, last + 1) };
}

/**
 * Odak beceriler: veli/koçun seçtiği hedefler; yoksa en düşük puanlılar (mümkünse farklı gruplardan).
 */
export function focusSkills(p: Progress | undefined, last: Assessment | undefined, n = MAX_GOALS): SkillId[] {
  const chosen = goals(p).slice(0, n);
  if (chosen.length || !last) return chosen;
  const rated = SKILL_IDS.filter((id) => last.values[id] !== undefined).sort((a, b) => last.values[a]! - last.values[b]! || SKILL_IDS.indexOf(a) - SKILL_IDS.indexOf(b));
  const out: SkillId[] = [];
  for (const id of rated) if (out.length < n && !out.some((o) => groupOf(o) === groupOf(id))) out.push(id);
  for (const id of rated) if (out.length < n && !out.includes(id)) out.push(id);
  return out;
}

/** Gelişim planı bağlantıları: uygulamadaki oyunlar ve akademi kategorisi. Saha çalışmaları i18n'de. */
export const PLAN: Record<SkillId, { games: string[]; category: string; iq?: boolean }> = {
  layup: { games: ['sut-ustasi', 'smac'], category: 'skills' },
  layupLeft: { games: ['sut-ustasi', 'smac'], category: 'skills' },
  closeShot: { games: ['sut-ustasi', 'horse'], category: 'skills' },
  midRange: { games: ['horse', 'around-world'], category: 'skills' },
  longShot: { games: ['ucluk-yarismasi', 'sut-merdiveni', 'retro-hoops'], category: 'skills' },
  freeThrow: { games: ['serbest-atis'], category: 'skills' },
  dribbleStrong: { games: ['top-surme', 'slalom', 'street-battle'], category: 'skills' },
  dribbleWeak: { games: ['top-surme', 'slalom'], category: 'skills' },
  drive: { games: ['street-battle', 'top-surme'], category: 'skills' },
  passing: { games: ['pas-yolu', 'pas-sut-surus', 'baskidan-kurtul'], category: 'passing' },
  onBallD: { games: ['canli-savun', 'pas-arasi'], category: 'defense' },
  rebound: { games: ['ribaund-savasi'], category: 'defense' },
  stealBlock: { games: ['pas-arasi', 'refleks'], category: 'defense' },
  speed: { games: ['refleks'], category: 'physical' },
  agility: { games: ['slalom'], category: 'physical' },
  endurance: { games: [], category: 'physical' },
  jump: { games: ['smac'], category: 'physical' },
  balance: { games: [], category: 'physical' },
  iq: { games: ['bos-alan', 'sayisal-ustunluk', 'takimini-kurtar'], category: 'iq', iq: true },
  focus: { games: ['serbest-atis', 'seti-hatirla'], category: 'mental' },
  teamwork: { games: ['pas-sut-surus', 'sayisal-ustunluk'], category: 'mental' },
  confidence: { games: ['buzzer-beater'], category: 'mental' },
  discipline: { games: [], category: 'mental' },
};

/*
 * Antrenman: çocuk bir becerinin animasyonlu çalışmasını izleyip sahada tekrarlarını tamamlayınca
 * `sk:s:<zaman>:<özellik>` = 1 yazılır. Bu GERÇEK puanı değiştirmez; son değerlendirmeden sonraki
 * çalışmalardan ayrı bir "antrenman bonusu" (⚡) hesaplanır ve yeni değerlendirmeyle sıfırlanır.
 */
export const SESSIONS_PER_BONUS = 3;
export const MAX_BONUS = 3;
/** Aynı beceride günde en fazla bu kadar çalışma sayılır (tekrar tekrar basmayı ödüllendirmez). */
export const DAILY_CAP = 2;
export const WEEKLY_GOAL = 4;

export type Session = { at: number; id: SkillId };
const SESSION = /^sk:s:(\d{10,14}):([A-Za-z]+)$/;
export const sessionEntry = (id: SkillId, at: number): Progress => ({ [`sk:s:${at}:${id}`]: 1 });

export const dayOf = (ms: number) => {
  const d = new Date(ms);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

/** Sayılan çalışmalar (beceri başına günlük sınır uygulanmış), eskiden yeniye. */
export function sessions(progress: Progress | undefined): Session[] {
  const all: Session[] = [];
  for (const [k, v] of Object.entries(progress ?? {})) {
    const m = SESSION.exec(k);
    if (m && isSkill(m[2]!) && v > 0) all.push({ at: Number(m[1]), id: m[2] as SkillId });
  }
  all.sort((a, b) => a.at - b.at);
  const perDay = new Map<string, number>();
  return all.filter((s) => {
    const key = `${dayOf(s.at)}:${s.id}`;
    const n = perDay.get(key) ?? 0;
    perDay.set(key, n + 1);
    return n < DAILY_CAP;
  });
}

export type Training = { count: number; bonus: number; toward: number; maxed: boolean; today: number };
/** Bir becerinin son değerlendirmeden sonraki çalışmaları ve antrenman bonusu. */
export function training(progress: Progress | undefined, id: SkillId, now = Date.now(), list = sessions(progress)): Training {
  const as = assessments(progress);
  const since = as[as.length - 1]?.at ?? 0;
  const mine = list.filter((s) => s.id === id && s.at > since);
  const bonus = Math.min(MAX_BONUS, Math.floor(mine.length / SESSIONS_PER_BONUS));
  const maxed = bonus >= MAX_BONUS;
  return { count: mine.length, bonus, toward: maxed ? SESSIONS_PER_BONUS : mine.length % SESSIONS_PER_BONUS, maxed, today: mine.filter((s) => dayOf(s.at) === dayOf(now)).length };
}

/** Pazartesi başlayan bu haftadaki çalışma sayısı. */
export function weekCount(list: Session[], now = Date.now()): number {
  const d = new Date(now);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime();
  return list.filter((s) => s.at >= start && s.at <= now).length;
}

export const BADGES = [
  { id: 'first', icon: '🏀' },
  { id: 'bolt', icon: '⚡' },
  { id: 'streak3', icon: '🔥' },
  { id: 'ten', icon: '🎯' },
  { id: 'allGroups', icon: '🌈' },
  { id: 'week', icon: '🏆' },
  { id: 'twentyFive', icon: '⭐' },
] as const;
export type BadgeId = (typeof BADGES)[number]['id'];

/** Kazanılan rozetler (yalnız sayılan çalışmalardan hesaplanır; kaybedilmez). */
export function badges(list: Session[]): Set<BadgeId> {
  const out = new Set<BadgeId>();
  if (list.length >= 1) out.add('first');
  if (list.length >= 10) out.add('ten');
  if (list.length >= 25) out.add('twentyFive');
  const perSkill = new Map<SkillId, number>();
  for (const s of list) perSkill.set(s.id, (perSkill.get(s.id) ?? 0) + 1);
  if ([...perSkill.values()].some((n) => n >= SESSIONS_PER_BONUS)) out.add('bolt');
  if (GROUP_IDS.every((g) => list.some((s) => groupOf(s.id) === g))) out.add('allGroups');
  const days = [...new Set(list.map((s) => new Date(s.at).setHours(12, 0, 0, 0)))].sort((a, b) => a - b);
  for (let i = 2; i < days.length; i++) if (Math.round((days[i]! - days[i - 2]!) / 86_400_000) === 2) out.add('streak3');
  const weeks = new Map<number, number>();
  for (const s of list) {
    const d = new Date(s.at);
    const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime();
    weeks.set(monday, (weeks.get(monday) ?? 0) + 1);
  }
  if ([...weeks.values()].some((n) => n >= WEEKLY_GOAL)) out.add('week');
  return out;
}
