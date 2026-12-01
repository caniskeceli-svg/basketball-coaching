import { z } from 'zod';
import { answerId, cleanAnswers, mergeAnswers, MAX_ANSWERS, type Answer } from '../stats/answers';
import { playSchema, POSITIONS, type Play, type Position } from '../plays/schema';
import { TEAM_COLOR_IDS, type TeamColorId, type ThemeId } from './theme';

/**
 * Uygulamanın kalıcı verisi: tek bir anahtarda, sürüm numaralı.
 *
 * Veri kaybını önleyen kurallar:
 *  1. Okunamayan ya da bozuk veri ASLA üzerine yazılmaz: önce "karantina"ya kopyalanır.
 *  2. Bozuk kayıtlar tek tek ayıklanır; sağlam olanlar korunur.
 *  3. Her yazma "oku → değiştir → yaz" biçimindedir: başka sekmenin yazdığı kaybolmaz.
 *  4. Günlük otomatik yedek (bugün ve önceki gün) ve silmeden önce güvenlik yedeği alınır.
 *  5. Eski (v1, tek profilli) veri kayıpsız taşınır; eski anahtarlar silinmez.
 */

export const PREFIX = 'basket-taktik.';
export const DATA_KEY = 'data.v2';
const BACKUP_TODAY = 'backup.today';
const BACKUP_PREV = 'backup.prev';
const BACKUP_SAFETY = 'backup.safety';
const CORRUPT_PREFIX = 'corrupt.';
export const STORE_EVENT = 'basket-taktik:store';

export const GAME_IDS = ['sut-ustasi', 'pas-yolu', 'slalom', 'iki-mi-uc-mu', 'ribaund-kap', 'hakem-ol', 'sut-merdiveni', 'ucluk-yarismasi', 'smac', 'funderstruck', 'like', 'canli-savun', 'top-surme', 'funder-hikaye'] as const;
// Not: 'ribaund-kap' oyunu kaldırıldı; eski skorlar silinmesin diye kimlik listede kalır.
export type GameId = (typeof GAME_IDS)[number];

const positionSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.null()]);

export const profileSchema = z.object({
  id: z.string().min(1).max(40),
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

export type LoadResult = { data: AppData; problems: string[]; source: 'v2' | 'v1' | 'backup' | 'empty' };

/** Ham nesneyi AppData'ya çevirir; bozuk kayıtları atar ama nedenlerini döndürür. */
export function salvage(raw: unknown): { data: AppData; dropped: unknown[] } | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (o.version !== 2) return null;
  const dropped: unknown[] = [];
  const profiles: Profile[] = [];
  for (const p of Array.isArray(o.profiles) ? o.profiles : []) {
    const r = profileSchema.safeParse(p);
    if (r.success && !profiles.some((x) => x.id === r.data.id)) profiles.push(r.data);
    else dropped.push(p);
  }
  const myPlays: Play[] = [];
  for (const p of Array.isArray(o.myPlays) ? o.myPlays : []) {
    const r = playSchema.safeParse(p);
    if (r.success) myPlays.push(r.data);
    else dropped.push(p);
  }
  const games: AppData['games'] = {};
  if (o.games && typeof o.games === 'object') {
    for (const [pid, g] of Object.entries(o.games as Record<string, unknown>)) {
      if (!g || typeof g !== 'object') continue;
      const out: Partial<Record<GameId, GameStats>> = {};
      for (const gid of GAME_IDS) {
        const r = gameStatsSchema.safeParse((g as Record<string, unknown>)[gid]);
        if (r.success) out[gid] = r.data;
      }
      games[pid] = out;
    }
  }
  const activeId = typeof o.activeId === 'string' && profiles.some((p) => p.id === o.activeId) ? o.activeId : profiles[0]?.id ?? null;
  const numMap = (v: unknown): Record<string, number> =>
    v && typeof v === 'object' ? Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, n]) => typeof n === 'number' && Number.isFinite(n))) as Record<string, number> : {};
  return {
    data: {
      version: 2,
      profiles,
      activeId,
      myPlays,
      games,
      progress:
        o.progress && typeof o.progress === 'object'
          ? Object.fromEntries(Object.entries(o.progress as Record<string, unknown>).map(([pid, m]) => [pid, numMap(m)]))
          : {},
      answers:
        o.answers && typeof o.answers === 'object'
          ? Object.fromEntries(Object.entries(o.answers as Record<string, unknown>).map(([pid, l]) => [pid, cleanAnswers(l)]))
          : {},
      stamps: numMap(o.stamps),
      deleted: numMap(o.deleted),
      updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : 0,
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
  const p = parse(rawProfile) as Record<string, unknown> | null;
  const s = (parse(getRaw('settings')) ?? {}) as Record<string, unknown>;
  const data = emptyData();
  if (p && typeof p === 'object') {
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
  return data;
}

const quarantined = new Set<string>();
function quarantine(raw: string, why: string): void {
  if (quarantined.has(raw)) return; // aynı bozuk veriyi bir kez saklamak yeter
  quarantined.add(raw);
  setRaw(CORRUPT_PREFIX + Date.now() + '-' + quarantined.size, JSON.stringify({ why, raw }));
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
    return s ? { date: b.date ?? '', data: s.data } : null;
  } catch {
    return null;
  }
}

/** Veriyi okur. Hiçbir durumda depolamaya yazmaz (karantina hariç). */
export function load(): LoadResult {
  const raw = getRaw(DATA_KEY);
  if (raw === null) {
    const m = migrateV1();
    return m ? { data: m, problems: [], source: 'v1' } : { data: emptyData(), problems: [], source: 'empty' };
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
      quarantine(JSON.stringify(s.dropped), 'dropped-items');
      return { data: s.data, problems: ['dropped'], source: 'v2' };
    }
    return { data: s.data, problems: [], source: 'v2' };
  }
  // Tamamen okunamadı: kopyasını sakla, yedekten dön.
  quarantine(raw, 'unreadable');
  for (const k of [BACKUP_TODAY, BACKUP_PREV, BACKUP_SAFETY]) {
    const b = parseBackup(k);
    if (b) return { data: b.data, problems: ['restored'], source: 'backup' };
  }
  return { data: emptyData(), problems: ['lost'], source: 'empty' };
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
  if (cur) setRaw(BACKUP_PREV, cur);
  setRaw(BACKUP_TODAY, JSON.stringify({ date: today(now), raw: prevRaw }));
}

