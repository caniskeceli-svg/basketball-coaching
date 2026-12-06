import type { TKey } from '../i18n';

/**
 * Maç özetleri için resmî kaynaklar: lig ya da yayın hakkı sahibinin sayfası yeni sekmede açılır.
 * Otomatik liste `highlights` Edge Function'dan gelir; yoksa yalnız bu bağlantılar görünür.
 */
export type HighlightSource = { id: 'nba' | 'euroleague' | 'bsl'; url: string; host: string; name: TKey; desc: TKey };

export const HIGHLIGHT_SOURCES: readonly HighlightSource[] = [
  { id: 'nba', url: 'https://www.youtube.com/@NBA/videos', host: 'youtube.com/@NBA', name: 'highlights.nba.name', desc: 'highlights.nba.desc' },
  { id: 'euroleague', url: 'https://www.euroleaguebasketball.net/en/euroleague/videos/', host: 'euroleaguebasketball.net', name: 'highlights.euroleague.name', desc: 'highlights.euroleague.desc' },
  { id: 'bsl', url: 'https://beinsports.com.tr/lig/basketbol-super-ligi/videolar', host: 'beinsports.com.tr', name: 'highlights.bsl.name', desc: 'highlights.bsl.desc' },
];
