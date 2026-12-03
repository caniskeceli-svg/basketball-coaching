import { FamilyError, gateway, syncConfigured, type FamilyFailure } from './auth';
import { mergeData, sameRemote, toRemote, type RemoteData } from './merge';
import * as store from '../state/store';

export { syncConfigured } from './auth';
export const CONNECTION_KEY = store.PREFIX + 'sync.v2';
const LOCK_KEY = 'basket-taktik.family.v2';

export type Binding = { familyId: string; deviceId: string; role: 'owner' | 'device' };
type Connection = Binding & { lastSync: number };
export type SyncStatus = 'off' | 'syncing' | 'ok' | 'offline' | 'error' | 'invalid' | 'revoked' | 'limited';
export type Invite = { code: string; expiresAt: string };
export type Device = { id: string; role: Binding['role']; label: string; createdAt: string; current: boolean };
export type ServerBackup = { day: string; profiles: number; plays: number };

export const normalizeCode = (value: string) => value.toUpperCase().replace(/[\s-]/g, '');
export const isValidCode = (value: string) => /^[A-F0-9]{20}$/.test(normalizeCode(value));
export const formatCode = (value: string) => normalizeCode(value).replace(/(.{4})(?=.)/g, '$1-');
export const familyFailure = (error: unknown): FamilyFailure => error instanceof FamilyError ? error.kind : 'network';

function isBinding(value: unknown): value is Binding {
  return store.isRecord(value) && store.isUuid(value.familyId) && store.isUuid(value.deviceId)
    && (value.role === 'owner' || value.role === 'device');
}
function parseBinding(value: unknown): Binding {
  if (!isBinding(value)) {
    const state = store.isRecord(value) && value.state;
    throw new FamilyError(state === 'missing' ? 'missing' : 'unavailable');
  }
  return { familyId: value.familyId, deviceId: value.deviceId, role: value.role };
}
export function familyConnection(): Connection | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(CONNECTION_KEY) ?? 'null');
    return isBinding(value) && 'lastSync' in value && typeof value.lastSync === 'number' ? { ...parseBinding(value), lastSync: value.lastSync } : null;
  } catch {
    return null;
  }
}
function saveConnection(binding: Binding | null, time = 0) {
  try {
    if (binding) localStorage.setItem(CONNECTION_KEY, JSON.stringify({ ...binding, lastSync: time }));
    else localStorage.removeItem(CONNECTION_KEY);
  } catch {
    throw new FamilyError('storage');
  }
}
export function hasLegacyFamily(): boolean {
  try { return localStorage.getItem(store.PREFIX + 'sync.v1') !== null; }
  catch { return false; }
}

