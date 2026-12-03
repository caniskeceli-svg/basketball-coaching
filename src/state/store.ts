import { z } from 'zod';
import { answerId, cleanAnswers, MAX_ANSWERS, type Answer } from '../stats/answers';
import { playSchema, POSITIONS, type Play, type Position } from '../plays/schema';
import { TEAM_COLOR_IDS, type TeamColorId, type ThemeId } from './theme';
import { managedPlayer, managedWorkspace } from '../platform/workspace';

/**
 * Uygulamanın kalıcı verisi: tek bir anahtarda, sürüm numaralı.
 *
 * Veri kaybını önleyen kurallar:
 *  1. Okunamayan ya da bozuk veri ASLA üzerine yazılmaz: önce "karantina"ya kopyalanır.
 *  2. Bozuk kayıtlar tek tek ayıklanır; sağlam olanlar korunur.
 *  3. Her yazma en güncel kaydı temel alır. Okunamayan veri için güvenli kopya gerekir.
 *  4. Günlük otomatik yedek (bugün ve önceki gün) ve silmeden önce güvenlik yedeği alınır.
 *  5. Eski (v1, tek profilli) veri kayıpsız taşınır; eski anahtarlar silinmez.
 */

export const PREFIX = managedWorkspace ? 'basket-taktik-platform.data.' + (managedPlayer?.id ?? 'unbound') + '.' : 'basket-taktik.';
export const DATA_KEY = 'data.v2';
const BACKUP_TODAY = 'backup.today';
const BACKUP_PREV = 'backup.prev';
const BACKUP_SAFETY = 'backup.safety';
const FAMILY_ARCHIVE = 'backup.family.';
const CORRUPT_PREFIX = 'corrupt.';
export const STORE_EVENT = 'basket-taktik:store';

export const GAME_IDS = ['sut-ustasi', 'pas-yolu', 'slalom', 'iki-mi-uc-mu', 'ribaund-kap', 'hakem-ol', 'sut-merdiveni', 'ucluk-yarismasi', 'smac', 'funderstruck', 'like', 'canli-savun', 'top-surme', 'funder-hikaye'] as const;
// Not: 'ribaund-kap' oyunu kaldırıldı; eski skorlar silinmesin diye kimlik listede kalır.
export type GameId = (typeof GAME_IDS)[number];

const positionSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.null()]);
const isRecordKey = (key: string) => !['__proto__', 'constructor', 'prototype'].includes(key);

export const profileSchema = z.object({
  id: z.string().min(1).max(40).refine(isRecordKey),
  name: z.string().max(24).catch(''),
  jersey: z.string().max(3).catch(''),
  position: positionSchema.catch(null),
  teamColor: z.enum(TEAM_COLOR_IDS as [TeamColorId, ...TeamColorId[]]).catch('red'),
  theme: z.enum(['kid', 'coach']).catch('kid'),
  quizScope: z.enum(['mine', 'all']).catch('mine'),
  /** Favori NBA yıldızı ve takımı (src/nba/data.ts kimlikleri). */
  favStar: z.string().max(40).nullable().catch(null),
  favTeam: z.string().max(40).nullable().catch(null),
  createdAt: z.number().catch(0),
});
export type Profile = z.infer<typeof profileSchema>;

export const gameStatsSchema = z.object({ best: z.number().min(0), played: z.number().int().min(0), last: z.number() });
export type GameStats = z.infer<typeof gameStatsSchema>;

export type AppData = {
  version: 2;
  profiles: Profile[];
  activeId: string | null;
  myPlays: Play[];
  games: Record<string, Partial<Record<GameId, GameStats>>>;
  /** Öğrenme yolu: profil → ders id → tamamlanma zamanı (ms). Birleştirmede büyüğü kalır. */
  progress: Record<string, Record<string, number>>;
  /** Cevap istatistikleri: profil → cevaplar (src/stats/answers.ts). Birleştirmede kayıtların birleşimi kalır. */
  answers: Record<string, Answer[]>;
  /** Eşitleme için: "profile:<id>" / "play:<id>" → son değişiklik zamanı (ms). */
  stamps: Record<string, number>;
  /** Silinenlerin izi (aynı anahtarlar → silinme zamanı), başka cihazda geri gelmesinler. */
  deleted: Record<string, number>;
  updatedAt: number;
  /** Yerel kopyanın bağlı olduğu aile. Sunucu verisine ve dışa aktarılan dosyaya girmez. */
  familyScope?: string;
};

