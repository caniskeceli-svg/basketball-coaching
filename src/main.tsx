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

const initial = initializeStore();
if (managedPlayer && initial.writable && initial.data.activeId !== managedPlayer.id) {
  const { id, name } = managedPlayer;
  initial.data = update(data => upsertProfile(data, data.profiles.find(profile => profile.id === id) ?? {
    id, name, jersey: '', position: null, teamColor: 'red', theme: 'kid', quizScope: 'mine',
    createdAt: Date.now(), favStar: null, favTeam: null,
  }));
  initial.writable = lastWriteSucceeded();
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
