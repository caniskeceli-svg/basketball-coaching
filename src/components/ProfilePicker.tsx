import { useState } from 'react';
import { useAppState } from '../state/AppState';
import { Avatar } from './Avatar';
import { ProfileForm } from './ProfileForm';
import { Icon } from './Icon';
import { t, tDyn } from '../i18n';

/** Profil listesi: birine dokununca o profile geçer; altta yeni oyuncu ekleme. */
export function ProfilePicker({ onDone }: { onDone: () => void }) {
  const { profiles, profile, switchProfile, addProfile } = useAppState();
  const [adding, setAdding] = useState(false);
  if (adding) {
    return (
      <div>
        <h2>{t('profiles.newTitle')}</h2>
        <ProfileForm initial={null} submitLabel={t('profiles.create')} onSubmit={(p) => { addProfile(p); onDone(); }} />
        <button className="btn btn-big" onClick={() => setAdding(false)}>{t('common.cancel')}</button>
      </div>
    );
  }
  return (
    <div className="profile-picker">
      {profiles.map((p) => (
        <button key={p.id} className={`profile-row${p.id === profile?.id ? ' selected' : ''}`} onClick={() => { switchProfile(p.id); onDone(); }}>
          <Avatar profile={p} size={48} />
          <span>
            <b>{p.name || t('profiles.noName')}</b>
            <small>{p.position ? `${p.position} – ${tDyn(`position.${p.position}`)}` : t('profile.dontKnow')}</small>
          </span>
        </button>
      ))}
      <button className="profile-row add" onClick={() => setAdding(true)}>
        <span className="avatar avatar-add" style={{ width: 48, height: 48 }}><Icon name="plus" /></span>
        <b>{t('profiles.add')}</b>
      </button>
    </div>
  );
}
