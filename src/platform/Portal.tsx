import { PlayerSkills } from './skills';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { go, href } from '../lib/router';
import { clearLinkedInvite, contextSchema, linkedInvite, platform, portalAuth, portalConfigured, PortalError, redeemedSchema, reportSchema, type PortalContext } from './api';
import { AcceptAdultInvite, AccessList, InvitationList, InviteForm } from './invitations';
import { OperatorPlayers, PortalOverview, SchoolDirectory } from './operator';
import { ReportBody } from './reports';
import { Brand, Feedback, Header, Panel, Request, type SideLink, ui, useAction, useResource, useSession, Workspace } from './ui';
import { playerAppUrl, savePlayerBinding, type PlayerBinding } from './workspace';
import { t } from '../i18n';
import { z } from 'zod';
import { NOTICE_VERSION } from '../legal/privacy';
import { PrivacyLink, PrivacyPage } from '../legal/PrivacyNotice';
import { NoticeDisclosure, NoticeReceipt, PlayerPrivacy } from './PrivacyPanels';
import { PrivacyBackend, privacyAvailable, usePrivacyBackend } from './privacyApi';
import { UsageReport } from './UsageReport';
import { useAppState } from '../state/AppState';
import { buildImport, importedFrom, importSummary, stageImport } from './importLocal';
import './portal.css';

const AcademyReview = lazy(() => import('./academyReview').then((m) => ({ default: m.AcademyReview })));
const noticeRead = z.boolean();

type Mode = 'admin' | 'okul' | 'veli' | 'oyuncu' | 'inceleme';
const modes: Mode[] = ['admin','okul','veli','oyuncu','inceleme'];
const roleKeys: Record<Exclude<Mode,'inceleme'>,string> = {admin:'admin',okul:'schoolAdmin',veli:'parent',oyuncu:'player'};
const reviewTitle = () => t('learning.review.title');
const roleName = (mode: Mode) => mode === 'inceleme' ? reviewTitle() : ui(roleKeys[mode]);

function RoleLinks({ mode, context }: { mode: Mode; context?: PortalContext }) {
  const available=modes.filter(item=>item==='inceleme' ? mode==='inceleme' : (!context || item!=='admin' || context.admin));
  return <nav className="bt-role-links" aria-label={ui('menu')}>{available.map(item=>
    <a key={item} href={href('platform',item)} aria-current={item===mode?'page':undefined}>{roleName(item)}</a>
  )}</nav>;
}

function LoginFrame({ mode, children }: { mode: Mode; children: ReactNode }) {
  return <main className="bt-entry-shell">
    <div className="bt-entry-brand"><Brand /></div>
    <div className="bt-entry">
      <div className="bt-entry-info">
        <h1>{roleName(mode)}</h1>
        <p>{ui(mode==='oyuncu'?'playerIntro':mode==='veli'?'parentIntro':'dashboardHelp')}</p>
        <div className="bt-court" aria-hidden="true"><span /><b /><i /></div>
      </div>
      <div className="bt-entry-content">
        <RoleLinks mode={mode}/>
        {children}
        <p className="bt-caption"><PrivacyLink platform/></p>
      </div>
    </div>
  </main>;
}

function AdultLogin({ mode }: { mode: Exclude<Mode,'oyuncu'> }) {
  const privacy = usePrivacyBackend();
  const [email,setEmail]=useState('');
  const [otp,setOtp]=useState('');
  const [password,setPassword]=useState('');
  const [verify,setVerify]=useState(false);
  const [testLogin,setTestLogin]=useState(false);
  const action=useAction();
  return <LoginFrame mode={mode}>
    <h2>{ui('login')}</h2>
    <p className="bt-caption">{ui('loginText')}</p>
    {privacy && <NoticeDisclosure/>}
    <form className="bt-form" onSubmit={event=>action.submit(event,async()=>{
      if (testLogin) await portalAuth.testPassword(email,password);
      else if (verify) await portalAuth.verify(email,otp);
      else { await portalAuth.emailCode(email); setVerify(true); }
    })}>
      <label>{ui('email')}<input required type="email" name="email" autoComplete="email" maxLength={254} value={email}
        onChange={event=>setEmail(event.target.value)}/></label>
      {testLogin ? <label>{ui('password')}<input required type="password" autoComplete="current-password" value={password}
        onChange={event=>setPassword(event.target.value)}/></label> : verify &&
        <label>{ui('otp')}<input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} pattern="[0-9]{6,8}" value={otp}
          onChange={event=>setOtp(event.target.value)}/></label>}
      <button className="bt-button bt-primary" disabled={action.busy}>{ui(testLogin?'login':verify?'verify':'sendCode')}</button>
      <div className="bt-actions">
        {!testLogin && <button type="button" className="bt-button bt-quiet" onClick={()=>{setVerify(!verify);setOtp('');}}>{ui(verify?'sendCode':'haveCode')}</button>}
        {import.meta.env.VITE_PLATFORM_TEST_LOGIN==='1' && <button type="button" className="bt-button bt-quiet"
          onClick={()=>{setTestLogin(!testLogin);setVerify(false);setOtp('');setPassword('');}}>{ui(testLogin?'useCode':'testLogin')}</button>}
      </div>
      <Feedback notice={action.notice}/>
    </form>
  </LoginFrame>;
}

