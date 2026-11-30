import { ProfileForm } from '../components/ProfileForm';
import { useAppState } from '../state/AppState';
import { t } from '../i18n';
import { JoinByCode } from './FamilyJoin';

export function Onboarding() {
  const { addProfile, problems } = useAppState();
  return (
    <div className="page onboarding">
      <div className="hero">
        <svg viewBox="0 0 24 24" width={72} height={72} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#f97316" stroke="#7c2d12" strokeWidth="1" />
          <path d="M2 12 H22 M12 2 V22 M5 5 Q10 12 5 19 M19 5 Q14 12 19 19" fill="none" stroke="#7c2d12" strokeWidth="1" />
        </svg>
        <h1>{t('app.name')}</h1>
        <p>{t('onboarding.welcome')}</p>
      </div>
      {problems.includes('lost') && <p className="banner banner-warn">{t('data.lost')}</p>}
      <JoinByCode />
      <ProfileForm initial={null} submitLabel={t('onboarding.start')} onSubmit={addProfile} />
    </div>
  );
}
