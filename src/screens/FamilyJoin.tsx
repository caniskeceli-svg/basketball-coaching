import { useEffect, useState } from 'react';
import { cancelFamilyJoin, isValidCode, joinFamily, normalizeCode, syncConfigured } from '../sync/client';
import { go } from '../lib/router';
import { t } from '../i18n';

/** #/aile/<kod>: bu cihazı aileye bağlar. Buradaki veriler silinmez, aileninkiyle birleşir. */
export function FamilyJoin({ code, onJoined }: { code: string; onJoined?: () => void }) {
  const [state, setState] = useState<'ask' | 'busy' | 'fail'>('ask');
  useEffect(() => cancelFamilyJoin, [code]);
  const valid = isValidCode(code) && syncConfigured();
  const join = async () => {
    setState('busy');
    try {
      await joinFamily(normalizeCode(code));
      onJoined?.();
      go();
    } catch {
      setState('fail');
    }
  };
  return (
    <div className="page onboarding">
      <div className="hero">
        <h1>{t('sync.joinTitle')}</h1>
        {valid ? <p>{t('sync.joinData')}</p> : <p>{t('sync.badCode')}</p>}
      </div>
      {valid && (
        <button className="btn btn-primary btn-big" onClick={join} disabled={state === 'busy'}>
          {state === 'busy' ? t('sync.joining') : t('sync.joinButton')}
        </button>
      )}
      {state === 'fail' && <p className="banner banner-warn">{t('sync.joinFail')}</p>}
      <button className="btn btn-big" onClick={() => go()}>{t('common.cancel')}</button>
    </div>
  );
}

/** Tanışma ekranında: başka cihazda profili olanlar için kod girişi. */
export function JoinByCode() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  if (!syncConfigured()) return null;
  if (!open) {
    return (
      <button className="btn btn-big" onClick={() => setOpen(true)}>
        {t('sync.haveFamily')}
      </button>
    );
  }
  return (
    <div className="card">
      <p className="hint">{t('sync.codeExplain')}</p>
      <label className="field">
        <span>{t('sync.enterCode')}</span>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t('sync.codePlaceholder')} autoCapitalize="characters" autoComplete="off" />
      </label>
      <button className="btn btn-primary btn-big" disabled={!isValidCode(code)} onClick={() => go('aile', normalizeCode(code))}>
        {t('sync.joinButton')}
      </button>
      <button className="btn btn-big" onClick={() => setOpen(false)}>{t('sync.firstDevice')}</button>
    </div>
  );
}
