import { useEffect, useState } from 'react';
import type { Play } from '../plays/schema';
import * as store from './store';

/** "Benim oyunlarım": bütün profiller için ortak, ana veri deposunda saklanır. */
export const loadMyPlays = (): Play[] => store.load().data.myPlays;

export function saveMyPlay(play: Play): void {
  store.update((d) => {
    const i = d.myPlays.findIndex((p) => p.id === play.id);
    const myPlays = [...d.myPlays];
    if (i >= 0) myPlays[i] = play;
    else myPlays.unshift(play);
    return { ...d, myPlays };
  });
}

export function deleteMyPlay(id: string): void {
  store.safetySnapshot('delete-play');
  store.update((d) => ({ ...d, myPlays: d.myPlays.filter((p) => p.id !== id) }));
}

export function newPlayId(): string {
  return 'benim-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}

export const isMyPlayId = (id: string) => id.startsWith('benim-');

export function useMyPlays(): [Play[], () => void] {
  const [plays, setPlays] = useState<Play[]>(() => loadMyPlays());
  useEffect(() => {
    const refresh = () => setPlays(loadMyPlays());
    window.addEventListener(store.STORE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(store.STORE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return [plays, () => setPlays(loadMyPlays())];
}
