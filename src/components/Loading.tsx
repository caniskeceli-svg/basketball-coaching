import { t } from '../i18n';

export function Loading() {
  return <p className="page" role="status">{t('common.loading')}</p>;
}
