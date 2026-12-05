import type { IconName } from './components/Icon';
import type { TKey } from './i18n';

export type NavItem = { route: string; icon: IconName; label: TKey; desc: TKey };
/** Alt menü (5 öğe). Çiz ve Sözlük ana sayfada (EXTRA). */
export const NAV: NavItem[] = [
  { route: 'ogren', icon: 'learn', label: 'nav.learn', desc: 'home.desc.ogren' },
  { route: 'izle', icon: 'watch', label: 'nav.watch', desc: 'home.desc.izle' },
  { route: 'senaryo', icon: 'ball', label: 'nav.scenario', desc: 'home.desc.senaryo' },
  { route: 'quiz', icon: 'quiz', label: 'nav.quiz', desc: 'home.desc.quiz' },
  { route: 'oyunlar', icon: 'game', label: 'nav.games', desc: 'home.desc.oyunlar' },
];

/** Ana sayfadaki ek kutular. */
export const EXTRA: NavItem[] = [
  { route: 'iq', icon: 'quiz', label: 'nav.iq', desc: 'home.desc.iq' },
  { route: 'mac', icon: 'ball', label: 'nav.match', desc: 'home.desc.mac' },
  { route: 'gelisim', icon: 'legend', label: 'nav.progress', desc: 'home.desc.gelisim' },
  { route: 'yetenek', icon: 'star', label: 'nav.skills', desc: 'home.desc.yetenek' },
  { route: 'yildizim', icon: 'star', label: 'nav.star', desc: 'home.desc.yildizim' },
  { route: 'ozetler', icon: 'watch', label: 'nav.highlights', desc: 'home.desc.ozetler' },
  { route: 'filmler', icon: 'watch', label: 'nav.films', desc: 'home.desc.filmler' },
  { route: 'pozisyonlar', icon: 'ball', label: 'nav.positions', desc: 'home.desc.pozisyonlar' },
  { route: 'ciz', icon: 'draw', label: 'nav.draw', desc: 'home.desc.ciz' },
  { route: 'sozluk', icon: 'book', label: 'nav.glossary', desc: 'home.desc.sozluk' },
];
