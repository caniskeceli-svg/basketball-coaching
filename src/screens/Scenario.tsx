import { useMemo, useState } from 'react';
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

export const roleShort = (r: DefenderRole) => tDyn(`engine.short.${r}`);
export const roleLong = (r: DefenderRole) => tDyn(`engine.long.${r}`);

export function Scenario() {
  const { profile } = useAppState();
  const [offense, setOffense] = useState<Record<OffenseId, Point>>({ ...BASE_FORMATION });
  const [ball, setBall] = useState<OffenseId>('O1');
  const [showLabels, setShowLabels] = useState(true);
  const placement = useMemo(() => placeManToMan({ offense, ball }), [offense, ball]);

  const targets: PlayerPositions = { ...offense };
  for (const id of DEFENSE_IDS) targets[id] = placement[id].pos;
  const ballHolder = offense[ball];
  const smoothed = useSmoothed<PlayerId | 'ball'>({ ...targets, ball: { x: ballHolder.x + ANIM.ballOffset.x, y: ballHolder.y + ANIM.ballOffset.y } });
  // Sürüklenen hücumcu parmağın altında kalsın, gecikmesin.
  const shown: PlayerPositions = {};
  for (const id of [...OFFENSE_IDS, ...DEFENSE_IDS]) shown[id] = isOffense(id) ? offense[id] : smoothed[id];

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
      <h1>{t('scenario.title')}</h1>
      <p className="hint">{t('scenario.help')}</p>
      <div className="player">
        <div className="court-wrap">
          <CourtView
            court="half"
            players={shown}
            ball={smoothed.ball}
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
