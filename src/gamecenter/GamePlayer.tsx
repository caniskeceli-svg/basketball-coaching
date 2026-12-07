import { useEffect, useRef, useState, type ComponentType } from 'react';
import { useAppState } from '../state/AppState';
import { href } from '../lib/router';
import { setLoopsPaused } from '../lib/useRaf';
import { t, tDyn } from '../i18n';
import type { GameProps } from '../games/types';
import { categoriesOf, findEntry, type CatalogEntry } from './catalog';
import { gameStats, type ApplyResult } from './progress';
import { setGameActivity } from './activity';
import { sfx } from './sfx';
import { Stage } from './Stage';
import { collectFeature } from '../platform/usage';
import type { Difficulty, GameModule, GameOutcome, HudItem } from './types';

const PREF = 'basket-taktik.gc.pref.';
function loadPref(id: string): { difficulty: Difficulty; players: 1 | 2 } {
  try {
    const o = JSON.parse(localStorage.getItem(PREF + id) ?? 'null') as { difficulty?: number; players?: number } | null;
    return { difficulty: o?.difficulty === 2 || o?.difficulty === 3 ? o.difficulty : 1, players: o?.players === 2 ? 2 : 1 };
  } catch { return { difficulty: 1, players: 1 }; }
}
function savePref(id: string, p: { difficulty: Difficulty; players: 1 | 2 }) {
  try { localStorage.setItem(PREF + id, JSON.stringify(p)); } catch { /* önemli değil */ }
}
const newSession = () => (globalThis.crypto?.randomUUID?.() ?? 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

type Phase = 'intro' | 'play' | 'done';

/**
 * Oyun kabuğu: tanıtım (Nasıl oynanır, zorluk, oyuncu sayısı) → oyun (duraklat, devam, yeniden
 * başlat) → sonuç (puan, rekor, XP, başarılar). SDK ve eski mini oyunlar aynı kabuğu kullanır.
 */
export function GamePlayer({ id }: { id: string }) {
  const entry = findEntry(id);
  if (!entry || entry.kind === 'link') {
    return <div className="page"><p>{t('gc.notFound')}</p><a className="btn" href={href('oyunlar')}>{t('gc.back')}</a></div>;
  }
  return <Player key={id} entry={entry} />;
}

function Player({ entry }: { entry: CatalogEntry }) {
  const { data, profile, recordGameSession } = useAppState();
  const [pref, setPref] = useState(() => loadPref(entry.id));
  const [phase, setPhase] = useState<Phase>('intro');
  const [mod, setMod] = useState<GameModule<unknown> | null>(null);
  const [Legacy, setLegacy] = useState<ComponentType<GameProps> | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<HudItem[]>([]);
  const [result, setResult] = useState<{ outcome: GameOutcome; applied: ApplyResult | null } | null>(null);
  const active = useRef(0);
  const session = useRef(newSession());
  const stats = profile ? gameStats(data, profile.id, entry.id) : null;
  const titleKey = entry.legacy ? `games.${entry.legacy.key}.title` : `gc.games.${entry.id}.title`;

  // Oyun kodu ihtiyaç anında yüklenir.
  useEffect(() => {
    let live = true;
    const p = entry.legacy ? entry.legacy.load().then((C) => { if (live) setLegacy(() => C); }) : entry.load!().then((m) => { if (live) setMod(m as GameModule<unknown>); });
    p.catch(() => { if (live) setLoadError(true); });
    return () => { live = false; };
  }, [entry]);

  // Duraklatma: görünmez olunca otomatik; eski oyunların döngüleri de durur.
  useEffect(() => {
    const running = phase === 'play';
    setGameActivity(running ? (paused ? 'paused' : 'running') : 'none');
    setLoopsPaused(running && paused);
    // Dokunmatik cihazda oyun sırasında üst/alt menü gizlenir (maç ekranıyla aynı sınıf); çıkış duraklat menüsünde.
    document.body.classList.toggle('in-match', running);
    return () => { setGameActivity('none'); setLoopsPaused(false); document.body.classList.remove('in-match'); };
  }, [phase, paused]);
  useEffect(() => {
    if (phase !== 'play') return;
    const vis = () => { if (document.hidden) setPaused(true); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key.toLowerCase() === 'p') setPaused((p) => !p); };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('keydown', key);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('keydown', key); };
  }, [phase]);
  // Eski oyunlarda aktif süre kabuk saatinden ölçülür.
  useEffect(() => {
    if (phase !== 'play' || !Legacy || paused) return;
    let last = performance.now();
    const iv = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) active.current += Math.min(1.5, (now - last) / 1000);
      last = now;
    }, 500);
    return () => window.clearInterval(iv);
  }, [phase, Legacy, paused]);

  const start = () => {
    sfx.unlock();
    collectFeature('game:'+entry.id+':start');
    savePref(entry.id, pref);
    active.current = 0;
    session.current = newSession();
    setResult(null);
    setPaused(false);
    setRound((r) => r + 1);
    setPhase('play');
  };
  const finish = (outcome: GameOutcome) => {
    const applied = recordGameSession(entry.id, {
      id: session.current, outcome, difficulty: pref.difficulty, activeSeconds: active.current, at: Date.now(), categories: entry.categories,
    }, categoriesOf, entry.legacy?.gameId);
    if (applied) collectFeature('game:'+entry.id+':finish');
    sfx.play(outcome.won === false ? 'lose' : 'win');
    setResult({ outcome, applied });
    setPhase('done');
  };

  const back = (
    <a className="icon-btn" href={href('oyunlar')} aria-label={t('common.back')}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
    </a>
  );

  return (
    <div className={`page gc-player gc-style-${entry.style}`} data-game={entry.id} data-phase={phase}>
      <div className="title-row">{back}<h1>{tDyn(titleKey)}</h1></div>
      {phase === 'intro' && (
        <div className="card gc-intro">
          <p className="lead">{entry.legacy ? tDyn(`games.${entry.legacy.key}.desc`) : tDyn(`gc.games.${entry.id}.desc`)}</p>
          <h2>{t('gc.how')}</h2>
          <p className="game-rules">{entry.legacy ? tDyn(`games.${entry.legacy.key}.rules`) : tDyn(`gc.games.${entry.id}.how`)}</p>
          {mod && mod.buttons.length > 0 && (
            <ul className="gc-keys">
              {mod.buttons.filter((b) => (b.player ?? 1) === 1 || pref.players === 2).map((b) => (
                <li key={b.action + (b.player ?? 1)}><kbd>{b.keys.slice(0, 2).map((k) => (k === ' ' ? t('gc.space') : k)).join(' / ')}</kbd> <span>{b.label} {tDyn(`gc.action.${b.action.replace(/^p[12](?=.)/, '')}`)}{b.player === 2 ? ` (${t('gc.p2')})` : ''}</span></li>
              ))}
            </ul>
          )}
          {!entry.legacy && (
            <div className="seg gc-seg" role="radiogroup" aria-label={t('gc.difficulty')}>
              <span>{t('gc.difficulty')}</span>
              {([1, 2, 3] as Difficulty[]).map((d) => (
                <button key={d} role="radio" aria-checked={pref.difficulty === d} className={pref.difficulty === d ? 'on' : ''} onClick={() => setPref({ ...pref, difficulty: d })}>{tDyn(`gc.diff.${d}`)}</button>
              ))}
            </div>
          )}
          {entry.players.includes(2) && (
            <div className="seg gc-seg" role="radiogroup" aria-label={t('gc.players')}>
              <span>{t('gc.players')}</span>
              {([1, 2] as const).map((n) => (
                <button key={n} role="radio" aria-checked={pref.players === n} className={pref.players === n ? 'on' : ''} onClick={() => setPref({ ...pref, players: n })}>{tDyn(`gc.playersN.${n}`)}</button>
              ))}
            </div>
          )}
          {stats && stats.played > 0 && <p className="hint">{t('gc.statsLine', { best: stats.best, played: stats.played })}</p>}
          {loadError ? <p className="banner banner-warn">{t('gc.loadError')}</p> : (
            <button className="btn btn-primary btn-big" disabled={!mod && !Legacy} onClick={start}>{mod || Legacy ? t('gc.start') : t('gc.loading')}</button>
          )}
        </div>
      )}
      {phase === 'play' && (
        <div className="gc-play">
          <div className="gc-hud" aria-live="off">
            {hud.map((h) => <span key={h.label}><small>{tDyn(`gc.hud.${h.label}`)}</small><b>{h.value}</b></span>)}
            <button className="btn btn-small gc-pause" onClick={() => setPaused(true)} aria-label={t('gc.pause')}>⏸</button>
          </div>
          {mod && (
            <Stage
              key={round}
              module={mod}
              state={stateFor(mod, round, pref)}
              paused={paused}
              onEnd={finish}
              onHud={setHud}
              onActive={(dt) => { active.current += dt; }}
              ariaLabel={tDyn(titleKey)}
              players={pref.players}
            />
          )}
          {Legacy && !mod && <Legacy key={round} onFinish={(score) => finish({ score, rating: legacyRating(score, stats?.best ?? 0) })} />}
          {paused && (
            <div className="gc-overlay" role="dialog" aria-modal="true" aria-label={t('gc.paused')}>
              <div className="card center">
                <h2>{t('gc.paused')}</h2>
                <div className="btn-row">
                  <button className="btn btn-primary btn-big" autoFocus onClick={() => setPaused(false)}>{t('gc.resume')}</button>
                  <button className="btn btn-big" onClick={start}>{t('gc.restart')}</button>
                  <a className="btn btn-big" href={href('oyunlar')}>{t('gc.quit')}</a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {phase === 'done' && result && (
        <div className="card center gc-result" role="status">
          <p className="big-score">{t('gc.score', { n: Math.round(result.outcome.score) })}</p>
          {result.outcome.winner && <p className="lead">{t('gc.winner', { n: result.outcome.winner })}</p>}
          {result.outcome.won !== undefined && !result.outcome.winner && <p className="lead">{result.outcome.won ? t('gc.won') : t('gc.lost')}</p>}
          {result.applied?.record && <p className="gc-record">🏆 {t('gc.newRecord')}</p>}
          {result.applied && <p>{t('gc.xp', { n: result.applied.xp })} <small className="hint">{t('gc.xpNote')}</small></p>}
          {result.applied && result.applied.newAchievements.length > 0 && (
            <ul className="gc-ach">{result.applied.newAchievements.map((a) => <li key={a}>⭐ {tDyn(`gc.ach.${a}`)}</li>)}</ul>
          )}
          {result.outcome.stats && (
            <dl className="gc-stats">{Object.entries(result.outcome.stats).map(([k, v]) => <div key={k}><dt>{tDyn(`gc.stat.${k}`)}</dt><dd>{v}</dd></div>)}</dl>
          )}
          <div className="btn-row">
            <button className="btn btn-primary btn-big" onClick={start}>{t('gc.again')}</button>
            <a className="btn btn-big" href={href('oyunlar')}>{t('gc.back')}</a>
          </div>
        </div>
      )}
    </div>
  );
}

/** Eski oyunların puan ölçeği farklı: kişisel rekora göre 0..1. */
const legacyRating = (score: number, best: number) => (score <= 0 ? 0 : Math.min(1, score / Math.max(best, score)));

/** Her yeni turda (round) yeni oyun durumu; aynı tur içinde sabit. */
const stateCache = new WeakMap<object, { round: number; state: unknown }>();
function stateFor(mod: GameModule<unknown>, round: number, pref: { difficulty: Difficulty; players: 1 | 2 }) {
  const cached = stateCache.get(mod);
  if (cached && cached.round === round) return cached.state;
  const state = mod.logic.create({ seed: (Date.now() ^ (round * 2654435761)) >>> 0, difficulty: pref.difficulty, players: pref.players });
  stateCache.set(mod, { round, state });
  return state;
}
