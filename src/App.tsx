import { TacticsLab } from './screens/TacticsLab';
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
import { GameScreen, GamesList, DefendGames } from './screens/Games';
import { FunderChapter, FunderMap, LikeChapter, LikeMap } from './screens/LikeStory';
import { AcademyHome, AcademyMap, LessonList, MistakeReview } from './academy/ui/AcademyScreens';
import { LessonScreen } from './academy/ui/LessonPlayer';
import { IQCenter } from './academy/ui/IQCenter';
import { ScenarioPage } from './academy/ui/ScenarioPage';
import { PositionsScreen } from './screens/PositionsScreen';
import { MyStar } from './screens/MyStar';
import { Progress } from './screens/Progress';
import { Films } from './screens/Films';
import { Match } from './screens/Match';
import { WhoIsPlaying } from './screens/WhoIsPlaying';
import { ProfilePicker } from './components/ProfilePicker';
import { Avatar } from './components/Avatar';
import { Modal } from './components/Modal';
import { FamilyJoin } from './screens/FamilyJoin';
import { useSyncEngine } from './sync/useSync';
import { Legend } from './components/Legend';
import { Icon } from './components/Icon';
import { NAV } from './nav';
import { t } from './i18n';

function screenFor(route: string[]): ReactNode {
  const [a, b, c] = route;
  switch (a) {
    case undefined:
      return <Home />;
    case 'ogren':
      if (!b) return <AcademyHome />;
      if (b === 'a') return <AcademyMap id={c ?? 'rookie'} />;
      if (b === 'liste') return <LessonList key={route.join('/')} filter={c ?? 'ara'} arg={route[3]} />;
      if (b === 'tekrar') return <MistakeReview />;
      if (b === 'senaryo') return <ScenarioPage key={c} id={c ?? ''} />;
      return <LessonScreen key={b} id={b} />;
    case 'iq':
      return <IQCenter key={b ?? ''} mode={b} />;
    case 'izle':
      if (b === 'lab') return <TacticsLab key={c} id={c ?? ''} />;
      return b ? <WatchPlay id={b} /> : <WatchList />;
    case 'senaryo':
      return <Scenario sub={b} sub2={c} />;
    case 'quiz':
      return <Quiz />;
    case 'ciz':
      return <EditorRoute sub={b} />;
    case 'p':
      return b ? <SharedPlay payload={b} /> : <Home />;
    case 'oyunlar':
      return b === 'savun' ? <DefendGames /> : b ? <GameScreen key={b} id={b} /> : <GamesList />;
    case 'like':
      return b ? <LikeChapter key={b} index={Number(b) - 1} /> : <LikeMap />;
    case 'funderstruck':
      return b ? <FunderChapter key={b} index={Number(b) - 1} /> : <FunderMap />;
    case 'pozisyonlar':
      return <PositionsScreen />;
    case 'yildizim':
      return <MyStar />;
    case 'gelisim':
      return <Progress />;
    case 'filmler':
      return <Films />;
    case 'mac':
      return <Match />;
    case 'sozluk':
      return <Glossary />;
    case 'ayarlar':
      return <Settings />;
    default:
      return <Home />;
  }
}

const PICKED_KEY = 'basket-taktik.session.picked';
const pickedThisSession = () => {
  try {
    return sessionStorage.getItem(PICKED_KEY) === '1';
  } catch {
    return true;
  }
};
const markPicked = () => {
  try {
    sessionStorage.setItem(PICKED_KEY, '1');
  } catch {
    /* yok say */
  }
};

export function App() {
  const { profile, profiles, settings, problems, writeFailed } = useAppState();
  const route = useRoute();
  const [legend, setLegend] = useState(false);
  const [picker, setPicker] = useState(false);
  // Sadece açılışta birden fazla profil varsa sor; oturum içinde eklenen profil soruyu tetiklemez.
  const [needPick, setNeedPick] = useState(() => profiles.length > 1 && !pickedThisSession());
  const [banner, setBanner] = useState(problems.includes('restored') || problems.includes('dropped'));
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.title = t('app.name');
  }, [settings.theme]);
  useSyncEngine();
  // Aile linki: profil olmasa da (yeni cihaz) önce bunu göster.
  if (route[0] === 'aile' && route[1]) return <FamilyJoin code={route[1]} onJoined={() => { markPicked(); setNeedPick(false); }} />;
  if (!profile) {
    if (route[0] === 'p' && route[1]) return <SharedPlay payload={route[1]} />;
    if (route[0] === 'ayarlar') return <><a className="btn" href={href()}>{t('common.back')}</a><Settings /></>;
    return <>
      {writeFailed && <p className="banner banner-warn" role="alert">{t('data.recovery')}</p>}
      <Onboarding />
      <div className="page center"><a className="btn" href={href('ayarlar')}>{t('backup.openSettings')}</a></div>
    </>;
  }
  // Paylaşım linkiyle gelindiyse soru sormadan aç.
  if (needPick && profiles.length > 1 && route[0] !== 'p') {
    return <WhoIsPlaying onDone={() => { markPicked(); setNeedPick(false); }} />;
  }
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
          </button>
          <a className="icon-btn" href={href('ayarlar')} aria-label={t('settings.title')}>
            <Icon name="gear" />
          </a>
          <button className="icon-btn" onClick={() => setPicker(true)} aria-label={t('profiles.switch', { name: profile.name || t('profiles.noName') })}>
            <Avatar profile={profile} size={34} />
          </button>
        </div>
      </header>
      {banner && (
        <div className="banner banner-warn" role="status">
          {t(problems.includes('restored') ? 'data.restored' : 'data.dropped')}
          <button className="icon-btn" onClick={() => setBanner(false)} aria-label={t('common.close')}><Icon name="close" /></button>
        </div>
      )}
      {writeFailed && <div className="banner banner-warn" role="alert">{t('data.writeFailed')}</div>}
      <main>{screenFor(route)}</main>
      <nav className="bottomnav">
        <a href={href()} className={route.length === 0 ? 'active' : ''} aria-current={route.length === 0 ? 'page' : undefined}>
          <Icon name="home" />
          <span>{t('nav.home')}</span>
        </a>
        {NAV.map((n) => (
          <a key={n.route} href={href(n.route)} className={route[0] === n.route ? 'active' : ''} aria-current={route[0] === n.route ? 'page' : undefined}>
            <Icon name={n.icon} />
            <span>{t(n.label)}</span>
          </a>
        ))}
      </nav>
      {legend && <Legend onClose={() => setLegend(false)} />}
      {picker && (
        <Modal title={t('profiles.whoIsPlaying')} onClose={() => setPicker(false)}>
          <ProfilePicker onDone={() => setPicker(false)} />
        </Modal>
      )}
    </div>
  );
}
