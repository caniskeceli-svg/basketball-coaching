import { findBuiltin } from '../plays';
import { useMyPlays } from '../state/myPlays';
import { PlayPlayer } from '../components/PlayPlayer';
import { href } from '../lib/router';
import { lt, t } from '../i18n';

export function WatchPlay({ id }: { id: string }) {
  const [mine] = useMyPlays();
  const play = findBuiltin(id) ?? mine.find((p) => p.id === id);
  if (!play) {
    return (
      <div className="page">
        <p>{t('watch.notFound')}</p>
        <a className="btn" href={href('izle')}>{t('watch.backToList')}</a>
      </div>
    );
  }
  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={href('izle')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{lt(play.title)}</h1>
      </div>
      <PlayPlayer play={play} />
    </div>
  );
}
