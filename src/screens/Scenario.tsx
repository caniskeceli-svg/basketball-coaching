import { useEffect, useMemo, useState } from 'react';
import { Celebration } from '../components/Celebration';
import { CourtView } from '../court/CourtView';
import { placeManToMan } from '../engine/manToMan';
import { BASE_FORMATION } from '../engine/spots';
import type { DefenderRole } from '../engine/types';
import { ANIM } from '../anim/timeline';
import { useSmoothed } from '../lib/useSmoothed';
import { DEFENSE_IDS, OFFENSE_IDS, isOffense, type DefenseId, type OffenseId, type PlayerId, type PlayerPositions } from '../plays/schema';
import { highlightFor, useAppState } from '../state/AppState';
import { useEffectivePosition } from '../state/position';
import { PositionSwitcher } from '../components/PositionSwitcher';
import type { Point } from '../lib/geom';
import { t, tDyn } from '../i18n';
import { GUIDED, taskDone, type GuidedScenario } from '../engine/scenarioTasks';
import { href } from '../lib/router';
import { defenseIdOf } from '../plays/schema';
import { LiveList, LiveRun } from './Live';

export const roleShort = (r: DefenderRole) => tDyn(`engine.short.${r}`);
export const roleLong = (r: DefenderRole) => tDyn(`engine.long.${r}`);

/** Hücumun durumundan savunmanın yerleşimi; savunmacılar yumuşakça kayar. */
function useDefenseScene(offense: Record<OffenseId, Point>, ball: OffenseId) {
  const placement = useMemo(() => placeManToMan({ offense, ball }), [offense, ball]);
  const targets: PlayerPositions = { ...offense };
  for (const id of DEFENSE_IDS) targets[id] = placement[id].pos;
  const ballHolder = offense[ball];
  const smoothed = useSmoothed<PlayerId | 'ball'>({ ...targets, ball: { x: ballHolder.x + ANIM.ballOffset.x, y: ballHolder.y + ANIM.ballOffset.y } });
  // Sürüklenen hücumcu parmağın altında kalsın, gecikmesin.
  const shown: PlayerPositions = {};
  for (const id of [...OFFENSE_IDS, ...DEFENSE_IDS]) shown[id] = isOffense(id) ? offense[id] : smoothed[id];
  return { placement, shown, ballPos: smoothed.ball };
}

/** #/senaryo: görev listesi · #/senaryo/<görev> · #/senaryo/serbest */
export function Scenario({ sub, sub2 }: { sub?: string; sub2?: string }) {
  if (sub === 'serbest') return <FreeScenario />;
  if ((sub === 'canli' || sub === 'savun') && sub2) return <LiveRun key={sub + sub2} flowId={sub2} mode={sub === 'canli' ? 'izle' : 'savun'} />;
  const g = GUIDED.find((x) => x.id === sub);
  if (g) return <GuidedRun key={g.id} sc={g} />;
  return (
    <div className="page">
      <h1>{t('scenario.title')}</h1>
      <p className="lead">{t('scenario.listLead')}</p>
      <div className="play-list">
        {GUIDED.map((g, i) => (
          <a key={g.id} className="play-card" href={href('senaryo', g.id)}>
            <div className="play-card-main">
              <b>{i + 1}. {tDyn(`scenario.guided.${g.key}.title`)}</b>
              <span>{tDyn(`scenario.guided.${g.key}.intro`)}</span>
            </div>
          </a>
        ))}
      </div>
      <LiveList />
      <h2 className="cat-title">{t('scenario.freeTitle')}</h2>
      <div className="play-list">
        <a className="play-card free-card" href={href('senaryo', 'serbest')}>
          <div className="play-card-main">
            <b>{t('scenario.freeTitle')}</b>
            <span>{t('scenario.freeDesc')}</span>
          </div>
        </a>
      </div>
    </div>
  );
}

