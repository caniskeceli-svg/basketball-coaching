import { useState } from 'react';
import { Celebration } from '../components/Celebration';
import { GAMES } from '../games/registry';
import { useAppState } from '../state/AppState';
import { href } from '../lib/router';
import { t, tDyn } from '../i18n';
import { FunderHero, MagicShoes, likeTitle } from './LikeStory';
import { CHAPTERS, FUNDER_CHAPTERS } from '../games/likeStory';
import { TEAM_COLORS } from '../state/theme';
import { LiveList } from './Live';

export function GamesList() {
  const { data, profile } = useAppState();
  const stats = profile ? data.games[profile.id] ?? {} : {};
  return (
    <div className="page">
      <h1>{t('games.title')}</h1>
      <p className="lead">{t('games.lead')}</p>
      <a className="like-card" href={href('like')}>
        <MagicShoes size={84} color={TEAM_COLORS[profile?.teamColor ?? 'red'].main} />
        <span>
          <b>{likeTitle(profile?.name)}</b>
          <small>{t('like.cardDesc', { done: Math.min(stats.like?.best ?? 0, CHAPTERS.length), total: CHAPTERS.length })}</small>
        </span>
      </a>
      <a className="like-card match-card" href={href('mac')}>
        <span className="match-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width={64} height={64}><circle cx="12" cy="12" r="10" fill="#f97316" stroke="#7c2d12" strokeWidth="1.2" /><path d="M2 12 H22 M12 2 V22 M5 5 Q10 12 5 19 M19 5 Q14 12 19 19" fill="none" stroke="#7c2d12" strokeWidth="1.1" /></svg>
        </span>
        <span>
          <b>{t('match.title')}</b>
          <small>{t('home.desc.mac')}</small>
        </span>
      </a>
      <a className="like-card funder-card" href={href('funderstruck')}>
        <FunderHero size={84} />
        <span>
          <b>{t('funder.title')}</b>
          <small>{t('funder.cardDesc', { done: Math.min(stats['funder-hikaye']?.best ?? 0, FUNDER_CHAPTERS.length), total: FUNDER_CHAPTERS.length })}</small>
        </span>
      </a>
      <a className="defend-card" href={href('oyunlar', 'savun')}>
        <span className="defend-shield" aria-hidden="true">
          <svg viewBox="0 0 24 24" width={56} height={56}><path d="M12 2 L20 5 V11 Q20 18 12 22 Q4 18 4 11 V5 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth={1.5} /><path d="M8 12 L11 15 L16 9" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span>
          <b>{t('games.defend.title')}</b>
          <small>{t('games.defend.desc')}</small>
          {stats['canli-savun'] && <em className="badge">{t('live.best', { n: stats['canli-savun']!.best })}</em>}
        </span>
      </a>
      <div className="play-list">
        {GAMES.map((g) => (
          <a key={g.id} className="play-card" href={href('oyunlar', g.id)}>
            <div className="play-card-main">
              <b>{tDyn(`games.${g.key}.title`)}</b>
              <span>{tDyn(`games.${g.key}.desc`)}</span>
            </div>
            <div className="play-card-meta">
              {stats[g.id] ? <span className="badge">{t('games.best', { n: stats[g.id]!.best })}</span> : <span className="badge">{t('games.new')}</span>}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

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

export function GameScreen({ id }: { id: string }) {
  const { data, profile, recordGame } = useAppState();
  const game = GAMES.find((g) => g.id === id);
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ score: number; record: boolean } | null>(null);
  if (!game) return <GamesList />;
  const best = profile ? data.games[profile.id]?.[game.id]?.best ?? 0 : 0;
  const k = game.key;
  const Comp = game.Component;
  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={href('oyunlar')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{tDyn(`games.${k}.title`)}</h1>
      </div>
      {phase === 'intro' && (
        <div className="card">
          <p className="game-rules">{tDyn(`games.${k}.rules`)}</p>
          {best > 0 && <p className="hint">{t('games.best', { n: best })}</p>}
          <button className="btn btn-primary btn-big" onClick={() => setPhase('play')}>{t('games.start')}</button>
        </div>
      )}
      {phase === 'play' && (
        <Comp
          key={round}
          onFinish={(score) => {
            setResult({ score, record: score > best && score > 0 });
            recordGame(game.id, score);
            setPhase('done');
          }}
        />
      )}
      {phase === 'done' && result && (
        <div className="card center">
          <Celebration kind={result.record ? 'record' : 'swish'} label={t('games.plus', { n: result.score })} />
          <p className="big-score">{tDyn(`games.${k}.result`, { n: result.score })}</p>
          <p>{result.record ? t('games.newRecord') : t('games.best', { n: Math.max(best, result.score) })}</p>
          <div className="btn-row">
            <button className="btn btn-primary btn-big" onClick={() => { setRound(round + 1); setPhase('play'); }}>{t('games.again')}</button>
            <a className="btn btn-big" href={href('oyunlar')}>{t('games.back')}</a>
          </div>
        </div>
      )}
    </div>
  );
}