function Exit({ player = false }: { player?: boolean }) {
  const action=useAction();
  return <><button type="button" className="bt-button bt-quiet" disabled={action.busy} onClick={()=>void action.run(async()=>{
    if (player) savePlayerBinding(null);
    await portalAuth.leave(player?'player':'adult');
  })}>{ui('leave')}</button><Feedback notice={action.notice}/></>;
}

function PlayerConnect({ refresh, signedIn }: { refresh: () => void; signedIn: boolean }) {
  const privacy = usePrivacyBackend();
  const [kind,setKind]=useState<'player'|'device'>(()=>linkedInvite()?.device ? 'device' : 'player');
  const [code,setCode]=useState(()=>linkedInvite()?.code ?? '');
  const [name,setName]=useState('');
  const [label,setLabel]=useState('');
  const [needsName,setNeedsName]=useState(false);
  const [declared,setDeclared]=useState(false);
  const action=useAction();
  return <LoginFrame mode="oyuncu">
    <h2>{ui('playerAccess')}</h2>
    <form className="bt-form" onSubmit={event=>action.submit(event,async()=>{
      if (privacy && !declared) return;
      await portalAuth.anonymous();
      const redeem=(k:'player'|'device')=>platform('invite_redeem',redeemedSchema,{
        p_code:code,p_kind:k,p_name:name,p_label:label,
        ...(privacy ? {p_notice:NOTICE_VERSION,p_guardian:declared} : {}),
      },'player');
      let result=await redeem(kind);
      // Tür yanlış seçildiyse kodu diğer türle bir kez dene: kod tek başına türünü belirler.
      if (result.state==='unavailable') {
        const other=kind==='player'?'device':'player';
        const retry=await redeem(other);
        if (retry.state!=='unavailable') { setKind(other); result=retry; }
      }
      if (result.state==='name') { setNeedsName(true); return; }
      if (result.state==='notice') throw new PortalError('notice');
      if (result.state==='school_notice') throw new PortalError('school_notice');
      if (result.state!=='accepted') throw new PortalError('unavailable');
      setCode(''); clearLinkedInvite(); refresh();
    })}>
      <label>{ui('kind')}<select value={kind} onChange={event=>{setKind(event.target.value==='device'?'device':'player');setNeedsName(false);}}>
        <option value="player">{ui('inviteKind.player')}</option><option value="device">{ui('inviteKind.device')}</option>
      </select></label>
      <label>{ui('inviteCode')}<input required autoComplete="off" spellCheck={false} maxLength={35} value={code} onChange={event=>setCode(event.target.value)}/></label>
      {kind==='player' && <label>{ui('playerName')}<input required={needsName} value={name} maxLength={24} onChange={event=>setName(event.target.value)}/></label>}
      <label>{ui('deviceName')}<input value={label} maxLength={40} onChange={event=>setLabel(event.target.value)}/></label>
      {privacy && <><NoticeDisclosure expanded/>
        <label className="bt-check"><input required type="checkbox" checked={declared} onChange={event=>setDeclared(event.target.checked)}/>{t('privacy.guardianDeclaration')}</label></>}
      <button className="bt-button bt-primary" disabled={(privacy&&!declared)||action.busy}>{ui('redeem')}</button>
      <Feedback notice={action.notice}/>
    </form>
    {signedIn && <Exit player/>}
  </LoginFrame>;
}

