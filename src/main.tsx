import { loadLang, setLang } from './i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppStateProvider } from './state/AppState';
import './styles/app.css';
import { initializeStore } from './state/store';
import { registerSW } from 'virtual:pwa-register';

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

// Yeni sürüm yayınlanınca uygulama kendini güncellesin: açılışta ve açık kaldıkça 15 dakikada bir kontrol.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (reg) window.setInterval(() => void reg.update(), 15 * 60 * 1000);
  },
});
