import { useState } from 'react';
import { Celebration } from '../components/Celebration';
import { CHAPTERS, chapterPassed } from '../games/likeStory';
import { useAppState } from '../state/AppState';
import { TEAM_COLORS } from '../state/theme';
import { go, href } from '../lib/router';
import { t, tDyn } from '../i18n';

export const likeTitle = (name: string | undefined) => (name?.trim() ? t('like.title', { name: name.trim() }) : t('like.titleNoName'));

/** Parlayan sihirli ayakkabılar. */
export function MagicShoes({ size = 96, color = '#e53935' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 120 80" width={size} height={(size * 80) / 120} aria-hidden="true" className="magic-shoes">
      <defs>
        <radialGradient id="glow" cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#fde047" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="52" rx="58" ry="28" fill="url(#glow)" />
      {[0, 46].map((dx) => (
        <g key={dx} transform={`translate(${8 + dx} 18)`}>
          <path d="M4 34 L4 14 Q6 4 16 4 L24 4 Q26 14 34 18 L50 24 Q58 27 58 34 Z" fill={color} stroke="#1f2937" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="2" y="33" width="58" height="7" rx="3" fill="#f8fafc" stroke="#1f2937" strokeWidth="2.5" />
          <path d="M18 10 L26 18 M22 8 L30 16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 22 L36 28 L41 28 L37 34" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}

/** Bölüm haritası: #/like */
export function LikeMap() {
  const { data, profile } = useAppState();
  const progress = profile ? data.games[profile.id]?.like?.best ?? 0 : 0;
  const name = profile?.name ?? '';
  const color = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  return (
    <div className="page like">
      <div className="like-hero">
        <MagicShoes size={120} color={color} />
        <h1>{likeTitle(name)}</h1>
        <p>{t('like.intro', { name: name || t('player.you') })}</p>
      </div>
      <ol className="chapter-list">
        {CHAPTERS.map((c, i) => {
          const done = i < progress;
          const open = i <= progress;
          return (
            <li key={c.key} className={`chapter${done ? ' done' : ''}${open ? '' : ' locked'}`}>
              <span className="chapter-num">{done ? '✓' : i + 1}</span>
              <span className="chapter-main">
                <b>{tDyn(`like.ch.${c.key}.title`)}</b>
                <small>{done ? tDyn(`like.ch.${c.key}.power`) : open ? tDyn(`like.ch.${c.key}.goal`) : t('like.locked')}</small>
              </span>
              {open && (
                <a className="btn btn-small btn-primary" href={href('like', String(i + 1))}>
                  {done ? t('like.replay') : t('games.start')}
                </a>
              )}
            </li>
          );
        })}
      </ol>
      {progress >= CHAPTERS.length && <p className="like-ending">{t('like.ending', { name: name || t('player.you') })}</p>}
    </div>
  );
}

/** Tek bölüm: #/like/<n> */
export function LikeChapter({ index }: { index: number }) {
  const { data, profile, recordGame } = useAppState();
  const progress = profile ? data.games[profile.id]?.like?.best ?? 0 : 0;
  const [phase, setPhase] = useState<'story' | 'play' | 'pass' | 'fail'>('story');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const ch = CHAPTERS[index];
  if (!ch || index > progress) return <LikeMap />;
  const name = profile?.name?.trim() || t('player.you');
  const k = `like.ch.${ch.key}`;
  const last = index === CHAPTERS.length - 1;
  return (
    <div className="page page-player like">
      <div className="title-row">
        <a className="icon-btn" href={href('like')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('like.chapterN', { n: index + 1 })}: {tDyn(`${k}.title`)}</h1>
      </div>
      {phase === 'story' && (
        <div className="card story-card">
          <p className="story-text">{tDyn(`${k}.story`, { name })}</p>
          <p className="hint"><b>{t('like.goal')}</b> {tDyn(`${k}.goal`)}</p>
          <button className="btn btn-primary btn-big" onClick={() => setPhase('play')}>{t('games.start')}</button>
        </div>
      )}
      {phase === 'play' && <ChapterGame key={round} index={index} onDone={(s) => {
        setScore(s);
        const ok = chapterPassed(index, s);
        if (ok) recordGame('like', index + 1);
        setPhase(ok ? 'pass' : 'fail');
      }} />}
      {phase === 'pass' && (
        <div className="card center story-card">
          <Celebration kind={last ? 'champion' : 'swish'} label={t('like.celebratePower')} />
          <p className="big-score">{last ? t('like.champion') : t('like.powerUnlocked')}</p>
          <p className="story-text">{last ? t('like.ending', { name }) : tDyn(`${k}.power`)}</p>
          <div className="btn-row">
            {!last && <button className="btn btn-primary btn-big" onClick={() => go('like', String(index + 2))}>{t('like.next')}</button>}
            <a className="btn btn-big" href={href('like')}>{t('like.map')}</a>
          </div>
        </div>
      )}
      {phase === 'fail' && (
        <div className="card center story-card">
          <p className="big-score">{t('like.almost')}</p>
          <p>{t('like.score', { n: score, goal: ch.goal })}</p>
          <div className="btn-row">
            <button className="btn btn-primary btn-big" onClick={() => { setRound(round + 1); setPhase('play'); }}>{t('games.again')}</button>
            <a className="btn btn-big" href={href('like')}>{t('like.map')}</a>
          </div>
        </div>
      )}
    </div>
  );
}

function ChapterGame({ index, onDone }: { index: number; onDone: (score: number) => void }) {
  return CHAPTERS[index]!.render({ onFinish: onDone });
}