function PlayerHome({ player }: { player: PlayerBinding }) {
  const action=useAction();
  const {data}=useAppState();
  const done=importedFrom(player.id);
  const local=done ? [] : data.profiles;
  const [choice,setChoice]=useState(()=>local.length===1 ? local[0]!.id : '');
  return <Workspace role={ui('player')} links={[]} footer={<Exit player/>}>
    <Header title={player.name} caption={ui('linkedName')} action={<button className="bt-button bt-primary" onClick={()=>void action.run(async()=>{
      const staged=choice ? buildImport(data,choice) : null;
      if (staged && !stageImport(player.id,staged)) throw new PortalError('unavailable');
      savePlayerBinding(player);
      location.assign(playerAppUrl());
    })}>{ui('openPlayer')}</button>}/>
    <Feedback notice={action.notice}/>
    {done ? <Panel title={ui('importTitle')}><p className="bt-caption" data-import-done>{ui('importDone',{name:done})}</p></Panel>
      : local.length>0 && <Panel title={ui('importTitle')}>
        <fieldset className="bt-import" data-import>
          <legend className="bt-caption">{ui('importHelp')}</legend>
          {local.map(profile=>{
            const sum=importSummary(buildImport(data,profile.id)!);
            return <label key={profile.id} className="bt-choice"><input type="radio" name="import" value={profile.id} checked={choice===profile.id} onChange={()=>setChoice(profile.id)}/>
              <span><strong>{profile.name || ui('unnamed')}</strong><small>{ui('importSummary',{lessons:sum.lessons,games:sum.games,answers:sum.answers})}</small></span></label>;
          })}
          <label className="bt-choice"><input type="radio" name="import" value="" checked={choice===''} onChange={()=>setChoice('')}/><span><strong>{ui('importNone')}</strong></span></label>
        </fieldset>
      </Panel>}
    <Panel title={ui('issueDevice')}><p className="bt-caption">{ui('deviceHelp')}</p><InviteForm kind="device" player={player.id} actor="player"/></Panel>
    <AccessList player={player.id} actor="player" showDevices hideDevice={player.device}/>
  </Workspace>;
}

function PlayerPortal() {
  const [revision,refresh]=useState(0);
  const {session,error}=useSession('player');
  const resource=useResource('context',contextSchema,{},revision,'player',!!session,session?.user.id);
  if (error) return <LoginFrame mode="oyuncu"><Feedback error={error}/></LoginFrame>;
  if (session===undefined) return <p className="bt-empty" role="status">{ui('loading')}</p>;
  if (session && resource.data?.player) return <PlayerHome key={session.user.id} player={resource.data.player}/>;
  return <PlayerConnect signedIn={!!session} refresh={()=>refresh(value=>value+1)}/>;
}

