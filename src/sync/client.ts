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
    return o && isValidCode(o.code) ? o : null;
  } catch {
    return null;
  }
}
function writeLocal(s: LocalSync | null) {
  try {
    if (s) localStorage.setItem(store.PREFIX + LOCAL_KEY, JSON.stringify(s));
    else localStorage.removeItem(store.PREFIX + LOCAL_KEY);
  } catch {
    /* yok say */
  }
}
export const familyCode = () => readLocal()?.code ?? null;
export const lastSync = () => readLocal()?.lastSync ?? 0;

type Fetch = typeof fetch;
async function rpc<T>(fn: string, body: unknown, f: Fetch = fetch): Promise<T> {
  const key = syncKey();
  const res = await f(`${syncUrl()}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    // Eski tip anon anahtar (JWT, "eyJ...") Authorization'a da konur; yeni "sb_publishable_..." anahtarı sadece apikey'de gider.
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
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

let running: Promise<void> | null = null;

/**
 * Bir eşitleme turu: sunucudakini al → yerel ile birleştir → yerele yaz →
 * değiştiyse sunucuya geri yaz (sürüm çakışırsa baştan dene).
 */
export function syncNow(f: Fetch = fetch): Promise<void> {
  if (!syncConfigured()) return Promise.resolve();
  const loc = readLocal();
  if (!loc) return Promise.resolve();
  if (running) return running;
  running = (async () => {
    setStatus('syncing');
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const got = await rpc<{ data: RemoteData; version: number } | null>('get_family', { p_code: loc.code }, f);
        const remote = got?.data ?? null;
        const version = got?.version ?? 0;
        applyingRemote = true;
        let merged: store.AppData;
        try {
          merged = store.update((d) => (remote ? mergeData(d, remote) : d));
        } finally {
          applyingRemote = false;
        }
        const out = toRemote(merged);
        if (remote && sameRemote(out, remote)) {
          writeLocal({ code: loc.code, version, lastSync: Date.now() });
          setStatus('ok');
          return;
        }
        const put = await rpc<{ ok: boolean; version?: number }>('put_family', { p_code: loc.code, p_data: out, p_version: version }, f);
        if (put.ok) {
          writeLocal({ code: loc.code, version: put.version ?? version + 1, lastSync: Date.now() });
          setStatus('ok');
          return;
        }
        // Başka bir cihaz araya girdi: yeniden al ve birleştir.
      }
      setStatus('error');
    } catch {
      setStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error');
    } finally {
      running = null;
    }
  })();
  return running;
}

/** Bu cihaz için yeni aile kodu oluşturur (ilk cihaz). */
export function startFamily(): string {
  const code = newFamilyCode();
  writeLocal({ code, version: 0, lastSync: 0 });
  void syncNow();
  return code;
}

/** Başka cihazdaki aileye katıl: buradaki veriler de o aileyle birleşir, hiçbir şey silinmez. */
export function joinFamily(code: string, f: Fetch = fetch): Promise<void> {
  const c = normalizeCode(code);
  if (!isValidCode(c)) return Promise.reject(new Error('bad code'));
  store.safetySnapshot('before-join');
  writeLocal({ code: c, version: 0, lastSync: 0 });
  return syncNow(f);
}

/** Bu cihazı aileden çıkar (veriler cihazda kalır, sunucudakiler silinmez). */
export function leaveFamily(): void {
  writeLocal(null);
  setStatus('off');
}

export const familyLink = (appUrl: string, code: string) => appUrl.split('#')[0] + '#/aile/' + normalizeCode(code);

// ---------------------------------------------------------------------------
// Sunucudaki günlük yedekler (supabase/002_backups.sql)

export type ServerBackup = { day: string; profiles: number; plays: number };

/** Son 30 günün yedek listesi. Sunucuda yedekleme kurulmamışsa null. */
export async function listServerBackups(f: Fetch = fetch): Promise<ServerBackup[] | null> {
  const loc = readLocal();
  if (!syncConfigured() || !loc) return null;
  try {
    return await rpc<ServerBackup[]>('list_family_backups', { p_code: loc.code }, f);
  } catch {
    return null;
  }
}

/** Bir günün yedeğine döner: cihazda uygulanır, sonra eşitlemeyle bütün cihazlara yayılır. */
export async function restoreServerBackup(day: string, f: Fetch = fetch): Promise<boolean> {
  const loc = readLocal();
  if (!syncConfigured() || !loc) return false;
  const data = await rpc<unknown>('get_family_backup', { p_code: loc.code, p_day: day }, f);
  const target = store.salvage({ ...store.emptyData(), ...(data as object), version: 2 })?.data;
  if (!data || !target) return false;
  store.safetySnapshot('before-server-restore');
  store.update((cur) => store.replaceWith(cur, target));
  await syncNow(f);
  return true;
}
