import { loadLang, setLang } from './i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppStateProvider } from './state/AppState';
import './styles/app.css';
import { initializeStore } from './state/store';

const initial = initializeStore();

setLang(loadLang());
document.documentElement.lang = loadLang();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider initial={initial}>
      <App />
    </AppStateProvider>
  </StrictMode>,
);
