import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useAppState } from './state/AppState';
import { useRoute, href } from './lib/router';
import { Home } from './screens/Home';
import { ProfilePicker } from './components/ProfilePicker';
import { Avatar } from './components/Avatar';
import { Modal } from './components/Modal';
import { useSyncEngine } from './sync/useSync';
import { Legend } from './components/Legend';
import { Icon } from './components/Icon';
import { NAV } from './nav';
import { t } from './i18n';
import { Loading } from './components/Loading';
import { PwaUpdateNotice } from './components/PwaUpdateNotice';
import { managedPlayer, managedWorkspace, portalUrl } from './platform/workspace';
import { ActivityMeter } from './platform/ActivityMeter';

const TacticsLab = lazy(() => import('./screens/TacticsLab').then((m) => ({ default: m.TacticsLab })));
const Onboarding = lazy(() => import('./screens/Onboarding').then((m) => ({ default: m.Onboarding })));
const WatchList = lazy(() => import('./screens/WatchList').then((m) => ({ default: m.WatchList })));
const WatchPlay = lazy(() => import('./screens/WatchPlay').then((m) => ({ default: m.WatchPlay })));
const Highlights = lazy(() => import('./screens/Highlights').then((m) => ({ default: m.Highlights })));
const Settings = lazy(() => import('./screens/Settings').then((m) => ({ default: m.Settings })));
const Scenario = lazy(() => import('./screens/Scenario').then((m) => ({ default: m.Scenario })));
const Quiz = lazy(() => import('./screens/Quiz').then((m) => ({ default: m.Quiz })));
const EditorRoute = lazy(() => import('./screens/EditorHome').then((m) => ({ default: m.EditorRoute })));
const SharedPlay = lazy(() => import('./screens/SharedPlay').then((m) => ({ default: m.SharedPlay })));
const Glossary = lazy(() => import('./screens/Glossary').then((m) => ({ default: m.Glossary })));
const GamePlayer = lazy(() => import('./gamecenter/GamePlayer').then((m) => ({ default: m.GamePlayer })));
const GameCenter = lazy(() => import('./gamecenter/GameCenter').then((m) => ({ default: m.GameCenter })));
const DefendGames = lazy(() => import('./screens/Games').then((m) => ({ default: m.DefendGames })));
const FunderChapter = lazy(() => import('./screens/LikeStory').then((m) => ({ default: m.FunderChapter })));
const FunderMap = lazy(() => import('./screens/LikeStory').then((m) => ({ default: m.FunderMap })));
const LikeChapter = lazy(() => import('./screens/LikeStory').then((m) => ({ default: m.LikeChapter })));
const LikeMap = lazy(() => import('./screens/LikeStory').then((m) => ({ default: m.LikeMap })));
const AcademyHome = lazy(() => import('./academy/ui/AcademyScreens').then((m) => ({ default: m.AcademyHome })));
const AcademyMap = lazy(() => import('./academy/ui/AcademyScreens').then((m) => ({ default: m.AcademyMap })));
const LessonList = lazy(() => import('./academy/ui/AcademyScreens').then((m) => ({ default: m.LessonList })));
const MistakeReview = lazy(() => import('./academy/ui/QuestionSession').then((m) => ({ default: m.MistakeReview })));
const LessonScreen = lazy(() => import('./academy/ui/LessonPlayer').then((m) => ({ default: m.LessonScreen })));
const IQCenter = lazy(() => import('./academy/ui/IQCenter').then((m) => ({ default: m.IQCenter })));
const TrainingScreen = lazy(() => import('./academy/ui/TrainingScreens').then((m) => ({ default: m.TrainingScreen })));
const PlacementScreen = lazy(() => import('./academy/ui/TrainingScreens').then((m) => ({ default: m.PlacementScreen })));
const FilmRoom = lazy(() => import('./academy/ui/FilmRoom').then((m) => ({ default: m.FilmRoom })));
const ScenarioPage = lazy(() => import('./academy/ui/ScenarioPage').then((m) => ({ default: m.ScenarioPage })));
const PositionsScreen = lazy(() => import('./screens/PositionsScreen').then((m) => ({ default: m.PositionsScreen })));
const MyStar = lazy(() => import('./screens/MyStar').then((m) => ({ default: m.MyStar })));
const SkillCardScreen = lazy(() => import('./skills/SkillScreens').then((m) => ({ default: m.SkillCardScreen })));
const SkillTrainScreen = lazy(() => import('./skills/TrainingScreens').then((m) => ({ default: m.SkillTrainScreen })));
const Progress = lazy(() => import('./screens/Progress').then((m) => ({ default: m.Progress })));
const Films = lazy(() => import('./screens/Films').then((m) => ({ default: m.Films })));
const Match = lazy(() => import('./screens/Match').then((m) => ({ default: m.Match })));
const WhoIsPlaying = lazy(() => import('./screens/WhoIsPlaying').then((m) => ({ default: m.WhoIsPlaying })));
const FamilyJoin = lazy(() => import('./screens/FamilyJoin').then((m) => ({ default: m.FamilyJoin })));
const PlatformPortal = lazy(() => import('./platform/Portal').then(m => ({ default: m.PlatformPortal })));
const PlayerSync = lazy(() => import('./platform/PlayerSync').then(m => ({ default: m.PlayerSync })));
const PrivacyPage = lazy(() => import('./legal/PrivacyNotice').then(m => ({ default: m.PrivacyPage })));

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
      if (b === 'maca-hazirlan' || b === 'plan') return <TrainingScreen key={b} match={b === 'maca-hazirlan'} />;
      if (b === 'seviye') return <PlacementScreen />;
      if (b === 'film') return <FilmRoom id={c} />;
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
      return b === 'savun' ? <DefendGames /> : b ? <GamePlayer key={b} id={b} /> : <GameCenter />;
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
    case 'yetenek':
      return b === 'calis' ? <SkillTrainScreen id={c} /> : <SkillCardScreen />;
    case 'ozetler':
      return <Highlights />;
    case 'filmler':
      return <Films />;
    case 'mac':
      return <Match />;
    case 'sozluk':
      return <Glossary key={b} id={b} />;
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
  return <>
    <PwaUpdateNotice />
    <Suspense fallback={<Loading />}><AppRoutes /></Suspense>
  </>;
}