function ParentReport({ children, selected }: { children: PortalContext['children']; selected: string }) {
  const privacy = usePrivacyBackend();
  const player=children.find(item=>item.id===selected)??children[0]!;
  const report=useResource('player_report',reportSchema,{p_player:player.id});
  return <>
    <Header title={player.name} caption={ui('parentIntro')} action={children.length>1 ? <label className="bt-filter">{ui('parentPicker')}
      <select value={player.id} onChange={event=>go('platform','veli',event.target.value)}>{children.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
    </label>:null}/>
    {privacy && <div className="privacy-players">{children.map(child=><PlayerPrivacy key={child.id} player={child.id}
      name={children.length>1?child.name:undefined} mode="parent"/>)}</div>}
    <PlayerSkills key={player.id} player={player.id} name={player.name}/>
    {privacy && <UsageReport key={player.id+'-usage'} player={player.id}/>}
    <Request resource={report}>{data=><ReportBody report={data}/>}</Request>
  </>;
}

function links(base: string[], route: string | undefined, admin: boolean): SideLink[] {
  return [
    {to:base,label:ui('overview'),icon:'home',current:route===undefined},
    {to:[...base,'oyuncular'],label:ui('players'),icon:'ball',current:route==='oyuncular'},
    ...(admin?[{to:[...base,'okullar'],label:ui('schools'),icon:'learn' as const,current:route==='okullar'}]:[]),
    ...(admin?[{to:[...base,'inceleme'],label:reviewTitle(),icon:'book' as const,current:route==='inceleme'}]:[]),
    {to:[...base,'davetler'],label:ui('invites'),icon:'share',current:route==='davetler'},
    {to:[...base,'kullanim'],label:ui('analytics'),icon:'legend',current:route==='kullanim'},
  ];
}

function Operator({ base, school, navigation, menu, context, title }: { base: string[]; school?: string; navigation: string[]; menu?: ReactNode; context: PortalContext; title: string }) {
  const [page,sub]=navigation;
  return <Workspace role={title} links={links(base,page,!school)} menu={menu}
    footer={<><RoleLinks mode={school?'okul':'admin'} context={context}/><Exit/></>}>
    {page==='oyuncular' ? <OperatorPlayers base={base} sub={sub} school={school}/>
      : page==='okullar' && !school ? <SchoolDirectory base={base} sub={sub}/>
      : page==='davetler' ? <><Header title={ui('invites')}/><InvitationList school={school} revision={0}/></>
      : page==='inceleme' && !school ? <Suspense fallback={<p role="status">{ui('loading')}</p>}><AcademyReview base={[...base,'inceleme']} id={sub}/></Suspense>
      : <PortalOverview base={base} school={school} detailed={page==='kullanim'}/>}
  </Workspace>;
}

function AdultContext({ mode, parts }: { mode: Exclude<Mode,'oyuncu'>; parts: string[] }) {
  const [revision,refresh]=useState(0);
  const context=useResource('context',contextSchema,{},revision);
  const changed=()=>refresh(value=>value+1);
  return <Request resource={context}>{data=>{
    if (mode==='admin') {
      if (!data.admin) return <LoginFrame mode={mode}><Feedback error={ui('accessNeeded')}/><Exit/></LoginFrame>;
      return <Operator base={['platform','admin']} navigation={parts} context={data} title={ui('admin')}/>;
    }
    if (mode==='inceleme') return <Workspace role={reviewTitle()} links={[]} footer={<><RoleLinks mode="inceleme" context={data}/><Exit/></>}>
      <Suspense fallback={<p role="status">{ui('loading')}</p>}><AcademyReview base={['platform','inceleme']} id={parts[0]}/></Suspense>
    </Workspace>;
    if (mode==='veli') return <Workspace role={ui('parentRead')} links={[]} footer={<><RoleLinks mode="veli" context={data}/><Exit/></>}>
      {data.children.length ? <ParentReport children={data.children} selected={parts[0]??''}/>
        : <Header title={ui('parent')} caption={ui('noChildren')}/>}
      <Panel title={ui('redeemParent')}><AcceptAdultInvite kind="parent" accepted={changed}/></Panel>
    </Workspace>;
    const school=parts[0] ? data.schools.find(item=>item.id===parts[0]) : data.schools[0];
    if (!school) return <LoginFrame mode={mode}>
      {parts[0] && <Feedback error={ui('accessNeeded')}/>}
      <h2>{ui('redeemSchool')}</h2><AcceptAdultInvite kind="school_admin" accepted={()=>{go('platform','okul');changed();}}/><Exit/>
    </LoginFrame>;
    return <Operator key={school.id} base={['platform','okul',school.id]} school={school.id} navigation={parts.slice(1)} context={data}
      title={school.name} menu={data.schools.length>1 && <label className="bt-school-picker">{ui('chooseSchool')}
        <select value={school.id} onChange={event=>go('platform','okul',event.target.value)}>{data.schools.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
      </label>}/>;
  }}</Request>;
}

function AdultPortal({ mode, parts }: { mode: Exclude<Mode,'oyuncu'>; parts: string[] }) {
  const {session,error}=useSession('adult');
  if (error) return <LoginFrame mode={mode}><Feedback error={error}/></LoginFrame>;
  if (session===undefined) return <p className="bt-empty" role="status">{ui('loading')}</p>;
  if (session===null) return <AdultLogin key={mode} mode={mode}/>;
  return <AdultReceiptGate key={session.user.id} mode={mode} parts={parts} user={session.user.id}/>;
}

function AdultReceiptGate({ mode, parts, user }: { mode: Exclude<Mode,'oyuncu'>; parts: string[]; user: string }) {
  const privacy = usePrivacyBackend();
  const [read, setRead] = useState(false);
  const receipt = useResource('privacy_account',noticeRead,{},0,'adult',privacy&&!read,user);
  if (!privacy || read || receipt.data === true) return <AdultContext mode={mode} parts={parts}/>;
  return <LoginFrame mode={mode}><Request resource={receipt}>{()=><NoticeReceipt done={()=>setRead(true)}/>}</Request><Exit/></LoginFrame>;
}

export function PlatformPortal({ route }: { route: string[] }) {
  const mode=modes.find(item=>item===route[0])??'admin';
  const configured=portalConfigured();
  const privacy=useResource('privacy_available',privacyAvailable,{},0,'adult',configured&&route[0]!=='gizlilik');
  if (route[0]==='gizlilik') return <PrivacyPage platform/>;
  const portal=(supported: boolean)=><PrivacyBackend.Provider value={supported}>
    {mode==='oyuncu' ? <PlayerPortal/> : <AdultPortal mode={mode} parts={route.slice(1)}/>}
  </PrivacyBackend.Provider>;
  return <div className="bt-portal">
    {!configured ? <LoginFrame mode={mode}><Feedback error={ui('noPlatform')}/></LoginFrame>
      : privacy.missingRpc ? portal(false) : <Request resource={privacy}>{portal}</Request>}
  </div>;
}
