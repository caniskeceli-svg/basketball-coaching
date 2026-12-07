import { useEffect, useState } from 'react';
import { z } from 'zod';
import * as store from '../state/store';
import { mergeAnswers } from '../stats/answers';
import { t, tDyn } from '../i18n';
import { historySchema, platform, PortalError, type History } from './api';
import { acknowledged, batchPayload, isUsage, nextBatch, OUTBOX_EVENT, outboxSaveFailed } from './outbox';
import { managedPlayer, portalUrl } from './workspace';
import { mergeServerGames } from '../gamecenter/progress';
import { privacyDevice } from './privacyApi';
import { updateUsageConsent } from './usage';
import { NoticeReceipt } from './PrivacyPanels';
import { Modal } from '../components/Modal';

type Status = 'ok' | 'offline' | 'error' | 'access';
const HISTORY_REFRESH_MS = 60_000;
const PRIVACY_REFRESH_MS = 10_000;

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

export function PlayerSync() {
  const [status, setStatus] = useState<Status>('ok');
  const [notice, setNotice] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const binding = managedPlayer;
    if (!binding) return;
    let pending = false;
    let fetched = 0;
    let checked = 0;
    let consent: number | null = null;
    let privacySupported = false;
    let read = false;
    let disposed = false;
    let scheduled = 0;
    const controller = new AbortController();
    const target = { p_player: binding.id, p_device: binding.device };
    const run = async () => {
      if (outboxSaveFailed()) { setStatus('error'); return; }
      if (pending || disposed || !navigator.onLine) return;
      pending = true;
      try {
        if (Date.now() - checked >= PRIVACY_REFRESH_MS) {
          const privacy = await platform('privacy_device',privacyDevice,target,'player',controller.signal).catch(error=>{
            if (error instanceof PortalError && error.kind==='rpc_missing') return undefined;
            throw error;
          });
          if (disposed) return;
          checked = Date.now();
          privacySupported = privacy !== undefined;
          read = privacy?.acknowledged ?? true;
          consent = privacy?.acknowledged ? privacy.consent : null;
          updateUsageConsent(privacy);
          setNotice(!read);
        }
        let changed = false;
        for (let page = 0; read && page < 8; page++) {
          const entries = await nextBatch(binding.id,privacySupported);
          if (!entries.length || disposed) break;
          const required = entries.filter(entry => !isUsage(entry));
          if (required.length) {
            if (!await platform('record',z.boolean(),{ ...target,...batchPayload(required) },'player',controller.signal)) break;
            await acknowledged(required);
            changed ||= required.some(entry => 'event' in entry);
          }
          const optional = entries.filter(isUsage);
          const acceptedEpoch = optional.filter(entry => consent !== null && entry.event.consent === consent);
          if (acceptedEpoch.length) {
            try {
              if (!await platform('record',z.boolean(),{ ...target,...batchPayload(acceptedEpoch) },'player',controller.signal)) break;
            } catch (error) {
              // Eski rıza ile bekleyen istatistikler, temel ilerleme kuyruğunu engellemez.
              if (!(error instanceof PortalError && (error.kind === 'consent' || error.kind === 'invalid'))) throw error;
              updateUsageConsent();
              consent = null;
              checked = 0;
            }
          }
          if (optional.length) await acknowledged(optional);
        }
        // Yetkili hesapların sunucuda yazdığı kayıtlar (ör. Yetenek Kartı) için ara sıra yeniden okunur.
        if ((changed || Date.now() - fetched > HISTORY_REFRESH_MS) && !disposed) {
          const history = await platform('history', historySchema, target, 'player', controller.signal);
          if (!disposed) mergeHistory(history, binding.id);
          fetched = Date.now();
        }
        if (!disposed) setStatus('ok');
      } catch (error) {
        if (!disposed) {
          updateUsageConsent();
          checked = 0;
          if (error instanceof PortalError && error.kind === 'notice') setNotice(true);
          else setStatus(error instanceof PortalError && error.kind === 'access' ? 'access' : 'error');
        }
      } finally {
        pending = false;
      }
    };
    const trigger = () => {
      if (!scheduled) scheduled = window.setTimeout(() => { scheduled = 0; void run(); }, 2500);
    };
    const online = () => { checked = 0; trigger(); };
    const offline = () => { updateUsageConsent(); checked = 0; setStatus('offline'); };
    const visible = () => { if (document.visibilityState === 'visible') online(); };
    document.addEventListener('visibilitychange', visible);
    window.addEventListener(OUTBOX_EVENT, trigger);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    const timer = window.setInterval(trigger,PRIVACY_REFRESH_MS);
    if (navigator.onLine) void run();
    else offline();
    return () => {
      disposed = true;
      controller.abort();
      updateUsageConsent();
      window.clearInterval(timer);
      window.clearTimeout(scheduled);
      window.removeEventListener(OUTBOX_EVENT, trigger);
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [revision]);
  return <>
    {notice && <aside className="banner banner-warn">
      <span>{t('privacy.queueNotice')}</span> <button className="btn" onClick={()=>setDialog(true)}>{t('privacy.readAction')}</button>
    </aside>}
    {dialog && managedPlayer && <Modal title={t('privacy.title')} onClose={()=>setDialog(false)}>
      <NoticeReceipt player={managedPlayer.id} device={managedPlayer.device} done={()=>{
        setDialog(false); setNotice(false); setRevision(value=>value+1);
      }}/>
    </Modal>}
    {status !== 'ok' && <p className="banner banner-warn" role="status">{tDyn('platform.sync.' + status)}
      {status === 'access' && <> <a href={portalUrl('oyuncu')}>{t('platform.playerAccess')}</a></>}</p>}
  </>;
}