export const profileKey = (id: string) => 'profile:' + id;
export const playKey = (id: string) => 'play:' + id;

export const emptyData = (): AppData => ({ version: 2, profiles: [], activeId: null, myPlays: [], games: {}, progress: {}, answers: {}, stamps: {}, deleted: {}, updatedAt: 0 });

// ---------------------------------------------------------------------------
// Düşük seviye depolama (hata yutmaz, sonucu bildirir)

function ls(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
const getRaw = (k: string): string | null => {
  try {
    return ls()?.getItem(PREFIX + k) ?? null;
  } catch {
    return null;
  }
};
const setRaw = (k: string, v: string): boolean => {
  try {
    const s = ls();
    if (!s) return false;
    s.setItem(PREFIX + k, v);
    return true;
  } catch {
    return false;
  }
};

// ---------------------------------------------------------------------------
// Okuma, ayıklama, taşıma

export type LoadResult = { data: AppData; problems: string[]; source: 'v2' | 'v1' | 'backup' | 'empty'; writable: boolean };

export const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v);

/** Ham nesneyi AppData'ya çevirir; bozuk kayıtları atar ama nedenlerini döndürür. */
export function salvage(raw: unknown): { data: AppData; dropped: unknown[] } | null {
  if (!isRecord(raw) || raw.version !== 2 || (!Array.isArray(raw.profiles) && !Array.isArray(raw.myPlays))) return null;
  const o = raw;
  const dropped: unknown[] = [];
  if (!Array.isArray(o.profiles) || !Array.isArray(o.myPlays)) dropped.push('collection');
  const profiles: Profile[] = [];
  for (const p of Array.isArray(o.profiles) ? o.profiles : []) {
    const r = profileSchema.safeParse(p);
    if (r.success && !profiles.some((x) => x.id === r.data.id)) profiles.push(r.data);
    else dropped.push(p);
  }
  const myPlays: Play[] = [];
  for (const p of Array.isArray(o.myPlays) ? o.myPlays : []) {
    const r = playSchema.safeParse(p);
    if (r.success && !myPlays.some((x) => x.id === r.data.id)) myPlays.push(r.data);
    else dropped.push(p);
  }
  const activeId = typeof o.activeId === 'string' && profiles.some((p) => p.id === o.activeId) ? o.activeId : profiles[0]?.id ?? null;
  function entries(v: unknown): [string, unknown][] {
    if (v === undefined) return [];
    if (!isRecord(v)) { dropped.push(v); return []; }
    return Object.entries(v).filter(([key, value]) => {
      if (isRecordKey(key)) return true;
      dropped.push(value);
      return false;
    });
  }
  const numMap = (v: unknown): Record<string, number> => Object.fromEntries(entries(v).flatMap(([key, value]) => {
    if (typeof value === 'number' && Number.isFinite(value)) return [[key, value]];
    dropped.push(value);
    return [];
  }));
  const games = Object.fromEntries(entries(o.games).map(([pid, g]) => [pid, Object.fromEntries(entries(g).flatMap(([id, stats]) => {
    const r = gameStatsSchema.safeParse(stats);
    if (GAME_IDS.includes(id as GameId) && r.success) return [[id, r.data]];
    dropped.push(stats);
    return [];
  }))]));
  return {
    data: {
      version: 2,
      profiles,
      activeId,
      myPlays,
      games,
      progress: Object.fromEntries(entries(o.progress).map(([pid, m]) => [pid, numMap(m)])),
      answers: Object.fromEntries(entries(o.answers).map(([pid, raw]) => {
        const list = cleanAnswers(raw);
        if (!Array.isArray(raw) || list.length !== raw.length) dropped.push(raw);
        return [pid, list];
      })),
      stamps: numMap(o.stamps),
      deleted: numMap(o.deleted),
      updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : 0,
      ...(isUuid(o.familyScope) ? { familyScope: o.familyScope } : {}),
    },
    dropped,
  };
}

export const newId = (prefix = 'p') => prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);

