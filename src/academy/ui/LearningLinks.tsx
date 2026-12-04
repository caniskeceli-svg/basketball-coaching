import { Icon, type IconName } from '../../components/Icon';
import { lt } from '../../i18n';
import { href } from '../../lib/router';
import type { Tx } from '../types';

export const LEARNING_LINKS: { route: string; icon: IconName; title: Tx; detail: Tx }[] = [
  { route: 'maca-hazirlan', icon: 'ball', title: { tr: 'Maça Hazırlan', en: 'Match Day' },
    detail: { tr: 'Maçtan önce 5, 10 veya 15 dakika', en: '5, 10 or 15 minutes before the game' } },
  { route: 'plan', icon: 'learn', title: { tr: 'Kişisel Antrenman', en: 'Personal Training' },
    detail: { tr: 'Seviyene ve çalışmak istediğin konuya göre', en: 'Choose your focus and build from your progress' } },
  { route: 'film', icon: 'watch', title: { tr: 'Maç Analiz Odası', en: 'Film Room' },
    detail: { tr: 'Pozisyonu durdur, kararların sonucunu gör', en: 'Pause the play and compare decisions' } },
  { route: 'seviye', icon: 'quiz', title: { tr: 'Seviye Önerisi', en: 'Placement Check' },
    detail: { tr: 'Bir başlangıç yolu ve tekrar konuları bul', en: 'Find a starting path and topics to revisit' } },
];

export function LearningLinks({ home = false }: { home?: boolean }) {
  return <nav className={home ? 'learning-links home-learning-links' : 'learning-links'} aria-label={lt({ tr: 'Basketbol çalışmaları', en: 'Basketball practice' })}>
    {(home ? LEARNING_LINKS.slice(0, 1) : LEARNING_LINKS).map((link) =>
      <a key={link.route} className={'learning-link learning-link-' + link.route} href={href('ogren', link.route)}>
        <Icon name={link.icon} size={26} />
        <span><strong>{lt(link.title)}</strong><small>{lt(link.detail)}</small></span>
        <Icon name="right" size={20} />
      </a>)}
  </nav>;
}
