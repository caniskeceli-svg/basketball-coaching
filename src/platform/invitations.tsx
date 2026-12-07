import { useState } from 'react';
import { z } from 'zod';
import { accessSchema, clearLinkedInvite, inviteLink, inviteSchema, issuedSchema, linkedInvite, pageSchema, platform, PortalError, redeemedSchema, type InviteKind, type Issued, type PortalActor } from './api';
import { dateTime, Empty, Feedback, Mark, Pager, Panel, Request, ui, useAction, useResource } from './ui';
import { NOTICE_VERSION } from '../legal/privacy';
import { t } from '../i18n';
import { usePrivacyBackend } from './privacyApi';

const labels: Record<InviteKind, string> = { player:'issuePlayer', parent:'issueParent', device:'issueDevice', school_admin:'issueSchool' };
const invitePage = pageSchema(inviteSchema);
const statuses = ['all','pending','used','expired','revoked'];
/** Paylaşılan davet metni: bağlantı tarayıcı için, kod ana ekran (PWA) uygulaması için. */
function inviteMessage(kind: InviteKind, code: string, link: string) {
  if (kind==='parent') return {text:ui('shareLinkMessageParent',{link,code})};
  return {text:ui(kind==='school_admin'?'shareLinkMessageAdult':'shareLinkMessage',{code}),url:link};
}

export function InviteForm({ kind, player, school, onChange, actor = 'adult' }: { kind: InviteKind; player?: string; school?: string; onChange?: () => void; actor?: PortalActor }) {
  const privacy = usePrivacyBackend();
  const [email,setEmail] = useState('');
  const [declared,setDeclared] = useState(false);
  const [issued,setIssued] = useState<Issued>();
  const action = useAction();
  const addressRequired = kind==='parent' || kind==='school_admin';
  const schoolPlayer = privacy && kind==='player' && !!school;
  const link = issued ? inviteLink(kind,issued.code) : '';
  const message = issued ? inviteMessage(kind,issued.code,link) : undefined;
  return <div className="bt-invitation">
    <form className="bt-form bt-inline" onSubmit={event => action.submit(event,async () => {
      if (schoolPlayer && !declared) return;
      const result=await platform('invite_issue',issuedSchema,{
        p_kind:kind,p_player:player,p_school:school,p_email:addressRequired?email:undefined,
        p_notice:schoolPlayer?NOTICE_VERSION:undefined,p_school_declared:schoolPlayer?declared:undefined,
      },actor);
      setIssued(result); setEmail(''); setDeclared(false); onChange?.();
    })}>
      {addressRequired && <label>{ui('recipient')}<input type="email" required maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} /></label>}
      {schoolPlayer && <label className="bt-check"><input type="checkbox" checked={declared} required
        onChange={event=>setDeclared(event.target.checked)}/>{t('privacy.schoolDeclaration')}</label>}
      <button className="bt-button bt-primary" disabled={action.busy||(schoolPlayer&&!declared)}>{ui(labels[kind])}</button>
    </form>
    {issued && message && <div className="bt-code" aria-label={ui('inviteCode')}>
      <output className="bt-secret">{issued.code}</output>
      <span>{ui('expiry',{time:dateTime(issued.expiresAt)})}</span>
      <a className="bt-link" href={link} data-invite-link>{link}</a>
      <div className="bt-actions">
        <button type="button" className="bt-button bt-primary" onClick={()=>void action.run(()=>
          navigator.clipboard.writeText(message.url ? `${message.text}\n${message.url}` : message.text),ui('linkCopied'))}>{ui('copyLink')}</button>
        {typeof navigator.share==='function' && <button type="button" className="bt-button bt-secondary" onClick={()=>void navigator.share(message).catch(()=>{})}>{ui('share')}</button>}
        <button type="button" className="bt-button bt-secondary" onClick={()=>void action.run(()=>navigator.clipboard.writeText(issued.code),ui('copied'))}>{ui('copy')}</button>
        <button type="button" className="bt-button bt-quiet" onClick={()=>void action.run(async()=>{
          await platform('invite_cancel',z.boolean(),{p_invite:issued.id},actor); setIssued(undefined); onChange?.();
        },ui('inviteCancelled'))}>{ui('cancelInvite')}</button>
      </div>
    </div>}
    <Feedback notice={action.notice}/>
  </div>;
}

