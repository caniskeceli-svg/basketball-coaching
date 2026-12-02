import type { AppData, GameId, GameStats } from '../state/store';
import { playKey, profileKey } from '../state/store';
import { mergeAnswers } from '../stats/answers';

/** Sunucuda tutulan aile verisi: cihaza özel olan (etkin profil) hariç her şey. */
export type RemoteData = Pick<AppData, 'profiles' | 'myPlays' | 'games' | 'stamps' | 'deleted'> & Partial<Pick<AppData, 'progress' | 'answers'>>;

export const toRemote = (d: AppData): RemoteData => ({
  profiles: d.profiles,
  myPlays: d.myPlays,
  games: d.games,
  progress: d.progress,
  answers: d.answers,
  stamps: d.stamps,
  deleted: d.deleted,
});

const maxMap = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
};

/**
 * İki tarafın verisini kayıpsız birleştirir:
 * - Profil ve çizilen oyunlar: kayıt kayıt, en son değişen kazanır.
 * - Silinen kayıt, silinmeden SONRA değiştirilmediyse silinmiş kalır.
 * - Oyun skorları: en iyi skor ve oynama sayısının büyüğü (skor asla kaybolmaz).
 * Saf fonksiyon; local'deki etkin profil korunur.
 */
export function mergeData(local: AppData, remote: RemoteData): AppData {
  const stamps = maxMap(local.stamps, remote.stamps ?? {});
  const deleted = maxMap(local.deleted, remote.deleted ?? {});
  const alive = (key: string) => !(deleted[key] !== undefined && deleted[key]! >= (stamps[key] ?? 0));

  const pickNewer = <T extends { id: string }>(a: T[], b: T[], keyOf: (id: string) => string, aStamps: Record<string, number>, bStamps: Record<string, number>) => {
    const out = new Map<string, T>();
    for (const x of a) out.set(x.id, x);
    for (const x of b) {
      const k = keyOf(x.id);
      if (!out.has(x.id) || (bStamps[k] ?? 0) > (aStamps[k] ?? 0)) out.set(x.id, x);
    }
    return [...out.values()].filter((x) => alive(keyOf(x.id)));
  };

  const profiles = pickNewer(local.profiles, remote.profiles ?? [], profileKey, local.stamps, remote.stamps ?? {});
  // Çizilen oyunlar: en son değişen en üstte.
  const myPlays = pickNewer(local.myPlays, remote.myPlays ?? [], playKey, local.stamps, remote.stamps ?? {}).sort(
    (x, y) => (stamps[playKey(y.id)] ?? 0) - (stamps[playKey(x.id)] ?? 0),
  );

  const games: AppData['games'] = {};
  const ids = new Set([...Object.keys(local.games), ...Object.keys(remote.games ?? {})]);
  for (const pid of ids) {
    if (!profiles.some((p) => p.id === pid)) continue;
    const a = local.games[pid] ?? {};
    const b = remote.games?.[pid] ?? {};
    const merged: Partial<Record<GameId, GameStats>> = {};
    for (const gid of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<GameId>) {
      const x = a[gid];
      const y = b[gid];
      merged[gid] = x && y ? { best: Math.max(x.best, y.best), played: Math.max(x.played, y.played), last: Math.max(x.last, y.last) } : (x ?? y)!;
    }
    games[pid] = merged;
  }

  // Temizlik: yaşayanların silinme izi olmasın, silinenlerin damgası olmasın.
  for (const k of Object.keys(deleted)) if ((stamps[k] ?? 0) > deleted[k]!) delete deleted[k];
  for (const k of Object.keys(stamps)) if (deleted[k] !== undefined) delete stamps[k];

  const activeId = local.activeId && profiles.some((p) => p.id === local.activeId) ? local.activeId : profiles[0]?.id ?? null;
  // Öğrenme ilerlemesi: ders başına en son tamamlanma zamanı (asla geri gitmez).
  const progress: AppData['progress'] = {};
  for (const pid of new Set([...Object.keys(local.progress ?? {}), ...Object.keys(remote.progress ?? {})])) {
    if (!profiles.some((p) => p.id === pid)) continue;
    const m: Record<string, number> = { ...local.progress?.[pid] };
    for (const [k, v] of Object.entries(remote.progress?.[pid] ?? {})) m[k] = Math.max(m[k] ?? 0, v);
    progress[pid] = m;
  }

  const answers: AppData['answers'] = {};
  for (const pid of new Set([...Object.keys(local.answers ?? {}), ...Object.keys(remote.answers ?? {})])) {
    if (!profiles.some((p) => p.id === pid)) continue;
    answers[pid] = mergeAnswers(local.answers?.[pid], remote.answers?.[pid]);
  }
  return { ...local, profiles, myPlays, games, progress, answers, stamps, deleted, activeId };
}

/** JSONB nesne anahtarlarını farklı sırada döndürebilir. Dizilerde öğe sırası korunur. */
export function sameRemote(a: RemoteData, b: RemoteData): boolean {
  const ordered = (_key: string, value: unknown) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0))
    : value;
  return JSON.stringify(a, ordered) === JSON.stringify(b, ordered);
}
