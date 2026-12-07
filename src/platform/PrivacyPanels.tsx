import { useId, useState } from 'react';
import { z } from 'zod';
import { Modal } from '../components/Modal';
import { t, tDyn } from '../i18n';
import { NoticeText } from '../legal/PrivacyNotice';
import { CONSENT_VERSION, NOTICE_VERSION, USAGE_RETENTION_DAYS } from '../legal/privacy';
import { platform, PortalError } from './api';
import { dataExport, erasureList, privacyState } from './privacyApi';
import { dateTime, Feedback, Panel, Request, useAction, useResource } from './ui';

export function NoticeDisclosure({ expanded = false }: { expanded?: boolean }) {
  return <details className="privacy-disclosure" open={expanded || undefined}>
    <summary>{t('privacy.title')}</summary>
    <div className="privacy-scroll" tabIndex={0} role="region" aria-label={t('privacy.title')}><NoticeText/></div>
  </details>;
}

export function NoticeReceipt({ player,device,done }: { player?: string; device?: string; done: () => void }) {
  const [read,setRead] = useState(false);
  const action = useAction();
  return <form className="bt-form privacy-form" onSubmit={event=>action.submit(event,async()=>{
    if (!read) return;
    await platform('privacy_ack',z.literal(true),{p_version:NOTICE_VERSION,p_player:player,p_device:device},player?'player':'adult');
    done();
  })}>
    <NoticeDisclosure expanded/>
    <p>{t('privacy.ackSeparate')}</p>
    <label className="bt-check"><input type="checkbox" checked={read} onChange={event=>setRead(event.target.checked)} required/>{t('privacy.read')}</label>
    <button className="btn btn-primary" disabled={!read||action.busy}>{t('privacy.saveRead')}</button>
    <Feedback notice={action.notice}/>
  </form>;
}

export function ConsentDialog({ anonymous = false, school = false, cancel, accept }: {
  anonymous?: boolean; school?: boolean; cancel: () => void; accept: () => Promise<void> | void;
}) {
  const [end,setEnd] = useState(false);
  const [checked,setChecked] = useState(false);
  const action = useAction();
  const noteId = useId();
  const permit = end && checked && !action.busy;
  const close = () => { if (!action.busy) cancel(); };
  return <Modal title={t('privacy.consentTitle')} onClose={close}>
    <form className="privacy-form" onSubmit={event=>action.submit(event,async()=>{
      if (permit) await accept();
    })}>
      <p className="hint" id={noteId}>{t('privacy.scrollInstruction')}</p>
      <div className="privacy-scroll privacy-consent-text" data-consent-text role="region" aria-label={t('privacy.consentTitle')}
        aria-describedby={noteId} tabIndex={0} onScroll={event=>{
          const body=event.currentTarget;
          if (body.scrollTop+body.clientHeight>=body.scrollHeight-2) setEnd(true);
        }}>
        <p className="badge">{t('privacy.draft')}</p>
        <p>{t('privacy.version',{version:CONSENT_VERSION})}</p>
        <p>{anonymous?t('privacy.anonymousWhat'):t('privacy.consentWhat')}</p>
        <p>{t('privacy.consentPurpose')}</p>
        <p>{t('privacy.consentWhere')}</p>
        <p>{anonymous?t('privacy.anonymousRetention'):t('privacy.consentRetention',{days:USAGE_RETENTION_DAYS})}</p>
        <p>{anonymous?t('privacy.anonymousRevoke'):t('privacy.consentRevoke')}</p>
        <p>{t('privacy.optional')}</p>
      </div>
      <label className="bt-check"><input type="checkbox" checked={checked} onChange={event=>setChecked(event.target.checked)}/>
        {t(anonymous?'privacy.anonymousAccept':school?'privacy.schoolConsentAccept':'privacy.consentAccept')}</label>
      <div className="btn-row">
        <button type="submit" className="btn btn-primary" disabled={!permit}>{t('privacy.confirm')}</button>
        <button type="button" className="btn" disabled={action.busy} onClick={close}>{t('privacy.cancel')}</button>
      </div>
      <Feedback notice={action.notice}/>
    </form>
  </Modal>;
}

function download(data: object) {
  const file = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link = document.createElement('a');
  link.href=file;
  link.download='basket-taktik-veri.json';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(file),1000);
}

