import { useEffect, useRef, useState, type FormEvent } from 'react';
import { familyFailure, hasLegacyFamily, isValidCode, joinFamily, leaveFamily, openOwner, requestOwnerCode, resumeFamily, syncConfigured } from '../sync/client';
import { useFamilyConnection } from '../sync/useSync';
import * as store from '../state/store';
import { go, href } from '../lib/router';
import { t } from '../i18n';

type Mode = 'device' | 'create' | 'recover';

export function FamilyJoin({ legacyLink, onJoined }: { legacyLink: boolean; onJoined: () => void }) {
  const connection = useFamilyConnection();
  const [mode, setMode] = useState<Mode>('device');
  const [label, setLabel] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [code, setCode] = useState('');
  const [seed, setSeed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const operation = useRef<AbortController>();
  useEffect(() => () => operation.current?.abort(), []);

  const run = async (action: (signal: AbortSignal) => Promise<void>) => {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    setError('');
    try { await action(controller.signal); }
    catch (e) { if (!controller.signal.aborted) setError(t(`sync.failure.${familyFailure(e)}`)); }
    finally {
      operation.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  };
  const done = (signal: AbortSignal) => {
    signal.throwIfAborted();
    onJoined();
    go('ayarlar');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(async (signal) => {
      if (mode === 'device') {
        await joinFamily(code, label, signal);
      } else if (!sent) {
        await requestOwnerCode(email);
        signal.throwIfAborted();
        setSent(true);
        return;
      } else {
        await openOwner(email, otp, label, mode === 'create', seed, signal);
      }
      setCode('');
      setOtp('');
      done(signal);
    });
  };
  const data = store.load().data;
  const canSeed = !data.familyScope && (data.profiles.length > 0 || data.myPlays.length > 0);

  return (
    <main className="page family-page">
      <a className="btn" href={href('ayarlar')}>{t('common.back')}</a>
      <section className="card">
        <h1>{t('sync.title')}</h1>
        {legacyLink && <p className="banner banner-warn">{t('sync.legacyLink')}</p>}
        {hasLegacyFamily() && <p className="hint">{t('sync.legacyDevice')}</p>}
        {!syncConfigured() ? <p>{t('sync.disabled')}</p> : connection ? (
          <p>{t('sync.failure.linked')}</p>
        ) : (
          <>
            <div className="seg family-modes" role="group" aria-label={t('sync.title')}>
              {(['device', 'create', 'recover'] as const).map((option) => (
                <button key={option} type="button" disabled={busy} className={mode === option ? 'selected' : ''}
                  aria-pressed={mode === option} onClick={() => { setMode(option); setError(''); setCode(''); setOtp(''); setSeed(false); setSent(false); }}>
                  {t(`sync.mode.${option}`)}
                </button>
              ))}
            </div>
            <p className="hint">{t(mode === 'device' ? 'sync.deviceHint' : 'sync.ownerHint')}</p>
            <form className="family-form" onSubmit={submit} aria-busy={busy}>
              {mode === 'device' ? (
                <label className="field">
                  <span>{t('sync.enterCode')}</span>
                  <input required value={code} onChange={(e) => setCode(e.target.value)} maxLength={32}
                    autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={busy} />
                </label>
              ) : (
                <>
                  <label className="field">
                    <span>{t('sync.email')}</span>
                    <input required type="email" autoComplete="email" value={email} disabled={busy || sent}
                      onChange={(e) => setEmail(e.target.value)} maxLength={254} />
                  </label>
                  {sent && (
                    <>
                      <label className="field">
                        <span>{t('sync.emailCode')}</span>
                        <input required inputMode="numeric" autoComplete="one-time-code" value={otp}
                          onChange={(e) => setOtp(e.target.value)} maxLength={8} disabled={busy} />
                      </label>
                      <button type="button" className="btn btn-small" disabled={busy} onClick={() => { setSent(false); setOtp(''); }}>
                        {t('sync.changeEmail')}
                      </button>
                    </>
                  )}
                </>
              )}
              {(mode === 'device' || sent) && (
                <label className="field">
                  <span>{t('sync.deviceName')}</span>
                  <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={48} autoComplete="off" disabled={busy} />
                </label>
              )}
              {mode === 'create' && sent && canSeed && (
                <label className="family-check">
                  <input type="checkbox" checked={seed} disabled={busy} onChange={(e) => setSeed(e.target.checked)} />
                  {t('sync.seed')}
                </label>
              )}
              <p className="hint">{t('sync.localArchiveHint')}</p>
              <button className="btn btn-primary" type="submit" disabled={busy || (mode === 'device' ? !isValidCode(code) : sent && !/^\d{6,8}$/.test(otp))}>
                {t(busy ? 'sync.working' : mode === 'device' ? 'sync.connect' : sent ? 'sync.verify' : 'sync.sendCode')}
              </button>
            </form>
            <details className="family-recovery">
              <summary>{t('sync.pendingTitle')}</summary>
              <div className="btn-row">
                <button className="btn btn-small" disabled={busy} onClick={() => void run(async (signal) => { await resumeFamily(signal); done(signal); })}>
                  {t('sync.resume')}
                </button>
                <button className="btn btn-small" disabled={busy} onClick={() => {
                  if (window.confirm(t('sync.leaveConfirm'))) void run(async () => { if (!await leaveFamily()) setError(t('sync.leaveUnconfirmed')); });
                }}>{t('sync.resetSession')}</button>
              </div>
            </details>
          </>
        )}
        {error && <p className="banner banner-warn" role="alert">{error}</p>}
      </section>
      <a className="btn" href={href()}>{t('sync.localOnly')}</a>
    </main>
  );
}

export function JoinByCode() {
  return syncConfigured() ? <a className="btn btn-big" href={href('aile')}>{t('sync.mode.device')}</a> : null;
}