let status: SyncStatus = 'off';
const listeners = new Set<() => void>();
function setStatus(value: SyncStatus) {
  status = value;
  listeners.forEach((listener) => listener());
}
export const getStatus = () => status;
export function onStatus(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
let applyingRemote = false;
export const isApplyingRemote = () => applyingRemote;

let queue: Promise<unknown> = Promise.resolve();
async function serialized<T>(run: () => Promise<T>): Promise<T> {
  if (globalThis.navigator?.locks) return await navigator.locks.request(LOCK_KEY, { signal: AbortSignal.timeout(35_000) }, run);
  const result = queue.then(run);
  queue = result.catch(() => undefined);
  return result;
}
function current(binding: Binding) {
  const connection = familyConnection();
  return connection?.deviceId === binding.deviceId && connection.familyId === binding.familyId;
}
function assertCurrent(binding: Binding, signal?: AbortSignal) {
  signal?.throwIfAborted();
  if (!current(binding)) throw new FamilyError('access');
}
function writableFamily(binding: Binding): store.AppData {
  const local = store.load();
  if (!local.writable || local.data.familyScope !== binding.familyId) throw new FamilyError('storage');
  return local.data;
}
function salvageRemote(value: unknown) {
  return store.isRecord(value) ? store.salvage({ ...value, version: 2 }) : null;
}
function readRemote(value: unknown): RemoteData {
  const parsed = salvageRemote(value);
  if (!parsed || parsed.dropped.length) throw new FamilyError('invalid');
  return toRemote(parsed.data);
}
async function getRemoteEnvelope(binding: Binding, signal?: AbortSignal) {
  const value = await gateway.rpc('get', { p_family: binding.familyId }, signal);
  if (!store.isRecord(value) || typeof value.version !== 'number' || !Number.isSafeInteger(value.version) || value.version < 1) {
    throw new FamilyError('invalid');
  }
  return { version: value.version, data: value.data };
}
function applyRemote<T>(run: () => T): T {
  applyingRemote = true;
  try { return run(); }
  finally { applyingRemote = false; }
}

let activeSync: { controller: AbortController; result: Promise<boolean> } | null = null;
async function exchange(binding: Binding, signal: AbortSignal): Promise<boolean> {
  assertCurrent(binding, signal);
  writableFamily(binding);
  setStatus('syncing');
  for (let attempt = 0; attempt < 4; attempt++) {
    const remote = await getRemoteEnvelope(binding, signal);
    assertCurrent(binding, signal);
    const data = readRemote(remote.data);
    const merged = toRemote(mergeData(writableFamily(binding), data));
    if (!sameRemote(merged, data)) {
      const put = await gateway.rpc('put', { p_family: binding.familyId, p_data: merged, p_version: remote.version }, signal);
      assertCurrent(binding, signal);
      if (!store.isRecord(put) || put.ok !== true) continue;
    }
    const local = writableFamily(binding);
    if (!sameRemote(toRemote(local), merged)) {
      applyRemote(() => {
        // A local edit may have been recorded while the write was in flight.
        store.update((data) => data.familyScope === binding.familyId ? mergeData(data, merged) : data);
        if (!store.lastWriteSucceeded()) throw new FamilyError('storage');
      });
    }
    saveConnection(binding, Date.now());
    setStatus('ok');
    return true;
  }
  throw new FamilyError('conflict');
}

export function syncNow(): Promise<boolean> {
  const binding = familyConnection();
  if (!syncConfigured() || !binding || status === 'revoked') return Promise.resolve(false);
  if (activeSync) return activeSync.result;
  const controller = new AbortController();
  const result = serialized(() => exchange(binding, AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)])))
    .catch((error) => {
      if (!controller.signal.aborted && current(binding)) {
        const kind = familyFailure(error);
        setStatus(kind === 'access' ? 'revoked' : kind === 'limited' || kind === 'invalid' ? kind : globalThis.navigator?.onLine === false ? 'offline' : 'error');
      }
      return false;
    }).finally(() => { if (activeSync?.controller === controller) activeSync = null; });
  activeSync = { controller, result };
  return result;
}

export function connectionChanged() {
  activeSync?.controller.abort();
  activeSync = null;
  setStatus('off');
  void syncNow();
}

function canConnect(signal?: AbortSignal) {
  signal?.throwIfAborted();
  if (familyConnection()) throw new FamilyError('linked');
  if (!store.load().writable) throw new FamilyError('storage');
}

async function attach(binding: Binding, keepCurrent: boolean, signal?: AbortSignal) {
  const { data } = await getRemoteEnvelope(binding, signal);
  canConnect(signal);
  const parsed = salvageRemote(data);
  const damaged = !parsed || parsed.dropped.length > 0;
  if (damaged && binding.role !== 'owner') throw new FamilyError('invalid');
  applyRemote(() => {
    // Veli yeni cihazdan da yedek yönetimine ulaşabilsin. Normal eşitleme bozuk veriyi yazmaz.
    const target = parsed ? mergeData(store.emptyData(), toRemote(parsed.data)) : store.emptyData();
    if (!store.switchFamilyData(binding.familyId, target, keepCurrent && !store.load().data.familyScope)) {
      throw new FamilyError('storage');
    }
    saveConnection(binding, damaged ? 0 : Date.now());
  });
  setStatus(damaged ? 'invalid' : 'ok');
}

export const requestOwnerCode = (email: string) => gateway.emailCode(email.trim());

export function openOwner(email: string, otp: string, label: string, create: boolean, seed: boolean, signal?: AbortSignal) {
  return serialized(async () => {
    canConnect(signal);
    await gateway.verifyEmail(email.trim(), otp.trim());
    canConnect(signal);
    const local = store.load().data;
    const share = create && seed && !local.familyScope;
    const result = await gateway.rpc('open', { p_label: label, p_create: create, ...(share ? { p_data: toRemote(local) } : {}) }, signal);
    await attach(parseBinding(result), share && store.isRecord(result) && result.created === true, signal);
  });
}

