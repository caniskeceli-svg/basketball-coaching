import { managedPlayer } from './workspace';

export type EventKind = 'lesson_open' | 'lesson_done' | 'progress' | 'answer' | 'game' | 'match' | 'tactic' | 'screen' | 'feature';
export type ActivityEvent = { id: string; kind: EventKind; ref: string; at: number; value?: number; details?: object; consent?: number };
type EventEntry = { key: string; player: string; event: ActivityEvent };
type TimeEntry = { key: string; player: string; second: number };
export type Entry = EventEntry | TimeEntry;
export const OUTBOX_EVENT = 'basket-taktik:platform-outbox';
export const isUsage = (entry: Entry): entry is EventEntry =>
  'event' in entry && (entry.event.kind === 'screen' || entry.event.kind === 'feature');

let db: Promise<IDBDatabase> | undefined;
let saveFailed = false;
export const outboxSaveFailed = () => saveFailed;

function open() {
  if (db) return db;
  db = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('basket-taktik-platform', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('outbox', { keyPath: 'key' }).createIndex('player', 'player');
    request.onsuccess = () => {
      request.result.onversionchange = () => { request.result.close(); db = undefined; };
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('outbox'));
  }).catch((error) => { db = undefined; throw error; });
  return db;
}

function complete(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}

async function put(entry: Entry) {
  const tx = (await open()).transaction('outbox', 'readwrite');
  const done = complete(tx);
  tx.objectStore('outbox').put(entry);
  await done;
}

function enqueue(entry: Entry) {
  void put(entry).then(() => { saveFailed = false; }).catch(() => { saveFailed = true; })
    .finally(() => window.dispatchEvent(new Event(OUTBOX_EVENT)));
}

const refPattern = /^[A-Za-z0-9][A-Za-z0-9:_.+-]{0,119}$/;
export function recordPlatformEvent(profileId: string | null, event: Omit<ActivityEvent, 'id' | 'at'> & Partial<Pick<ActivityEvent, 'id' | 'at'>>) {
  if (!managedPlayer || managedPlayer.id !== profileId || !refPattern.test(event.ref)) return;
  if ((event.kind === 'screen' || event.kind === 'feature') && !Number.isSafeInteger(event.consent)) return;
  const value = { ...event, id: event.id ?? crypto.randomUUID(), at: event.at ?? Date.now() };
  enqueue({ key: managedPlayer.id + ':e:' + value.id, player: managedPlayer.id, event: value });
}

/** Toplu olay kaydı (ör. yerel profil aktarımı); tek işlemde sıraya girer. */
export async function recordPlatformEvents(player: string, events: ActivityEvent[]) {
  if (!managedPlayer || managedPlayer.id !== player || !events.length) return;
  const tx = (await open()).transaction('outbox', 'readwrite');
  const done = complete(tx);
  const store = tx.objectStore('outbox');
  for (const event of events) {
    if (event.kind !== 'screen' && event.kind !== 'feature' && refPattern.test(event.ref))
      store.put({ key: player + ':e:' + event.id, player, event });
  }
  await done;
  window.dispatchEvent(new Event(OUTBOX_EVENT));
}

export function recordActiveSecond(second: number) {
  if (!managedPlayer) return;
  enqueue({ key: managedPlayer.id + ':t:' + second, player: managedPlayer.id, second });
}

export async function nextBatch(player: string, includeUsage = true): Promise<Entry[]> {
  const tx = (await open()).transaction('outbox');
  const index = tx.objectStore('outbox').index('player');
  const limit = 200;
  if (includeUsage) return new Promise((resolve, reject) => {
    const req=index.getAll(player,limit);
    req.onsuccess = () => resolve(req.result as Entry[]);
    req.onerror = () => reject(req.error);
  });
  // Eski sunucuya yalnız temel olayları gönder. İsteğe bağlı kayıtları sırada tut.
  return new Promise((resolve, reject) => {
    const entries: Entry[] = [];
    const req=index.openCursor(player);
    req.onsuccess = () => {
      const cursor=req.result;
      if (!cursor) { resolve(entries); return; }
      const entry=cursor.value as Entry;
      if (!isUsage(entry)) entries.push(entry);
      if (entries.length===limit) resolve(entries);
      else cursor.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

export async function acknowledged(entries: Entry[]) {
  const tx = (await open()).transaction('outbox', 'readwrite');
  const done = complete(tx);
  const store = tx.objectStore('outbox');
  for (const entry of entries) store.delete(entry.key);
  await done;
}

export function batchPayload(entries: Entry[]) {
  const events: ActivityEvent[] = [];
  const minutes = new Map<number, string[]>();
  for (const entry of entries) {
    if ('event' in entry) {
      events.push(entry.event);
    } else if (Number.isSafeInteger(entry.second) && entry.second >= 0) {
      const minute = Math.floor(entry.second / 60) * 60000;
      const mask = minutes.get(minute) ?? Array<string>(60).fill('0');
      mask[entry.second % 60] = '1';
      minutes.set(minute, mask);
    }
  }
  return { p_events: events, p_minutes: [...minutes].map(([at, mask]) => ({ at, mask: mask.join('') })) };
}
