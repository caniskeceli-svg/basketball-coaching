import { useEffect, useState } from 'react';
import { cancelInvite, familyFailure, formatCode, hasLegacyFamily, issueInvite, leaveFamily, listDevices, listServerBackups, restoreServerBackup, revokeDevice, syncConfigured, syncNow, type Device, type Invite, type ServerBackup } from '../sync/client';
import { useFamilyConnection, useSyncStatus } from '../sync/useSync';
import { getLang, t } from '../i18n';
import { href } from '../lib/router';

function OwnerControls() {
  const [invite, setInvite] = useState<Invite | null>(null);
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [backups, setBackups] = useState<ServerBackup[] | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!invite) return;
    const timer = window.setTimeout(() => setInvite(null), Math.max(0, Date.parse(invite.expiresAt) - Date.now()));
    return () => window.clearTimeout(timer);
  }, [invite]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage('');
    try { await action(); }
    catch (error) { setMessage(t(`sync.failure.${familyFailure(error)}`)); }
    finally { setBusy(false); }
  };
  const refresh = async () => {
    const [nextDevices, nextBackups] = await Promise.all([listDevices(), listServerBackups()]);
    setDevices(nextDevices);
    setBackups(nextBackups);
  };
  return (
    <div className="family-controls" aria-busy={busy}>
      <h3>{t('sync.invites')}</h3>
      <p className="hint">{t('sync.inviteHint')}</p>
      <div className="btn-row">
        <button className="btn btn-primary" disabled={busy} onClick={() => void run(async () => { setInvite(null); setInvite(await issueInvite()); })}>
          {t('sync.issue')}
        </button>
        <button className="btn" disabled={busy} onClick={() => void run(async () => { await cancelInvite(); setInvite(null); setMessage(t('sync.inviteCanceled')); })}>
          {t('sync.cancelInvite')}
        </button>
      </div>
      {invite && (
        <div className="family-invite">
          <output className="family-code">{formatCode(invite.code)}</output>
          <span className="hint">{t('sync.expires', { time: new Date(invite.expiresAt).toLocaleTimeString(getLang(), { hour: '2-digit', minute: '2-digit' }) })}</span>
          <button className="btn btn-small" disabled={busy} onClick={() => void run(async () => {
            try { await navigator.clipboard.writeText(formatCode(invite.code)); setMessage(t('share.copied')); }
            catch { setMessage(t('sync.copyManual')); }
          })}>{t('share.copy')}</button>
        </div>
      )}
      <h3>{t('sync.devices')}</h3>
      <p className="hint">{t('sync.cacheNotice')}</p>
      <button className="btn" disabled={busy} onClick={() => void run(refresh)}>{t('sync.loadDetails')}</button>
      {devices && (
        <ul className="arrow-list">
          {devices.map((device) => (
            <li key={device.id}>
              <span>
                {device.label || t('sync.unnamedDevice')}
                <br /><small className="hint">{t(device.role === 'owner' ? 'sync.ownerRole' : 'sync.deviceRole')}{device.current && ` · ${t('sync.thisDevice')}`}</small>
              </span>
              {!device.current && <button className="btn btn-small" disabled={busy} onClick={() => {
                if (window.confirm(t('sync.revokeConfirm'))) void run(async () => { await revokeDevice(device.id); await refresh(); });
              }}>{t('sync.revoke')}</button>}
            </li>
          ))}
        </ul>
      )}
      {backups && (
        <>
          <h3>{t('sync.serverBackups')}</h3>
          <p className="hint">{t(backups.length ? 'sync.serverBackupsInfo' : 'sync.noServerBackups')}</p>
          {!!backups.length && (
            <ul className="arrow-list">
              {backups.map((backup) => (
                <li key={backup.day}>
                  <span>{backup.day}<br /><small className="hint">{t('backup.counts', { profiles: backup.profiles, plays: backup.plays })}</small></span>
                  <button className="btn btn-small" disabled={busy} onClick={() => {
                    if (window.confirm(t('sync.serverRestoreConfirm'))) void run(async () => {
                      setMessage(t(await restoreServerBackup(backup.day) ? 'backup.restored' : 'sync.restorePending'));
                    });
                  }}>{t('backup.restore')}</button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {message && <p className="toast" role="status">{message}</p>}
    </div>
  );
}

export function SyncCard() {
  const status = useSyncStatus();
  const connection = useFamilyConnection();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (!syncConfigured()) return null;

  const leave = async () => {
    if (!window.confirm(t('sync.leaveConfirm'))) return;
    setBusy(true);
    setMessage('');
    try { setMessage(t(await leaveFamily() ? 'sync.localOnly' : 'sync.leaveUnconfirmed')); }
    catch (error) { setMessage(t(`sync.failure.${familyFailure(error)}`)); }
    finally { setBusy(false); }
  };
  const last = connection?.lastSync ?? 0;
  return (
    <section className="card">
      <h2>{t('sync.title')}</h2>
      <p className="hint">{t('sync.info')}</p>
      <p className={`sync-status sync-${status}`} role="status">
        {t(`sync.status.${status}`)}
        {status === 'ok' && last > 0 && ` · ${new Date(last).toLocaleTimeString(getLang(), { hour: '2-digit', minute: '2-digit' })}`}
      </p>
      {!connection && hasLegacyFamily() && <p className="hint">{t('sync.legacyDevice')}</p>}
      {connection ? (
        <>
          {connection.role === 'owner' && status !== 'revoked' && <OwnerControls key={connection.deviceId} />}
          <div className="btn-row">
            {status !== 'revoked' && <button className="btn" disabled={busy || status === 'syncing'} onClick={() => void syncNow()}>{t('sync.now')}</button>}
            <button className="btn" disabled={busy} onClick={() => void leave()}>{t('sync.leave')}</button>
          </div>
        </>
      ) : (
        <a className="btn btn-primary" href={href('aile')}>{t('sync.open')}</a>
      )}
      {message && <p className="toast" role="status">{message}</p>}
    </section>
  );
}
