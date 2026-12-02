import { z } from 'zod';

/**
 * Cevap kaydı: quiz ve öğrenme yolundaki her cevap. Kısa anahtarlar, çünkü kayıtlar
 * cihazda ve aile eşitlemesinde birikir. Profil başına en yeni MAX_ANSWERS kayıt tutulur.
 */
export const MAX_ANSWERS = 3000;

export const SOURCES = ['quiz', 'ders'] as const;
/** off: hücumda doğru yer · def: savunmada doğru yer · karar: "sen olsan ne yapardın?" */
export const KINDS = ['off', 'def', 'karar'] as const;
export type Source = (typeof SOURCES)[number];
export type Kind = (typeof KINDS)[number];

export const answerSchema = z.object({
  /** Tekil kimlik (eşitlemede birleşim için). */
  i: z.string().min(1).max(40),
  /** Zaman (ms). */
  t: z.number(),
  s: z.enum(SOURCES),
  k: z.enum(KINDS),
  /** Pozisyon 1–5 (0 = yok). */
  p: z.number().int().min(0).max(5),
  /** Sorunun anahtarı: "sit:<id>", "rol:<rol>", "oyun:<id>:<adım>", "ders:<id>:<n>". */
  q: z.string().max(80),
  /** Doğru mu? İlk denemede doğru = 1. */
  ok: z.union([z.literal(0), z.literal(1)]),
  /** Oturum (bir quiz turu ya da bir ders). */
  g: z.string().max(40).optional(),
  /** Sürükleme sorularında hedefe uzaklık (desimetre). */
  m: z.number().int().min(0).max(400).optional(),
  /** Aynı cevabın oyuncu perspektifi veya senaryo rolü bazındaki kanıtı. */
  e: z.array(z.object({ kind: z.enum(['perspective', 'scenario']), key: z.string().min(1).max(40), ok: z.union([z.literal(0), z.literal(1)]) })).max(8).optional(),
});
export type Answer = z.infer<typeof answerSchema>;

export const answerId = () => 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1e8).toString(36);

/** Geçersiz kayıtları atar, tekrarları ayıklar, zamana göre sıralar, en yeni MAX_ANSWERS kaydı tutar. */
export function cleanAnswers(raw: unknown): Answer[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Map<string, Answer>();
  for (const a of raw) {
    const r = answerSchema.safeParse(a);
    if (r.success) seen.set(r.data.i, r.data);
  }
  return [...seen.values()].sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1)).slice(-MAX_ANSWERS);
}

export const mergeAnswers = (a: Answer[] = [], b: Answer[] = []) => cleanAnswers([...a, ...b]);

// ---------------------------------------------------------------------------
// Rapor hesapları (saf fonksiyonlar)

export type Tally = { n: number; ok: number };
export const rate = (x: Tally) => (x.n ? x.ok / x.n : 0);
const add = (m: Map<string, Tally>, k: string, ok: number) => {
  const x = m.get(k) ?? { n: 0, ok: 0 };
  x.n++;
  x.ok += ok;
  m.set(k, x);
};

export function tally(list: Answer[]): Tally {
  return { n: list.length, ok: list.reduce((s, a) => s + a.ok, 0) };
}

export function groupBy(list: Answer[], key: (a: Answer) => string): Map<string, Tally> {
  const m = new Map<string, Tally>();
  for (const a of list) add(m, key(a), a.ok);
  return m;
}

const DAY = 86_400_000;
/** Yerel saatle günün başlangıcı. */
export function dayStart(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
/** Haftanın (pazartesi) başlangıcı. */
export function weekStart(t: number): number {
  const d = new Date(dayStart(t));
  const wd = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - wd);
  return d.getTime();
}

/** Son `weeks` haftanın doğruluğu (eskiden yeniye); boş haftalar n=0. */
export function weekly(list: Answer[], now: number, weeks = 8): { start: number; tally: Tally }[] {
  const out: { start: number; tally: Tally }[] = [];
  const cur = weekStart(now);
  for (let w = weeks - 1; w >= 0; w--) {
    const d = new Date(cur);
    d.setDate(d.getDate() - 7 * w);
    out.push({ start: d.getTime(), tally: { n: 0, ok: 0 } });
  }
  for (const a of list) {
    const ws = weekStart(a.t);
    const slot = out.find((o) => o.start === ws);
    if (slot) {
      slot.tally.n++;
      slot.tally.ok += a.ok;
    }
  }
  return out;
}

/** Son 7 gün ile ondan önceki 7 gün. */
export function lastTwoWeeks(list: Answer[], now: number): { recent: Tally; before: Tally } {
  const end = dayStart(now) + DAY;
  const recent = tally(list.filter((a) => a.t >= end - 7 * DAY && a.t < end));
  const before = tally(list.filter((a) => a.t >= end - 14 * DAY && a.t < end - 7 * DAY));
  return { recent, before };
}

/** Kaç farklı gün çalıştı, ve bugünden geriye kesintisiz kaç gün. */
export function activeDays(list: Answer[], now: number): { days: number; streak: number } {
  const set = new Set(list.map((a) => dayStart(a.t)));
  let streak = 0;
  let d = dayStart(now);
  // Bugün henüz çalışmadıysa seri dünden sayılır.
  if (!set.has(d)) d = dayStart(d - DAY / 2);
  while (set.has(d)) {
    streak++;
    d = dayStart(d - DAY / 2);
  }
  return { days: set.size, streak };
}

/** Zorlandığı sorular: en az 2 kez sorulmuş, doğruluğu en düşük olanlar. */
export function hardest(list: Answer[], limit = 5): { q: string; tally: Tally }[] {
  return [...groupBy(list, (a) => a.q)]
    .filter(([, x]) => x.n >= 2 && x.ok < x.n)
    .map(([q, x]) => ({ q, tally: x }))
    .sort((a, b) => rate(a.tally) - rate(b.tally) || b.tally.n - a.tally.n)
    .slice(0, limit);
}

export type Session = { g: string; s: Source; start: number; tally: Tally };
/** Oturumlar (en yeniden eskiye). */
export function sessions(list: Answer[], limit = 10): Session[] {
  const m = new Map<string, Session>();
  for (const a of list) {
    if (!a.g) continue;
    const x = m.get(a.g) ?? { g: a.g, s: a.s, start: a.t, tally: { n: 0, ok: 0 } };
    x.start = Math.min(x.start, a.t);
    x.tally.n++;
    x.tally.ok += a.ok;
    m.set(a.g, x);
  }
  return [...m.values()].sort((a, b) => b.start - a.start).slice(0, limit);
}
