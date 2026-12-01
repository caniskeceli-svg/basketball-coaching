import { useState } from 'react';
import { BUILTIN_PLAYS, groupByCategory } from '../plays';
import { useAppState } from '../state/AppState';
import { LESSONS } from '../academy';
import { favKey, isFav } from '../academy/progress';
import type { Play } from '../plays/schema';
import { useMyPlays } from '../state/myPlays';
import { href } from '../lib/router';
import { lt, t, tDyn } from '../i18n';

export function PlayCard({ play, to }: { play: Play; to: string }) {
  return (
    <a className="play-card" href={to}>
      <div className="play-card-main">
        <b>{lt(play.title)}</b>
        <span>{lt(play.summary)}</span>
      </div>
      <div className="play-card-meta">
        <span className="badge">{t(play.court === 'half' ? 'court.half' : 'court.full')}</span>
        <span className="stars" aria-label={t('watch.difficulty', { n: play.difficulty })}>
          {[1, 2, 3].map((i) => (
            <i key={i} className={i <= play.difficulty ? 'on' : ''} />
          ))}
        </span>
      </div>
    </a>
  );
}

/** Taktik favorileri ilerleme haritasında: 'ak:fav±:play-<id>' (eşitlemede de korunur). */
const playFavId = (id: string) => 'play-' + id;

function useProgress() {
  const { data, profile, setProgressMax } = useAppState();
  return { p: profile ? data.progress[profile.id] ?? {} : {}, setProgressMax };
}

export function PlayFavButton({ id }: { id: string }) {
  const { p, setProgressMax } = useProgress();
  const on = isFav(p, playFavId(id));
  return (
    <button className={`icon-btn fav-btn${on ? ' on' : ''}`} aria-pressed={on} aria-label={on ? t('academy.unfav') : t('academy.fav')} onClick={() => setProgressMax(favKey(playFavId(id), !on), Date.now())}>
      {on ? '★' : '☆'}
    </button>
  );
}

/** Bu taktiği kullanan akademi dersleri. */
export function RelatedLessons({ playId }: { playId: string }) {
  const list = LESSONS.filter((l) => (l.plays ?? []).includes(playId) || l.blocks.some((b) => (b.t === 'watch' && b.play === playId) || (b.t === 'place' && 'play' in b.from && b.from.play === playId)));
  if (!list.length) return null;
  return (
    <section className="card related">
      <h2>{t('watch.related')}</h2>
      <ul className="chip-row">
        {list.slice(0, 6).map((l) => <li key={l.id}><a className="chip" href={href('ogren', l.id)}>{lt(l.title)}</a></li>)}
      </ul>
    </section>
  );
}

export function WatchList() {
  const [mine] = useMyPlays();
  const { p } = useProgress();
  const [q, setQ] = useState('');
  const query = q.trim().toLocaleLowerCase('tr');
  const match = (pl: Play) => !query || [lt(pl.title), lt(pl.summary)].join(' ').toLocaleLowerCase('tr').includes(query);
  const favs = BUILTIN_PLAYS.filter((pl) => isFav(p, playFavId(pl.id)) && match(pl));
  return (
    <div className="page">
      <h1>{t('watch.title')}</h1>
      <p className="hint">{t('watch.countN', { n: BUILTIN_PLAYS.length })}</p>
      <input className="search-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('watch.searchPlaceholder')} aria-label={t('watch.search')} />
      {favs.length > 0 && (
        <section>
          <h2 className="cat-title">★ {t('academy.favorites')}</h2>
          <div className="play-list">{favs.map((pl) => <PlayCard key={pl.id} play={pl} to={href('izle', pl.id)} />)}</div>
        </section>
      )}
      {mine.length > 0 && (
        <section>
          <h2 className="cat-title">{t('category.mine')}</h2>
          <div className="play-list">
            {mine.map((p) => (
              <PlayCard key={p.id} play={p} to={href('izle', p.id)} />
            ))}
          </div>
        </section>
      )}
      {groupByCategory(BUILTIN_PLAYS.filter(match)).map((g) => (
        <section key={g.category}>
          <h2 className="cat-title">{tDyn(`category.${g.category}`)}</h2>
          <div className="play-list">
            {g.plays.map((p) => (
              <PlayCard key={p.id} play={p} to={href('izle', p.id)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
