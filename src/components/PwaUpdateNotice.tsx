import { useSyncExternalStore } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { t } from '../i18n';

let waiting = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const getSnapshot = () => waiting;

const applyUpdate = registerSW({
  immediate: true,
  onNeedRefresh() {
    waiting = true;
    for (const listener of listeners) listener();
  },
  onRegisteredSW(_url, registration) {
    if (registration) window.setInterval(() => void registration.update().catch(() => {}), 15 * 60 * 1000);
  },
});

export function PwaUpdateNotice() {
  const ready = useSyncExternalStore(subscribe, getSnapshot);
  if (!ready) return null;
  return <aside className="banner pwa-update">
    <span role="status">{t('common.updateReady')}</span>
    <button type="button" className="btn btn-small" onClick={() => void applyUpdate(true)}>{t('common.updateAction')}</button>
  </aside>;
}
