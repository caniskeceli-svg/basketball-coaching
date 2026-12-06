import { describe, expect, it } from 'vitest';
import { parseFeed, pick, SOURCES } from '../../supabase/functions/highlights/feed';
import { highlightsSchema } from './api';

const entry = (id: string, title: string, published: string, link = `https://www.youtube.com/watch?v=${id}`) =>
  `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><link rel="alternate" href="${link}"/><published>${published}</published></entry>`;
const now = Date.parse('2026-12-06T12:00:00Z');

describe('maç özeti akışı', () => {
  it('RSS girdilerini çözer, shorts bağlantılarını atar', () => {
    const xml = `<feed>${entry('aaaaaaaaaaa', 'Lakers vs Celtics &amp; FULL GAME HIGHLIGHTS', '2026-12-05T05:00:00+00:00')}${entry('bbbbbbbbbbb', 'Dunk', '2026-12-05T05:00:00+00:00', 'https://www.youtube.com/shorts/bbbbbbbbbbb')}</feed>`;
    const v = parseFeed(xml);
    expect(v).toEqual([{ id: 'aaaaaaaaaaa', title: 'Lakers vs Celtics & FULL GAME HIGHLIGHTS', published: '2026-12-05T05:00:00.000Z' }]);
  });

  it('filtreler, eski videoları atar, yineleneni birleştirir, en yeniyi öne alır', () => {
    const src = SOURCES.nba[0]!;
    const videos = [
      { id: 'aaaaaaaaaaa', title: 'Game Highlights 1', published: '2026-12-01T00:00:00Z' },
      { id: 'bbbbbbbbbbb', title: 'Game Highlights 2', published: '2026-12-05T00:00:00Z' },
      { id: 'ccccccccccc', title: 'Podcast highlights', published: '2026-12-05T00:00:00Z' },
      { id: 'ddddddddddd', title: 'Old Highlights', published: '2026-09-01T00:00:00Z' },
      { id: 'eeeeeeeeeee', title: 'Press conference', published: '2026-12-05T00:00:00Z' },
    ];
    const out = pick([{ source: src, videos }, { source: src, videos: videos.slice(0, 2) }], now);
    expect(out.map((v) => v.id)).toEqual(['bbbbbbbbbbb', 'aaaaaaaaaaa']);
  });

  it('istemci şeması hatalı ligi boş listeye çevirir', () => {
    const d = highlightsSchema.parse({ updatedAt: 'x', leagues: { nba: [{ id: 'kötü' }], euroleague: [], bsl: [] } });
    expect(d.leagues.nba).toEqual([]);
  });
});
