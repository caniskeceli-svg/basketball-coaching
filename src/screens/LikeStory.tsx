import { useState } from 'react';
import { collectFeature } from '../platform/usage';
import { Celebration } from '../components/Celebration';
import { FUNDER_STORY, LIKE_STORY, storyPassed, type Story } from '../games/likeStory';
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

/** Funderstruck kahramanı: yıldırımlı top ve uzay gemisi. */
export function FunderHero({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 80" width={size} height={(size * 80) / 120} aria-hidden="true" className="magic-shoes">
      <ellipse cx="84" cy="18" rx="26" ry="8" fill="#a78bfa" stroke="#1e1b4b" strokeWidth="2" />
      <path d="M 70 16 Q 84 0 98 16" fill="#c4b5fd" stroke="#1e1b4b" strokeWidth="2" />
      {[72, 84, 96].map((x) => <circle key={x} cx={x} cy={20} r={2} fill="#fde047" />)}
      <path d="M 74 26 L 66 44 M 94 26 L 102 44" stroke="#fde047" strokeWidth="2" opacity="0.7" />
      <g transform="translate(40 50)">
        <circle r={22} fill="#e8701a" stroke="#7c2d12" strokeWidth="2.5" />
        <path d="M -22 0 H 22 M 0 -22 V 22 M -15 -15 Q 0 0 -15 15 M 15 -15 Q 0 0 15 15" fill="none" stroke="#5b2108" strokeWidth="2" />
      </g>
      <path d="M 30 0 L 20 22 L 30 22 L 18 44" fill="none" stroke="#facc15" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

const storyTitle = (story: Story, name: string | undefined) => (story.id === 'like' ? likeTitle(name) : t('funder.title'));

/** Bölüm haritası: #/like ya da #/funderstruck */
export function StoryMap({ story }: { story: Story }) {
  const { data, profile } = useAppState();
  const progress = profile ? data.games[profile.id]?.[story.gameId]?.best ?? 0 : 0;
  const name = profile?.name ?? '';
  const color = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const P = story.i18n;
  return (
    <div className={`page like story-${story.id}`}>
      <div className="like-hero">
        {story.id === 'like' ? <MagicShoes size={120} color={color} /> : <FunderHero size={140} />}
        <h1>{storyTitle(story, name)}</h1>
        <p>{tDyn(`${P}.intro`, { name: name || t('player.you') })}</p>
      </div>
      <ol className="chapter-list">
        {story.chapters.map((c, i) => {
          const done = i < progress;
          const open = i <= progress;
          return (
            <li key={c.key} className={`chapter${done ? ' done' : ''}${open ? '' : ' locked'}`}>
              <span className="chapter-num">{done ? '✓' : i + 1}</span>
              <span className="chapter-main">
                <b>{tDyn(`${P}.ch.${c.key}.title`)}</b>
                <small>{done ? tDyn(`${P}.ch.${c.key}.power`) : open ? tDyn(`${P}.ch.${c.key}.goal`) : t('like.locked')}</small>
              </span>
              {open && (
                <a className="btn btn-small btn-primary" href={href(story.route, String(i + 1))}>
                  {done ? t('like.replay') : t('games.start')}
                </a>
              )}
            </li>
          );
        })}
      </ol>
      {progress >= story.chapters.length && <p className="like-ending">{tDyn(`${P}.ending`, { name: name || t('player.you') })}</p>}
    </div>
  );
}

/** Tek bölüm: #/like/<n> ya da #/funderstruck/<n> */
export function StoryChapter({ story, index }: { story: Story; index: number }) {
  const { data, profile, recordGame } = useAppState();
  const progress = profile ? data.games[profile.id]?.[story.gameId]?.best ?? 0 : 0;
  const [phase, setPhase] = useState<'story' | 'play' | 'pass' | 'fail'>('story');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const ch = story.chapters[index];
  if (!ch || index > progress) return <StoryMap story={story} />;
  const name = profile?.name?.trim() || t('player.you');
  const P = story.i18n;
  const k = `${P}.ch.${ch.key}`;
  const last = index === story.chapters.length - 1;
  const play = () => { collectFeature('game:'+story.gameId+':start'); setPhase('play'); };
  return (
    <div className={`page page-player like story-${story.id}`}>
      <div className="title-row">
        <a className="icon-btn" href={href(story.route)} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('like.chapterN', { n: index + 1 })}: {tDyn(`${k}.title`)}</h1>
      </div>
      {phase === 'story' && (
        <div className="card story-card">
          <p className="story-text">{tDyn(`${k}.story`, { name })}</p>
          <p className="hint"><b>{t('like.goal')}</b> {tDyn(`${k}.goal`)}</p>
          <button className="btn btn-primary btn-big" onClick={play}>{t('games.start')}</button>
        </div>
      )}
      {phase === 'play' && (
        <ChapterGame
          key={round}
          story={story}
          index={index}
          onDone={(s) => {
            collectFeature('game:'+story.gameId+':finish');
            setScore(s);
            const ok = storyPassed(story, index, s);
            if (ok) recordGame(story.gameId, index + 1);
            setPhase(ok ? 'pass' : 'fail');
          }}
        />
      )}
      {phase === 'pass' && (
        <div className="card center story-card">
          <Celebration kind={last ? 'champion' : 'swish'} label={t('like.celebratePower')} />
          <p className="big-score">{last ? t('like.champion') : t('like.powerUnlocked')}</p>
          <p className="story-text">{last ? tDyn(`${P}.ending`, { name }) : tDyn(`${k}.power`)}</p>
          <div className="btn-row">
            {!last && <button className="btn btn-primary btn-big" onClick={() => go(story.route, String(index + 2))}>{t('like.next')}</button>}
            <a className="btn btn-big" href={href(story.route)}>{t('like.map')}</a>
          </div>
        </div>
      )}
      {phase === 'fail' && (
        <div className="card center story-card">
          <p className="big-score">{t('like.almost')}</p>
          <p>{t('like.score', { n: score, goal: ch.goal })}</p>
          <div className="btn-row">
            <button className="btn btn-primary btn-big" onClick={() => { setRound(round + 1); play(); }}>{t('games.again')}</button>
            <a className="btn btn-big" href={href(story.route)}>{t('like.map')}</a>
          </div>
        </div>
      )}
    </div>
  );
}

function ChapterGame({ story, index, onDone }: { story: Story; index: number; onDone: (score: number) => void }) {
  return story.chapters[index]!.render({ onFinish: onDone });
}

export const LikeMap = () => <StoryMap story={LIKE_STORY} />;
export const LikeChapter = ({ index }: { index: number }) => <StoryChapter story={LIKE_STORY} index={index} />;
export const FunderMap = () => <StoryMap story={FUNDER_STORY} />;
export const FunderChapter = ({ index }: { index: number }) => <StoryChapter story={FUNDER_STORY} index={index} />;
