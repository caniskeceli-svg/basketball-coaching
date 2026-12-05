/**
 * Yetenek kartı: veli veya koçun gerçek sahada gözleyip verdiği puanlar (1–99, yaşa göre).
 * Oyun skorları bu puanları DEĞİŞTİRMEZ; uygulama içi geri bildirim ile gerçek değerlendirme ayrıdır.
 *
 * Kayıt profilin `progress` haritasında sayısal anahtarlardadır (eşitleme anahtar bazında büyük
 * değeri alır, sunucu şeması değişmez):
 *   sk:v:<zaman>:<özellik> = puan   (her kayıt yeni bir değerlendirme; düzeltme = yeni değerlendirme)
 *   sk:r:<zaman>           = değerlendiren (1 veli, 2 koç)
 *   sk:x:<zaman>           = 1 → değerlendirme silindi
 *   sk:g:<özellik> / sk:ug:<özellik> = odak hedefi seçme / kaldırma zamanı (son işlem kazanır)
 */

export const SKILL_GROUPS = {
  shooting: ['layup', 'midRange', 'longShot', 'freeThrow'],
  ball: ['dribbleStrong', 'dribbleWeak', 'passing'],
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
export type Rater = 1 | 2;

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
    const a = map.get(at) ?? { at, rater: (progress?.[`sk:r:${at}`] === 2 ? 2 : 1) as Rater, values: {} };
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
  midRange: { games: ['horse', 'around-world'], category: 'skills' },
  longShot: { games: ['ucluk-yarismasi', 'sut-merdiveni', 'retro-hoops'], category: 'skills' },
  freeThrow: { games: ['serbest-atis'], category: 'skills' },
  dribbleStrong: { games: ['top-surme', 'slalom', 'street-battle'], category: 'skills' },
  dribbleWeak: { games: ['top-surme', 'slalom'], category: 'skills' },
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

/** Veli kilidi: cihazda tutulan PIN özeti. Gerçek güvenlik değil; çocuğun yanlışlıkla puan değiştirmesini önler. */
export const PIN_KEY = 'basket-taktik.parent-pin';
export async function pinHash(pin: string): Promise<string> {
  const data = new TextEncoder().encode('basket-taktik:' + pin);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