let lastWriteOk = true;
export const lastWriteSucceeded = () => lastWriteOk;

/**
 * Oku → değiştir → yaz. fn her zaman depolamadaki en güncel veriyle çağrılır,
 * böylece başka bir sekmenin yaptığı değişiklik ezilmez.
 * Veri okunamaz durumdaysa (karantinaya alındıysa) yedekten gelen veri temel alınır.
 */
export function update(fn: (d: AppData) => AppData, now = Date.now()): AppData {
  const prevRaw = getRaw(DATA_KEY);
  const cur = load().data;
  const next: AppData = { ...fn(structuredClone(cur)), version: 2, updatedAt: now };
  rotateDaily(prevRaw, now);
  lastWriteOk = setRaw(DATA_KEY, JSON.stringify(next));
  globalThis.dispatchEvent?.(new Event(STORE_EVENT));
  return next;
}

/** Riskli bir işlemden (silme, geri yükleme) önce güvenlik yedeği. */
export function safetySnapshot(label: string, now = Date.now()): void {
  const raw = getRaw(DATA_KEY);
  if (raw) setRaw(BACKUP_SAFETY, JSON.stringify({ date: new Date(now).toISOString(), label, raw }));
}

export type BackupInfo = { key: 'today' | 'prev' | 'safety'; date: string; profiles: number; plays: number };

export function listBackups(): BackupInfo[] {
  const out: BackupInfo[] = [];
  for (const [key, k] of [['today', BACKUP_TODAY], ['prev', BACKUP_PREV], ['safety', BACKUP_SAFETY]] as const) {
    const b = parseBackup(k);
    if (b) out.push({ key, date: b.date, profiles: b.data.profiles.length, plays: b.data.myPlays.length });
  }
  return out;
}

