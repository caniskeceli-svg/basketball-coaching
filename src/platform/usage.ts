import { CONSENT_VERSION, NOTICE_VERSION } from '../legal/privacy';
import { sendAnonymousUsage, supabaseConfigured } from '../sync/auth';
import { familyConnection } from '../sync/client';
import { recordPlatformEvent } from './outbox';
import type { PrivacyDevice } from './privacyApi';
import { managedPlayer, managedWorkspace, playerBinding } from './workspace';

export const ANONYMOUS_USAGE_SETTING = 'basket-taktik.anonymous-usage';
type Kind = 'screen' | 'feature';
type Aggregate = { kind: Kind; ref: string; opens: number; seconds: number };
type Lease = { id: number; expires: number };

let lease: Lease | undefined;
const rows = new Map<string, Aggregate>();
let timer: ReturnType<typeof setTimeout> | undefined;
let day = '';

export function anonymousUsageAvailable() {
  return !managedWorkspace && !playerBinding() && !familyConnection() && supabaseConfigured();
}

export function anonymousUsageEnabled() {
  if (!anonymousUsageAvailable()) return false;
  try { return localStorage.getItem(ANONYMOUS_USAGE_SETTING) === CONSENT_VERSION; }
  catch { return false; }
}

export function setAnonymousUsage(enabled: boolean) {
  if (!enabled) {
    rows.clear();
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  }
  try {
    if (enabled && anonymousUsageAvailable()) {
      localStorage.setItem(ANONYMOUS_USAGE_SETTING, CONSENT_VERSION);
    } else localStorage.removeItem(ANONYMOUS_USAGE_SETTING);
  } catch { /* Yerel erişim yoksa izin kapalı kalır. */ }
  return anonymousUsageEnabled();
}

export function updateUsageConsent(status?: PrivacyDevice) {
  lease = status?.acknowledged && status.consent !== null &&
    status.notice === NOTICE_VERSION && status.version === CONSENT_VERSION
    ? { id: status.consent, expires: Date.now() + 15_000 } : undefined;
}

export const currentUsageConsent = () => lease && lease.expires > Date.now() ? lease.id : undefined;
export const canCollectUsage = () => typeof navigator !== 'undefined' && navigator.onLine &&
  (managedPlayer ? currentUsageConsent() !== undefined : anonymousUsageEnabled());

export function mergeUsage(rows: Map<string, Aggregate>, kind: Kind, ref: string, value: number) {
  const key = kind + ':' + ref;
  const row = rows.get(key) ?? { kind, ref, opens: 0, seconds: 0 };
  if (kind === 'feature' || value === 0) row.opens = Math.min(row.opens + 1,30);
  else row.seconds = Math.min(row.seconds + value,300);
  rows.set(key,row);
}

export function flushAnonymousUsage() {
  if (timer !== undefined) clearTimeout(timer);
  timer = undefined;
  const payload = [...rows.values()];
  rows.clear();
  if (!payload.length || !anonymousUsageEnabled() || !navigator.onLine || usageDay() !== day) return;
  // Gönderim yanıtı belirsizse aynı kimliksiz toplamı ikinci kez yazma.
  for (let i = 0; i < payload.length; i += 32) void sendAnonymousUsage(payload.slice(i,i+32)).catch(() => {});
}

function usageDay() {
  return new Intl.DateTimeFormat('en-CA',{ timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit' }).format(Date.now());
}

function collect(kind: Kind, ref: string, value: number) {
  if (!canCollectUsage()) return false;
  if (managedPlayer) {
    const consent = currentUsageConsent();
    if (consent === undefined) return false;
    recordPlatformEvent(managedPlayer.id,{ kind,ref,value,consent });
  } else {
    const today = usageDay();
    if (day !== today) rows.clear();
    day = today;
    mergeUsage(rows,kind,ref,value);
    timer ??= setTimeout(flushAnonymousUsage,15_000);
  }
  return true;
}

export const collectScreen = (ref: string, seconds: number) => collect('screen',ref,seconds);
export const collectFeature = (ref: string) => collect('feature',ref,1);
