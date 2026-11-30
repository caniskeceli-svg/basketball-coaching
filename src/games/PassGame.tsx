import { useMemo, useRef, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { useRafLoop } from '../lib/useRaf';
import { lerpPt, makeRng, type Point } from '../lib/geom';
import { ANIM } from '../anim/timeline';
import { OFFENSE_IDS, type PlayerId, type PlayerPositions } from '../plays/schema';
import { t } from '../i18n';
import { isLaneOpen, makePassRound, LANE_RADIUS, type PassRound } from './logic';
import type { GameProps } from './types';

const LIVES = 3;
const MAX_PASSES = 20;
const off = (p: Point) => ({ x: p.x + ANIM.ballOffset.x, y: p.y + ANIM.ballOffset.y });

/** Pas Yolu: savunmacıların kapatmadığı arkadaşına pas ver. */
export function PassGame({ onFinish }: GameProps) {
  const rng = useMemo(() => makeRng(Date.now() % 1e9), []);
  const [round, setRound] = useState<PassRound>(() => makePassRound(rng));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [anim, setAnim] = useState<{ to: number; ok: boolean; stealer?: Point; t: number } | null>(null);
  const [msg, setMsg] = useState(t('games.pas.hint'));
  const done = useRef(false);

  const holderPos = round.offense[round.holder]!;
  useRafLoop(!!anim, (dt) => {
    if (!anim) return;
    const nt = anim.t + dt;
    if (nt < 0.75) return setAnim({ ...anim, t: nt });
    setAnim(null);
    if (anim.ok) {
      const s = score + 1;
      setScore(s);
      if (s >= MAX_PASSES) {
        done.current = true;
        return onFinish(s);
      }
      setRound(makePassRound(rng, round.offense[anim.to], s));
    } else {
      const l = lives - 1;
      setLives(l);
      if (l <= 0) {
        done.current = true;
        return onFinish(score);
      }
      setRound(makePassRound(rng, undefined, score));
    }
  });

  const tap = (id: PlayerId) => {
    if (anim || done.current) return;
    const i = OFFENSE_IDS.indexOf(id as (typeof OFFENSE_IDS)[number]);
    if (i < 0 || i === round.holder) return;
    const to = round.offense[i]!;
    const ok = isLaneOpen(holderPos, to, round.defenders);
    const stealer = ok ? undefined : round.defenders.find((d) => !isLaneOpen(holderPos, to, [d], LANE_RADIUS));
    setMsg(ok ? t('games.pas.good') : t('games.pas.stolen'));
    setAnim({ to: i, ok, stealer, t: 0 });
  };

  const players: PlayerPositions = {};
  round.offense.forEach((p, i) => (players[OFFENSE_IDS[i]!] = p));
  round.defenders.forEach((p, i) => (players[`D${i + 1}` as PlayerId] = p));
  let ball = off(holderPos);
  if (anim) {
    const target = anim.ok ? off(round.offense[anim.to]!) : anim.stealer ?? holderPos;
    ball = lerpPt(off(holderPos), target, Math.min(1, anim.t / 0.45));
  }

  return (
    <div className="game">
      <div className="game-hud">
        <span aria-label={t('games.lives', { n: lives })}>{'●'.repeat(lives)}{'○'.repeat(LIVES - lives)}</span>
        <b>{t('games.pas.score', { n: score })}</b>
      </div>
      <div className="court-wrap">
        <CourtView court="half" players={players} ball={ball} interactiveIds={OFFENSE_IDS.filter((_, i) => i !== round.holder)} onPlayerTap={tap} ariaLabel={t('games.pas.title')} />
      </div>
      <p className="game-msg" aria-live="polite">{msg}</p>
    </div>
  );
}
