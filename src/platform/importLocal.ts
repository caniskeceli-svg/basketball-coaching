import { z } from 'zod';
import { answerSchema, mergeAnswers, type Answer } from '../stats/answers';
import { GAME_IDS, gameStatsSchema, profileSchema, type AppData, type GameStats } from '../state/store';
import type { ActivityEvent } from './outbox';

/**
 * Bu cihazdaki yerel profilin ilerlemesini bağlanan Platform oyuncusuna tek seferlik aktarır.
 * Portal (yerel alan) seçimi saklar; oyuncu uygulaması (yönetilen alan) açılışta uygular ve
 * olayları sıraya koyar. Olay kimlikleri sabittir: tekrar aktarım sunucuda çift kayıt üretmez.
 * Yerel profil silinmez. Yetenek puanları aktarılmaz; puanı yetkili hesaplar verir.
 */
const PREFS = ['jersey', 'position', 'teamColor', 'theme', 'quizScope', 'favStar', 'favTeam'] as const;
const stagedKey = (player: string) => 'basket-taktik-platform.import.' + player;
const doneKey = (player: string) => 'basket-taktik-platform.imported.' + player;
const ratingKey = /^sk:(v|r|x|g|ug):/;
const refPattern = /^[A-Za-z0-9][A-Za-z0-9:_.+-]{0,119}$/;
const idPattern = /^[A-Za-z0-9-]{1,40}$/;
const MIN_AT = 946684800000;
const MAX_VALUE = 9_000_000_000_000;
const MAX_GAME_EVENTS = 30;

const stagedSchema = z.object({
  v: z.literal(1),
  from: z.string().max(40),
  name: z.string().max(24),
  prefs: profileSchema.pick({ jersey: true, position: true, teamColor: true, theme: true, quizScope: true, favStar: true, favTeam: true }).partial(),
  progress: z.record(z.string(), z.number()),
  games: z.record(z.string(), gameStatsSchema),
  answers: z.array(answerSchema),
});
export type LocalImport = z.infer<typeof stagedSchema>;

function storage(): Storage | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

/** Yerel veriden aktarılacak paketi hazırlar (yetenek puanları hariç). */
export function buildImport(data: AppData, profileId: string): LocalImport | null {
  const profile = data.profiles.find((p) => p.id === profileId);
  if (!profile) return null;
  const progress = Object.fromEntries(Object.entries(data.progress[profileId] ?? {})
    .filter(([key, value]) => !ratingKey.test(key) && Number.isFinite(value) && value > 0));
  const games = Object.fromEntries(Object.entries(data.games[profileId] ?? {}).filter(([, s]) => !!s)) as Record<string, GameStats>;
  return {
    v: 1, from: profile.id, name: profile.name,
    prefs: Object.fromEntries(PREFS.map((k) => [k, profile[k]])) as LocalImport['prefs'],
    progress, games, answers: data.answers[profileId] ?? [],
  };
}

export function importSummary(imp: LocalImport) {
  const lessons = Object.keys(imp.progress).filter((k) => imp.progress['ak:stars:' + k] !== undefined).length;
  const games = Object.values(imp.games).reduce((n, s) => n + s.played, 0);
  return { lessons, games, answers: imp.answers.length };
}

/** Seçimi saklar; oyuncu uygulaması açılınca uygulanır. */
export function stageImport(player: string, imp: LocalImport): boolean {
  const s = storage();
  try {
    s?.setItem(stagedKey(player), JSON.stringify(imp));
    s?.setItem(doneKey(player), imp.name || imp.from);
    return !!s;
  } catch {
    return false;
  }
}

export const importedFrom = (player: string): string | null => {
  try { return storage()?.getItem(doneKey(player)) ?? null; } catch { return null; }
};

export function stagedImport(player: string): LocalImport | null {
  try {
    const raw = storage()?.getItem(stagedKey(player));
    if (!raw) return null;
    const parsed = stagedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function clearStagedImport(player: string) {
  try { storage()?.removeItem(stagedKey(player)); } catch { /* yok */ }
}

/** Yönetilen alandaki oyuncu kaydına ekler: ilerleme ve oyunlarda büyük değer kalır, cevaplar birleşir. */
export function applyImport(d: AppData, player: string, imp: LocalImport): AppData {
  const profile = d.profiles.find((p) => p.id === player);
  if (!profile) return d;
  const progress = { ...d.progress[player] };
  for (const [key, value] of Object.entries(imp.progress)) {
    if (!ratingKey.test(key) && !['__proto__', 'prototype', 'constructor'].includes(key)) progress[key] = Math.max(progress[key] ?? 0, value);
  }
  const games = { ...d.games[player] };
  for (const id of GAME_IDS) {
    const from = imp.games[id];
    if (!from) continue;
    const cur = games[id];
    games[id] = { best: Math.max(cur?.best ?? 0, from.best), played: Math.max(cur?.played ?? 0, from.played), last: Math.max(cur?.last ?? 0, from.last) };
  }
  const prefs = Object.fromEntries(Object.entries(imp.prefs).filter(([, v]) => v !== undefined));
  return {
    ...d,
    profiles: d.profiles.map((p) => (p.id === player ? { ...p, ...prefs } : p)),
    progress: { ...d.progress, [player]: progress },
    games: { ...d.games, [player]: games },
    answers: { ...d.answers, [player]: mergeAnswers(d.answers[player], imp.answers) },
  };
}

/** Kısa ve sabit özet (FNV-1a, iki tohum): aynı anahtar her zaman aynı olay kimliğini verir. */
function digest(text: string) {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/** Sunucuya gidecek olaylar; sunucu kurallarına uymayan kayıtlar atlanır. */
export function importEvents(imp: LocalImport, now = Date.now()): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  const at = (t: number) => (Number.isFinite(t) && t >= MIN_AT && t <= now ? Math.round(t) : now);
  for (const [key, raw] of Object.entries(imp.progress)) {
    if (!refPattern.test(key) || ratingKey.test(key)) continue;
    const value = Math.round(raw);
    if (!(value >= 0 && value <= MAX_VALUE)) continue;
    if (imp.progress['ak:stars:' + key] !== undefined) {
      events.push({ id: 'imp-l-' + digest(key), kind: 'lesson_done', ref: key, at: at(value) });
      continue;
    }
    if (key.startsWith('ak:seen:') && refPattern.test(key.slice(8))) {
      events.push({ id: 'imp-o-' + digest(key), kind: 'lesson_open', ref: key.slice(8), at: at(value) });
    }
    events.push({ id: 'imp-p-' + digest(key), kind: 'progress', ref: key, at: now, value });
  }
  for (const [game, s] of Object.entries(imp.games)) {
    if (!refPattern.test(game)) continue;
    const best = Math.max(0, Math.min(1_000_000, Math.round(s.best)));
    const count = Math.max(1, Math.min(MAX_GAME_EVENTS, s.played));
    for (let i = 0; i < count; i++) {
      events.push({ id: `imp-g-${digest(game)}-${i}`, kind: 'game', ref: game, at: at(s.last - i), value: i === 0 ? best : 0 });
    }
  }
  for (const a of imp.answers as Answer[]) {
    if (!refPattern.test(a.q)) continue;
    events.push({ id: idPattern.test(a.i) ? a.i : 'imp-a-' + digest(a.i), kind: 'answer', ref: a.q, at: at(a.t), value: a.ok, details: a });
  }
  return events;
}
