import { useEffect, useState, type ReactNode } from 'react';
import { useAppState } from './state/AppState';
import { useRoute, href } from './lib/router';
import { Onboarding } from './screens/Onboarding';
import { Home } from './screens/Home';
import { WatchList } from './screens/WatchList';
import { WatchPlay } from './screens/WatchPlay';
import { Settings } from './screens/Settings';
import { Scenario } from './screens/Scenario';
import { Quiz } from './screens/Quiz';
import { EditorRoute } from './screens/EditorHome';
import { SharedPlay } from './screens/SharedPlay';
import { Glossary } from './screens/Glossary';
import { Legend } from './components/Legend';
import { Icon } from './components/Icon';
import { NAV } from './nav';
import { t } from './i18n';

function screenFor(route: string[]): ReactNode {
  const [a, b] = route;
  switch (a) {
    case undefined:
      return <Home />;
    case 'izle':
      return b ? <WatchPlay id={b} /> : <WatchList />;
    case 'senaryo':
      return <Scenario />;
    case 'quiz':
      return <Quiz />;
    case 'ciz':
      return <EditorRoute sub={b} />;
    case 'p':
      return b ? <SharedPlay payload={b} /> : <Home />;
    case 'sozluk':
      return <Glossary />;
    case 'ayarlar':
      return <Settings />;
    default:
      return <Home />;
  }
}

export function App() {
  const { profile, settings } = useAppState();
  const route = useRoute();
  const [legend, setLegend] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.title = t('app.name');
  }, [settings.theme]);
  if (!profile) return <Onboarding />;
  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href={href()}>
          <span className="brand-ball" aria-hidden="true" />
          {t('app.name')}
        </a>
        <div className="topbar-actions">
          <button className="icon-btn" onClick={() => setLegend(true)} aria-label={t('legend.title')}>
            <Icon name="legend" />
            <span className="icon-btn-label">{t('legend.button')}</span>
          </button>
          <a className="icon-btn" href={href('ayarlar')} aria-label={t('settings.title')}>
            <Icon name="gear" />
          </a>
        </div>
      </header>
      <main>{screenFor(route)}</main>
      <nav className="bottomnav">
        {NAV.map((n) => (
          <a key={n.route} href={href(n.route)} className={route[0] === n.route ? 'active' : ''} aria-current={route[0] === n.route ? 'page' : undefined}>
            <Icon name={n.icon} />
            <span>{t(n.label)}</span>
          </a>
        ))}
      </nav>
      {legend && <Legend onClose={() => setLegend(false)} />}
    </div>
  );
}
