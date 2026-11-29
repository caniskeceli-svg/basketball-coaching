import type { IconName } from './components/Icon';
import type { TKey } from './i18n';

export type NavItem = { route: string; icon: IconName; label: TKey; desc: TKey };
export const NAV: NavItem[] = [
  { route: 'izle', icon: 'watch', label: 'nav.watch', desc: 'home.desc.izle' },
  { route: 'senaryo', icon: 'ball', label: 'nav.scenario', desc: 'home.desc.senaryo' },
  { route: 'quiz', icon: 'quiz', label: 'nav.quiz', desc: 'home.desc.quiz' },
  { route: 'ciz', icon: 'draw', label: 'nav.draw', desc: 'home.desc.ciz' },
  { route: 'sozluk', icon: 'book', label: 'nav.glossary', desc: 'home.desc.sozluk' },
];