export function joinFamily(code: string, label: string, signal?: AbortSignal) {
  return serialized(async () => {
    canConnect(signal);
    if (!isValidCode(code)) throw new FamilyError('unavailable');
    const identity = await gateway.identity();
    if (identity === 'owner') throw new FamilyError('linked');
    if (!identity) await gateway.anonymous();
    canConnect(signal);
    const result = await gateway.rpc('redeem', { p_code: normalizeCode(code), p_label: label }, signal);
    await attach(parseBinding(result), false, signal);
  });
}

export function resumeFamily(signal?: AbortSignal) {
  return serialized(async () => {
    canConnect(signal);
    if (!await gateway.identity()) throw new FamilyError('missing');
    const result = await gateway.rpc('context', {}, signal);
    if (result === null) throw new FamilyError('missing');
    await attach(parseBinding(result), false, signal);
  });
}

export function leaveFamily(): Promise<boolean> {
  activeSync?.controller.abort();
  return serialized(async () => {
    const binding = familyConnection();
    saveConnection(null);
    setStatus('off');
    try {
      const pending = !binding && await gateway.identity() ? await gateway.rpc('context') : null;
      const target = binding ?? (isBinding(pending) ? pending : null);
      if (!target) return true;
      return await gateway.rpc('disconnect', { p_family: target.familyId }) === true;
    } catch {
      return false;
    } finally {
      await gateway.signOut();
    }
  });
}

function ownerAction<T>(run: (binding: Binding) => Promise<T>) {
  return serialized(async () => {
    const binding = familyConnection();
    if (binding?.role !== 'owner') throw new FamilyError('access');
    try {
      const result = await run(binding);
      assertCurrent(binding);
      return result;
    } catch (error) {
      if (current(binding) && familyFailure(error) === 'access') setStatus('revoked');
      throw error;
    }
  });
}

export const issueInvite = () => ownerAction(async (binding): Promise<Invite> => {
  const result = await gateway.rpc('issue', { p_family: binding.familyId });
  if (!store.isRecord(result) || typeof result.code !== 'string' || !isValidCode(result.code)
    || typeof result.expiresAt !== 'string' || !Number.isFinite(Date.parse(result.expiresAt))) throw new FamilyError('invalid');
  return { code: result.code, expiresAt: result.expiresAt };
});
export const cancelInvite = () => ownerAction((binding) => gateway.rpc('cancel_invite', { p_family: binding.familyId }));
export const revokeDevice = (id: string) => ownerAction((binding) => gateway.rpc('revoke', { p_family: binding.familyId, p_device: id }));
export const listDevices = () => ownerAction(async (binding): Promise<Device[]> => {
  const result = await gateway.rpc('devices', { p_family: binding.familyId });
  if (!Array.isArray(result)) throw new FamilyError('invalid');
  return result;
});
export const listServerBackups = () => ownerAction(async (binding): Promise<ServerBackup[]> => {
  const result = await gateway.rpc('list_backups', { p_family: binding.familyId });
  if (!Array.isArray(result)) throw new FamilyError('invalid');
  return result;
});

export function restoreServerBackup(day: string): Promise<boolean> {
  return ownerAction(async (binding) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new FamilyError('invalid');
    const raw = await gateway.rpc('get_backup', { p_family: binding.familyId, p_day: day });
    assertCurrent(binding);
    const target = { ...store.emptyData(), ...readRemote(raw), familyScope: binding.familyId };
    const remote = await getRemoteEnvelope(binding);
    assertCurrent(binding);
    const local = writableFamily(binding);
    const parsed = salvageRemote(remote.data);
    const replacement = store.replaceWith(parsed ? mergeData(local, toRemote(parsed.data)) : local, target);
    if (!store.safetySnapshot('before-server-restore')) throw new FamilyError('storage');
    // Sürüm güncelse seçilen yedeği yaz. Güncel aile kaydındaki bozuk öğeler bu yazıyı engellemez.
    const put = await gateway.rpc('put', { p_family: binding.familyId, p_data: toRemote(replacement), p_version: remote.version });
    assertCurrent(binding);
    if (!store.isRecord(put) || put.ok !== true) throw new FamilyError('conflict');
    writableFamily(binding);
    const saved = applyRemote(() => store.restoreData((data) => data.familyScope === binding.familyId ? replacement : data, 'before-server-restore'));
    if (!saved) {
      setStatus('error');
      return false;
    }
    saveConnection(binding, Date.now());
    setStatus('ok');
    return true;
  });
}
