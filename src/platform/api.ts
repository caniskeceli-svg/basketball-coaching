import { z } from 'zod';
import type { Session } from '@supabase/supabase-js';
import { sessionClient, supabaseConfigured } from '../sync/auth';

export type PortalActor = 'adult' | 'player';
export type PortalErrorKind = 'access' | 'invalid' | 'duplicate' | 'network' | 'limited' | 'unavailable' | 'notice' | 'consent' | 'school_notice' | 'rpc_missing' | 'usage_unavailable';
export class PortalError extends Error {
  constructor(readonly kind: PortalErrorKind) { super(kind); }
}

const key = (actor: PortalActor) => 'basket-taktik-platform.auth.' + actor;
const client = (actor: PortalActor) => sessionClient(key(actor));
export const portalConfigured = supabaseConfigured;

function fail(error: { code?: string; status?: number; message?: string }, status?: number): never {
  const http = status ?? error.status;
  if (http === 404 && error.code === 'PGRST202') throw new PortalError('rpc_missing');
  if (error.message === 'platform_notice') throw new PortalError('notice');
  if (error.message === 'platform_usage_consent') throw new PortalError('consent');
  if (error.code === '42501' || http === 401 || http === 403) throw new PortalError('access');
  if (error.code === '23505') throw new PortalError('duplicate');
  if (error.code?.startsWith('22') || error.code?.startsWith('23')) throw new PortalError('invalid');
  if (http === 429) throw new PortalError('limited');
  if (http && http > 0 && http < 500) throw new PortalError('unavailable');
  throw new PortalError('network');
}

export const portalAuth = {
  async subscribe(actor: PortalActor, listener: (session: Session | null) => void) {
    const { data } = (await client(actor)).auth.onAuthStateChange((_event, session) => listener(session));
    return () => data.subscription.unsubscribe();
  },
  async session(actor: PortalActor) {
    const { data, error } = await (await client(actor)).auth.getSession();
    if (error) fail(error);
    return data.session;
  },
  async emailCode(email: string) {
    const { error } = await (await client('adult')).auth.signInWithOtp({ email: email.trim() });
    if (error) fail(error);
  },
  async verify(email: string, token: string) {
    const { error } = await (await client('adult')).auth.verifyOtp({ email: email.trim(), token, type: 'email' });
    if (error) fail(error);
  },
  async testPassword(email: string, password: string) {
    if (import.meta.env.VITE_PLATFORM_TEST_LOGIN !== '1') throw new PortalError('access');
    const { error } = await (await client('adult')).auth.signInWithPassword({ email: email.trim(), password });
    if (error) fail(error);
  },
  async anonymous() {
    if (await this.session('player')) return;
    const { error } = await (await client('player')).auth.signInAnonymously();
    if (error) fail(error);
  },
  async leave(actor: PortalActor) {
    try {
      await (await client(actor)).auth.signOut({ scope: 'local' });
    } finally {
      localStorage.removeItem(key(actor));
    }
  },
};

export async function platform<T>(name: string, schema: z.ZodType<T>, parameters: Record<string, unknown> = {}, actor: PortalActor = 'adult', signal?: AbortSignal): Promise<T> {
  const request = (await client(actor)).rpc('platform_' + name, parameters);
  const { data, error, status } = await (signal ? request.abortSignal(signal) : request);
  if (error) fail(error, status);
  if (data && typeof data === 'object' && 'state' in data && data.state === 'limited') throw new PortalError('limited');
  const decoded = schema.safeParse(data);
  if (!decoded.success) throw new PortalError('invalid');
  return decoded.data;
}

