import { PositionTour } from '../components/PositionTour';
import { go } from '../lib/router';
import { t } from '../i18n';

/** #/pozisyonlar: tur sonradan da izlenebilir. */
export function PositionsScreen() {
  return (
    <div className="page">
      <h1>{t('tour.title')}</h1>
      <PositionTour finishLabel={t('tour.done')} onFinish={() => go()} />
    </div>
  );
}
