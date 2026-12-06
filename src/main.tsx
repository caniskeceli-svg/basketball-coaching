import { loadLang, setLang } from './i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppStateProvider } from './state/AppState';
import './styles/app.css';
import './styles/learning.css';
import './styles/gamecenter.css';
import './styles/skills.css';
import { initializeStore, upsertProfile, update, lastWriteSucceeded } from './state/store';
import { managedPlayer } from './platform/workspace';
import { applyImport, clearStagedImport, importEvents, stagedImport } from './platform/importLocal';
import { recordPlatformEvents } from './platform/outbox';

const initial = initializeStore();
if (managedPlayer && initial.writable && initial.data.activeId !== managedPlayer.id) {
  const { id, name } = managedPlayer;
  initial.data = update(data => upsertProfile(data, data.profiles.find(profile => profile.id === id) ?? {
    id, name, jersey: '', position: null, teamColor: 'red', theme: 'kid', quizScope: 'mine',
    createdAt: Date.now(), favStar: null, favTeam: null,
  }));
  initial.writable = lastWriteSucceeded();
}

if (managedPlayer && initial.writable) {
  const player = managedPlayer.id;
  const staged = stagedImport(player);
  if (staged) {
    initial.data = update(data => applyImport(data, player, staged));
    if (lastWriteSucceeded()) {
      void recordPlatformEvents(player, importEvents(staged)).then(() => clearStagedImport(player)).catch(() => undefined);
    }
  }
}

setLang(loadLang());
document.documentElement.lang = loadLang();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider initial={initial}>
      <App />
    </AppStateProvider>
  </StrictMode>,
);
