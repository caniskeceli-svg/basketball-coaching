import { useState } from 'react';
import { FILMS, familyFriendly, trailerUrl, type Film } from '../films/data';
import { t, tDyn } from '../i18n';

type Filter = 'all' | 'family' | 'doc';
const FILTERS: Filter[] = ['all', 'family', 'doc'];
const ratingClass = (f: Film) => (familyFriendly(f) ? 'family' : f.rating === 'PG-13' ? 'teen' : 'adult');

/** Basketbol filmleri: en iyiden en kötüye, fragman linkleriyle. */
export function Films() {
  const [filter, setFilter] = useState<Filter>('all');
  const list = FILMS.map((f, i) => ({ f, rank: i + 1 })).filter(({ f }) => (filter === 'family' ? familyFriendly(f) : filter === 'doc' ? f.doc : true));
  return (
    <div className="page films">
      <h1>{t('films.title')}</h1>
      <p className="lead">{t('films.lead')}</p>
      <div className="seg film-filter">
        {FILTERS.map((k) => (
          <button key={k} className={filter === k ? 'selected' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {tDyn(`films.filter.${k}`)}
          </button>
        ))}
      </div>
      <ol className="film-list">
        {list.map(({ f, rank }) => (
          <li key={f.title} className="film-card">
            <span className="film-rank">{rank}</span>
            <div className="film-main">
              <b>{f.title}</b>
              <span className="film-meta">
                {f.year}
                <em className={`film-rating ${ratingClass(f)}`}>{tDyn(`films.rating.${ratingClass(f)}`)}</em>
                {f.doc && <em className="film-rating doc">{t('films.doc')}</em>}
              </span>
              <span className="film-desc">{f.desc}</span>
              <a className="video-card film-trailer" href={trailerUrl(f)} target="_blank" rel="noopener noreferrer">
                <span className="video-play" aria-hidden="true" />
                <span className="video-main"><b>{t('films.trailer')}</b></span>
              </a>
            </div>
          </li>
        ))}
      </ol>
      <p className="hint">{t('films.note')}</p>
    </div>
  );
}
