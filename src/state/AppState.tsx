import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defenseIdOf, offenseIdOf, type PlayerId, type Position } from '../plays/schema';
import type { TeamColorId, ThemeId } from './theme';
import * as store from './store';
import type { AppData, GameId, Profile } from './store';
import type { Answer } from '../stats/answers';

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
  markLesson: (lessonId: string) => void;
  /** İlerleme haritasına yazar (büyük değer kalır): akademi yıldızı, favori, son açılış… */
  setProgressMax: (key: string, value: number) => void;
  recordFlowBest: (flowId: string, pct: number) => void;
  /** Bir cevabı etkin profile kaydeder (istatistik). */
  recordAnswer: (a: Omit<Answer, 'i' | 't'>) => void;
  /** Açılışta veri onarıldıysa: 'restored' | 'dropped' | 'lost' */
  problems: string[];
  writeFailed: boolean;
};

const AppCtx = createContext<Ctx | null>(null);

function newProfile(p: ProfileInput, base?: Partial<Profile>): Profile {
  return { theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, ...base, ...p, id: base?.id ?? store.newId(), createdAt: base?.createdAt ?? Date.now() };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => store.load());
  const [data, setData] = useState<AppData>(initial.data);
  const [writeFailed, setWriteFailed] = useState(false);

  useEffect(() => {
    // Eski veri taşındıysa ya da yedekten dönüldüyse yeni biçimde hemen kaydet.
    if (initial.source === 'v1' || initial.source === 'backup' || initial.problems.includes('dropped')) store.update((d) => d);
    if (initial.data.profiles.length) void store.requestPersistence();
    const refresh = () => setData(store.load().data);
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
        mutate((d) => store.upsertProfile(d, newProfile(p)));
        void store.requestPersistence();
      },
      switchProfile: (id) => mutate((d) => (d.profiles.some((p) => p.id === id) ? { ...d, activeId: id } : d)),
      deleteProfile: (id) => {
        store.safetySnapshot('delete-profile');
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
      recordAnswer: (a) => mutate((d) => (d.activeId ? store.recordAnswer(d, d.activeId, a) : d)),
      recordFlowBest: (flowId, pct) => mutate((d) => (d.activeId ? store.recordFlowBest(d, d.activeId, flowId, pct) : d)),
      markLesson: (lessonId) => mutate((d) => (d.activeId ? store.markLesson(d, d.activeId, lessonId) : d)),
      setProgressMax: (key, value) => mutate((d) => (d.activeId ? store.setProgressMax(d, d.activeId, key, value) : d)),
      recordGame: (game, score) =>
        mutate((d) => (d.activeId ? store.recordGame(d, d.activeId, game, score) : d)),
      problems: initial.problems,
      writeFailed,
    }),
    [data, profile, mutate, initial.problems, writeFailed],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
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
