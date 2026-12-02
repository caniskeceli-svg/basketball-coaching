import { mergeData, sameRemote, toRemote, type RemoteData } from './merge';
import * as store from '../state/store';

/**
 * Supabase üzerinden aile verisini eşitler. Hesap/şifre yok: veri, tahmin edilemeyen
 * bir "aile kodu" altında durur. Tabloya doğrudan erişim kapalı; sadece iki fonksiyon
 * (get_family / put_family) çağrılabilir, böylece kodu bilmeyen kimse veriyi listeleyemez.
 */

/** Supabase adresi ve herkese açık (anon) anahtar: .env.production içinde. Anon anahtar gizli değildir. */
const syncUrl = () => ((import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '').replace(/\/$/, '');
const syncKey = () => (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';
export const syncConfigured = () => !!syncUrl() && !!syncKey();

const LOCAL_KEY = 'sync.v1';
type LocalSync = { code: string; version: number; lastSync: number };

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // karışan harfler yok (0/O, 1/I)
export function newFamilyCode(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  return [...rand(12)].map((b) => ALPHABET[b % ALPHABET.length]).join('');
}
export const normalizeCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const isValidCode = (s: string) => /^[A-Z0-9]{12}$/.test(normalizeCode(s));
export const formatCode = (c: string) => normalizeCode(c).replace(/(.{4})(?=.)/g, '$1-');

function readLocal(): LocalSync | null {
  try {
    const raw = localStorage.getItem(store.PREFIX + LOCAL_KEY);
    const o = raw ? (JSON.parse(raw) as LocalSync) : null;
    return o && typeof o.code === 'string' && isValidCode(o.code) ? {
      code: normalizeCode(o.code),
      version: Number.isSafeInteger(o.version) && o.version >= 0 ? o.version : 0,
      lastSync: typeof o.lastSync === 'number' && Number.isFinite(o.lastSync) ? o.lastSync : 0,
    } : null;
  } catch {
    return null;
  }
}
function writeLocal(s: LocalSync | null): boolean {
  try {
    if (s) localStorage.setItem(store.PREFIX + LOCAL_KEY, JSON.stringify(s));
    else localStorage.removeItem(store.PREFIX + LOCAL_KEY);
    return true;
  } catch {
    return false;
  }
}
export const familyCode = () => readLocal()?.code ?? null;
export const lastSync = () => readLocal()?.lastSync ?? 0;

type Fetch = typeof fetch;
async function rpc<T>(fn: string, body: unknown, f: Fetch, signal?: AbortSignal): Promise<T> {
  const key = syncKey();
  const res = await f(`${syncUrl()}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    // Eski tip anon anahtar (JWT, "eyJ...") Authorization'a da konur; yeni "sb_publishable_..." anahtarı sadece apikey'de gider.
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(`sync ${fn} ${res.status}`);
  return (await res.json()) as T;
}

export type SyncStatus = 'off' | 'syncing' | 'ok' | 'offline' | 'error';
let status: SyncStatus = 'off';
const listeners = new Set<(s: SyncStatus) => void>();
const setStatus = (s: SyncStatus) => {
  status = s;
  listeners.forEach((l) => l(s));
};
export const getStatus = () => status;
export const onStatus = (l: (s: SyncStatus) => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Eşitlemenin kendi yazdığı değişiklik yeniden eşitlemeyi tetiklemesin. */
let applyingRemote = false;
export const isApplyingRemote = () => applyingRemote;

type Operation = {
  mode: 'sync' | 'join' | 'create';
  code: string;
  previous: LocalSync | null;
  controller: AbortController;
  result?: Promise<boolean>;
};
let running: Operation | null = null;
let connectionEpoch = 0;

function cancelRunning() {
  const old = running;
  running = null;
  old?.controller.abort();
}

function localCode(s: LocalSync | null): string | null {
  return s?.code ?? null;
}

function isCurrent(op: Operation): boolean {
  return running === op && localCode(op.previous) === familyCode();
}

function assertCurrent(op: Operation) {
  if (!isCurrent(op) || op.controller.signal.aborted) throw new Error('sync cancelled');
}

function readRemote(value: unknown): RemoteData {
  if (!store.isRecord(value) || !Array.isArray(value.profiles) || !Array.isArray(value.myPlays)) throw new Error('sync data');
  const parsed = store.salvage({ ...value, version: 2 });
  if (!parsed || parsed.dropped.length) throw new Error('sync data');
  return toRemote(parsed.data);
}

function finishSync(op: Operation, data: RemoteData, version: number) {
  assertCurrent(op);
  const current = store.load();
  if (!current.writable || (op.mode === 'join' && !store.safetySnapshot('before-join'))) throw new Error('sync storage');
  const before = readLocal();
  if (!writeLocal({ code: op.code, version, lastSync: Date.now() })) throw new Error('sync storage');
  applyingRemote = true;
  try {
    if (!sameRemote(toRemote(current.data), data)) {
      store.update((d) => mergeData(d, data));
      if (!store.lastWriteSucceeded()) throw new Error('sync storage');
    }
  } catch (error) {
    writeLocal(before);
    throw error;
  } finally {
    applyingRemote = false;
  }
  setStatus('ok');
}

async function exchange(op: Operation, f: Fetch): Promise<boolean> {
  const { code, mode, previous, controller } = op;
  const timer = setTimeout(() => controller.abort(), 15_000);
  let finished = false;
  setStatus('syncing');
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const found = await rpc<unknown>('get_family', { p_code: code }, f, controller.signal);
      assertCurrent(op);
      if ((found === null && (mode === 'join' || (mode === 'sync' && previous?.version !== 0))) || (found !== null && mode === 'create')) break;
      if (found !== null && (!store.isRecord(found) || typeof found.version !== 'number' || !Number.isSafeInteger(found.version) || found.version < 1)) throw new Error('sync version');
      const remote = found ? readRemote(found.data) : null;
      const local = store.load();
      if (!local.writable) throw new Error('sync storage');
      const merged = toRemote(remote ? mergeData(local.data, remote) : local.data);
      const version = typeof found?.version === 'number' ? found.version : 0;
      if (remote && sameRemote(merged, remote)) {
        finishSync(op, merged, version);
        finished = true;
        return true;
      }
      const put = await rpc<{ ok: boolean; version?: number }>('put_family', { p_code: code, p_data: merged, p_version: version }, f, controller.signal);
      assertCurrent(op);
      if (put?.ok === true) {
        finishSync(op, merged, put.version ?? version + 1);
        finished = true;
        return true;
      }
      // Sürüm çakışırsa güncel sunucu ve yerel veriyi yeniden oku.
    }
  } catch {
    // Ayrılan veya ailesi değişen cihaz önceki işlemden durum almaz.
  } finally {
    clearTimeout(timer);
    if (running === op) {
      if (!finished && isCurrent(op)) setStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error');
      running = null;
    }
  }
  return false;
}

function begin(mode: Operation['mode'], code: string, f: Fetch): Promise<boolean> {
  cancelRunning();
  if (mode !== 'sync') connectionEpoch++;
  const op: Operation = { code, mode, previous: readLocal(), controller: new AbortController() };
  running = op;
  op.result = exchange(op, f);
  return op.result;
}

export function syncNow(f: Fetch = fetch): Promise<boolean> {
  if (!syncConfigured()) return Promise.resolve(false);
  if (running?.result && isCurrent(running)) return running.result;
  const loc = readLocal();
  return loc ? begin('sync', loc.code, f) : Promise.resolve(false);
}

/** Kullanıcı başlattıktan ve kayıt sunucudan onaylandıktan sonra kodu göster. */
export async function startFamily(f: Fetch = fetch): Promise<string> {
  const code = newFamilyCode();
  if (!syncConfigured() || familyCode() || !await begin('create', code, f)) throw new Error('family create');
  return code;
}

export async function joinFamily(code: string, f: Fetch = fetch): Promise<void> {
  const c = normalizeCode(code);
  if (!syncConfigured() || !isValidCode(c) || !await begin('join', c, f)) throw new Error('family join');
}

export function cancelFamilyJoin(): void {
  if (running?.mode !== 'join') return;
  cancelRunning();
  connectionEpoch++;
  setStatus('off');
}

/** Bu cihazın bağlantısını kaldırır. Kullanıcının cihazdaki verisi yerinde kalır. */
export function leaveFamily(): boolean {
  cancelRunning();
  connectionEpoch++;
  const saved = writeLocal(null);
  setStatus(saved ? 'off' : 'error');
  return saved;
}

export const familyLink = (appUrl: string, code: string) => appUrl.split('#')[0] + '#/aile/' + normalizeCode(code);

// ---------------------------------------------------------------------------
// Sunucudaki günlük yedekler (supabase/002_backups.sql)

export type ServerBackup = { day: string; profiles: number; plays: number };

/** Geçerli aileye ait sunucu yedekleri. */
export async function listServerBackups(f: Fetch = fetch): Promise<ServerBackup[] | null> {
  const loc = readLocal();
  if (!syncConfigured() || !loc) return null;
  try {
    const epoch = connectionEpoch;
    const result = await rpc<ServerBackup[]>('list_family_backups', { p_code: loc.code }, f, AbortSignal.timeout(15_000));
    return epoch === connectionEpoch && familyCode() === loc.code && Array.isArray(result)
      ? result.filter((b) => b && /^\d{4}-\d{2}-\d{2}$/.test(b.day) && Number.isSafeInteger(b.profiles) && Number.isSafeInteger(b.plays))
      : null;
  } catch {
    return null;
  }
}

/** Bir günün yedeğine döner: cihazda uygulanır, sonra eşitlemeyle bütün cihazlara yayılır. */
export async function restoreServerBackup(day: string, f: Fetch = fetch): Promise<boolean> {
  const loc = readLocal();
  if (!syncConfigured() || !loc || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  cancelRunning();
  const epoch = connectionEpoch;
  try {
    const raw = await rpc<unknown>('get_family_backup', { p_code: loc.code, p_day: day }, f, AbortSignal.timeout(15_000));
    if (epoch !== connectionEpoch || familyCode() !== loc.code || raw === null) return false;
    const target = { ...store.emptyData(), ...readRemote(raw) };
    cancelRunning();
    if (!store.restoreData((cur) => store.replaceWith(cur, target), 'before-server-restore')) return false;
    return await syncNow(f);
  } catch {
    return false;
  }
}
