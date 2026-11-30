import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppStateProvider } from './state/AppState';
import './styles/app.css';
import { applyResetEpoch } from './state/store';

// Toplu sıfırlama (bkz. RESET_EPOCH): React başlamadan önce, cihaz başına bir kez.
applyResetEpoch();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider>
      <App />
    </AppStateProvider>
  </StrictMode>,
);