/** v1 (tek profil: profile, settings, myPlays anahtarları) → v2. v1 yoksa null. */
export function migrateV1(): AppData | null {
  const rawProfile = getRaw('profile');
  const rawPlays = getRaw('myPlays');
  if (!rawProfile && !rawPlays) return null;
  const parse = (s: string | null): unknown => {
    try {
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  };
  const p = parse(rawProfile);
  const prefs = parse(getRaw('settings'));
  const s = isRecord(prefs) ? prefs : {};
  const data = emptyData();
  if (isRecord(p)) {
    const prof = profileSchema.safeParse({
      id: newId(),
      name: p.name,
      jersey: p.jersey,
      position: POSITIONS.includes(p.position as Position) ? p.position : null,
      teamColor: p.teamColor,
      theme: s.theme,
      quizScope: s.quizScope,
      createdAt: Date.now(),
    });
    if (prof.success) {
      data.profiles.push(prof.data);
      data.activeId = prof.data.id;
    }
  }
  const plays = parse(rawPlays);
  if (Array.isArray(plays)) for (const x of plays) {
    const r = playSchema.safeParse(x);
    if (r.success) data.myPlays.push(r.data);
  }
  return data.profiles.length || data.myPlays.length ? data : null;
}

function quarantine(raw: string, why: string): boolean {
  const content = JSON.stringify({ why, raw });
  const s = ls();
  try {
    if (s && listCorrupt().some((k) => {
      const entry = s.getItem(k);
      try { return entry !== null && (JSON.parse(entry) as { raw?: string }).raw === raw; }
      catch { return false; }
    })) return true;
  } catch {
    return false;
  }
  return setRaw(newId(CORRUPT_PREFIX), content);
}

export function listCorrupt(): string[] {
  const s = ls();
  const out: string[] = [];
  if (!s) return out;
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(PREFIX + CORRUPT_PREFIX)) out.push(k);
  }
  return out;
}

function parseBackup(key: string): { date: string; data: AppData } | null {
  const raw = getRaw(key);
  if (!raw) return null;
  try {
    const b = JSON.parse(raw) as { date?: string; label?: string; raw?: string };
    const s = salvage(JSON.parse(b.raw ?? 'null'));
    return s && !s.dropped.length ? { date: b.date ?? '', data: s.data } : null;
  } catch {
    return null;
  }
}

function latestBackup(): AppData | undefined {
  return [BACKUP_TODAY, BACKUP_PREV, BACKUP_SAFETY].map(parseBackup)
    .filter((b) => b !== null).sort((a, b) => b.date.localeCompare(a.date))[0]?.data;
}

/** Veriyi okur. Hiçbir durumda depolamaya yazmaz (karantina hariç). */
export function load(): LoadResult {
  let raw: string | null;
  try {
    const s = ls();
    if (!s) throw new Error('storage');
    raw = s.getItem(PREFIX + DATA_KEY);
  } catch {
    return { data: emptyData(), problems: ['storage'], source: 'empty', writable: false };
  }
  if (raw === null) {
    const backup = latestBackup();
    if (backup) return { data: backup, problems: ['restored'], source: 'backup', writable: true };
    const m = migrateV1();
    if (m) return { data: m, problems: [], source: 'v1', writable: true };
    const legacy = getRaw('profile') !== null || getRaw('myPlays') !== null;
    return { data: emptyData(), problems: legacy ? ['lost'] : [], source: 'empty', writable: !legacy };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = undefined;
  }
  const s = salvage(parsed);
  if (s) {
    if (s.dropped.length) {
      return { data: s.data, problems: ['dropped'], source: 'v2', writable: quarantine(raw, 'dropped-items') };
    }
    return { data: s.data, problems: [], source: 'v2', writable: true };
  }
  // Daha yeni bir sürümün verisine eski uygulama üzerinden yazma.
  const future = isRecord(parsed) && typeof parsed.version === 'number' && parsed.version > 2;
  const copied = quarantine(raw, 'unreadable');
  const backup = latestBackup();
  if (backup) return { data: backup, problems: future ? ['unsupported'] : ['restored'], source: 'backup', writable: copied && !future };
  return { data: emptyData(), problems: [future ? 'unsupported' : 'lost'], source: 'empty', writable: false };
}

// ---------------------------------------------------------------------------
// Yazma

const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);

