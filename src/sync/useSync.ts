import { useEffect, useState } from 'react';
import * as store from '../state/store';
import { getStatus, isApplyingRemote, onStatus, syncConfigured, syncNow, type SyncStatus } from './client';

const PERIOD_MS = 20_000;
const DEBOUNCE_MS = 1_200;

/**
 * Uygulama açıkken eşitlemeyi yönetir: açılışta, yerel her değişiklikten kısa süre sonra,
 * sekmeye geri dönülünce, internet gelince ve 20 sn'de bir.
 * Yeni aileyi kullanıcı Ayarlar'dan başlatır. Mevcut bağlantılar otomatik eşitlenir.
 */
export function useSyncEngine() {
  useEffect(() => {
    if (syncConfigured()) void syncNow();
  }, []);

  useEffect(() => {
    if (!syncConfigured()) return;
    let timer = 0;
    const soon = () => {
      if (isApplyingRemote()) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void syncNow(), DEBOUNCE_MS);
    };
    const onVisible = () => document.visibilityState === 'visible' && void syncNow();
    const onOnline = () => void syncNow();
    const iv = window.setInterval(() => document.visibilityState === 'visible' && void syncNow(), PERIOD_MS);
    window.addEventListener(store.STORE_EVENT, soon);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(iv);
      window.removeEventListener(store.STORE_EVENT, soon);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    };
  }, []);
}

export function useSyncStatus(): SyncStatus {
  const [s, setS] = useState<SyncStatus>(getStatus());
  useEffect(() => {
    const off = onStatus(setS);
    return () => {
      off();
    };
  }, []);
  return s;
}
