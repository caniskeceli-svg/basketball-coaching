import { useState } from 'react';
import { lt, t, tDyn } from '../i18n';
import { FILMS, filmId } from '../films/data';
import { findEntry } from '../gamecenter/catalog';
import { findBuiltin } from '../plays';
import { usageReport } from './privacyApi';
import { duration, Metric, number, Panel, Request, useResource } from './ui';

type Reading = { ref: string; opens: number; seconds: number };
const linkedGameTitles: Readonly<Record<string,string>> = {
  'canli-savun':'games.defend.title',like:'privacy.screens.like','funder-hikaye':'privacy.screens.funderstruck',
};

function featureTitle(ref: string) {
  const [kind,id,action] = ref.split(':');
  if (!id) return ref;
  if (kind==='game') {
    const game=findEntry(id);
    const key=linkedGameTitles[id] ?? (game?.legacy ? 'games.'+game.legacy.key+'.title' : 'gc.games.'+id+'.title');
    return tDyn(key)+' · '+t(action==='start'?'privacy.started':'privacy.finished');
  }
  if (kind==='tactic') {
    const tactic=findBuiltin(id);
    return tactic ? lt(tactic.title) : id;
  }
  if (kind==='highlight') return tDyn('highlights.tab.'+action);
  return FILMS.find(film=>filmId(film)===id)?.title ?? id;
}

function Rows({ rows, screen = false }: { rows: Reading[]; screen?: boolean }) {
  if (!rows.length) return null;
  return <ul className="bt-rows">{rows.map(item=><li key={item.ref}>
    <span>{screen?tDyn('privacy.screens.'+item.ref):featureTitle(item.ref)}</span>
    <strong>{number(item.opens)}{screen && <> · {duration(item.seconds)}</>}</strong>
  </li>)}</ul>;
}

export function UsageReport({ school, player }: { school?: string; player?: string }) {
  const [days,setDays] = useState(7);
  const resource = useResource('usage_report',usageReport,{p_days:days,p_school:school,p_player:player});
  return <Panel title={t('privacy.usageTitle')} aside={
    <label className="bt-filter">{t('privacy.usagePeriod')}
      <select value={days} onChange={event=>setDays(event.target.value==='30'?30:7)}>
        <option value={7}>{t('privacy.days',{n:7})}</option>
        <option value={30}>{t('privacy.days',{n:30})}</option>
      </select>
    </label>}>
    <Request resource={resource}>{data=><>
      {!player && <div className="privacy-metrics">
        <Metric label={t('privacy.activePlayers')} value={data.players}/>
        <Metric label={t('privacy.activeDevices')} value={data.devices}/>
      </div>}
      {!data.screens.length && !data.features.length && !data.anonymous?.length && <p className="bt-caption">{t('privacy.noUsage')}</p>}
      {player && data.daily.length>0 && <section><h3>{t('privacy.daily')}</h3>
        <ul className="bt-rows">{data.daily.map(day=><li key={day.day}>
          <time dateTime={day.day}>{day.day}</time><strong>{duration(day.seconds)}</strong>
        </li>)}</ul>
      </section>}
      {data.screens.length>0 && <section><h3>{t('privacy.screenTotals')}</h3><Rows rows={data.screens} screen/></section>}
      {[['game','games'],['tactic','tactics'],['highlight','videos'],['film','films']].map(([prefix,label])=>{
        const rows=data.features.filter(item=>item.ref.startsWith(prefix+':'));
        return rows.length>0 && <section key={prefix}><h3>{tDyn('privacy.features.'+label)}</h3><Rows rows={rows}/></section>;
      })}
      {!!data.anonymous?.length && <section><h3>{t('privacy.anonymousTotals')}</h3>
        <Rows rows={data.anonymous.filter(item=>item.kind==='screen')} screen/>
        <Rows rows={data.anonymous.filter(item=>item.kind==='feature')}/>
      </section>}
    </>}</Request>
  </Panel>;
}
