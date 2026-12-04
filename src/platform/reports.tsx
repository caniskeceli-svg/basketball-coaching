import { z } from 'zod';
import { ACADEMIES } from '../academy/academies';
import { findLesson } from '../academy';
import { academyProgress, levelOf, parseQ, xpOf } from '../academy/progress';
import { getLang, lt, t, tDyn } from '../i18n';
import { findBuiltin } from '../plays';
import { GAMES } from '../games/registry';
import { findEntry } from '../gamecenter/catalog';
import type { Overview, PlayerReport } from './api';
import { duration, Empty, Metric, number, Panel, Request, ui, dateTime, useResource } from './ui';

const lessonName = (ref: string) => lt(findLesson(ref)?.title) || ref;
const tacticName = (ref: string) => lt(findBuiltin(ref)?.title) || ref;
const gameName = (ref: string) => {
  const game = GAMES.find(item => item.id === ref);
  if (game) return tDyn('games.' + game.key + '.title');
  // Game Center oyunları; oyun puanı sportif ölçüm değildir.
  return findEntry(ref)?.kind === 'sdk' ? tDyn('gc.games.' + ref + '.title') : ref.replaceAll('-', ' ');
};
const answerName = (ref: string) => {
  const parsed = parseQ(ref);
  return parsed ? lessonName(parsed.lesson) + ' · ' + (parsed.block + 1) : ref;
};
const pct = (correct: number | null, total: number) => correct === null || !total ? null : Math.round(correct*100/total) + '%';

const activitySchema = z.object({
  plans: z.number().int().nonnegative(), films: z.number().int().nonnegative(), scenarios: z.number().int().nonnegative(),
});

function AcademyActivity({ player, school }: { player?: string; school?: string }) {
  const activity = useResource('academy_activity', activitySchema, { p_player: player, p_school: school });
  return <Panel title={t('learning.activity')}>
    <Request resource={activity}>{(data) => <div className="bt-statrow">
      <Metric label={t('learning.plans')} value={data.plans} />
      <Metric label={t('learning.films')} value={data.films} />
      <Metric label={t('learning.scenarios')} value={data.scenarios} />
    </div>}</Request>
  </Panel>;
}

export function OverviewPanel({ data, detailed = false }: { data: Overview; detailed?: boolean }) {
  const totalInvites = Object.values(data.invites).reduce((sum,count) => sum + count,0);
  return <>
    <div className="bt-metrics">
      <Metric accent label={ui('players')} value={data.players} icon="ball" />
      <Metric label={data.school ? ui('registered') : ui('individualPlayers')} value={data.school ? data.registered : data.individual} icon="check" />
      <Metric label={data.school ? ui('activeWeek') : ui('schools')} value={data.school ? data.activeWeek : data.schools} icon="learn" />
      <Metric label={ui('parents')} value={data.parents} icon="home" />
    </div>
    <div className="bt-split">
      <Panel title={ui('activity')} aside={<span className="bt-caption">{ui('period30')}</span>}>
        <div className="bt-statrow">
          <Metric label={ui('activeToday')} value={data.activeDay} />
          <Metric label={ui('activeWeek')} value={data.activeWeek} />
          <Metric label={ui('activeMonth')} value={data.activeMonth} />
        </div>
        <div className="bt-statrow">
          <Metric label={ui('activeTime')} value={data.activeSeconds === null ? null : duration(data.activeSeconds)} />
          <Metric label={ui('completed')} value={data.lessons} />
          <Metric label={ui('gamesPlayed')} value={data.games} />
        </div>
      </Panel>
      <Panel title={ui('invites')}>
        <div className="bt-invite-totals">
          <Metric label={ui('created')} value={totalInvites} />
          <Metric label={ui('useCount')} value={data.invites.used ?? 0} />
          <Metric label={ui('expired')} value={data.invites.expired ?? 0} />
          <Metric label={ui('cancelled')} value={data.invites.revoked ?? 0} />
        </div>
      </Panel>
    </div>
    <div className="bt-secondary-metrics">
      {!data.school && <Metric label={ui('schoolPlayers')} value={data.schoolPlayers} icon="learn" />}
      {!data.school && <Metric label={ui('registered')} value={data.registered} icon="check" />}
      <Metric label={ui('accuracy')} value={pct(data.learning.correct,data.learning.attempts)} icon="quiz" />
    </div>
    {detailed && <>
      <AcademyActivity school={data.school?.id} />
      <p className="bt-caption">{ui('usageHelp')}</p>
      <Panel title={ui('lessonUsage')}>
        {!data.lessonUsage.length ? <Empty/> : <div className="bt-scroll"><table className="bt-table">
          <thead><tr><th>{ui('completed')}</th><th>{ui('opened')}</th><th>{ui('completions')}</th><th>{ui('unfinished')}</th></tr></thead>
          <tbody>{data.lessonUsage.map(entry => <tr key={entry.ref}><th scope="row">{lessonName(entry.ref)}</th><td>{entry.opens}</td><td>{entry.completions}</td><td>{entry.unfinished}</td></tr>)}</tbody>
        </table></div>}
      </Panel>
      <div className="bt-split bt-even">
        <Panel title={ui('popularGames')}><BarList entries={data.popularGames} label={gameName} /></Panel>
        <Panel title={ui('popularTactics')}><BarList entries={data.popularTactics} label={tacticName} /></Panel>
      </div>
      <Panel title={ui('commonErrors')}>
        {!data.errors.length ? <Empty/> : <div className="bt-scroll"><table className="bt-table">
          <thead><tr><th>{ui('recent')}</th><th>{ui('attempts')}</th><th>{ui('mistakes')}</th></tr></thead>
          <tbody>{data.errors.map(entry => <tr key={entry.ref}><th scope="row">{answerName(entry.ref)}</th><td>{entry.attempts}</td><td>{entry.mistakes}</td></tr>)}</tbody>
        </table></div>}
      </Panel>
    </>}
  </>;
}

