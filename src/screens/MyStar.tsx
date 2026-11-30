import { useState } from 'react';
import { FavoritePicker, Jersey, StarBadges, starColors, type Favs } from '../components/Favorites';
import { starById, starVideos, starsOfTeam, teamById, teamVideos, type VideoLink } from '../nba/data';
import { href } from '../lib/router';
import { useAppState } from '../state/AppState';
import { t, tDyn } from '../i18n';

function Videos({ links, move }: { links: VideoLink[]; move?: string }) {
  return (
    <div className="video-links">
      {links.map((v) => (
        <a key={v.key} className="video-card" href={v.url} target="_blank" rel="noopener noreferrer">
          <span className="video-play" aria-hidden="true" />
          <span className="video-main">
            <b>{tDyn(`nba.video.${v.key}`, { move: move ?? '' })}</b>
          </span>
        </a>
      ))}
    </div>
  );
}

/** "Benim yıldızım": favori NBA oyuncusu ve takımı için özel köşe. */
export function MyStar() {
  const { profile, setFavorites } = useAppState();
  const current: Favs = { favStar: profile?.favStar ?? null, favTeam: profile?.favTeam ?? null };
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Favs>(current);
  const star = starById(current.favStar);
  const team = teamById(current.favTeam);

  if (editing || (!star && !team)) {
    return (
      <div className="page my-star">
        <h1>{t('nba.pickTitle')}</h1>
        <p className="lead">{t('nba.pickLead')}</p>
        <FavoritePicker value={draft} onChange={setDraft} />
        <div className="sticky-actions">
          <button
            className="btn btn-primary btn-big"
            disabled={!draft.favStar && !draft.favTeam}
            onClick={() => {
              setFavorites(draft);
              setEditing(false);
              window.scrollTo(0, 0);
            }}
          >
            {t('nba.save')}
          </button>
        </div>
      </div>
    );
  }

  const k = star ? `nba.stars.${star.id}` : '';
  const starTeam = star ? teamById(star.team) : null;
  return (
    <div className="page my-star">
      <div className="quiz-head">
        <h1>{t('nba.title')}</h1>
        <button className="btn btn-small" onClick={() => { setDraft(current); setEditing(true); }}>{t('nba.change')}</button>
      </div>

      {star && (
        <section className="star-card" style={{ ['--team-a' as string]: starColors(star)[0], ['--team-b' as string]: starColors(star)[1] }}>
          <div className="star-hero">
            <Jersey colors={starColors(star)} number={star.number} size={96} />
            <div>
              <h2>{star.name}</h2>
              <StarBadges star={star} />
              <p>{t('nba.position', { n: star.position, pos: tDyn(`position.${star.position}`) })}</p>
              <p>{t('nba.jersey', { n: star.number })}{starTeam ? ` · ${starTeam.city} ${starTeam.name}` : ''}</p>
              <p>{t('nba.from', { c: tDyn(`${k}.from`) })}</p>
            </div>
          </div>
          <div className="tour-block">
            <h3>{t('nba.move')}</h3>
            <p className="star-move">{tDyn(`${k}.move`)}</p>
          </div>
          <div className="tour-fact">
            <b>{t('nba.facts')}</b>
            <ul className="tour-list">
              <li>{tDyn(`${k}.fact1`)}</li>
              <li>{tDyn(`${k}.fact2`)}</li>
            </ul>
          </div>
          <h3>{t('nba.videos')}</h3>
          <Videos links={starVideos(star)} move={tDyn(`${k}.move`)} />
          <div className="tour-block">
            <h3>{t('nba.likeHim')}</h3>
            <p>{t('nba.likeHimText', { name: star.name, pos: tDyn(`position.${star.position}`).toLocaleLowerCase('tr') })}</p>
            <div className="btn-row">
              <a className="btn btn-big" href={href('pozisyonlar')}>{t('nba.tourLink')}</a>
              <a className="btn btn-primary btn-big" href={href('quiz')}>{t('nba.quizLink')}</a>
            </div>
          </div>
        </section>
      )}

      {team && (
        <section className="team-card" style={{ ['--team-a' as string]: team.colors[0], ['--team-b' as string]: team.colors[1] }}>
          <div className="team-banner">
            <small>{team.city}</small>
            <b>{team.name}</b>
          </div>
          <p>{t(team.conf === 'east' ? 'nba.conf.east' : 'nba.conf.west')}</p>
          {starsOfTeam(team.id).length > 0 && (
            <>
              <h3>{t('nba.teamStars')}</h3>
              <ul className="team-stars">
                {starsOfTeam(team.id).map((s) => (
                  <li key={s.id}>
                    <Jersey colors={team.colors} number={s.number} size={32} />
                    <span>{s.name}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>{t('nba.videos')}</h3>
          <Videos links={teamVideos(team)} />
        </section>
      )}
      <p className="hint">{t('nba.videoNote')}</p>
    </div>
  );
}