export function PlayerPrivacy({ player, name, mode }: { player: string; name?: string; mode: 'parent'|'school'|'admin' }) {
  const [revision,refresh] = useState(0);
  const [dialog,setDialog] = useState(false);
  const action = useAction();
  const resource = useResource('privacy_state',privacyState,{p_player:player},revision);
  const changed = () => refresh(value=>value+1);
  const perform = (message: Parameters<typeof t>[0], task: () => Promise<unknown>) => {
    if (window.confirm(t(message))) void action.run(async()=>{ await task(); changed(); },t('privacy.saved'));
  };

  return <Panel title={name ?? t('privacy.playerPrivacy')}>
    <Request resource={resource}>{state=><>
      <p className="privacy-status"><strong>{t('privacy.usageStatus')}</strong> <span role="status">{tDyn('privacy.status.'+state.status)}</span></p>
      {state.version!==CONSENT_VERSION && <p className="bt-message">{t('privacy.updateRequired')}</p>}
      <div className="bt-actions">
      {state.canChange && state.grantRole===mode && <button className="bt-button bt-primary" type="button"
          disabled={action.busy||state.status==='open'||state.version!==CONSENT_VERSION}
          onClick={()=>setDialog(true)}>{t('privacy.allow')}</button>}
        {state.canChange && state.grantRole===mode && <button className="bt-button bt-secondary" type="button"
          disabled={action.busy||state.status==='closed'||state.version!==CONSENT_VERSION}
          onClick={()=>perform('privacy.withdrawQuestion',()=>platform('privacy_consent',z.literal(true),{
            p_player:player,p_version:CONSENT_VERSION,p_allow:false,p_confirm:true,
          }))}>{t('privacy.withdraw')}</button>}
        <button type="button" className="bt-button bt-quiet" disabled={action.busy}
          onClick={()=>perform('privacy.purgeQuestion',()=>platform('privacy_purge_usage',z.number(),{p_player:player,p_confirm:true}))}>{t('privacy.purge')}</button>
        {mode!=='school' && <button type="button" className="bt-button bt-secondary" disabled={action.busy}
          onClick={()=>void action.run(async()=>download(await platform('privacy_export',dataExport,{p_player:player})))}>{t('privacy.download')}</button>}
        {state.canRequest && <button type="button" className="bt-button bt-quiet" disabled={action.busy||state.requested}
          onClick={()=>perform('privacy.requestQuestion',()=>platform('privacy_request_erasure',z.literal(true),{p_player:player,p_confirm:true}))}>
          {t(state.requested?'privacy.requested':'privacy.requestErase')}</button>}
      </div>
      <Feedback notice={action.notice}/>
      <details className="privacy-disclosure">
        <summary>{t('privacy.history')}</summary>
        {!state.history.length ? <p>{t('privacy.noHistory')}</p> : <ul className="bt-rows">{state.history.map(entry=><li key={entry.id}>
          <span><strong>{t(entry.allowed?'privacy.granted':'privacy.withdrawn')}</strong>
            <small>{entry.actor ?? tDyn('privacy.actor.'+entry.role)} · {dateTime(entry.at)} · {t('privacy.version',{version:entry.version})}</small></span>
        </li>)}</ul>}
      </details>
      {dialog && state.canChange && state.grantRole===mode && <ConsentDialog school={mode==='school'} cancel={()=>setDialog(false)} accept={async()=>{
        await platform('privacy_consent',z.literal(true),{p_player:player,p_version:CONSENT_VERSION,p_allow:true,p_confirm:true});
        changed(); setDialog(false);
      }}/>}
    </>}</Request>
  </Panel>;
}

export function ErasureQueue() {
  const [revision,refresh] = useState(0);
  const resource = useResource('privacy_erasure_list',erasureList,{},revision);
  const action = useAction();
  return <Panel title={t('privacy.eraseQueue')}>
    <Feedback notice={action.notice}/>
    <Request resource={resource}>{requests=>
      !requests.length ? <p className="bt-caption">{t('privacy.noRequests')}</p> :
        <ul className="bt-rows">{requests.map(item=><li key={item.id}>
          <span><strong>{item.name ?? t('privacy.erased')}</strong><small>{dateTime(item.at)}</small></span>
          {item.status==='pending' && <button className="bt-button bt-quiet" type="button" disabled={action.busy} onClick={()=>{
            if (window.confirm(t('privacy.eraseQuestion'))) void action.run(async()=>{
              if (!await platform('privacy_erase',z.boolean(),{p_request:item.id,p_confirm:true})) throw new PortalError('unavailable');
              refresh(value=>value+1);
            },t('privacy.erased'));
          }}>{t('privacy.approveErase')}</button>}
        </li>)}</ul>
    }</Request>
  </Panel>;
}