export function restoreBackup(key: BackupInfo['key']): boolean {
  const b = parseBackup(key === 'today' ? BACKUP_TODAY : key === 'prev' ? BACKUP_PREV : BACKUP_SAFETY);
  if (!b) return false;
  safetySnapshot('before-restore');
  update((cur) => replaceWith(cur, b.data));
  return true;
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

/**
 * Tek seferlik sıfırlama: RESET_EPOCH değiştirilince her cihaz bir sonraki açılışta
 * eski bütün verilerini (aile kodu dahil) siler ve sıfırdan başlar. Her cihazda bir kez çalışır.
 * Yeni bir toplu sıfırlama gerekmedikçe bu değer DEĞİŞTİRİLMEZ.
 */
export const RESET_EPOCH = '2026-11-30';
/** Bu andan SONRA oluşturulan profiller sıfırlamadan etkilenmez (eski sürümde oluşturulmuş olsalar da). */
export const RESET_AT = Date.parse('2026-11-30T09:06:00Z');
const EPOCH_KEY = 'epoch';

export function applyResetEpoch(): boolean {
  const s = ls();
  if (!s) return false;
  if (getRaw(EPOCH_KEY) === RESET_EPOCH) return false;
  let hadData = false;
  for (let i = 0; i < s.length; i++) if (s.key(i)?.startsWith(PREFIX)) hadData = true;
  const cur = getRaw(DATA_KEY);
  let parsed: unknown = null;
  try {
    parsed = cur ? JSON.parse(cur) : null;
  } catch {
    parsed = null;
  }
  const fresh = salvage(parsed)?.data;
  if (fresh && fresh.profiles.some((p) => p.createdAt >= RESET_AT)) {
    // Sıfırlamadan sonra oluşturulmuş profil var: onu koru, sadece eskileri sil.
    const old = fresh.profiles.filter((p) => p.createdAt < RESET_AT).map((p) => p.id);
    if (old.length) update((d) => old.reduce((acc, id) => removeProfile(acc, id), d));
    setRaw(EPOCH_KEY, RESET_EPOCH);
    return old.length > 0;
  }
  if (hadData) wipeEverything();
  setRaw(EPOCH_KEY, RESET_EPOCH);
  return hadData;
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
export function recordAnswer(d: AppData, profileId: string, a: Omit<Answer, 'i' | 't'>, now = Date.now()): AppData {
  const list = [...(d.answers[profileId] ?? []), { ...a, i: answerId(), t: now }];
  return { ...d, answers: { ...d.answers, [profileId]: list.slice(-MAX_ANSWERS) } };
}

/** Oyun sonucu: en iyi skor ve oynama sayısı (higherIsBetter varsayılan). */
export function recordGame(d: AppData, profileId: string, game: GameId, score: number, now = Date.now()): AppData {
  const prev = d.games[profileId]?.[game];
  const stats: GameStats = { best: Math.max(prev?.best ?? 0, score), played: (prev?.played ?? 0) + 1, last: now };
  return { ...d, games: { ...d.games, [profileId]: { ...d.games[profileId], [game]: stats } } };
}

// ---------------------------------------------------------------------------
// Yedek dosyası (dışa/içe aktarma). Çocuğun adı ve forma numarası dosyaya GİRMEZ.

export const BACKUP_FORMAT = 'basket-taktik-yedek';

export function exportBackup(d: AppData, now = Date.now()): string {
  return JSON.stringify({
    format: BACKUP_FORMAT,
    version: 2,
    exportedAt: new Date(now).toISOString(),
    profiles: d.profiles.map(({ name: _n, jersey: _j, ...rest }) => rest),
    myPlays: d.myPlays,
    games: d.games,
    progress: d.progress,
    answers: d.answers,
  });
}

/** Yedek dosyasını mevcut veriyle birleştirir. Var olan profillerin adları korunur. */
export function importBackup(d: AppData, json: string, placeholderName: (i: number) => string): AppData | null {
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (o.format !== BACKUP_FORMAT) return null;
  let next = { ...d, profiles: [...d.profiles], myPlays: [...d.myPlays], games: { ...d.games }, progress: { ...d.progress }, answers: { ...d.answers } };
  const inAnswers = salvage({ version: 2, answers: o.answers })?.data.answers ?? {};
  for (const [pid, l] of Object.entries(inAnswers)) next.answers[pid] = mergeAnswers(next.answers[pid], l);
  const inProgress = salvage({ version: 2, progress: o.progress })?.data.progress ?? {};
  for (const [pid, m] of Object.entries(inProgress)) {
    const cur = { ...next.progress[pid] };
    for (const [k, v] of Object.entries(m)) cur[k] = Math.max(cur[k] ?? 0, v);
    next.progress[pid] = cur;
  }
  let n = 0;
  for (const raw of Array.isArray(o.profiles) ? o.profiles : []) {
    const existing = next.profiles.find((p) => p.id === (raw as { id?: string }).id);
    const r = profileSchema.safeParse({ ...(raw as object), name: existing?.name ?? placeholderName(++n), jersey: existing?.jersey ?? '' });
    if (r.success) next = upsertProfile(next, r.data, false);
  }
  for (const raw of Array.isArray(o.myPlays) ? o.myPlays : []) {
    const r = playSchema.safeParse(raw);
    if (r.success) next = upsertPlay(next, r.data);
  }
  const sal = salvage({ version: 2, profiles: [], games: o.games });
  for (const [pid, g] of Object.entries(sal?.data.games ?? {})) {
    const merged = { ...next.games[pid] };
    for (const [gid, st] of Object.entries(g) as [GameId, GameStats][]) {
      const cur = merged[gid];
      merged[gid] = cur ? { best: Math.max(cur.best, st.best), played: Math.max(cur.played, st.played), last: Math.max(cur.last, st.last) } : st;
    }
    next.games[pid] = merged;
  }
  if (!next.activeId) next.activeId = next.profiles[0]?.id ?? null;
  return next;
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
