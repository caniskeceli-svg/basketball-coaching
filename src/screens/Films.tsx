import { useState } from 'react';
import { FILMS, familyFriendly, filmId, isWatched, trailerUrl, watchEntry, type Film } from '../films/data';
import { useAppState } from '../state/AppState';
import { t, tDyn } from '../i18n';
import { collectFeature } from '../platform/usage';

type Filter = 'all' | 'family' | 'doc' | 'todo' | 'seen';
const FILTERS: Filter[] = ['all', 'family', 'doc', 'todo', 'seen'];
const ratingClass = (f: Film) => (familyFriendly(f) ? 'family' : f.rating === 'PG-13' ? 'teen' : 'adult');

/** Basketbol filmleri: en iyiden en kötüye, fragman linkleriyle. */
export function Films() {
  const { data, profile, setProgressMany } = useAppState();
  const [filter, setFilter] = useState<Filter>('all');
  const progress = profile ? data.progress[profile.id] : undefined;
  const seen = (f: Film) => isWatched(progress, f);
  const count = FILMS.filter(seen).length;
  const list = FILMS.map((f, i) => ({ f, rank: i + 1 })).filter(({ f }) => (filter === 'family' ? familyFriendly(f) : filter === 'doc' ? f.doc
    : filter === 'todo' ? !seen(f) : filter === 'seen' ? seen(f) : true));
  return (
    <div className="page films">
      <h1>{t('films.title')}</h1>
      <p className="lead film-lead">{t('films.lead')}</p>
      {profile && (
        <div className="film-progress" role="status">
          <b>{t('films.watchedCount', { n: count, total: FILMS.length })}</b>
          <span className="film-bar" aria-hidden="true"><span style={{ width: `${(100 * count) / FILMS.length}%` }} /></span>
        </div>
      )}
      <div className="seg film-filter">
        {FILTERS.map((k) => (
          <button key={k} className={filter === k ? 'selected' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {tDyn(`films.filter.${k}`)}
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="hint">{t(filter === 'seen' ? 'films.noneSeen' : 'films.allSeen')}</p>}
      <ol className="film-list">
        {list.map(({ f, rank }) => (
          <li key={f.title} className={'film-card' + (seen(f) ? ' watched' : '')}>
            <span className="film-rank">{rank}</span>
            <div className="film-main">
              <div className="film-head">
                <b>{f.title}</b>
                <span className="film-meta">
                  {f.year}
                  <em className={`film-rating ${ratingClass(f)}`}>{tDyn(`films.rating.${ratingClass(f)}`)}</em>
                  {f.doc && <em className="film-rating doc">{t('films.doc')}</em>}
                </span>
              </div>
              <span className="film-desc">{f.desc}</span>
            </div>
            <div className="film-actions">
              <a className="film-trailer" href={trailerUrl(f)} target="_blank" rel="noopener noreferrer"
                onClick={()=>collectFeature('film:'+filmId(f)+':trailer')} aria-label={t('films.trailerOf', { title: f.title })}>
                <span className="video-play" aria-hidden="true" />
              </a>
              {profile && (
                <button type="button" className={'film-watch' + (seen(f) ? ' on' : '')} aria-pressed={seen(f)}
                  aria-label={t(seen(f) ? 'films.watched' : 'films.markWatched') + ': ' + f.title}
                  onClick={() => setProgressMany(watchEntry(progress, f, !seen(f), Date.now()))}>
                  <span aria-hidden="true">{seen(f) ? '✓' : '○'}</span><span className="film-btn-text">{t(seen(f) ? 'films.watched' : 'films.seenShort')}</span>
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="hint">{t('films.note')}</p>
    </div>
  );
}
