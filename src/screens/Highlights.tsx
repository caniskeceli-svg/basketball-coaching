import { useEffect, useState } from 'react';
import { getLang, t, type TKey } from '../i18n';
import { HIGHLIGHT_SOURCES } from '../highlights/sources';
import { collectFeature } from '../platform/usage';
import { cachedHighlights, embedUrl, fetchHighlights, watchUrl, highlightsAvailable, REFRESH_MS, thumbUrl, type Highlights as Data, type LeagueId, type Video } from '../highlights/api';

const TIPS = ['highlights.tip.0', 'highlights.tip.1', 'highlights.tip.2'] as const;
const TAB_KEY = 'basket-taktik.highlights.tab';
const LEAGUES: LeagueId[] = ['nba', 'euroleague', 'bsl'];
const TAB_LABEL: Record<LeagueId, TKey> = { nba: 'highlights.tab.nba', euroleague: 'highlights.tab.euroleague', bsl: 'highlights.tab.bsl' };

function initialTab(): LeagueId {
  try {
    const v = localStorage.getItem(TAB_KEY);
    return LEAGUES.includes(v as LeagueId) ? (v as LeagueId) : 'nba';
  } catch {
    return 'nba';
  }
}

function ago(iso: string, now: number) {
  const mins = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  const rtf = new Intl.RelativeTimeFormat(getLang(), { numeric: 'auto' });
  if (mins < 60) return rtf.format(-mins, 'minute');
  if (mins < 48 * 60) return rtf.format(-Math.round(mins / 60), 'hour');
  return rtf.format(-Math.round(mins / 1440), 'day');
}

export function Highlights() {
  const [tab, setTab] = useState<LeagueId>(initialTab);
  const [data, setData] = useState<{ at: number; data: Data } | null>(() => cachedHighlights());
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [playing, setPlaying] = useState<string | null>(null);
  const live = highlightsAvailable();

  useEffect(() => {
    if (!live) return;
    const ctrl = new AbortController();
    const refresh = () => {
      const cur = cachedHighlights();
      if (cur && Date.now() - cur.at < REFRESH_MS) return;
      setState('loading');
      fetchHighlights(ctrl.signal)
        .then((d) => { setData({ at: Date.now(), data: d }); setState('idle'); })
        .catch(() => { if (!ctrl.signal.aborted) setState('error'); });
    };
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    const vis = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', vis);
    return () => { ctrl.abort(); window.clearInterval(timer); document.removeEventListener('visibilitychange', vis); };
  }, [live]);

  const choose = (l: LeagueId) => {
    setTab(l);
    setPlaying(null);
    try { localStorage.setItem(TAB_KEY, l); } catch { /* yok */ }
  };
  const source = HIGHLIGHT_SOURCES.find((s) => s.id === tab)!;
  const videos: Video[] = data?.data.leagues[tab] ?? [];
  const now = Date.now();

  return (
    <div className="page highlights-page">
      <h1>{t('highlights.title')}</h1>
      <p className="lead">{t('highlights.lead')}</p>
      <div className="hl-tabs" role="tablist" aria-label={t('highlights.title')}>
        {LEAGUES.map((l) => (
          <button key={l} type="button" role="tab" id={'hl-tab-' + l} aria-selected={tab === l} aria-controls="hl-panel"
            className={'hl-tab hl-' + l + (tab === l ? ' on' : '')} onClick={() => choose(l)}>{t(TAB_LABEL[l])}</button>
        ))}
      </div>
      <section id="hl-panel" role="tabpanel" aria-labelledby={'hl-tab-' + tab} className="hl-panel" data-league={tab}>
        {live && (
          <p className="hl-status" role="status">
            {state === 'loading' && !videos.length ? t('highlights.loading')
              : state === 'error' && !videos.length ? t('highlights.error')
              : data ? t('highlights.updated', { when: ago(data.data.updatedAt, now) }) : ''}
          </p>
        )}
        {videos.length > 0 && (
          <ul className="hl-videos">
            {videos.map((v) => (
              <li key={v.id} className="hl-video" data-video={v.id}>
                {playing === v.id ? (
                  <div className="hl-frame">
                    <iframe src={embedUrl(v.id)} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                  </div>
                ) : (
                  <button type="button" className="hl-thumb" onClick={() => {
                    setPlaying(v.id); collectFeature('highlight:play:'+tab);
                  }} aria-label={t('highlights.play', { title: v.title })}>
                    <img src={thumbUrl(v.id)} alt="" loading="lazy" width={320} height={180} />
                    <span className="hl-playicon" aria-hidden="true">▶</span>
                  </button>
                )}
                <div className="hl-meta">
                  <strong>{v.title}</strong>
                  <small>{ago(v.published, now)} · <a href={watchUrl(v.id)} target="_blank" rel="noopener noreferrer">{t('highlights.openYoutube')} <span aria-hidden="true">↗</span></a></small>
                </div>
              </li>
            ))}
          </ul>
        )}
        {live && state !== 'loading' && data && !videos.length && <p className="hint">{t('highlights.empty')}</p>}
        <p className="hl-note" role="note">{t(live ? 'highlights.parentEmbed' : 'highlights.parent')}</p>
        <a className="btn" href={source.url} target="_blank" rel="noopener noreferrer">
          {t('highlights.more', { source: source.host })} <span aria-hidden="true">↗</span>
        </a>
      </section>
      <section className="card hl-tips">
        <h2>{t('highlights.tipsTitle')}</h2>
        <ul>{TIPS.map((k) => <li key={k}>{t(k)}</li>)}</ul>
      </section>
    </div>
  );
}
