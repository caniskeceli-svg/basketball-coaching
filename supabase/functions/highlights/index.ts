// Maç özetleri uç işlevi: herkese açık, kişisel veri almaz ve saklamaz.
// YouTube akışları en çok 30 dakikada bir okunur; yanıt tarayıcıda da önbelleğe alınır.
import { LEAGUES, parseFeed, pick, SOURCES, type LeagueId, type Video } from './feed.ts';

const TTL = 30 * 60 * 1000;
let cache: { at: number; body: string } | null = null;

async function load(): Promise<string> {
  const leagues = {} as Record<LeagueId, Video[]>;
  await Promise.all(LEAGUES.map(async (league) => {
    const lists = await Promise.all(SOURCES[league].map(async (source) => {
      try {
        const r = await fetch(source.url, { signal: AbortSignal.timeout(8000) });
        return { source, videos: r.ok ? parseFeed(await r.text()) : [] };
      } catch {
        return { source, videos: [] };
      }
    }));
    leagues[league] = pick(lists);
  }));
  return JSON.stringify({ updatedAt: new Date().toISOString(), leagues });
}

const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Cache-Control': 'public, max-age=900',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (req.method !== 'GET') return new Response('{}', { status: 405, headers });
  if (!cache || Date.now() - cache.at > TTL) {
    const body = await load();
    // Boş sonuç önceki iyi veriyi ezmesin.
    if (!cache || body.includes('"id"')) cache = { at: Date.now(), body };
  }
  return new Response(cache.body, { headers });
});