function rotateDaily(prevRaw: string | null, now: number): void {
  if (!prevRaw) return;
  const cur = getRaw(BACKUP_TODAY);
  let curDate = '';
  try {
    curDate = cur ? (JSON.parse(cur) as { date: string }).date : '';
  } catch {
    curDate = '';
  }
  if (curDate === today(now)) return;
  if (cur && !setRaw(BACKUP_PREV, cur)) return;
  setRaw(BACKUP_TODAY, JSON.stringify({ date: today(now), raw: prevRaw }));
}

let lastWriteOk = true;
export const lastWriteSucceeded = () => lastWriteOk;

/**
 * Oku → değiştir → yaz. Onarılan veri ancak özgün kayıt güvenle kopyalandıysa yazılır.
 * Başarısız yazma, kaydedilmiş son durumu döndürür.
 */
export function update(fn: (d: AppData) => AppData, now = Date.now()): AppData {
  return writeUpdate(fn, now);
}

function writeUpdate(fn: (d: AppData) => AppData, now: number, recover = false): AppData {
  const prevRaw = getRaw(DATA_KEY);
  const cur = load();
  const recoveryCopy = recover && !cur.writable && !cur.problems.includes('unsupported') && !cur.problems.includes('storage')
    && (prevRaw === null || quarantine(prevRaw, 'before-recovery'));
  const next: AppData = { ...fn(structuredClone(cur.data)), version: 2, updatedAt: now };
  lastWriteOk = (cur.writable || recoveryCopy) && setRaw(DATA_KEY, JSON.stringify(next));
  if (lastWriteOk && cur.source === 'v2' && !cur.problems.length) rotateDaily(prevRaw, now);
  globalThis.dispatchEvent?.(new Event(STORE_EVENT));
  return lastWriteOk ? next : cur.data;
}

/** Riskli bir işlemden (silme, geri yükleme) önce güvenlik yedeği. */
export function safetySnapshot(label: string, now = Date.now()): boolean {
  const raw = getRaw(DATA_KEY);
  if (raw === null) return true;
  const current = load();
  if (current.source !== 'v2' || current.problems.length) return quarantine(raw, 'before-recovery');
  return setRaw(BACKUP_SAFETY, JSON.stringify({ date: new Date(now).toISOString(), label, raw }));
}

/** Kullanıcının doğruladığı yedek geri dönüşü için mevcut kaydı koruyarak yaz. */
export function restoreData(fn: (d: AppData) => AppData, label: string, now = Date.now()): boolean {
  const previousSafety = getRaw(BACKUP_SAFETY);
  if (!safetySnapshot(label, now)) return false;
  writeUpdate(fn, now, true);
  if (!lastWriteOk && previousSafety !== null) setRaw(BACKUP_SAFETY, previousSafety);
  return lastWriteOk;
}

/** Aile değişiminden önceki yerel kayıtlar günlük yedeklerden bağımsız saklanır. */
export function switchFamilyData(familyId: string, target: AppData, keepCurrent: boolean, now = Date.now()): boolean {
  const current = load();
  if (!current.writable) return false;
  if (current.data.familyScope === familyId) return true;
  const raw = getRaw(DATA_KEY) ?? (current.source === 'empty' ? null : JSON.stringify(current.data));
  if (raw && !keepCurrent) {
    const storage = ls();
    try {
      let alreadySaved = false;
      for (let i = 0; storage && i < storage.length; i++) {
        const name = storage.key(i);
        if (name?.startsWith(PREFIX + FAMILY_ARCHIVE) && JSON.parse(storage.getItem(name) ?? '{}').raw === raw) alreadySaved = true;
      }
      if (!alreadySaved && !setRaw(newId(FAMILY_ARCHIVE), JSON.stringify({ date: new Date(now).toISOString(), raw }))) return false;
    } catch { return false; }
  }
  const data = keepCurrent ? current.data : target;
  lastWriteOk = setRaw(DATA_KEY, JSON.stringify({ ...data, familyScope: familyId, updatedAt: now }));
  if (lastWriteOk) globalThis.dispatchEvent?.(new Event(STORE_EVENT));
  return lastWriteOk;
}

type BackupKey = 'today' | 'prev' | 'safety' | `family.${string}`;
export type BackupInfo = { key: BackupKey; date: string; profiles: number; plays: number; familyScope?: string };