const id = z.string().uuid();
const count = z.number().int().nonnegative();
const maybeCount = count.nullable();
const identity = z.object({ id, name: z.string() });
export const playerSchema = identity.extend({
  createdAt: z.string(), school: id.nullable(), schoolName: z.string().nullable(),
  status: z.enum(['pending','active','disabled']),
});
export const schoolSchema = identity.extend({ registered: count });
export const inviteKindSchema = z.enum(['player','parent','device','school_admin']);
export const inviteStatusSchema = z.enum(['pending','used','expired','revoked']);
export const inviteSchema = z.object({
  id, kind: inviteKindSchema, status: inviteStatusSchema, createdAt: z.string(), expiresAt: z.string(),
  player: z.string().nullable(), school: z.string().nullable(),
});
export const issuedSchema = z.object({ id, code: z.string(), expiresAt: z.string() });
export const redeemedSchema = z.object({ state: z.enum(['accepted','unavailable','linked','name','notice','school_notice']) });
export const contextSchema = z.object({
  admin: z.boolean(), verified: z.boolean(), schools: z.array(identity), children: z.array(identity),
  player: identity.extend({ device: id }).nullable(),
});
const accessEntry = z.object({ id, label: z.string() });
export const accessSchema = z.object({
  parents: z.array(accessEntry).optional(), devices: z.array(accessEntry).optional(), staff: z.array(accessEntry).optional(),
});
export const pageSchema = <T>(entry: z.ZodType<T>) => z.object({ rows: z.array(entry), total: count });
const reading = z.object({ ref: z.string(), count });
const tally = z.object({ total: count, correct: maybeCount });
export const overviewSchema = z.object({
  school: identity.nullable(), players: count, registered: count, individual: count, schoolPlayers: count, schools: count, parents: count,
  activeDay: maybeCount, activeWeek: maybeCount, activeMonth: maybeCount, activeSeconds: maybeCount, lessons: maybeCount, games: maybeCount,
  learning: z.object({ attempts: count, correct: maybeCount }),
  invites: z.partialRecord(inviteStatusSchema, count),
  lessonUsage: z.array(z.object({ ref: z.string(), opens: count, completions: count, unfinished: count })),
  popularGames: z.array(reading), popularTactics: z.array(reading),
  errors: z.array(z.object({ ref: z.string(), attempts: count, mistakes: count })),
});
export const reportSchema = z.object({
  player: playerSchema, today: z.string(),
  stars: z.record(z.string(),count), academyCorrect: count,
  lessons: z.array(z.object({ ref: z.string(), at: count })),
  games: z.array(z.object({ ref: z.string(), last: count, best: count, played: count })),
  tactics: z.array(z.object({ ref: z.string(), last: count })),
  topics: z.array(tally.extend({ key: z.enum(['off','def','karar']), recent: count, recentCorrect: maybeCount, previous: count, previousCorrect: maybeCount })),
  days: z.array(z.object({ day: z.string(), seconds: maybeCount, answers: maybeCount, correct: maybeCount })),
  recent: z.array(z.object({ kind: z.string(), ref: z.string(), at: count, value: count })),
  matches: z.object({ played: count, wins: count, scored: maybeCount, conceded: maybeCount }),
  quiz: tally, iq: tally,
});
export const historySchema = z.object({
  progress: z.record(z.string(), count),
  games: z.record(z.string(), z.object({ best: count, played: count, last: count })),
  answers: z.array(z.unknown()),
});

export type PortalContext = z.infer<typeof contextSchema>;
export type PlayerRow = z.infer<typeof playerSchema>;
export type Overview = z.infer<typeof overviewSchema>;
export type PlayerReport = z.infer<typeof reportSchema>;
export type InviteKind = z.infer<typeof inviteKindSchema>;
export type Issued = z.infer<typeof issuedSchema>;
export type History = z.infer<typeof historySchema>;

export const skillReadSchema = z.object({ rater: z.number().int().min(0).max(3), progress: z.record(z.string(), count) });
export const skillSavedSchema = z.object({ at: count, rater: z.number().int().min(1).max(3) });
export type SkillRead = z.infer<typeof skillReadSchema>;

const inviteMode: Record<InviteKind, string> = { parent: 'veli', school_admin: 'okul', player: 'oyuncu', device: 'oyuncu' };
/** Davet kodunu taşıyan, doğru giriş ekranını açan bağlantı. */
export function inviteLink(kind: InviteKind, code: string) {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('davet', code);
  if (kind === 'device') url.searchParams.set('tur', 'cihaz');
  url.hash = '#/platform/' + inviteMode[kind];
  return url.href;
}
/** Bağlantıyla gelen davet kodu (yalnız okunur; kod kullanıldıktan sonra adresten silinir). */
export function linkedInvite(): { code: string; device: boolean } | null {
  if (typeof location === 'undefined') return null;
  const params = new URLSearchParams(location.search);
  const code = params.get('davet');
  return code && code.length <= 35 ? { code, device: params.get('tur') === 'cihaz' } : null;
}
export function clearLinkedInvite() {
  const url = new URL(location.href);
  if (!url.searchParams.has('davet')) return;
  url.searchParams.delete('davet');
  url.searchParams.delete('tur');
  history.replaceState(null, '', url.href);
}
