import type { AppData, GameId } from '../state/store';
import { GAME_IDS } from '../state/store';
import type { Difficulty, GameOutcome } from './types';

/**
 * Game Center kayıtları mevcut `progress` haritasında `gc:` önekli sayısal anahtarlarla tutulur.
 * Neden: sunucu ve eski istemciler `games` alanında yalnız sabit 14 oyun kimliğini kabul eder;
 * yeni kimlik eklemek eski cihazların eşitlemesini bozardı. `progress` her sayısal anahtarı taşır
 * ve eşitlemede anahtar bazında en büyük değer kazanır. Sayaçlar bu yüzden cihaz başınadır:
 * her cihaz yalnız kendi sayacını artırır, toplam = cihaz sayaçlarının toplamı. Aynı sonucun
 * tekrar birleştirilmesi (max) çift sayım üretmez.
 */

export const DEVICE_KEY = 'basket-taktik.gc.device';
let device: string | null = null;
export function deviceId(): string {
  if (device) return device;
  try {
    device = localStorage.getItem(DEVICE_KEY);
    if (!device || !/^[a-z0-9]{6,12}$/.test(device)) {
      device = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
      localStorage.setItem(DEVICE_KEY, device);
    }
  } catch {
    device = 'mem' + Math.random().toString(36).slice(2, 7);
  }
  return device;
}
/** Testler için. */
export const setDeviceId = (id: string) => { device = id; };

export const K = {
  best: (id: string) => `gc:b:${id}`,
  played: (id: string, dev: string) => `gc:n:${id}:${dev}`,
  seconds: (id: string, dev: string) => `gc:t:${id}:${dev}`,
  xp: (dev: string) => `gc:x:${dev}`,
  last: (id: string) => `gc:l:${id}`,
  achievement: (a: string) => `gc:a:${a}`,
  fav: (id: string) => `gc:fav:${id}`,
  unfav: (id: string) => `gc:unfav:${id}`,
  server: (id: string) => `gc:srv:${id}`,
  wins: (id: string, dev: string) => `gc:w:${id}:${dev}`,
};

const isLegacy = (id: string): id is GameId => (GAME_IDS as readonly string[]).includes(id);

export type GameStatsView = { best: number; played: number; seconds: number; last: number; wins: number };

/** Bir oyunun bu profildeki toplam istatistiği (bütün cihazlar). */
export function gameStats(data: AppData, pid: string, id: string): GameStatsView {
  const p = data.progress[pid] ?? {};
  let played = 0;
  let seconds = 0;
  let wins = 0;
  const pre = `gc:n:${id}:`;
  const preT = `gc:t:${id}:`;
  const preW = `gc:w:${id}:`;
  for (const [k, v] of Object.entries(p)) {
    if (k.startsWith(pre)) played += v;
    else if (k.startsWith(preT)) seconds += v;
    else if (k.startsWith(preW)) wins += v;
  }
  played = Math.max(played, p[K.server(id)] ?? 0);
  const legacy = isLegacy(id) ? data.games[pid]?.[id] : undefined;
  return {
    best: Math.max(p[K.best(id)] ?? 0, legacy?.best ?? 0),
    played: Math.max(played, legacy?.played ?? 0),
    seconds,
    last: Math.max(p[K.last(id)] ?? 0, legacy?.last ?? 0),
    wins,
  };
}

export function totalXp(data: AppData, pid: string): number {
  let xp = 0;
  for (const [k, v] of Object.entries(data.progress[pid] ?? {})) if (k.startsWith('gc:x:')) xp += v;
  return xp;
}

export const isFavorite = (data: AppData, pid: string, id: string) => {
  const p = data.progress[pid] ?? {};
  return (p[K.fav(id)] ?? 0) > (p[K.unfav(id)] ?? 0);
};

export function achievementsOf(data: AppData, pid: string): Set<string> {
  const out = new Set<string>();
  for (const [k, v] of Object.entries(data.progress[pid] ?? {})) if (k.startsWith('gc:a:') && v > 0) out.add(k.slice(5));
  return out;
}

/**
 * XP: oyun içi geri bildirim. Zorluk ve performansa göre 5–28 arası; 8 saniyeden kısa aktif
 * oyun XP vermez (hızlı yeniden başlatmayla XP toplanmasın). Gerçek beceri ölçüsü değildir.
 */
export function xpFor(outcome: GameOutcome, difficulty: Difficulty, activeSeconds: number): number {
  if (activeSeconds < 8) return 0;
  const r = Math.max(0, Math.min(1, outcome.rating));
  return Math.round(5 + 15 * r + 4 * (difficulty - 1));
}

export type SessionResult = {
  id: string;
  outcome: GameOutcome;
  difficulty: Difficulty;
  activeSeconds: number;
  at: number;
  /** Kategoriler (başarı hesabı için). */
  categories: string[];
};

