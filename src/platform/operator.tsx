import { PlayerSkills } from './skills';
import { useState } from 'react';
import { z } from 'zod';
import { go, href } from '../lib/router';
import { overviewSchema, pageSchema, platform, playerSchema, reportSchema, schoolSchema, type PlayerRow } from './api';
import { AccessList, InvitationList, InviteForm } from './invitations';
import { OverviewPanel, ReportBody } from './reports';
import { Empty, Feedback, Header, Mark, number, Pager, Panel, Request, ui, useAction, useResource } from './ui';
import { ErasureQueue, PlayerPrivacy } from './PrivacyPanels';
import { UsageReport } from './UsageReport';
import { usePrivacyBackend } from './privacyApi';

const playerPage=pageSchema(playerSchema);
const schoolPage=pageSchema(schoolSchema);
const uuid=z.string().uuid();
const limit=20;
const statuses=['all','individual','active','pending','disabled'];

export function PortalOverview({ base, school, detailed=false }: { base: string[]; school?: string; detailed?: boolean }) {
  const privacy=usePrivacyBackend();
  const resource=useResource('overview',overviewSchema,{p_school:school});
  return <>
    <Header title={ui(detailed?'analytics':'overview')} caption={ui(detailed?'usageHelp':school?'schoolHelp':'dashboardHelp')}
      action={!school && !detailed ? <a className="bt-button bt-primary" href={href(...base,'oyuncular','yeni')}>{ui('createPlayer')}</a>:null}/>
    <Request resource={resource}>{data=><OverviewPanel data={data} detailed={detailed}/>}</Request>
    {detailed && privacy && <><UsageReport school={school}/>{!school && <ErasureQueue/>}</>}
    {!detailed && <Roster base={base} school={school} compact/>}
  </>;
}

function Roster({ base, school, compact=false }: { base: string[]; school?: string; compact?: boolean }) {
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('all');
  const [sort,setSort]=useState(compact?'new':'name');
  const [page,setPage]=useState(0);
  const size=compact?6:limit;
  const roster=useResource('roster',playerPage,{p_school:school,p_search:query,p_status:status,p_sort:sort,p_limit:size,p_offset:page*size});
  return <Panel title={compact ? ui('players') : undefined} aside={compact && <a className="bt-button bt-secondary" href={href(...base,'oyuncular')}>{ui('open')}</a>}>
    {!compact && <div className="bt-controls">
      <label className="bt-search">{ui('search')}<input type="search" placeholder={ui('playerSearch')} value={query} onChange={event=>{setQuery(event.target.value);setPage(0);}} /></label>
      <label>{ui('status')}<select value={status} onChange={event=>{setStatus(event.target.value);setPage(0);}}>
        {statuses.filter(item=>!school||item!=='individual').map(item=><option key={item} value={item}>{ui('playerStatus.'+item)}</option>)}
      </select></label>
      <label>{ui('sort')}<select value={sort} onChange={event=>{setSort(event.target.value);setPage(0);}}>
        <option value="name">{ui('nameOrder')}</option><option value="new">{ui('newest')}</option>
      </select></label>
    </div>}
    <Request resource={roster}>{data=><>
      {!data.rows.length?<Empty/>:<div className="bt-scroll"><table className="bt-table"><thead><tr>
        <th>{ui('player')}</th><th>{ui('schools')}</th><th>{ui('status')}</th>
      </tr></thead><tbody>{data.rows.map(row=><tr key={row.id}>
        <th scope="row"><a href={href(...base,'oyuncular',row.id)}>{row.name}</a></th>
        <td>{row.schoolName ?? ui('individual')}</td><td><Mark status={row.status} type="playerStatus"/></td>
      </tr>)}</tbody></table></div>}
      {!compact && <Pager total={data.total} page={page} size={size} onPage={setPage}/>}
    </>}</Request>
  </Panel>;
}

