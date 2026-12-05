import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defenseIdOf, offenseIdOf, type PlayerId, type Position } from '../plays/schema';
import type { TeamColorId, ThemeId } from './theme';
import * as store from './store';
import type { AppData, GameId, Profile } from './store';
import { answerId, type Answer } from '../stats/answers';
import { recordPlatformEvent, type ActivityEvent } from '../platform/outbox';
import { managedPlayer } from '../platform/workspace';
import { applySession, setFavorite, type ApplyResult, type SessionResult } from '../gamecenter/progress';

export type { Profile } from './store';

/** Formdan gelen profil bilgileri. */
export type ProfileInput = { name: string; jersey: string; position: Position | null; teamColor: TeamColorId; favStar?: string | null; favTeam?: string | null };
export type Settings = { theme: ThemeId; quizScope: 'mine' | 'all' };

type Ctx = {
  data: AppData;
  profile: Profile | null;
  profiles: Profile[];
  settings: Settings;
  /** Etkin profili günceller; hiç profil yoksa yenisini oluşturur. */
  saveProfile: (p: ProfileInput) => void;
  addProfile: (p: ProfileInput) => void;
  switchProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  setFavorites: (f: { favStar?: string | null; favTeam?: string | null }) => void;
  recordGame: (game: GameId, score: number) => void;
  /**
   * Game Center oturumu: rekor, cihaz sayaçları, XP, aktif süre ve başarılar (`progress` içinde
   * `gc:` anahtarları). Aynı oturum kimliği bir kez uygulanır; Platform'a aynı kimlikle gider.
   * `legacy` verilirse eski oyun kaydı (`games`) da güncellenir.
   */
  recordGameSession: (game: string, session: SessionResult, categoriesOf: (id: string) => string[], legacy?: GameId) => ApplyResult | null;
  toggleGameFavorite: (game: string, on: boolean) => void;
  markLesson: (lessonId: string) => void;
  /** İlerleme haritasına yazar (büyük değer kalır): akademi yıldızı, favori, son açılış… */
  setProgressMax: (key: string, value: number) => void;
  /** Birden çok ilerleme anahtarını tek yazımda kaydeder (büyük değer kalır). */
  setProgressMany: (entries: Record<string, number>) => void;
  recordFlowBest: (flowId: string, pct: number) => void;
  /** Bir cevabı etkin profile kaydeder (istatistik). */
  recordAnswer: (a: Omit<Answer, 'i' | 't'>) => void;
  /** Açılışta veri onarıldıysa: 'restored' | 'dropped' | 'lost' */
  problems: string[];
  writeFailed: boolean;
};

const AppCtx = createContext<Ctx | null>(null);
/** Bu sekmede uygulanmış Game Center oturumları (çift kayıt koruması). */
const appliedSessions = new Set<string>();

function newProfile(p: ProfileInput, base?: Partial<Profile>): Profile {
  return { theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, ...base, ...p, id: base?.id ?? store.newId(), createdAt: base?.createdAt ?? Date.now() };
}

