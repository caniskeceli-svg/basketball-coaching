import { useMemo, useRef, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { useRafLoop } from '../lib/useRaf';
import { dist, lerpPt, makeRng, type Point } from '../lib/geom';
import { BASKET } from '../court/dimensions';
import { ANIM } from '../anim/timeline';
import { t } from '../i18n';
import { CATCH_RADIUS, randomShooter, reboundLanding } from './logic';
import type { GameProps } from './types';

const SHOTS = 10;
const ME_START: Point = { x: 7.5, y: 5.2 };
type Phase = 'aim' | 'shot' | 'guess' | 'land' | 'result';
const DUR: Record<Phase, number> = { aim: 0.9, shot: 0.7, guess: 2.0, land: 0.7, result: 1.3 };
const off = (p: Point) => ({ x: p.x + ANIM.ballOffset.x, y: p.y + ANIM.ballOffset.y });

/** Ribaund Kap: şut kaçınca top nereye düşecek? Oraya dokun! */
export function ReboundGame({ onFinish }: GameProps) {
  const rng = useMemo(() => makeRng(Date.now() % 1e9), []);
  const [shooter, setShooter] = useState<Point>(() => randomShooter(rng));
  const [landing, setLanding] = useState<Point>(() => reboundLanding(shooter, rng));
  const [phase, setPhase] = useState<Phase>('aim');
  const [pt, setPt] = useState(0);
  const [guess, setGuess] = useState<Point | null>(null);
  const [shot, setShot] = useState(0);
  const [score, setScore] = useState(0);
  const [caught, setCaught] = useState(false);
  const done = useRef(false);

  useRafLoop(!done.current, (dt) => {
    const nt = pt + dt;
    if (nt < DUR[phase]) return setPt(nt);
    setPt(0);
    if (phase === 'aim') setPhase('shot');
    else if (phase === 'shot') setPhase('guess');
    else if (phase === 'guess') setPhase('land');
    else if (phase === 'land') {
      const ok = !!guess && dist(guess, landing) <= CATCH_RADIUS;
      setCaught(ok);
      if (ok) setScore(score + 1);
      setPhase('result');
    } else {
      if (shot + 1 >= SHOTS) {
        done.current = true;
        onFinish(score);
        return;
      }
      const s = randomShooter(rng);
      setShooter(s);
      setLanding(reboundLanding(s, rng));
      setGuess(null);
      setShot(shot + 1);
      setPhase('aim');
    }
  });

  const f = Math.min(1, pt / DUR[phase]);
  const rim = { x: BASKET.x, y: BASKET.y + 0.2 };
  const ball = phase === 'aim' ? off(shooter) : phase === 'shot' ? lerpPt(off(shooter), rim, f) : phase === 'guess' ? rim : phase === 'land' ? lerpPt(rim, landing, f) : landing;
  const me = guess ? (phase === 'land' ? lerpPt(ME_START, guess, f) : phase === 'result' ? guess : ME_START) : ME_START;

  const msg =
    phase === 'guess' ? t('games.ribaund.tapNow') : phase === 'result' ? (caught ? t('games.ribaund.caught') : t('games.ribaund.missed')) : phase === 'land' ? '…' : t('games.ribaund.watch');

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.shotN', { n: shot + 1, total: SHOTS })}</span>
        <b>{t('games.ribaund.score', { n: score })}</b>
      </div>
      <div className="court-wrap">
        <CourtView
          court="half"
          players={{ O2: shooter, O5: me }}
          highlightId="O5"
          ball={ball}
          ghosts={phase === 'result' ? [{ key: 'land', id: 'O5', pos: landing }] : []}
          onCourtTap={(p) => phase === 'guess' && !guess && setGuess(p)}
          overlay={guess && phase === 'guess' ? <circle cx={guess.x} cy={guess.y} r={0.5} fill="#16a34a" opacity={0.6} /> : null}
          ariaLabel={t('games.ribaund.title')}
        />
      </div>
      <p className={`game-msg${phase === 'result' ? (caught ? ' ok' : ' bad') : ''}`} aria-live="polite">{msg}</p>
    </div>
  );
}
