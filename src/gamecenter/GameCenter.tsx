import { useMemo, useState } from 'react';
import { useAppState } from '../state/AppState';
import { href } from '../lib/router';
import { t, tDyn } from '../i18n';
import { likeTitle } from '../screens/LikeStory';
import { CATALOG, GAME_CATEGORIES, type CatalogEntry } from './catalog';
import { achievementsOf, gameStats, isFavorite, totalXp } from './progress';
import type { GameCategory } from './types';

type Filter = 'all' | 'fav' | GameCategory;

export function entryTitle(e: CatalogEntry, name?: string): string {
  if (e.legacy) return tDyn(`games.${e.legacy.key}.title`);
  if (e.id === 'canli-savun') return t('games.defend.title');
  if (e.id === 'like') return likeTitle(name);
  if (e.id === 'funder-hikaye') return t('funder.title');
  return tDyn(`gc.games.${e.id}.title`);
}
export function entryDesc(e: CatalogEntry): string {
  if (e.legacy) return tDyn(`games.${e.legacy.key}.desc`);
  if (e.id === 'canli-savun') return t('games.defend.desc');
  if (e.id === 'like') return t('gc.likeDesc');
  if (e.id === 'funder-hikaye') return t('gc.funderDesc');
  return tDyn(`gc.games.${e.id}.desc`);
}
const linkOf = (e: CatalogEntry) => (e.href ? href(...e.href) : href('oyunlar', e.id));
const ICON: Record<CatalogEntry['style'], string> = { retro: '👾', arcade: '🔥', modern2d: '🎯', taktik: '📋', cizgi: '🏀' };

/** #/oyunlar — Game Center oyun salonu. */
export function GameCenter() {
  const { data, profile, toggleGameFavorite } = useAppState();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const pid = profile?.id;
  const stats = useMemo(() => new Map(CATALOG.map((e) => [e.id, pid ? gameStats(data, pid, e.id) : null])), [data, pid]);
  const fav = (e: CatalogEntry) => (pid ? isFavorite(data, pid, e.id) : false);
  const q = query.trim().toLocaleLowerCase();
  const shown = CATALOG.filter((e) => (filter === 'all' || (filter === 'fav' ? fav(e) : e.categories.includes(filter)))
    && (!q || (entryTitle(e, profile?.name) + ' ' + entryDesc(e)).toLocaleLowerCase().includes(q)));
  const recent = CATALOG.filter((e) => (stats.get(e.id)?.last ?? 0) > 0).sort((a, b) => (stats.get(b.id)!.last - stats.get(a.id)!.last)).slice(0, 4);
  const playedCats = new Set(recent.flatMap((e) => e.categories));
  // Öneri: henüz oynanmamış oyunlar; önce en son oynanan kategorilerden, sonra öne çıkanlar.
  const suggestions = CATALOG.filter((e) => e.kind !== 'link' && !(stats.get(e.id)?.played))
    .sort((a, b) => Number(b.categories.some((c) => playedCats.has(c))) - Number(a.categories.some((c) => playedCats.has(c))) || Number(!!b.featured) - Number(!!a.featured))
    .slice(0, 3);
  const records = CATALOG.filter((e) => (stats.get(e.id)?.best ?? 0) > 0).sort((a, b) => (stats.get(b.id)!.played - stats.get(a.id)!.played)).slice(0, 6);
  const xp = pid ? totalXp(data, pid) : 0;
  const ach = pid ? achievementsOf(data, pid).size : 0;

  const card = (e: CatalogEntry) => {
    const st = stats.get(e.id);
    const isFav = fav(e);
    return (
      <li key={e.id} className={`gc-card gc-style-${e.style}`} data-game={e.id}>
        <a className="gc-card-main" href={linkOf(e)}>
          <span className="gc-card-icon" aria-hidden="true">{ICON[e.style]}</span>
          <span className="gc-card-text">
            <b>{entryTitle(e, profile?.name)}</b>
            <small>{entryDesc(e)}</small>
            <span className="gc-tags">
              {e.categories.map((c) => <em key={c} className="gc-tag">{tDyn(`gc.cat.${c}`)}</em>)}
              {e.isNew && <em className="gc-tag gc-new">{t('gc.new')}</em>}
              {st && st.best > 0 && <em className="gc-tag gc-best">{t('gc.bestShort', { n: st.best })}</em>}
            </span>
          </span>
        </a>
        <button className={`gc-fav${isFav ? ' on' : ''}`} aria-pressed={isFav} aria-label={isFav ? t('gc.unfav') : t('gc.fav')} onClick={() => toggleGameFavorite(e.id, !isFav)}>{isFav ? '★' : '☆'}</button>
      </li>
    );
  };

  return (
    <div className="page gc-hall">
      <h1>{t('gc.title')}</h1>
      <p className="lead">{t('gc.lead')}</p>
      <div className="gc-summary">
        <span><b>{CATALOG.length}</b> {t('gc.gamesCount')}</span>
        <span><b>{xp}</b> {t('gc.xpShort')}</span>
        <span><b>{ach}</b> {t('gc.achShort')}</span>
      </div>
      <p className="hint">{t('gc.xpNote')}</p>
      <a className="like-card match-card" href={href('mac')}>
        <span className="match-card-icon" aria-hidden="true">🏟️</span>
        <span><b>{t('match.title')}</b><small>{t('home.desc.mac')}</small></span>
      </a>

      <label className="gc-search">
        <span className="sr-only">{t('gc.search')}</span>
        <input type="search" value={query} placeholder={t('gc.searchPh')} onChange={(e) => setQuery(e.target.value)} aria-label={t('gc.search')} />
      </label>
      <div className="gc-filters" role="tablist" aria-label={t('gc.categories')}>
        {(['all', 'fav', ...GAME_CATEGORIES] as Filter[]).map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{tDyn(`gc.cat.${f}`)}</button>
        ))}
      </div>

      {filter === 'all' && !q && (
        <>
          {recent.length > 0 && <section><h2>{t('gc.recent')}</h2><ul className="gc-grid">{recent.map(card)}</ul></section>}
          {suggestions.length > 0 && <section><h2>{t('gc.suggest')}</h2><ul className="gc-grid">{suggestions.map(card)}</ul></section>}
          <section><h2>{t('gc.featured')}</h2><ul className="gc-grid">{CATALOG.filter((e) => e.featured).map(card)}</ul></section>
          {records.length > 0 && (
            <section>
              <h2>{t('gc.records')}</h2>
              <table className="gc-records">
                <tbody>{records.map((e) => <tr key={e.id}><td><a href={linkOf(e)}>{entryTitle(e, profile?.name)}</a></td><td>{t('gc.bestShort', { n: stats.get(e.id)!.best })}</td><td>{t('gc.playedShort', { n: stats.get(e.id)!.played })}</td></tr>)}</tbody>
              </table>
            </section>
          )}
          <h2>{t('gc.allGames')}</h2>
        </>
      )}
      {shown.length ? <ul className="gc-grid">{shown.map(card)}</ul> : <p className="hint">{filter === 'fav' ? t('gc.noFav') : t('gc.noMatch')}</p>}
    </div>
  );
}
