import { t } from '../i18n';
import { HIGHLIGHT_SOURCES } from '../highlights/sources';

const TIPS = ['highlights.tip.0', 'highlights.tip.1', 'highlights.tip.2'] as const;

export function Highlights() {
  return (
    <div className="page highlights-page">
      <h1>{t('highlights.title')}</h1>
      <p className="lead">{t('highlights.lead')}</p>
      <p className="hl-note" role="note">{t('highlights.parent')}</p>
      <div className="hl-list">
        {HIGHLIGHT_SOURCES.map((s) => (
          <article key={s.id} className={'card hl-card hl-' + s.id} data-league={s.id}>
            <h2>{t(s.name)}</h2>
            <p>{t(s.desc)}</p>
            <a className="btn btn-primary" href={s.url} target="_blank" rel="noopener noreferrer">
              {t('highlights.open')} <span aria-hidden="true">↗</span>
            </a>
            <small className="hl-host">{s.host}</small>
          </article>
        ))}
      </div>
      <section className="card hl-tips">
        <h2>{t('highlights.tipsTitle')}</h2>
        <ul>{TIPS.map((k) => <li key={k}>{t(k)}</li>)}</ul>
      </section>
    </div>
  );
}
