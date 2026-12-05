import { useEffect, useState } from 'react';
import { z } from 'zod';
import * as store from '../state/store';
import { mergeAnswers } from '../stats/answers';
import { t, tDyn } from '../i18n';
import { historySchema, platform, PortalError, type History } from './api';
import { acknowledged, batchPayload, nextBatch, OUTBOX_EVENT, outboxSaveFailed, recordActiveSecond } from './outbox';
import { managedPlayer, portalUrl } from './workspace';
import { gameActivity } from '../gamecenter/activity';
import { mergeServerGames } from '../gamecenter/progress';

type Status = 'ok' | 'offline' | 'error' | 'access';
const measuredRoutes = new Set(['ogren', 'iq', 'quiz', 'oyunlar', 'izle', 'mac', 'senaryo', 'pozisyonlar', 'ciz', 'sozluk']);

function useActiveSeconds(section: string | undefined) {
  useEffect(() => {
    if (!managedPlayer || !section || !measuredRoutes.has(section)) return;
    let lastAction = Number.NEGATIVE_INFINITY;
    let previousTick = performance.now();
    let counted = -1;
    const interact = (event: Event) => { if (event.isTrusted) lastAction = performance.now(); };
    const reset = () => { if (document.hidden) lastAction = Number.NEGATIVE_INFINITY; };
    window.addEventListener('pointerdown', interact);
    window.addEventListener('keydown', interact);
    document.addEventListener('visibilitychange', reset);
    const timer = window.setInterval(() => {
      const now = performance.now();
      const elapsed = now - previousTick;
      previousTick = now;
      const seconds = Math.floor(Date.now() / 1000);
      // Duraklatılmış oyun aktif süre sayılmaz; oynanan oyun etkileşim beklemeden sayılır.
      const playing = gameActivity();
      if (!document.hidden && elapsed < 1600 && playing !== 'paused' && (playing === 'running' || now - lastAction <= 60_000) && counted !== seconds) {
        counted = seconds;
        recordActiveSecond(seconds);
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pointerdown', interact);
      window.removeEventListener('keydown', interact);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [section]);
}

const HISTORY_REFRESH_MS = 60_000;

function mergeHistory(history: History, id: string) {
  store.update(data => {
    const progress = { ...data.progress[id] };
    for (const [key, value] of Object.entries(history.progress)) {
      if (!['__proto__','prototype','constructor'].includes(key)) progress[key] = Math.max(progress[key] ?? 0, value);
    }
    const temporaryGames = { ...data.games[id] };
    for (const key of store.GAME_IDS) {
      const online = history.games[key];
      if (!online) continue;
      const prior = temporaryGames[key];
      temporaryGames[key] = {
        best: Math.max(prior?.best ?? 0, online.best), played: Math.max(prior?.played ?? 0, online.played), last: Math.max(prior?.last ?? 0, online.last),
      };
    }
    const answers = mergeAnswers(data.answers[id], history.answers as Parameters<typeof mergeAnswers>[1]);
    // Game Center oyunları (sunucuda tekilleştirilmiş oturum sayısı ve rekor).
    const withGames = mergeServerGames(progress, history.games, store.GAME_IDS);
    return { ...data, progress: { ...data.progress, [id]: withGames }, games: { ...data.games, [id]: temporaryGames }, answers: { ...data.answers, [id]: answers } };
  });
}

export function PlayerSync({ section }: { section: string | undefined }) {
  const [status, setStatus] = useState<Status>('ok');
  useActiveSeconds(section);
  useEffect(() => {
    const binding = managedPlayer;
    if (!binding) return;
    let pending = false;
    let fetched = 0;
    let disposed = false;
    let scheduled = 0;
    const controller = new AbortController();
    const target = { p_player: binding.id, p_device: binding.device };
    const run = async () => {
      if (outboxSaveFailed()) { setStatus('error'); return; }
      if (pending || disposed || !navigator.onLine) return;
      pending = true;
      try {
        let changed = false;
        for (let page = 0; page < 8; page++) {
          const entries = await nextBatch(binding.id);
          if (!entries.length || disposed) break;
          const accepted = await platform('record', z.boolean(), { ...target, ...batchPayload(entries) }, 'player', controller.signal);
          if (!accepted) break;
          await acknowledged(entries);
          changed ||= entries.some(entry => 'event' in entry);
        }
        // Yetkili hesapların sunucuda yazdığı kayıtlar (ör. Yetenek Kartı) için ara sıra yeniden okunur.
        if ((changed || Date.now() - fetched > HISTORY_REFRESH_MS) && !disposed) {
          const history = await platform('history', historySchema, target, 'player', controller.signal);
          if (!disposed) mergeHistory(history, binding.id);
          fetched = Date.now();
        }
        if (!disposed) setStatus('ok');
      } catch (error) {
        if (!disposed) setStatus(error instanceof PortalError && error.kind === 'access' ? 'access' : 'error');
      } finally {
        pending = false;
      }
    };
    const trigger = () => {
      if (!scheduled) scheduled = window.setTimeout(() => { scheduled = 0; void run(); }, 1500);
    };
    const offline = () => setStatus('offline');
    const visible = () => { if (document.visibilityState === 'visible') trigger(); };
    document.addEventListener('visibilitychange', visible);
    window.addEventListener(OUTBOX_EVENT, trigger);
    window.addEventListener('online', trigger);
    window.addEventListener('offline', offline);
    const timer = window.setInterval(trigger, 15_000);
    if (navigator.onLine) trigger();
    else offline();
    return () => {
      disposed = true;
      controller.abort();
      window.clearInterval(timer);
      window.clearTimeout(scheduled);
      window.removeEventListener(OUTBOX_EVENT, trigger);
      window.removeEventListener('online', trigger);
      window.removeEventListener('offline', offline);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);
  if (status === 'ok') return null;
  return <p className="banner banner-warn" role="status">{tDyn('platform.sync.' + status)}
    {status === 'access' && <> <a href={portalUrl('oyuncu')}>{t('platform.playerAccess')}</a></>}</p>;
}
