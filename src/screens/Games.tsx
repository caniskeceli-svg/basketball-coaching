import { href } from '../lib/router';
import { t } from '../i18n';
import { LiveList } from './Live';

/** "Sen savun": hücum oynarken savunmacını doğru yere sürükle, savunmana göre puan al. */
export function DefendGames() {
  return (
    <div className="page">
      <div className="title-row">
        <a className="icon-btn" href={href('oyunlar')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('games.defend.title')}</h1>
      </div>
      <p className="lead">{t('games.defend.rules')}</p>
      <LiveList />
    </div>
  );
}
