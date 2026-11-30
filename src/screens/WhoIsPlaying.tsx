import { ProfilePicker } from '../components/ProfilePicker';
import { t } from '../i18n';

/** Birden fazla profil varken açılışta "Kim oynuyor?" ekranı. */
export function WhoIsPlaying({ onDone }: { onDone: () => void }) {
  return (
    <div className="page onboarding">
      <div className="hero">
        <h1>{t('profiles.whoIsPlaying')}</h1>
      </div>
      <ProfilePicker onDone={onDone} />
    </div>
  );
}
