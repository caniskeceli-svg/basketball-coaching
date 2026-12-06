/**
 * Maç özetleri: resmî YouTube kanallarının herkese açık RSS akışlarından son videolar.
 * Saf modül (Deno ve Vitest ortak): ağ yok, yalnız ayrıştırma ve süzme.
 */
export type LeagueId = 'nba' | 'euroleague' | 'bsl';
export type Video = { id: string; title: string; published: string };
export type Source = { url: string; include: RegExp; exclude?: RegExp };

const feed = (q: string) => 'https://www.youtube.com/feeds/videos.xml?' + q;
export const SOURCES: Record<LeagueId, Source[]> = {
  nba: [{ url: feed('channel_id=UCWJ2lWNubArHWmf3FIHbfcQ'), include: /highlights|recap|top \d+ plays/i, exclude: /#shorts|reaction|podcast/i }],
  euroleague: [{ url: feed('channel_id=UCGr3nR_XH9r6E5b09ZJAT9w'), include: /highlights|top 10/i, exclude: /#shorts/i }],
  // Süper Lig yayın hakkı beIN SPORTS'ta: kanal akışı (futbol dahil) süzülür, basketbol oynatma listesiyle birleşir.
  bsl: [
    { url: feed('channel_id=UCPe9vNjHF1kEExT5kHwc7aw'), include: /basketbol süper ligi/i, exclude: /#shorts/i },
    { url: feed('playlist_id=PLGrIgVxs-02w'), include: /basketbol süper ligi/i, exclude: /#shorts/i },
  ],
};
export const LEAGUES = Object.keys(SOURCES) as LeagueId[];
export const MAX_PER_LEAGUE = 12;
export const MAX_AGE_DAYS = 28;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e: string) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e.toLowerCase()]!);

/** Atom akışından videolar (kısa videolar ve geçersiz kayıtlar atlanır). */
export function parseFeed(xml: string): Video[] {
  const out: Video[] = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1]!;
    const id = /<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/.exec(e)?.[1];
    const title = /<title>([\s\S]*?)<\/title>/.exec(e)?.[1];
    const published = /<published>([^<]+)<\/published>/.exec(e)?.[1];
    const link = /<link rel="alternate" href="([^"]+)"/.exec(e)?.[1] ?? '';
    if (!id || !title || !published || link.includes('/shorts/') || Number.isNaN(Date.parse(published))) continue;
    out.push({ id, title: decode(title).trim().slice(0, 160), published: new Date(published).toISOString() });
  }
  return out;
}

/** Kaynakları süzer, birleştirir, yeniden eskiye sıralar. */
export function pick(lists: { source: Source; videos: Video[] }[], now = Date.now()): Video[] {
  const seen = new Set<string>();
  const out: Video[] = [];
  for (const { source, videos } of lists) {
    for (const v of videos) {
      if (seen.has(v.id) || !source.include.test(v.title) || source.exclude?.test(v.title)) continue;
      if (now - Date.parse(v.published) > MAX_AGE_DAYS * 86_400_000) continue;
      seen.add(v.id);
      out.push(v);
    }
  }
  return out.sort((a, b) => b.published.localeCompare(a.published)).slice(0, MAX_PER_LEAGUE);
}
