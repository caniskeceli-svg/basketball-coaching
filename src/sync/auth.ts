import type { SupabaseClient } from '@supabase/supabase-js';
import { managedWorkspace } from '../platform/workspace';

const STORAGE_KEY = 'basket-taktik.family-auth.v2';
const url = () => (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
const key = () => import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export function supabaseConfigured(): boolean {
  try {
    const endpoint = new URL(url());
    return !!key() && (endpoint.protocol === 'https:' || (endpoint.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)));
  } catch {
    return false;
  }
}

export const syncConfigured = () => !managedWorkspace && supabaseConfigured();

async function anonymousPlatformRpc(name: 'privacy_available' | 'usage_anonymous', parameters: object) {
  if (!supabaseConfigured()) return false;
  const publicKey = key();
  const headers: Record<string,string> = { 'Content-Type':'application/json', apikey:publicKey };
  if (publicKey.startsWith('eyJ')) headers.Authorization = 'Bearer ' + publicKey;
  const response = await fetch(url() + '/rest/v1/rpc/platform_' + name, {
    method:'POST', headers, body:JSON.stringify(parameters), credentials:'omit',
    cache:'no-store', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(8000),
  });
  return response.ok && await response.json() === true;
}
export const anonymousUsageReady = () => anonymousPlatformRpc('privacy_available',{});
export const sendAnonymousUsage = (rows: readonly object[]) => anonymousPlatformRpc('usage_anonymous',{p_rows:rows});

export type FamilyFailure = 'access' | 'unavailable' | 'limited' | 'missing' | 'linked' | 'storage' | 'invalid' | 'network' | 'conflict';
export class FamilyError extends Error {
  constructor(readonly kind: FamilyFailure) { super(kind); }
}

const clients = new Map<string, Promise<SupabaseClient>>();
export function sessionClient(storageKey: string) {
  if (!supabaseConfigured()) throw new FamilyError('network');
  const existing = clients.get(storageKey);
  if (existing) return existing;
  const client = import('@supabase/supabase-js').then(({ createClient }) => createClient(url(), key(), {
    auth: { storageKey, detectSessionInUrl: false, persistSession: true },
    global: {
      fetch: (input, options) => {
        const timeout = AbortSignal.timeout(12_000);
        const signal = options?.signal ? AbortSignal.any([timeout, options.signal]) : timeout;
        return fetch(input, { ...options, signal });
      },
    },
  })).catch(() => {
    clients.delete(storageKey);
    throw new FamilyError('network');
  });
  clients.set(storageKey, client);
  return client;
}

function sdk() {
  if (!syncConfigured()) throw new FamilyError('network');
  return sessionClient(STORAGE_KEY);
}

function authFailure(error: { status?: number; code?: string }): never {
  if (error.status === 429) throw new FamilyError('limited');
  if (error.code === 'session_not_found' || error.code === 'refresh_token_not_found') throw new FamilyError('access');
  if (!error.status || error.status >= 500) throw new FamilyError('network');
  throw new FamilyError('unavailable');
}

export const gateway = {
  async identity(): Promise<'owner' | 'device' | null> {
    const { data, error } = await (await sdk()).auth.getSession();
    if (error) authFailure(error);
    return data.session ? (data.session.user.is_anonymous ? 'device' : 'owner') : null;
  },
  async emailCode(email: string): Promise<void> {
    const { error } = await (await sdk()).auth.signInWithOtp({ email });
    if (error) authFailure(error);
  },
  async verifyEmail(email: string, token: string): Promise<void> {
    const { error } = await (await sdk()).auth.verifyOtp({ email, token, type: 'email' });
    if (error) authFailure(error);
  },
  async anonymous(): Promise<void> {
    const { error } = await (await sdk()).auth.signInAnonymously();
    if (error) authFailure(error);
  },
  async signOut(): Promise<void> {
    try {
      await (await sdk()).auth.signOut({ scope: 'local' });
    } catch { /* The local session is removed even when Auth is unreachable. */ }
    try { localStorage.removeItem(STORAGE_KEY); }
    catch { throw new FamilyError('storage'); }
  },
  async rpc(name: string, values: Record<string, unknown> = {}, signal?: AbortSignal): Promise<unknown> {
    const request = (await sdk()).rpc(`family_v2_${name}`, values);
    const { data, error, status } = await (signal ? request.abortSignal(signal) : request);
    if (error) {
      if (error.code === '42501' || status === 401 || status === 403) throw new FamilyError('access');
      if (error.code === '22023') throw new FamilyError('invalid');
      throw new FamilyError('network');
    }
    if (data && data.state === 'limited') throw new FamilyError('limited');
    if (data && data.state === 'invalid') throw new FamilyError('invalid');
    return data;
  },
};
