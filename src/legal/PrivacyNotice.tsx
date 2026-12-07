import { t, type TKey } from '../i18n';
import { href } from '../lib/router';
import { NOTICE_VERSION, USAGE_RETENTION_DAYS } from './privacy';

const titles = ['controller','categories','purpose','retention','recipients','rights','contact'] as const;

export function NoticeText() {
  return <>
    <p className="badge">{t('privacy.draft')}</p>
    <p className="hint">{t('privacy.version', { version: NOTICE_VERSION })}</p>
    <dl className="privacy-notice">
      {titles.map(topic => <div key={topic}>
        <dt>{t(('privacy.notice.' + topic + 'Title') as TKey)}</dt>
        <dd>{t(('privacy.notice.' + topic) as TKey, { days: USAGE_RETENTION_DAYS })}</dd>
      </div>)}
    </dl>
  </>;
}

export function PrivacyPage({ platform = false }: { platform?: boolean }) {
  return <main className="page privacy-page">
    <a className="btn" href={platform ? href('platform') : href()}>{t('common.back')}</a>
    <h1>{t('privacy.title')}</h1>
    <section className="card"><NoticeText /></section>
  </main>;
}

export function PrivacyLink({ platform = false }: { platform?: boolean }) {
  const path = platform ? href('platform','gizlilik') : href('gizlilik');
  return <a href={path}>{t('privacy.title')}</a>;
}