function AppRoutes() {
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
  useSyncEngine(route[0] !== 'platform');
  if (route[0] === 'gizlilik') return <PrivacyPage/>;
  if (route[0] === 'platform') return <PlatformPortal route={route.slice(1)} />;
  if (managedWorkspace && (!managedPlayer || !profile)) {
    return <div className="page center"><a className="btn btn-big" href={portalUrl('oyuncu')}>{t('platform.playerAccess')}</a></div>;
  }
  if (!managedWorkspace && route[0] === 'aile') return <FamilyJoin legacyLink={route[1] === 'legacy'} onJoined={() => { markPicked(); setNeedPick(false); }} />;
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
  if (!managedWorkspace && needPick && profiles.length > 1 && route[0] !== 'p') {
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
          {managedWorkspace ? <a className="icon-btn" href={portalUrl('oyuncu')} aria-label={t('platform.playerAccess')}><Avatar profile={profile} size={34}/></a>
          : <button className="icon-btn" onClick={() => setPicker(true)} aria-label={t('profiles.switch', { name: profile.name || t('profiles.noName') })}>
            <Avatar profile={profile} size={34} />
          </button>}
        </div>
      </header>
      {banner && (
        <div className="banner banner-warn" role="status">
          {t(problems.includes('restored') ? 'data.restored' : 'data.dropped')}
          <button className="icon-btn" onClick={() => setBanner(false)} aria-label={t('common.close')}><Icon name="close" /></button>
        </div>
      )}
      {writeFailed && <div className="banner banner-warn" role="alert">{t('data.writeFailed')}</div>}
      <ActivityMeter section={route[0]}/>
      {managedWorkspace && <Suspense fallback={null}><PlayerSync/></Suspense>}
      <main><Suspense fallback={<Loading />}>{screenFor(route)}</Suspense></main>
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
