import { useEffect, useState } from 'react';
import { familyCode, familyLink, formatCode, lastSync, leaveFamily, listServerBackups, restoreServerBackup, startFamily, syncConfigured, syncNow, type ServerBackup } from '../sync/client';
import { useSyncStatus } from '../sync/useSync';
import { t, tDyn } from '../i18n';
import { Icon } from './Icon';

/** Ayarlar: cihazlar arası eşitleme durumu, aile linki ve kodu. */
export function SyncCard() {
  const status = useSyncStatus();
  const [code, setCode] = useState(familyCode());
  const [msg, setMsg] = useState('');
  const [starting, setStarting] = useState(false);
  const [backups, setBackups] = useState<ServerBackup[] | null>(null);
  useEffect(() => {
    if (code && status === 'ok') void listServerBackups().then(setBackups);
  }, [code, status]);
  if (!syncConfigured()) return null;
  const create = async () => {
    setStarting(true);
    setMsg('');
    try { setCode(await startFamily()); }
    catch { setMsg(t('sync.joinFail')); }
    finally { setStarting(false); }
  };
  const link = code ? familyLink(window.location.href, code) : '';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setMsg(t('share.copied'));
    } catch {
      window.prompt(t('share.copyManual'), link);
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: t('app.name'), text: t('sync.shareText'), url: link });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    await copy();
  };
  const last = lastSync();
  return (
    <section className="card">
      <h2>{t('sync.title')}</h2>
      <p className="hint">{t('sync.info')}</p>
      <p className={`sync-status sync-${status}`}>
        {tDyn(`sync.status.${status}`)}
        {status === 'ok' && last > 0 && ` · ${new Date(last).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })}`}
      </p>
      {code ? (
        <>
          <p>
            {t('sync.codeLabel')} <b className="family-code">{formatCode(code)}</b>
          </p>
          <p className="hint">{t('sync.linkHint')}</p>
          <div className="btn-row">
            <button className="btn btn-primary" onClick={share}><Icon name="share" /> {t('sync.shareLink')}</button>
            <button className="btn" onClick={copy}><Icon name="copy" /> {t('share.copy')}</button>
            <button className="btn" onClick={() => void syncNow()}><Icon name="replay" /> {t('sync.now')}</button>
          </div>
          <p className="hint">{t('sync.secretHint')}</p>
          {backups && backups.length > 0 && (
            <>
              <h3>{t('sync.serverBackups')}</h3>
              <p className="hint">{t('sync.serverBackupsInfo')}</p>
              <ul className="arrow-list">
                {backups.slice(0, 10).map((b) => (
                  <li key={b.day}>
                    <span>
                      {new Date(b.day + 'T12:00:00').toLocaleDateString('tr', { day: 'numeric', month: 'long', weekday: 'short' })}
                      <br />
                      <small className="hint">{t('backup.counts', { profiles: b.profiles, plays: b.plays })}</small>
                    </span>
                    <button
                      className="btn btn-small"
                      onClick={async () => {
                        if (!window.confirm(t('sync.serverRestoreConfirm'))) return;
                        setMsg((await restoreServerBackup(b.day)) ? t('backup.restored') : t('sync.joinFail'));
                      }}
                    >
                      {t('backup.restore')}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button className="btn btn-small" onClick={() => { if (window.confirm(t('sync.leaveConfirm')) && leaveFamily()) { setCode(null); setBackups(null); } }}>
            {t('sync.leave')}
          </button>
        </>
      ) : (
        <button className="btn btn-primary" disabled={starting} onClick={() => void create()}>{t('sync.start')}</button>
      )}
      {msg && <p className="toast" role="status">{msg}</p>}
    </section>
  );
}
