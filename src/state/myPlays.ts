import { useCallback, useEffect, useState } from 'react';
import { playSchema, type Play } from '../plays/schema';
import { readJSON, writeJSON } from './storage';

const KEY = 'myPlays';
const EVENT = 'basket-taktik:myplays';

export function loadMyPlays(): Play[] {
  const raw = readJSON<unknown[]>(KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((p) => {
    const r = playSchema.safeParse(p);
    return r.success ? [r.data] : [];
  });
}

function store(plays: Play[]) {
  writeJSON(KEY, plays);
  window.dispatchEvent(new Event(EVENT));
}

export function saveMyPlay(play: Play): void {
  const all = loadMyPlays();
  const i = all.findIndex((p) => p.id === play.id);
  if (i >= 0) all[i] = play;
  else all.unshift(play);
  store(all);
}

export function deleteMyPlay(id: string): void {
  store(loadMyPlays().filter((p) => p.id !== id));
}

export function newPlayId(): string {
  return 'benim-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}

export const isMyPlayId = (id: string) => id.startsWith('benim-');

export function useMyPlays(): [Play[], () => void] {
  const [plays, setPlays] = useState<Play[]>(() => loadMyPlays());
  const refresh = useCallback(() => setPlays(loadMyPlays()), []);
  useEffect(() => {
    window.addEventListener(EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [refresh]);
  return [plays, refresh];
}
