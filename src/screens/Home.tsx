import { EXTRA, NAV } from '../nav';
import { Icon } from '../components/Icon';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { t, tDyn } from '../i18n';

export function Home() {
  const { profile } = useAppState();
  return (
    <div className="page home">
      <h1>{profile?.name ? t('home.helloName', { name: profile.name }) : t('home.hello')}</h1>
      <p className="lead">
        {profile?.position ? t('home.yourPosition', { n: profile.position, pos: tDyn(`position.${profile.position}`) }) : t('home.rotatePosition')}
      </p>
      <div className="tiles">
        {[...NAV, ...EXTRA].map((n) => (
          <a key={n.route} className={`tile tile-${n.route}`} href={href(n.route)}>
            <Icon name={n.icon} size={40} />
            <b>{t(n.label)}</b>
            <span>{t(n.desc)}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
