import { useState } from 'react';
import { Celebration } from '../components/Celebration';
import { GAMES } from '../games/registry';
import { useAppState } from '../state/AppState';
import { href } from '../lib/router';
import { t, tDyn } from '../i18n';
import { MagicShoes, likeTitle } from './LikeStory';
import { CHAPTERS } from '../games/likeStory';
import { TEAM_COLORS } from '../state/theme';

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
