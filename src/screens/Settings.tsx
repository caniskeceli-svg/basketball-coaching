import { useEffect, useRef, useState } from 'react';
import { ProfileForm } from '../components/ProfileForm';
import { ConfirmTyped } from '../components/ConfirmTyped';
import { Avatar } from '../components/Avatar';
import { SyncCard } from '../components/SyncCard';
import { Modal } from '../components/Modal';
import { useAppState } from '../state/AppState';
import * as store from '../state/store';
import { exportBackup, exportPublicPlays, MAX_BACKUP_BYTES, mergeBackupFile, parseBackupFile, type BackupFile } from '../state/backup';
import { LANGS, getLang, saveLang, t } from '../i18n';
import { familyConnection } from '../sync/client';
import { managedWorkspace, portalUrl } from '../platform/workspace';
import { ConsentDialog } from '../platform/PrivacyPanels';
import { PrivacyLink } from '../legal/PrivacyNotice';
import { anonymousUsageAvailable, anonymousUsageEnabled, setAnonymousUsage } from '../platform/usage';
import { anonymousUsageReady } from '../sync/auth';
import { PortalError } from '../platform/api';

function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Settings() {
  const { data, profile, profiles, saveProfile, settings, updateSettings, deleteProfile, writeFailed } = useAppState();
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState<null | { kind: 'profile'; id: string; name: string } | { kind: 'wipe' }>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [backups, setBackups] = useState(() => store.listBackups());
  const [backupDialog, setBackupDialog] = useState<'private' | 'public' | BackupFile | null>(null);
  const [anonymousUsage, setAnonymous] = useState(anonymousUsageEnabled);
  const [usageDialog, setUsageDialog] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
    setBackups(store.listBackups());
  }, [data]);

  const flash = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg(''), 2500);
  };

  const onImport = async (file: File) => {
    try {
      const parsed = file.size <= MAX_BACKUP_BYTES ? parseBackupFile(await file.text()) : null;
      if (parsed) { setBackupDialog(parsed); return; }
    } catch { /* Okunamayan dosyalar aynı geri bildirimle gösterilir. */ }
    flash(t('backup.importBad'));
  };

  const confirmBackup = () => {
    const date = new Date().toISOString().slice(0, 10);
    const current = store.load().data;
    if (backupDialog === 'private') downloadText(`basket-taktik-kisisel-${date}.json`, exportBackup(current));
    else if (backupDialog === 'public') downloadText(`basket-taktik-taktikler-${date}.json`, exportPublicPlays(current.myPlays, (n) => t('share.geometryNumber', { n })));
    else if (backupDialog) {
      const ok = store.restoreData((d) => mergeBackupFile(d, backupDialog, (n) => t('profiles.placeholderName', { n })), 'before-import');
      flash(t(ok ? 'backup.importOk' : 'backup.restoreFailed'));
    }
    setBackupDialog(null);
  };

  return (
    <div className="page">
      <h1>{t('settings.title')}</h1>
      {writeFailed && <p className="banner banner-warn">{t('data.writeFailed')}</p>}
      {msg && <p className="toast" role="status">{msg}</p>}
      {!managedWorkspace && <SyncCard />}
      <div className="btn-row">
        <a className="btn" href={portalUrl('oyuncu')}>{t('platform.playerAccess')}</a>
        {!managedWorkspace && <a className="btn" href={portalUrl('admin')}>{t('platform.portal')}</a>}
      </div>
      <section className="card">
        <h2>{t('privacy.settings')}</h2>
        <PrivacyLink/>
        {!managedWorkspace && <p><label className="bt-check">
          <input type="checkbox" role="switch" checked={anonymousUsage} disabled={!anonymousUsageAvailable()}
            onChange={event=>event.target.checked?setUsageDialog(true):setAnonymous(setAnonymousUsage(false))}/>
          {t('privacy.anonymousSetting')}
        </label></p>}
        {usageDialog && <ConsentDialog anonymous cancel={()=>setUsageDialog(false)} accept={async()=>{
          if (!await anonymousUsageReady()) throw new PortalError('usage_unavailable');
          setAnonymous(setAnonymousUsage(true)); setUsageDialog(false);
        }}/>}
      </section>

      {profile && (
        <section className="card">
          <h2>{t('settings.language')}</h2>
          <div className="seg" role="group" aria-label={t('settings.language')}>
            {LANGS.map((l) => (
              <button key={l} className={getLang() === l ? 'selected' : ''} aria-pressed={getLang() === l}
                onClick={() => {
                  saveLang(l);
                  window.location.reload();
                }}>
                {t(l === 'tr' ? 'settings.langTr' : 'settings.langEn')}
              </button>
            ))}
          </div>
          <h2>{t('settings.theme')}</h2>
          <div className="seg">
            {(['kid', 'coach'] as const).map((th) => (
              <button key={th} className={settings.theme === th ? 'selected' : ''} aria-pressed={settings.theme === th} onClick={() => updateSettings({ theme: th })}>
                {t(th === 'kid' ? 'settings.themeKid' : 'settings.themeCoach')}
              </button>
            ))}
          </div>
        </section>
      )}

      {profile && (
        <section className="card">
          <h2>{t('settings.profile')}</h2>
          <ProfileForm key={profile.id} initial={profile} submitLabel={t('common.save')} onSubmit={(p) => { saveProfile(p); flash(t('settings.saved')); }} />
        </section>
      )}

      <section className="card">
        <h2>{t('profiles.title')}</h2>
        <ul className="arrow-list">
          {profiles.map((p) => (
            <li key={p.id}>
              <span className="row-gap">
                <Avatar profile={p} size={32} />
                {p.name || t('profiles.noName')}
                {p.id === profile?.id && <span className="badge">{t('profiles.active')}</span>}
              </span>
              <button className="btn btn-danger btn-small" onClick={() => setConfirm({ kind: 'profile', id: p.id, name: p.name || t('profiles.noName') })}>
                {t('editor.delete')}
              </button>
            </li>
          ))}
        </ul>
        <p className="hint">{t('profiles.switchHint')}</p>
      </section>

      <section className="card">
        <h2>{t('backup.title')}</h2>
        <p className="hint">{t('backup.info')}</p>
        <p className={persisted ? 'toast' : 'hint'}>{persisted ? t('backup.persisted') : t('backup.notPersisted')}</p>
        <div className="btn-row">
          <button className="btn btn-primary" disabled={!data.profiles.length && !data.myPlays.length} onClick={() => setBackupDialog('private')}>
            {t('backup.privateTitle')}
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>{t('backup.restoreFileTitle')}</button>
          <button className="btn" disabled={!data.myPlays.length} onClick={() => setBackupDialog('public')}>{t('backup.publicTitle')}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImport(f); e.target.value = ''; }} />
        </div>
        {backups.length > 0 && (
          <>
            <h3>{t('backup.autoTitle')}</h3>
            <ul className="arrow-list">
              {backups.map((b) => (
                <li key={b.key}>
                  <span>
                    {t(b.key === 'safety' ? 'backup.safety' : b.key === 'today' ? 'backup.today' : b.key === 'prev' ? 'backup.prev' : 'sync.localArchive')} · {b.date.slice(0, 10)}
                    <br />
                    <small className="hint">{t('backup.counts', { profiles: b.profiles, plays: b.plays })}</small>
                  </span>
                  <button
                    className="btn btn-small"
                    onClick={() => {
                      const connection = familyConnection();
                      if (connection && connection.familyId !== b.familyScope) { flash(t('sync.leaveToRestore')); return; }
                      if (window.confirm(t('backup.restoreConfirm'))) flash(store.restoreBackup(b.key) ? t('backup.restored') : t('backup.importBad'));
                    }}
                  >
                    {t('backup.restore')}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card">
        <h2>{t('settings.data')}</h2>
        <p className="hint">{t('settings.dataInfo')}</p>
        <button className="btn btn-danger" onClick={() => setConfirm({ kind: 'wipe' })}>{t('settings.clear')}</button>
      </section>
      <p className="hint center">{t('settings.about')}</p>

      {backupDialog && (
        <Modal title={t(backupDialog === 'private' ? 'backup.privateTitle' : backupDialog === 'public' ? 'backup.publicTitle' : 'backup.restoreFileTitle')} onClose={() => setBackupDialog(null)}>
          <p>{t(backupDialog === 'private' ? 'backup.privateHint' : backupDialog === 'public' ? 'backup.publicHint' : 'backup.restoreFileHint')}</p>
          {backupDialog === 'public' && <p>{t('backup.publicPreview', { n: data.myPlays.length })}</p>}
          {typeof backupDialog === 'object' && (
            <>
              <p>{t('backup.counts', { profiles: backupDialog.profiles.length, plays: backupDialog.myPlays.length })}</p>
              {familyConnection() && <p>{t('sync.importSharing')}</p>}
            </>
          )}
          <button className="btn btn-primary btn-big" onClick={confirmBackup}>
            {t(backupDialog === 'private' ? 'backup.privateConfirm' : backupDialog === 'public' ? 'backup.publicDownload' : 'backup.restore')}
          </button>
        </Modal>
      )}

      {confirm?.kind === 'profile' && (
        <ConfirmTyped
          title={t('profiles.deleteTitle')}
          message={t('profiles.deleteMessage', { name: confirm.name })}
          word={confirm.name}
          actionLabel={t('editor.delete')}
          onConfirm={() => { deleteProfile(confirm.id); flash(t('profiles.deleted')); }}
          onClose={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === 'wipe' && (
        <ConfirmTyped
          title={t('settings.clear')}
          message={t('settings.clearConfirm')}
          word={t('settings.clearWord')}
          actionLabel={t('settings.clear')}
          onConfirm={() => { store.wipeEverything(); window.location.hash = ''; window.location.reload(); }}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
