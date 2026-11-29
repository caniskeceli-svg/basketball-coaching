import { BUILTIN_PLAYS, groupByCategory } from '../plays';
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

export function WatchList() {
  const [mine] = useMyPlays();
  return (
    <div className="page">
      <h1>{t('watch.title')}</h1>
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
      {groupByCategory(BUILTIN_PLAYS).map((g) => (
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