function BarList({ entries, label }: { entries: { ref: string; count: number }[]; label: (id: string) => string }) {
  if (!entries.length) return <Empty/>;
  const max = Math.max(1,...entries.map(entry => entry.count));
  return <ul className="bt-bars">{entries.map(entry => <li key={entry.ref}>
    <span>{label(entry.ref)}</span><strong>{number(entry.count)}</strong>
    <meter aria-label={label(entry.ref)} min={0} max={max} value={entry.count}>{entry.count}</meter>
  </li>)}</ul>;
}

function DayChart({ data }: { data: PlayerReport }) {
  const measured = data.days.filter(day => day.seconds !== null);
  const byDay = new Map(data.days.map(day => [day.day,day]));
  const max = Math.max(60,...measured.map(day => day.seconds ?? 0));
  const today = Date.parse(data.today + 'T00:00:00Z');
  const format = new Intl.DateTimeFormat(getLang(),{weekday:'short',timeZone:'UTC'});
  const entries = Array.from({length:7},(_,i) => {
    const date = new Date(today-(6-i)*86400000);
    const point = byDay.get(date.toISOString().slice(0,10));
    return { label:format.format(date), key:date.toISOString(), seconds:point?.seconds ?? null, correctness:pct(point?.correct ?? null,point?.answers ?? 0) };
  });
  if (entries.every(entry => entry.seconds === null && entry.correctness === null)) return <Empty/>;
  return <ol className="bt-daychart">{entries.map(entry => <li key={entry.key}>
    <strong>{duration(entry.seconds)}</strong>
    <div className="bt-daytrack" aria-hidden="true"><span style={{height:Math.round(100*(entry.seconds ?? 0)/max)+'%'}} /></div>
    <b>{entry.label}</b>
    <span>{entry.correctness ?? '—'}</span>
  </li>)}</ol>;
}