export function AppStateProvider({ children, initial }: { children: ReactNode; initial: store.LoadResult }) {
  const [data, setData] = useState<AppData>(initial.data);
  const [writeFailed, setWriteFailed] = useState(() => !store.lastWriteSucceeded());

  useEffect(() => {
    if (initial.data.profiles.length) void store.requestPersistence();
    const refresh = () => {
      setData(store.load().data);
      setWriteFailed(!store.lastWriteSucceeded());
    };
    window.addEventListener(store.STORE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(store.STORE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [initial]);

  const mutate = useCallback((fn: (d: AppData) => AppData) => {
    const next = store.update(fn);
    setWriteFailed(!store.lastWriteSucceeded());
    setData(next);
    return next;
  }, []);

  const profile = store.activeProfile(data);
  const value = useMemo<Ctx>(
    () => ({
      data,
      profile,
      profiles: data.profiles,
      settings: { theme: profile?.theme ?? 'kid', quizScope: profile?.quizScope ?? 'mine' },
      saveProfile: (p) =>
        mutate((d) => {
          const cur = store.activeProfile(d);
          return store.upsertProfile(d, newProfile(p, cur ?? undefined));
        }),
      addProfile: (p) => {
        if (managedPlayer) return;
        mutate((d) => store.upsertProfile(d, newProfile(p)));
        void store.requestPersistence();
      },
      switchProfile: (id) => mutate((d) => ((!managedPlayer || managedPlayer.id === id) && d.profiles.some((p) => p.id === id) ? { ...d, activeId: id } : d)),
      deleteProfile: (id) => {
        if (managedPlayer?.id === id) return;
        if (!store.safetySnapshot('delete-profile')) {
          setWriteFailed(true);
          return;
        }
        mutate((d) => store.removeProfile(d, id));
      },
      updateSettings: (s) =>
        mutate((d) => {
          const cur = store.activeProfile(d);
          return cur ? store.upsertProfile(d, { ...cur, ...s }) : d;
        }),
      setFavorites: (f) =>
        mutate((d) => {
          const cur = store.activeProfile(d);
          return cur ? store.upsertProfile(d, { ...cur, ...f }) : d;
        }),
      recordAnswer: (a) => {
        const at = Date.now(), id = answerId();
        const next = mutate(d => d.activeId ? store.recordAnswer(d, d.activeId, a, at, id) : d);
        track(next, { kind: 'answer', ref: a.q, at, id, value: a.ok, details: a });
      },
      recordFlowBest: (flowId, pct) => {
        const next = mutate(d => d.activeId ? store.recordFlowBest(d, d.activeId, flowId, pct) : d);
        if (next.activeId) track(next, { kind: 'progress', ref: store.flowBestKey(flowId), value: Math.round(next.progress[next.activeId]?.[store.flowBestKey(flowId)] ?? 0) });
      },
      markLesson: (lessonId) => {
        const at = Date.now();
        const next = mutate(d => d.activeId ? store.markLesson(d, d.activeId, lessonId, at) : d);
        track(next, { kind: 'lesson_done', ref: lessonId, at });
      },
      setProgressMany: (entries) => {
        const next = mutate((d) => (d.activeId ? Object.entries(entries).reduce((acc, [k, v]) => store.setProgressMax(acc, d.activeId!, k, v), d) : d));
        const at = Date.now();
        for (const [k, v] of Object.entries(entries)) track(next, { kind: 'progress', ref: k, value: Math.round(v), at });
      },
      setProgressMax: (key, value) => {
        const next = mutate(d => d.activeId ? store.setProgressMax(d, d.activeId, key, value) : d);
        if (key.startsWith('ak:seen:')) track(next, { kind: 'lesson_open', ref: key.slice(8), at: value });
        track(next, { kind: 'progress', ref: key, value: Math.round(value) });
      },
      recordGameSession: (game, session, categoriesOf, legacy) => {
        if (appliedSessions.has(session.id)) return null;
        appliedSessions.add(session.id);
        let result: ApplyResult | null = null;
        const next = mutate((d) => {
          if (!d.activeId) return d;
          const base = legacy ? store.recordGame(d, d.activeId, legacy, session.outcome.score, session.at) : d;
          result = applySession(base, d.activeId, game, session, categoriesOf, undefined, d);
          return result.data;
        });
        track(next, { kind: 'game', id: session.id, ref: game, value: Math.max(0, Math.min(1_000_000, Math.round(session.outcome.score))), at: session.at });
        return result;
      },
      toggleGameFavorite: (game, on) => { mutate((d) => (d.activeId ? setFavorite(d, d.activeId, game, on) : d)); },
      recordGame: (game, score) => {
        const at = Date.now();
        const next = mutate(d => d.activeId ? store.recordGame(d, d.activeId, game, score, at) : d);
        track(next, { kind: 'game', ref: game, value: Math.round(score), at });
      },
      problems: initial.problems,
      writeFailed,
    }),
    [data, profile, mutate, initial.problems, writeFailed],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

function track(data: AppData, event: Omit<ActivityEvent, 'id' | 'at'> & Partial<Pick<ActivityEvent, 'id' | 'at'>>) {
  if (store.lastWriteSucceeded()) recordPlatformEvent(data.activeId, event);
}

export function useAppState(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('AppStateProvider eksik');
  return c;
}

/** Bir oyunda vurgulanacak oyuncu: hücum oyunlarında O#, savunma oyunlarında D#. */
export function highlightFor(profile: { position: Position | null } | null, team: 'offense' | 'defense'): PlayerId | null {
  if (!profile?.position) return null;
  return team === 'offense' ? offenseIdOf(profile.position) : defenseIdOf(profile.position);
}