export function AcceptAdultInvite({ kind, accepted }: { kind: 'parent' | 'school_admin'; accepted: () => void }) {
  const [code,setCode] = useState(() => linkedInvite()?.code ?? '');
  const action = useAction();
  return <form className="bt-form bt-inline" onSubmit={event=>action.submit(event,async()=>{
    const result=await platform('invite_redeem',redeemedSchema,{p_code:code,p_kind:kind});
    if (result.state!=='accepted') throw new PortalError('unavailable');
    setCode(''); clearLinkedInvite(); accepted();
  })}>
    <label>{ui('inviteCode')}<input required value={code} maxLength={35} autoComplete="off" spellCheck={false} onChange={event=>setCode(event.target.value)} /></label>
    <button className="bt-button bt-primary" disabled={action.busy}>{ui('redeem')}</button>
    <Feedback notice={action.notice}/>
  </form>;
}

export function InvitationList({ school, player, revision }: { school?: string; player?: string; revision: number }) {
  const [status,setStatus]=useState('all');
  const [page,setPage]=useState(0);
  const [refresh,refreshList]=useState(0);
  const action=useAction();
  const query=useResource('invites',invitePage,{p_school:school,p_player:player,p_status:status,p_limit:15,p_offset:page*15},revision+refresh);
  return <Panel title={ui('invites')} aside={<label className="bt-filter">{ui('status')}<select value={status} onChange={event=>{setStatus(event.target.value); setPage(0);}}>
    {statuses.map(item=><option key={item} value={item}>{ui('inviteStatus.'+item)}</option>)}
  </select></label>}>
    <Feedback notice={action.notice}/>
    <Request resource={query}>{data=><>
      {!data.rows.length ? <Empty/> : <div className="bt-scroll"><table className="bt-table"><thead><tr>
        <th>{ui('kind')}</th><th>{ui('player')}</th><th>{ui('status')}</th><th>{ui('date')}</th><th>{ui('manageAccess')}</th>
      </tr></thead><tbody>{data.rows.map(invite=><tr key={invite.id}>
        <th scope="row">{ui('inviteKind.'+invite.kind)}</th><td>{invite.player ?? invite.school ?? '—'}</td>
        <td><Mark type="inviteStatus" status={invite.status}/></td><td title={dateTime(invite.expiresAt)}>{dateTime(invite.createdAt)}</td>
        <td>{invite.status==='pending' && <button className="bt-button bt-quiet" type="button" disabled={action.busy} onClick={()=>void action.run(async()=>{
          await platform('invite_cancel',z.boolean(),{p_invite:invite.id}); refreshList(n=>n+1);
        },ui('inviteCancelled'))}>{ui('cancelInvite')}</button>}</td>
      </tr>)}</tbody></table></div>}
      <Pager total={data.total} page={page} size={15} onPage={setPage}/>
    </>}</Request>
  </Panel>;
}

export function AccessList({ actor='adult', player, school, showDevices, hideDevice, revision=0 }: { actor?: PortalActor; player?: string; school?: string; showDevices: boolean; hideDevice?: string; revision?: number }) {
  const [refresh,change]=useState(0);
  const action=useAction();
  const query=useResource(actor==='player'?'my_devices':'access_list',accessSchema,
    actor==='player'?{}:{p_player:player,p_school:school},refresh+revision,actor);
  return <Panel title={ui('manageAccess')}>
    <Feedback notice={action.notice}/>
    <Request resource={query}>{data=>{
      const rows=[
        ...((data.parents??[]).map(item=>({...item,kind:'parent',caption:ui('parent')}))),
        ...((data.staff??[]).map(item=>({...item,kind:'school_admin',caption:ui('schoolAdmin')}))),
        ...((showDevices ? data.devices??[] : []).map(item=>({...item,kind:'device',caption:ui('devices')}))),
      ];
      return !rows.length ? <Empty/> : <ul className="bt-rows">{rows.map(item=><li key={item.kind+item.id}>
        <span><strong>{item.label}</strong><small>{item.caption}</small></span>
        {item.id!==hideDevice && <button className="bt-button bt-quiet" type="button" disabled={action.busy} onClick={()=>{
          if (window.confirm(ui('confirmRevoke'))) void action.run(async()=>{
            await platform('access_revoke',z.boolean(),{p_kind:item.kind,p_player:player??null,p_subject:item.id,p_school:school},actor);
            change(value=>value+1);
          },ui('revoked'));
        }}>{ui('revoke')}</button>}
      </li>)}</ul>;
    }}</Request>
  </Panel>;
}