function CreateRecord({ base, kind }: { base: string[]; kind: 'player' | 'school' }) {
  const [name,setName]=useState('');
  const action=useAction();
  const isPlayer=kind==='player';
  const title=ui(isPlayer?'createPlayer':'createSchool');
  return <><Header title={title}/><section className="bt-panel bt-create">
    <form className="bt-form" onSubmit={event=>action.submit(event,async()=>{
      const id=await platform(kind+'_create',uuid,{p_name:name});
      go(...base,isPlayer?'oyuncular':'okullar',id);
    })}>
      <label>{ui(isPlayer?'playerName':'schoolName')}<input required value={name} maxLength={isPlayer?24:80} onChange={event=>setName(event.target.value)}/></label>
      {isPlayer && <p className="bt-caption">{ui('individual')}</p>}
      <div className="bt-actions">
        <button className="bt-button bt-primary" disabled={action.busy || !name.trim()}>{title}</button>
        <a className="bt-button bt-secondary" href={href(...base,isPlayer?'oyuncular':'okullar')}>{ui('cancel')}</a>
      </div>
      <Feedback notice={action.notice}/>
    </form>
  </section></>;
}

function PlayerSettings({ player, changed }: { player: PlayerRow; changed: () => void }) {
  const [name,setName]=useState(player.name);
  const [school,setSchool]=useState(player.school??'');
  const [enabled,setEnabled]=useState(player.status!=='disabled');
  const [query,setQuery]=useState('');
  const schools=useResource('school_list',schoolPage,{p_search:query,p_limit:100});
  const action=useAction();
  const listed=schools.data?.rows??[];
  return <details className="bt-panel bt-settings"><summary>{ui('managePlayer')}</summary>
    <form className="bt-form bt-controls" onSubmit={event=>action.submit(event,async()=>{
      await platform('player_update',z.boolean(),{p_player:player.id,p_name:name,p_school:school||null,p_enabled:enabled}); changed();
    },ui('saveOk'))}>
      <label>{ui('playerName')}<input required maxLength={24} value={name} onChange={event=>setName(event.target.value)}/></label>
      <label>{ui('schoolSearch')}<input type="search" value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <label>{ui('chooseSchool')}<select value={school} onChange={event=>setSchool(event.target.value)}>
        <option value="">{ui('individual')}</option>
        {school && !listed.some(item=>item.id===school) && <option value={school}>{player.schoolName ?? school}</option>}
        {listed.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label className="bt-check"><input type="checkbox" checked={enabled} onChange={event=>setEnabled(event.target.checked)}/>{ui('enabled')}</label>
      <button className="bt-button bt-primary" disabled={action.busy || !name.trim()}>{ui('save')}</button>
    </form>
    <Feedback notice={action.notice} error={schools.error}/>
  </details>;
}

export function ManagedPlayer({ id, base, admin }: { id: string; base: string[]; admin: boolean }) {
  const privacy=usePrivacyBackend();
  const [revision,refresh]=useState(0);
  const changed=()=>refresh(value=>value+1);
  const resource=useResource('player_report',reportSchema,{p_player:id},revision);
  return <Request resource={resource}>{report=>{
    const p=report.player;
    return <>
      <Header title={p.name} caption={p.schoolName??ui('individual')} action={<div className="bt-actions">
        <Mark status={p.status} type="playerStatus"/><a href={href(...base,'oyuncular')} className="bt-button bt-secondary">{ui('players')}</a>
      </div>}/>
      {p.status!=='disabled' && <div className="bt-split bt-even">
        <Panel title={ui('playerAccess')}>
          {p.status==='pending' ? <InviteForm key={p.id} kind="player" player={p.id} school={p.school??undefined} onChange={changed}/>
            : admin ? <InviteForm key={p.id} kind="device" player={p.id} onChange={changed}/> : <p className="bt-caption">{ui('playerStatus.active')}</p>}
        </Panel>
        <Panel title={ui('parent')}><InviteForm kind="parent" player={p.id} onChange={changed}/></Panel>
      </div>}
      {admin && <PlayerSettings key={p.id+':'+p.school+':'+p.status+':'+p.name} player={p} changed={changed}/>}
      {privacy && <PlayerPrivacy player={p.id} mode={admin?'admin':'school'}/>}
      <PlayerSkills player={p.id} name={p.name}/>
      {privacy && <UsageReport player={p.id}/>}
      <ReportBody report={report}/>
      <AccessList player={p.id} showDevices={admin} revision={revision}/>
      <InvitationList player={p.id} revision={revision}/>
    </>;
  }}</Request>;
}

export function SchoolDirectory({ base, sub }: { base: string[]; sub?: string }) {
  const [query,setQuery]=useState('');
  const [page,setPage]=useState(0);
  const schools=useResource('school_list',schoolPage,{p_search:query,p_limit:limit,p_offset:page*limit});
  if (sub==='yeni') return <CreateRecord base={base} kind="school"/>;
  if (sub) return <SchoolDetail id={sub} base={base}/>;
  return <>
    <Header title={ui('schools')} action={<a className="bt-button bt-primary" href={href(...base,'okullar','yeni')}>{ui('createSchool')}</a>}/>
    <Panel title={ui('knownSchools')}>
      <div className="bt-controls"><label className="bt-search">{ui('search')}<input type="search" value={query} placeholder={ui('schoolSearch')}
        onChange={event=>{setQuery(event.target.value);setPage(0);}} /></label></div>
      <Request resource={schools}>{data=><>
        {!data.rows.length ? <Empty/> : <div className="bt-scroll"><table className="bt-table"><thead><tr>
          <th>{ui('schoolName')}</th><th>{ui('registered')}</th>
        </tr></thead><tbody>{data.rows.map(s=><tr key={s.id}><th scope="row"><a href={href(...base,'okullar',s.id)}>{s.name}</a></th><td>{number(s.registered)}</td></tr>)}</tbody></table></div>}
        <Pager total={data.total} page={page} size={limit} onPage={setPage}/>
      </>}</Request>
    </Panel>
  </>;
}

function SchoolDetail({ id, base }: { id: string; base: string[] }) {
  const [revision,setRevision]=useState(0);
  const changed=()=>setRevision(value=>value+1);
  const isId=uuid.safeParse(id).success;
  const data=useResource('overview',overviewSchema,{p_school:isId?id:undefined},revision);
  if (!isId) return <Feedback error={ui('errors.invalid')}/>;
  return <Request resource={data}>{result=><>
    <Header title={result.school?.name??ui('schoolTitle')} caption={ui('schoolHelp')}
      action={<a className="bt-button bt-secondary" href={href(...base,'okullar')}>{ui('schools')}</a>}/>
    <OverviewPanel data={result} detailed/>
    <div className="bt-split bt-even">
      <Panel title={ui('staff')}><InviteForm kind="school_admin" school={id} onChange={changed}/></Panel>
      <Panel title={ui('players')}><InviteForm kind="player" school={id} onChange={changed}/></Panel>
    </div>
    <Roster base={base} school={id}/>
    <AccessList school={id} showDevices={false} revision={revision}/>
    <InvitationList school={id} revision={revision}/>
  </>}</Request>;
}

export function OperatorPlayers({ base, sub, school }: { base: string[]; sub?: string; school?: string }) {
  const [revision,setRevision]=useState(0);
  if (sub==='yeni' && !school) return <CreateRecord base={base} kind="player"/>;
  if (sub && uuid.safeParse(sub).success) return <ManagedPlayer key={sub} id={sub} base={base} admin={!school}/>;
  return <>
    <Header title={ui('players')} action={!school && <a className="bt-button bt-primary" href={href(...base,'oyuncular','yeni')}>{ui('createPlayer')}</a>}/>
    {school && <Panel title={ui('inviteKind.player')}><InviteForm kind="player" school={school} onChange={()=>setRevision(value=>value+1)}/></Panel>}
    <Roster base={base} school={school}/>
    {school && <InvitationList school={school} revision={revision}/>}
  </>;
}
