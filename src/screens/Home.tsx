import { EXTRA, NAV } from '../nav';
import { Icon } from '../components/Icon';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { t, tDyn } from '../i18n';
import { starById, teamById } from '../nba/data';
import { LearningLinks } from '../academy/ui/LearningLinks';

export function Home() {
  const { profile } = useAppState();
  const star = starById(profile?.favStar);
  const team = teamById(profile?.favTeam);
  const favLine = [star?.name, team ? `${team.city} ${team.name}` : null].filter(Boolean).join(' · ');
  return (
    <div className="page home">
      <h1>{profile?.name ? t('home.helloName', { name: profile.name }) : t('home.hello')}</h1>
      <p className="lead">
        {profile?.position ? t('home.yourPosition', { n: profile.position, pos: tDyn(`position.${profile.position}`) }) : t('home.rotatePosition')}
      </p>
      <LearningLinks home />
      <div className="tiles">
        {[...NAV, ...EXTRA].map((n) => (
          <a key={n.route} className={`tile tile-${n.route}`} href={href(n.route)}>
            <Icon name={n.icon} size={40} />
            <b>{t(n.label)}</b>
            <span>{n.route === 'yildizim' && favLine ? favLine : t(n.desc)}</span>
          </a>
        ))}
      </div>
      <p className="hint"><a href={href('gizlilik')}>{t('privacy.title')}</a></p>
    </div>
  );
}
