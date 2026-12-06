import { z } from 'zod';
import type { LeagueId } from '../../supabase/functions/highlights/feed';

export type { LeagueId };
const videoSchema = z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: z.string().max(200), published: z.string().max(40) });
const listSchema = z.array(videoSchema).max(30).catch([]);
export const highlightsSchema = z.object({
  updatedAt: z.string().max(40),
  leagues: z.object({ nba: listSchema, euroleague: listSchema, bsl: listSchema }),
});
export type Highlights = z.infer<typeof highlightsSchema>;
export type Video = z.infer<typeof videoSchema>;

const CACHE_KEY = 'basket-taktik.highlights';
export const REFRESH_MS = 30 * 60 * 1000;
const base = () => (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
export const highlightsAvailable = () => !!base();

function storage(): Storage | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

/** Son alınan liste (çevrimdışı ve hızlı açılış için). */
export function cachedHighlights(): { at: number; data: Highlights } | null {
  try {
    const raw = JSON.parse(storage()?.getItem(CACHE_KEY) ?? 'null') as { at?: unknown; data?: unknown } | null;
    const data = highlightsSchema.safeParse(raw?.data);
    return data.success && typeof raw?.at === 'number' ? { at: raw.at, data: data.data } : null;
  } catch {
    return null;
  }
}

export async function fetchHighlights(signal?: AbortSignal): Promise<Highlights> {
  const res = await fetch(base() + '/functions/v1/highlights', { signal });
  if (!res.ok) throw new Error('highlights ' + res.status);
  const data = highlightsSchema.parse(await res.json());
  try { storage()?.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* kota */ }
  return data;
}

export const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
/** Gizlilik kipli YouTube oynatıcısı; yalnız çocuk dokununca yüklenir. */
export const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
/** Gömme kapalı ya da bölgede kısıtlı videolar için YouTube'da açma bağlantısı. */
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