export function listBackups(): BackupInfo[] {
  const out: BackupInfo[] = [];
  const keys: [BackupKey, string][] = [['today', BACKUP_TODAY], ['prev', BACKUP_PREV], ['safety', BACKUP_SAFETY]];
  const storage = ls();
  for (let i = 0; storage && i < storage.length; i++) {
    const name = storage.key(i);
    if (name?.startsWith(PREFIX + FAMILY_ARCHIVE)) keys.push([`family.${name.slice((PREFIX + FAMILY_ARCHIVE).length)}`, name.slice(PREFIX.length)]);
  }
  for (const [key, k] of keys) {
    const b = parseBackup(k);
    if (b) out.push({ key, date: b.date, profiles: b.data.profiles.length, plays: b.data.myPlays.length, familyScope: b.data.familyScope });
  }
  return out;
}

export function restoreBackup(key: BackupInfo['key']): boolean {
  const b = parseBackup(key === 'today' ? BACKUP_TODAY : key === 'prev' ? BACKUP_PREV : key === 'safety' ? BACKUP_SAFETY : `backup.${key}`);
  if (!b) return false;
  return restoreData((cur) => replaceWith(cur, b.data), 'before-restore');
}

/**
 * Bir yedeğe dönüş: hedefteki her kayıt "şimdi değişti" sayılır, şu an olup hedefte olmayanlar
 * "şimdi silindi" sayılır. Böylece eşitlemede öbür cihazlar da yedekteki hâle döner.
 */
export function replaceWith(cur: AppData, target: AppData, now = Date.now()): AppData {
  const stamps: Record<string, number> = {};
  const deleted: Record<string, number> = { ...cur.deleted, ...target.deleted };
  const keep = (k: string) => {
    stamps[k] = now;
    delete deleted[k];
  };
  target.profiles.forEach((p) => keep(profileKey(p.id)));
  target.myPlays.forEach((p) => keep(playKey(p.id)));
  for (const p of cur.profiles) if (!target.profiles.some((x) => x.id === p.id)) deleted[profileKey(p.id)] = now;
  for (const p of cur.myPlays) if (!target.myPlays.some((x) => x.id === p.id)) deleted[playKey(p.id)] = now;
  const activeId = cur.activeId && target.profiles.some((p) => p.id === cur.activeId) ? cur.activeId : target.profiles[0]?.id ?? null;
  return { ...target, version: 2, activeId, stamps, deleted, updatedAt: now };
}

/** Bütün verileri siler (yedekler dahil). Sadece kullanıcı açıkça onaylayınca çağrılır. */
export function wipeEverything(): void {
  const s = ls();
  if (!s) return;
  const keys: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(PREFIX)) keys.push(k);
  }
  keys.forEach((k) => s.removeItem(k));
  globalThis.dispatchEvent?.(new Event(STORE_EVENT));
}

/** Eski derlemeye geri dönüldüğünde 2026-11-30 sıfırlamasının yeniden tetiklenmesini önler. */
export const RESET_EPOCH = '2026-11-30';
const EPOCH_KEY = 'epoch';

export function initializeStore(): LoadResult {
  const epochSafe = getRaw(EPOCH_KEY) === RESET_EPOCH || setRaw(EPOCH_KEY, RESET_EPOCH);
  const current = load();
  lastWriteOk = epochSafe && current.writable;
  if (!current.writable || (current.source !== 'v1' && current.source !== 'backup' && !current.problems.includes('dropped'))) return current;
  const data = update((fresh) => fresh);
  lastWriteOk = lastWriteOk && epochSafe;
  return { ...current, data };
}

// ---------------------------------------------------------------------------
// Profil ve oyun işlemleri (saf)

export const activeProfile = (d: AppData): Profile | null => d.profiles.find((p) => p.id === d.activeId) ?? null;

const stamp = (d: AppData, key: string, now: number): Pick<AppData, 'stamps' | 'deleted'> => {
  const deleted = { ...d.deleted };
  delete deleted[key];
  return { stamps: { ...d.stamps, [key]: now }, deleted };
};
const tombstone = (d: AppData, key: string, now: number): Pick<AppData, 'stamps' | 'deleted'> => {
  const stamps = { ...d.stamps };
  delete stamps[key];
  return { stamps, deleted: { ...d.deleted, [key]: now } };
};

export function upsertProfile(d: AppData, p: Profile, makeActive = true, now = Date.now()): AppData {
  const i = d.profiles.findIndex((x) => x.id === p.id);
  const profiles = [...d.profiles];
  if (i >= 0) profiles[i] = p;
  else profiles.push(p);
  return { ...d, profiles, activeId: makeActive ? p.id : d.activeId, ...stamp(d, profileKey(p.id), now) };
}

