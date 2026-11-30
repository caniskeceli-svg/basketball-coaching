import { useState } from 'react';
import { PositionGrid, ProfileForm } from '../components/ProfileForm';
import { PositionTour } from '../components/PositionTour';
import { FavoritePicker, type Favs } from '../components/Favorites';
import { useAppState, type ProfileInput } from '../state/AppState';
import type { Position } from '../plays/schema';
import { t } from '../i18n';
import { JoinByCode } from './FamilyJoin';

/**
 * İlk açılış, üç adım: 1) ad, numara, renk  2) "Pozisyonları tanıyalım" turu (atlanabilir)
 * 3) pozisyon seçimi ("Her pozisyon" önerilen; turdaki öneri işaretli)  4) favori NBA yıldızı ve takımı (atlanabilir).
 */
export function Onboarding() {
  const { addProfile, problems } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [favs, setFavs] = useState<Favs>({ favStar: null, favTeam: null });
  const [basic, setBasic] = useState<ProfileInput | null>(null);
  const [suggested, setSuggested] = useState<Position | null>(null);
  const [position, setPosition] = useState<Position | null>(null);

  if (step === 2) {
    return (
      <div className="page onboarding">
        <p className="step-num center">{t('onboarding.step', { n: 2 })}</p>
        <h1 className="center">{t('tour.title')}</h1>
        <PositionTour
          finishLabel={t('tour.finish')}
          onSkip={() => setStep(3)}
          onFinish={(s) => {
            setSuggested(s);
            setStep(3);
          }}
        />
      </div>
    );
  }
  if (step === 4 && basic) {
    return (
      <div className="page onboarding">
        <p className="step-num center">{t('onboarding.step', { n: 4 })}</p>
        <h1 className="center">{t('nba.pickTitle')}</h1>
        <p className="hint">{t('nba.pickLead')}</p>
        <FavoritePicker value={favs} onChange={setFavs} />
        <div className="sticky-actions btn-row">
          <button className="btn btn-big" onClick={() => addProfile({ ...basic, position })}>{t('nba.later')}</button>
          <button className="btn btn-primary btn-big" disabled={!favs.favStar && !favs.favTeam} onClick={() => addProfile({ ...basic, position, ...favs })}>{t('onboarding.start')}</button>
        </div>
      </div>
    );
  }
  if (step === 3 && basic) {
    return (
      <div className="page onboarding">
        <p className="step-num center">{t('onboarding.step', { n: 3 })}</p>
        <h1 className="center">{t('tour.chooseTitle')}</h1>
        <p className="hint">{t('profile.positionHint')}</p>
        <PositionGrid value={position} onChange={setPosition} suggested={suggested} />
        <div className="btn-row onboarding-actions">
          <button className="btn btn-big" onClick={() => setStep(2)}>{t('tour.again')}</button>
          <button className="btn btn-primary btn-big" onClick={() => { setStep(4); window.scrollTo(0, 0); }}>{t('onboarding.next')}</button>
        </div>
      </div>
    );
  }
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
      <p className="step-num center">{t('onboarding.step', { n: 1 })}</p>
      <ProfileForm
        initial={basic}
        showPosition={false}
        submitLabel={t('onboarding.next')}
        onSubmit={(p) => {
          setBasic(p);
          setStep(2);
        }}
      />
    </div>
  );
}
