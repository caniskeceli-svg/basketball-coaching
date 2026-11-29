import { useState } from 'react';
import { ProfileForm } from '../components/ProfileForm';
import { useAppState } from '../state/AppState';
import { clearAll } from '../state/storage';
import { t } from '../i18n';

export function Settings() {
  const { profile, saveProfile, settings, updateSettings } = useAppState();
  const [saved, setSaved] = useState(false);
  return (
    <div className="page">
      <h1>{t('settings.title')}</h1>
      <section className="card">
        <h2>{t('settings.theme')}</h2>
        <div className="seg">
          {(['kid', 'coach'] as const).map((th) => (
            <button key={th} className={settings.theme === th ? 'selected' : ''} aria-pressed={settings.theme === th} onClick={() => updateSettings({ theme: th })}>
              {t(th === 'kid' ? 'settings.themeKid' : 'settings.themeCoach')}
            </button>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>{t('settings.profile')}</h2>
        <ProfileForm
          initial={profile}
          submitLabel={t('common.save')}
          onSubmit={(p) => {
            saveProfile(p);
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
        />
        {saved && <p className="toast" role="status">{t('settings.saved')}</p>}
      </section>
      <section className="card">
        <h2>{t('settings.data')}</h2>
        <p className="hint">{t('settings.dataInfo')}</p>
        <button
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm(t('settings.clearConfirm'))) {
              clearAll();
              window.location.hash = '';
              window.location.reload();
            }
          }}
        >
          {t('settings.clear')}
        </button>
      </section>
      <p className="hint center">{t('settings.about')}</p>
    </div>
  );
}
