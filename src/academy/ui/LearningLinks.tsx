import { Icon, type IconName } from '../../components/Icon';
import { t, type TKey } from '../../i18n';
import { href } from '../../lib/router';
const LEARNING_LINKS: { route: string; icon: IconName; title: TKey; detail: TKey }[] = [
  { route: 'maca-hazirlan', icon: 'ball', title: 'learning.matchDay', detail: 'learning.matchDetail' },
  { route: 'plan', icon: 'learn', title: 'learning.personal', detail: 'learning.personalDetail' },
  { route: 'film', icon: 'watch', title: 'learning.filmRoom', detail: 'learning.filmDetail' },
  { route: 'seviye', icon: 'quiz', title: 'learning.placement', detail: 'learning.placementDetail' },
];

export function LearningLinks({ home = false }: { home?: boolean }) {
  return <nav className={home ? 'learning-links home-learning-links' : 'learning-links'} aria-label={t('learning.practice')}>
    {(home ? LEARNING_LINKS.slice(0, 1) : LEARNING_LINKS).map((link) =>
      <a key={link.route} className={'learning-link learning-link-' + link.route} href={href('ogren', link.route)}>
        <Icon name={link.icon} size={26} />
        <span><strong>{t(link.title)}</strong><small>{t(link.detail)}</small></span>
        <Icon name="right" size={20} />
      </a>)}
  </nav>;
}
