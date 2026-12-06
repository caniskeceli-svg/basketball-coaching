import { useSyncExternalStore } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { t } from '../i18n';

type Notice = 'offline' | 'update' | null;
let notice: Notice = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const getSnapshot = () => notice;

function showNotice(next: Notice) {
  notice = next;
  for (const listener of listeners) listener();
}

const applyUpdate = registerSW({
  immediate: true,
  onOfflineReady() {
    const workers = navigator.serviceWorker;
    const showReady = () => {
      if (notice !== 'update' && workers.controller) showNotice('offline');
    };
    if (workers.controller) showReady();
    else workers.addEventListener('controllerchange', showReady, { once: true });
  },
  onNeedRefresh() {
    showNotice('update');
  },
  onRegisteredSW(_url, registration) {
    if (!registration) return;
    const check = () => void registration.update().catch(() => {});
    window.setInterval(check, 15 * 60 * 1000);
    // iOS ana ekran uygulaması arka plandan dönünce yeniden yüklenmez ve zamanlayıcılar durur:
    // öne gelince yeni sürümü hemen denetle.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  },
});

export function PwaUpdateNotice() {
  const status = useSyncExternalStore(subscribe, getSnapshot);
  if (!status) return null;
  const update = status === 'update';
  return <aside className={`banner ${update ? 'pwa-update' : 'pwa-offline'}`}>
    <span role="status">{t(update ? 'common.updateReady' : 'common.offlineReady')}</span>
    <button type="button" className="btn btn-small" onClick={update ? () => void applyUpdate(true) : () => showNotice(null)}>
      {t(update ? 'common.updateAction' : 'common.close')}
    </button>
  </aside>;
}