export function removeProfile(d: AppData, id: string, now = Date.now()): AppData {
  const profiles = d.profiles.filter((p) => p.id !== id);
  const games = { ...d.games };
  delete games[id];
  const progress = { ...d.progress };
  delete progress[id];
  const answers = { ...d.answers };
  delete answers[id];
  return { ...d, profiles, games, progress, answers, activeId: d.activeId === id ? profiles[0]?.id ?? null : d.activeId, ...tombstone(d, profileKey(id), now) };
}

export function upsertPlay(d: AppData, play: Play, now = Date.now()): AppData {
  const i = d.myPlays.findIndex((p) => p.id === play.id);
  const myPlays = [...d.myPlays];
  if (i >= 0) myPlays[i] = play;
  else myPlays.unshift(play);
  return { ...d, myPlays, ...stamp(d, playKey(play.id), now) };
}

export function removePlay(d: AppData, id: string, now = Date.now()): AppData {
  return { ...d, myPlays: d.myPlays.filter((p) => p.id !== id), ...tombstone(d, playKey(id), now) };
}

/** Bütün kayıtları "şimdi değişti" olarak işaretler (yedekten dönünce eşitlemede bu hâl kazansın). */
export function touchAll(d: AppData, now = Date.now()): AppData {
  const stamps = { ...d.stamps };
  for (const p of d.profiles) stamps[profileKey(p.id)] = now;
  for (const p of d.myPlays) stamps[playKey(p.id)] = now;
  return { ...d, stamps };
}

/** Öğrenme yolunda bir dersi tamamlandı olarak işaretler. */
export function markLesson(d: AppData, profileId: string, lessonId: string, now = Date.now()): AppData {
  return { ...d, progress: { ...d.progress, [profileId]: { ...d.progress[profileId], [lessonId]: now } } };
}

/** İlerleme haritasına bir sayı yazar; eskisinden büyükse (eşitlemede de büyük değer kalır). */
export function setProgressMax(d: AppData, profileId: string, key: string, value: number): AppData {
  const cur = d.progress[profileId]?.[key] ?? 0;
  if (!(value > cur)) return d;
  return { ...d, progress: { ...d.progress, [profileId]: { ...d.progress[profileId], [key]: value } } };
}

/** "Sen savun" akışı başına en iyi puan: ilerleme haritasında "savun:<akış>" anahtarıyla (eşitlemede büyüğü kalır). */
export const flowBestKey = (flowId: string) => 'savun:' + flowId;
export function recordFlowBest(d: AppData, profileId: string, flowId: string, pct: number): AppData {
  const k = flowBestKey(flowId);
  const cur = d.progress[profileId]?.[k] ?? 0;
  if (pct <= cur) return d;
  return { ...d, progress: { ...d.progress, [profileId]: { ...d.progress[profileId], [k]: pct } } };
}

/** Bir cevabı kaydeder (profil başına en yeni MAX_ANSWERS kayıt). */
export function recordAnswer(d: AppData, profileId: string, a: Omit<Answer, 'i' | 't'>, now = Date.now(), id = answerId()): AppData {
  const list = [...(d.answers[profileId] ?? []), { ...a, i: id, t: now }];
  return { ...d, answers: { ...d.answers, [profileId]: list.slice(-MAX_ANSWERS) } };
}

/** Oyun sonucu: en iyi skor ve oynama sayısı (higherIsBetter varsayılan). */
export function recordGame(d: AppData, profileId: string, game: GameId, score: number, now = Date.now()): AppData {
  const prev = d.games[profileId]?.[game];
  const stats: GameStats = { best: Math.max(prev?.best ?? 0, score), played: (prev?.played ?? 0) + 1, last: now };
  return { ...d, games: { ...d.games, [profileId]: { ...d.games[profileId], [game]: stats } } };
}

/** Tarayıcıdan verileri kendiliğinden silmemesini ister (destekleniyorsa). */
export async function requestPersistence(): Promise<boolean | null> {
  try {
    const sm = (globalThis.navigator as Navigator | undefined)?.storage;
    if (!sm?.persist) return null;
    if (await sm.persisted()) return true;
    return await sm.persist();
  } catch {
    return null;
  }
}

export type { ThemeId };
