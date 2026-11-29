import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { readJSON, writeJSON } from './storage';
import { TEAM_COLOR_IDS, type TeamColorId, type ThemeId } from './theme';
import { defenseIdOf, offenseIdOf, POSITIONS, type PlayerId, type Position } from '../plays/schema';

export type Profile = {
  name: string;
  jersey: string;
  /** null = "bilmiyorum": vurgu yapılmaz. */
  position: Position | null;
  teamColor: TeamColorId;
};

export type Settings = {
  theme: ThemeId;
  quizScope: 'mine' | 'all';
};

const DEFAULT_SETTINGS: Settings = { theme: 'kid', quizScope: 'mine' };

function sanitizeProfile(p: unknown): Profile | null {
  if (!p || typeof p !== 'object') return null;
  const o = p as Record<string, unknown>;
  const pos = POSITIONS.includes(o.position as Position) ? (o.position as Position) : null;
  return {
    name: typeof o.name === 'string' ? o.name.slice(0, 24) : '',
    jersey: typeof o.jersey === 'string' ? o.jersey.slice(0, 3) : '',
    position: pos,
    teamColor: TEAM_COLOR_IDS.includes(o.teamColor as TeamColorId) ? (o.teamColor as TeamColorId) : 'red',
  };
}

type Ctx = {
  profile: Profile | null;
  saveProfile: (p: Profile) => void;
  settings: Settings;
  updateSettings: (s: Partial<Settings>) => void;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(() => sanitizeProfile(readJSON('profile', null)));
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULT_SETTINGS, ...readJSON<Partial<Settings>>('settings', {}) }));
  const saveProfile = useCallback((p: Profile) => {
    const clean = sanitizeProfile(p)!;
    writeJSON('profile', clean);
    setProfile(clean);
  }, []);
  const updateSettings = useCallback((s: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...s };
      writeJSON('settings', next);
      return next;
    });
  }, []);
  const value = useMemo(() => ({ profile, saveProfile, settings, updateSettings }), [profile, saveProfile, settings, updateSettings]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useAppState(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('AppStateProvider eksik');
  return c;
}

/** Bir oyunda vurgulanacak oyuncu: hücum oyunlarında O#, savunma oyunlarında D#. */
export function highlightFor(profile: Profile | null, team: 'offense' | 'defense'): PlayerId | null {
  if (!profile?.position) return null;
  return team === 'offense' ? offenseIdOf(profile.position) : defenseIdOf(profile.position);
}