export function ReportBody({ report }: { report: PlayerReport }) {
  const p = Object.fromEntries(report.lessons.flatMap(lesson=>[[lesson.ref,lesson.at],['ak:stars:'+lesson.ref, report.stars[lesson.ref] ?? 0]]));
  const level = levelOf(xpOf(p,[])+2*report.academyCorrect).level;
  const recentDay = Date.parse(report.today+'T00:00:00Z')-6*86400000;
  const dailySeconds = report.days.find(day=>day.day===report.today)?.seconds ?? null;
  const lastWeek = report.days.filter(day=>day.seconds!==null && Date.parse(day.day+'T00:00:00Z')>=recentDay);
  const weekSeconds = lastWeek.length ? lastWeek.reduce((sum,day)=>sum+(day.seconds??0),0) : null;
  const improvement = report.topics.filter(topic=>topic.recent>=2 && topic.previous>=2
    && (topic.recentCorrect ?? 0)/topic.recent > (topic.previousCorrect ?? 0)/topic.previous);
  const retry = report.topics.filter(topic=>topic.total>=2 && (topic.correct ?? 0)/topic.total<0.7)
    .sort((a,b)=>(a.correct ?? 0)/a.total - (b.correct ?? 0)/b.total);
  return <>
    <div className="bt-metrics">
      <Metric accent label={ui('academyLevel')} icon="star" value={report.lessons.length || report.academyCorrect ? ui('level',{n:level}) : null}/>
      <Metric label={ui('completed')} icon="book" value={report.lessons.length || null}/>
      <Metric label={ui('quiz')} icon="quiz" value={pct(report.quiz.correct,report.quiz.total)}/>
      <Metric label={ui('iq')} icon="learn" value={pct(report.iq.correct,report.iq.total)}/>
    </div>
    <AcademyActivity player={report.player.id} />
    <div className="bt-split bt-even">
      <Panel title={ui('progressPct')}>
        <ul className="bt-bars">{ACADEMIES.map(academy => {
          const metric=academyProgress(p,academy.id);
          const label=lt(academy.title);
          return <li key={academy.id}><span>{label}</span><strong>{metric.total ? metric.done+'/'+metric.total+' · '+metric.pct+'%' : ui('unknown')}</strong>
            {!!metric.total && <meter aria-label={label} min={0} max={100} value={metric.pct}>{metric.pct}%</meter>}</li>;
        })}</ul>
      </Panel>
      <Panel title={ui('activeTime')}>
        <div className="bt-statrow bt-two">
          <Metric label={ui('activeToday')} value={dailySeconds===null ? null : duration(dailySeconds)}/>
          <Metric label={ui('activeWeek')} value={weekSeconds===null ? null : duration(weekSeconds)}/>
        </div>
        <DayChart data={report}/>
      </Panel>
    </div>
    <div className="bt-split bt-even">
      <Panel title={ui('topics')}>
        {!report.topics.length && <Empty/>}
        {!!report.topics.length && <ul className="bt-bars">{report.topics.map(topic=><li key={topic.key}><span>{ui('skills.'+topic.key)}</span><strong>{pct(topic.correct,topic.total)} · {topic.total}</strong></li>)}</ul>}
        <div className="bt-insight"><h3>{ui('improvedTopics')}</h3>{improvement.length ? <ul>{improvement.map(topic=><li key={topic.key}>{ui('skills.'+topic.key)}</li>)}</ul> : <p>{ui('insufficient')}</p>}
        <h3>{ui('retryTopics')}</h3>{retry.length ? <ul>{retry.map(topic=><li key={topic.key}>{ui('skills.'+topic.key)}</li>)}</ul> : <p>{ui('insufficient')}</p>}</div>
      </Panel>
      <Panel title={ui('match')}>
        <div className="bt-invite-totals">
          <Metric label={ui('played')} value={report.matches.played || null}/>
          <Metric label={ui('won')} value={report.matches.played ? report.matches.wins : null}/>
          <Metric label={ui('matchPoints')} value={report.matches.scored}/>
          <Metric label={ui('conceded')} value={report.matches.conceded}/>
        </div>
      </Panel>
    </div>
    <div className="bt-split bt-even">
      <Panel title={ui('completed')}>{!report.lessons.length ? <Empty/> : <ul className="bt-rows">{report.lessons.map(lesson=><li key={lesson.ref}><span>{lessonName(lesson.ref)}</span><time>{dateTime(lesson.at)}</time></li>)}</ul>}</Panel>
      <Panel title={ui('gamesPlayed')}>{!report.games.length ? <Empty/> : <div className="bt-scroll"><table className="bt-table"><thead><tr><th>{ui('game')}</th><th>{ui('played')}</th><th>{ui('best')}</th></tr></thead><tbody>
        {report.games.map(game=><tr key={game.ref}><th scope="row">{gameName(game.ref)}</th><td>{number(game.played)}</td><td>{number(game.best)}</td></tr>)}</tbody></table></div>}</Panel>
    </div>
    <div className="bt-split bt-even">
      <Panel title={ui('tactics')}>{!report.tactics.length ? <Empty/> : <ul className="bt-rows">{report.tactics.map(tactic=><li key={tactic.ref}><span>{tacticName(tactic.ref)}</span><time>{dateTime(tactic.last)}</time></li>)}</ul>}</Panel>
      <Panel title={ui('recent')}>{!report.recent.length ? <Empty/> : <ol className="bt-rows">{report.recent.map((item,i)=><li key={item.at+':'+i}>
        <span><strong>{ui('events.'+item.kind)}</strong><small>{item.kind==='game' ? gameName(item.ref) : item.kind==='tactic' ? tacticName(item.ref) : item.kind==='answer' ? answerName(item.ref) : item.kind==='match' ? item.ref : lessonName(item.ref)}</small></span><time>{dateTime(item.at)}</time>
      </li>)}</ol>}</Panel>
    </div>
    <p className="bt-caption">{ui('progressHelp')}</p>
  </>;
}