/** embedded: öğrenme yolunun içinde (başlıksız); onDone verilirse bitince "Devam" düğmesi çıkar. */
export function GuidedRun({ sc, embedded, onDone }: { sc: GuidedScenario; embedded?: boolean; onDone?: () => void }) {
  const [offense, setOffense] = useState<Record<OffenseId, Point>>({ ...sc.formation });
  const [ball, setBall] = useState<OffenseId>(sc.ball);
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const { placement, shown, ballPos } = useDefenseScene(offense, ball);
  const me = defenseIdOf(sc.you);
  const task = sc.tasks[idx];
  const finished = idx >= sc.tasks.length;

  useEffect(() => {
    if (task && !solved && taskDone(task, { offense, ball })) setSolved(true);
  }, [offense, ball, task, solved]);

  const move = (id: PlayerId, p: Point) => isOffense(id) && setOffense((o) => ({ ...o, [id]: p }));
  const labels: Partial<Record<PlayerId, string>> = { [me]: roleShort(placement[me].role) };
  const instruction = !task
    ? ''
    : task.kind === 'ball'
      ? t('scenario.task.ball', { n: task.to.slice(1) })
      : t('scenario.task.move', { n: task.who.slice(1), where: tDyn(`scenario.where.${task.where}`) });

  return (
    <div className={embedded ? undefined : 'page page-player'}>
      {!embedded && (
      <div className="title-row">
        <a className="icon-btn" href={href('senaryo')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{tDyn(`scenario.guided.${sc.key}.title`)}</h1>
      </div>
      )}
      <div className="player">
        <div className="step-text">
          {!finished && <span className="step-num">{t('scenario.taskN', { n: idx + 1, total: sc.tasks.length })}</span>}
          <p>{idx === 0 && !solved ? tDyn(`scenario.guided.${sc.key}.intro`) + ' ' : ''}{!finished && !solved ? <b>{instruction}</b> : null}</p>
        </div>
        <div className="court-wrap">
          <CourtView
            court="half"
            players={shown}
            ball={ballPos}
            highlightId={me}
            labels={labels}
            interactiveIds={OFFENSE_IDS}
            onPlayerTap={(id) => isOffense(id) && setBall(id)}
            onDragMove={move}
            onDragEnd={move}
            underlay={
              task && task.kind === 'move' && !solved ? (
                <g pointerEvents="none">
                  <circle cx={task.target.x} cy={task.target.y} r={1.1} fill="#16a34a" opacity={0.18} />
                  <circle cx={task.target.x} cy={task.target.y} r={1.1} fill="none" stroke="#16a34a" strokeWidth={0.1} strokeDasharray="0.3 0.2" />
                </g>
              ) : null
            }
            ariaLabel={t('scenario.courtAria')}
          />
        </div>
          {solved && task && (
          <div className="feedback ok" role="status">
            <b>{t('quiz.correct')}</b>
            <p><b>{t('scenario.youNumber', { n: sc.you })}</b> {roleLong(placement[me].role)}</p>
            <button className="btn btn-primary btn-big" onClick={() => { setIdx(idx + 1); setSolved(false); }}>
              {idx + 1 < sc.tasks.length ? t('scenario.next') : t('scenario.finish')}
            </button>
          </div>
        )}
        {finished && (
          <div className="feedback ok" role="status">
            <Celebration kind="swish" label={t('learn.plusLesson')} />
            <b>{t('scenario.allDone')}</b>
            <p>{t('scenario.allDoneText')}</p>
            <div className="btn-row">
              {onDone ? (
                <button className="btn btn-primary" onClick={onDone}>{t('scenario.next')}</button>
              ) : (
                <a className="btn btn-primary" href={href('senaryo')}>{t('scenario.backToList')}</a>
              )}
              <button className="btn" onClick={() => { setOffense({ ...sc.formation }); setBall(sc.ball); setIdx(0); setSolved(false); }}>{t('scenario.again')}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FreeScenario() {
  const { profile } = useAppState();
  const [offense, setOffense] = useState<Record<OffenseId, Point>>({ ...BASE_FORMATION });
  const [ball, setBall] = useState<OffenseId>('O1');
  const [showLabels, setShowLabels] = useState(true);
  const { placement, shown, ballPos } = useDefenseScene(offense, ball);

  const [myPos, setMyPos] = useEffectivePosition(profile?.position ?? null, 'senaryo');
  const hl = highlightFor({ position: myPos }, 'defense');
  const labels: Partial<Record<PlayerId, string>> = {};
  if (showLabels) for (const id of DEFENSE_IDS) labels[id] = roleShort(placement[id].role);

  const move = (id: PlayerId, p: Point) => {
    if (!isOffense(id)) return;
    setOffense((o) => ({ ...o, [id]: p }));
  };

  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={href('senaryo')} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('scenario.freeTitle')}</h1>
      </div>
      <p className="hint">{t('scenario.help')}</p>
      <div className="player">
        <div className="court-wrap">
          <CourtView
            court="half"
            players={shown}
            ball={ballPos}
            highlightId={hl}
            labels={labels}
            interactiveIds={OFFENSE_IDS}
            onPlayerTap={(id) => isOffense(id) && setBall(id)}
            onDragMove={move}
            onDragEnd={move}
            ariaLabel={t('scenario.courtAria')}
          />
        </div>
        <PositionSwitcher value={myPos} onChange={setMyPos} />
        <div className="controls">
          <button className="btn" onClick={() => { setOffense({ ...BASE_FORMATION }); setBall('O1'); }}>
            {t('scenario.reset')}
          </button>
          <button className="btn" onClick={() => setShowLabels(!showLabels)} aria-pressed={showLabels}>
            {showLabels ? t('scenario.hideLabels') : t('scenario.showLabels')}
          </button>
        </div>
        <ul className="reason-list">
          {DEFENSE_IDS.map((id: DefenseId) => (
            <li key={id} className={id === hl ? 'mine' : ''}>
              <span className="reason-num">{id.slice(1)}</span>
              <span>
                {id === hl && <b>{t('scenario.you')} </b>}
                {roleLong(placement[id].role)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
