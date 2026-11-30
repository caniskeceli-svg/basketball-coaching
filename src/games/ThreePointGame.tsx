import { useRef, useState } from 'react';
import { useRafLoop } from '../lib/useRaf';
import { useAppState } from '../state/AppState';
import { paletteFor } from '../state/theme';
import { CourtMarkings } from '../court/CourtMarkings';
import { t, tDyn } from '../i18n';
import { DragShootCourt } from './DragShootCourt';
import { CORNER_THREE_LEVEL, THREE_POINT_LEVEL, type Level } from './hoopPhysics';
import type { GameProps } from './types';

export const RACKS = 5;
export const BALLS_PER_RACK = 5;
const DURATION = 70;

/** Beş sepet (yarışmadaki gibi): köşeler 6,6 m (pano yüzüyle), kanatlar ve tepe 6,75 m. Sağ taraf aynalı. */
export type Rack = { key: 'solKose' | 'solKanat' | 'tepe' | 'sagKanat' | 'sagKose'; spot: { x: number; y: number }; level: Level; corner: boolean; mirror: boolean };
export const RACK_SPOTS: Rack[] = [
  { key: 'solKose', spot: { x: 0.55, y: 1.3 }, level: CORNER_THREE_LEVEL, corner: true, mirror: false },
  { key: 'solKanat', spot: { x: 2.3, y: 6.6 }, level: THREE_POINT_LEVEL, corner: false, mirror: false },
  { key: 'tepe', spot: { x: 7.5, y: 8.55 }, level: THREE_POINT_LEVEL, corner: false, mirror: false },
  { key: 'sagKanat', spot: { x: 12.7, y: 6.6 }, level: THREE_POINT_LEVEL, corner: false, mirror: true },
  { key: 'sagKose', spot: { x: 14.45, y: 1.3 }, level: CORNER_THREE_LEVEL, corner: true, mirror: true },
];

/** Her sepetin son topu "renkli top": 2 sayı. */
export const ballPoints = (ballIndex: number) => (ballIndex === BALLS_PER_RACK - 1 ? 2 : 1);

/** Küçük saha haritası: sepetlerin yeri ve atıcının şu an nerede olduğu. */
function RackMap({ current, results }: { current: number; results: (boolean | null)[] }) {
  const { settings, profile } = useAppState();
  const pal = paletteFor(settings.theme, profile?.teamColor ?? 'red');
  return (
    <svg viewBox="-0.5 -0.5 16 10" className="rack-map" role="img" aria-label={t('games.uclukYarisma.mapAria')}>
      <rect x={-0.5} y={-0.5} width={16} height={10} fill={pal.outside} />
      <CourtMarkings court="half" pal={pal} />
      {RACK_SPOTS.map((r, i) => {
        const made = results.slice(i * BALLS_PER_RACK, (i + 1) * BALLS_PER_RACK).filter((x) => x === true).length;
        const on = i === current;
        return (
          <g key={r.key} transform={`translate(${r.spot.x} ${r.spot.y})`}>
            {on && <circle r={1.2} fill="#facc15" opacity={0.45} className="pulse" />}
            <circle r={0.75} fill={on ? '#f97316' : '#334155'} stroke="#fff" strokeWidth={0.12} />
            <text y={0.32} textAnchor="middle" fontSize={0.9} fontWeight={900} fill="#fff">{on ? i + 1 : made}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Üçlük Yarışması: beş sepet, her sepette 5 top. Son top renkli ve 2 sayı. Basılı tut, çubuk yeşilde bırak. */
export function ThreePointGame({ onFinish, sky }: GameProps & { sky?: 'day' | 'storm' | 'space' }) {
  const [shot, setShot] = useState(0); // 0..14
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(RACKS * BALLS_PER_RACK).fill(null));
  const [time, setTime] = useState(0);
  const done = useRef(false);

  const finish = (s: number) => {
    if (done.current) return;
    done.current = true;
    onFinish(s);
  };

  useRafLoop(!done.current, (dt) => {
    const nt = time + dt;
    if (nt >= DURATION) {
      setTime(DURATION);
      finish(score);
    } else setTime(nt);
  });

  const rack = Math.floor(shot / BALLS_PER_RACK);
  const ballInRack = shot % BALLS_PER_RACK;
  const money = ballInRack === BALLS_PER_RACK - 1;
  const r = RACK_SPOTS[rack]!;

  const onShotEnd = (made: boolean) => {
    if (done.current) return;
    const s = score + (made ? ballPoints(ballInRack) : 0);
    setScore(s);
    setResults((res) => res.map((x, i) => (i === shot ? made : x)));
    if (shot + 1 >= RACKS * BALLS_PER_RACK) finish(s);
    else setShot(shot + 1);
  };

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.timeLeft', { n: Math.ceil(DURATION - time) })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <div className="rack-row">
        <RackMap current={rack} results={results} />
        <div className="racks-col">
          <b>{t('games.uclukYarisma.rackN', { n: rack + 1 })}: {tDyn(`games.uclukYarisma.spots.${r.key}`)}</b>
          <div className="rack current">
            {Array.from({ length: BALLS_PER_RACK }, (_, b) => {
              const i = rack * BALLS_PER_RACK + b;
              const res = results[i];
              return <i key={b} className={`rack-ball${b === BALLS_PER_RACK - 1 ? ' money' : ''}${res === true ? ' in' : res === false ? ' out' : ''}${i === shot ? ' now' : ''}`} />;
            })}
          </div>
          <small className={money ? 'money-note' : 'hint'}>{money ? t('games.uclukYarisma.money') : tDyn(`games.uclukYarisma.view.${r.corner ? 'kose' : 'kanat'}`)}</small>
        </div>
      </div>
      <DragShootCourt key={shot} level={r.level} control="meter" mirror={r.mirror} boardFace={r.corner} preview={0} sky={sky} onShotEnd={onShotEnd} ballColor={money ? '#2563eb' : undefined} />
    </div>
  );
}
