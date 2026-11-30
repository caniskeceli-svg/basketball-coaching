import type { IconName } from './components/Icon';
import type { TKey } from './i18n';

export type NavItem = { route: string; icon: IconName; label: TKey; desc: TKey };
/** Alt menü (5 öğe). Sözlük ana sayfada ve EXTRA listesinde. */
export const NAV: NavItem[] = [
  { route: 'izle', icon: 'watch', label: 'nav.watch', desc: 'home.desc.izle' },
  { route: 'senaryo', icon: 'ball', label: 'nav.scenario', desc: 'home.desc.senaryo' },
  { route: 'quiz', icon: 'quiz', label: 'nav.quiz', desc: 'home.desc.quiz' },
  { route: 'oyunlar', icon: 'game', label: 'nav.games', desc: 'home.desc.oyunlar' },
  { route: 'ciz', icon: 'draw', label: 'nav.draw', desc: 'home.desc.ciz' },
];

/** Ana sayfadaki ek kutular. */
export const EXTRA: NavItem[] = [{ route: 'sozluk', icon: 'book', label: 'nav.glossary', desc: 'home.desc.sozluk' }];