/** Genel başarılar (oyun başarıları catalog'ta tanımlı). */
export const GLOBAL_ACHIEVEMENTS = ['gc-first', 'gc-ten', 'gc-fifty', 'gc-explorer', 'gc-allcats', 'gc-record', 'gc-hard'] as const;

export type ApplyResult = { data: AppData; xp: number; record: boolean; newAchievements: string[] };

/**
 * Bir oyun oturumunu kaydeder (saf). Aynı `session.id` iki kez uygulanmaz: kabuk bunu garanti
 * eder ve sunucu olay kimliğiyle ayrıca tekilleştirir.
 */
export function applySession(data: AppData, pid: string, gameId: string, s: SessionResult, allCategories: (id: string) => string[], dev = deviceId(), prior: AppData = data): ApplyResult {
  const p = { ...(data.progress[pid] ?? {}) };
  // `prior`: eski oyunlarda `games` kaydı önce yazılır; rekor kontrolü o yazımdan önceki duruma bakar.
  const before = gameStats(prior, pid, gameId);
  const score = Math.max(0, Math.min(1_000_000, Math.round(s.outcome.score)));
  const record = before.played > 0 && score > before.best;
  const xp = xpFor(s.outcome, s.difficulty, s.activeSeconds);
  p[K.best(gameId)] = Math.max(p[K.best(gameId)] ?? 0, score);
  p[K.played(gameId, dev)] = (p[K.played(gameId, dev)] ?? 0) + 1;
  p[K.seconds(gameId, dev)] = (p[K.seconds(gameId, dev)] ?? 0) + Math.max(0, Math.round(s.activeSeconds));
  p[K.xp(dev)] = (p[K.xp(dev)] ?? 0) + xp;
  p[K.last(gameId)] = Math.max(p[K.last(gameId)] ?? 0, s.at);
  if (s.outcome.won) p[K.wins(gameId, dev)] = (p[K.wins(gameId, dev)] ?? 0) + 1;
  const next: AppData = { ...data, progress: { ...data.progress, [pid]: p } };
  // Başarılar
  const had = achievementsOf(data, pid);
  const earn = new Set<string>(s.outcome.achievements ?? []);
  const ids = new Set<string>();
  for (const k of Object.keys(p)) {
    const m = /^gc:n:(.+):[a-z0-9]+$/.exec(k);
    if (m) ids.add(m[1]!);
  }
  for (const [id, st] of Object.entries(data.games[pid] ?? {})) if (st && st.played > 0) ids.add(id);
  const playedIds = new Set<string>();
  let totalPlayed = 0;
  for (const id of ids) {
    const n = gameStats(next, pid, id).played;
    if (n > 0) { playedIds.add(id); totalPlayed += n; }
  }
  earn.add('gc-first');
  if (totalPlayed >= 10) earn.add('gc-ten');
  if (totalPlayed >= 50) earn.add('gc-fifty');
  if (playedIds.size >= 5) earn.add('gc-explorer');
  const cats = new Set<string>();
  for (const id of playedIds) for (const c of allCategories(id)) cats.add(c);
  if (['taktik', 'beceri', 'arcade', 'sokak', 'ikiKisilik'].every((c) => cats.has(c))) earn.add('gc-allcats');
  if (record) earn.add('gc-record');
  if (s.difficulty === 3 && s.outcome.rating >= 0.6) earn.add('gc-hard');
  const newAchievements = [...earn].filter((a) => !had.has(a));
  for (const a of newAchievements) p[K.achievement(a)] = s.at;
  return { data: next, xp, record, newAchievements };
}

export function setFavorite(data: AppData, pid: string, id: string, on: boolean, now = Date.now()): AppData {
  const p = { ...(data.progress[pid] ?? {}) };
  const last = Math.max(p[K.fav(id)] ?? 0, p[K.unfav(id)] ?? 0);
  const t = Math.max(now, last + 1);
  p[on ? K.fav(id) : K.unfav(id)] = t;
  return { ...data, progress: { ...data.progress, [pid]: p } };
}

/** Platform geçmişinden (sunucu) gelen oyun sayılarını yerel görünüme ekler (max). */
export function mergeServerGames(progress: Record<string, number>, games: Record<string, { best: number; played: number; last: number }>, legacy: readonly string[]): Record<string, number> {
  const out = { ...progress };
  for (const [id, g] of Object.entries(games)) {
    if (legacy.includes(id) || !/^[a-z0-9-]{2,40}$/.test(id)) continue;
    out[K.best(id)] = Math.max(out[K.best(id)] ?? 0, g.best);
    out[K.server(id)] = Math.max(out[K.server(id)] ?? 0, g.played);
    out[K.last(id)] = Math.max(out[K.last(id)] ?? 0, g.last);
  }
  return out;
}
