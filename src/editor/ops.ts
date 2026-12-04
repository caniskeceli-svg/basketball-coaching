import { add, dist, scale, sub, unit, type Point } from '../lib/geom';
import { BASKET } from '../court/dimensions';
import type { CourtKind } from '../court/dimensions';
import { placeManToMan } from '../engine/manToMan';
import { BASE_FORMATION } from '../engine/spots';
import {
  DEFENSE_IDS, OFFENSE_IDS, isOffense, matchupOf, portablePlay,
  type Arrow, type ArrowType, type OffenseId, type Play, type PlayerId, type Step,
} from '../plays/schema';

/** Editörün oyun üzerindeki saf işlemleri. Hepsi yeni bir oyun döndürür. */
export const MAX_STEPS = 20;

const mapStep = (play: Play, i: number, fn: (s: Step) => Step): Play => ({ ...play, steps: play.steps.map((s, k) => (k === i ? fn(s) : s)) });
const nextOrder = (s: Step) => Math.min(9, s.arrows.reduce((m, a) => Math.max(m, a.order ?? 1), 0) + 1);

export function blankPlay(id: string, court: CourtKind, title: string): Play {
  const players: Step['players'] = { ...BASE_FORMATION };
  return { id, title, category: 'set', court, team: 'offense', difficulty: 1, summary: '', steps: [{ players, ball: 'O1', arrows: [], text: '' }] };
}

export function copyOf(play: Play, id: string, title: string): Play {
  return { ...structuredClone(portablePlay(play)), id, title };
}

export function setPlayerPos(play: Play, i: number, id: PlayerId, p: Point): Play {
  return mapStep(play, i, (s) => ({ ...s, players: { ...s.players, [id]: { x: round(p.x), y: round(p.y) } } }));
}

const round = (v: number) => Math.round(v * 10) / 10;

/** Oyuncuyu taşır ve bu adımdaki hareket okunu (koşu/sürme/perde) ekler ya da değiştirir. */
export function moveWithArrow(play: Play, i: number, id: PlayerId, p: Point, type: Exclude<ArrowType, 'pass'>): Play {
  const moved = setPlayerPos(play, i, id, p);
  if (i === 0) return moved;
  const prev = play.steps[i - 1]!.players[id];
  if (!prev || dist(prev, p) < 0.3) return mapStep(moved, i, (s) => ({ ...s, arrows: s.arrows.filter((a) => a.type === 'pass' || a.from !== id) }));
  return mapStep(moved, i, (s) => {
    const others = s.arrows.filter((a) => a.type === 'pass' || a.from !== id);
    const old = s.arrows.find((a) => a.type !== 'pass' && a.from === id);
    const arrow: Arrow = { type, from: id, order: old?.order ?? nextOrder({ ...s, arrows: others }) };
    return { ...s, arrows: [...others, arrow] };
  });
}

export function addPass(play: Play, i: number, from: PlayerId, to: PlayerId): Play {
  if (i === 0 || from === to) return play;
  return mapStep(play, i, (s) => ({ ...s, ball: to, arrows: [...s.arrows, { type: 'pass', from, to, order: nextOrder(s) }] }));
}

export function setBall(play: Play, i: number, holder: PlayerId | null): Play {
  return mapStep(play, i, (s) => ({ ...s, ball: holder }));
}

export function removeArrow(play: Play, i: number, k: number): Play {
  return mapStep(play, i, (s) => ({ ...s, arrows: s.arrows.filter((_, j) => j !== k) }));
}

export function setStepText(play: Play, i: number, text: string): Play {
  return mapStep(play, i, (s) => ({ ...s, text }));
}

export function addStepAfter(play: Play, i: number): Play {
  if (play.steps.length >= MAX_STEPS) return play;
  const cur = play.steps[i]!;
  const copy: Step = { players: structuredClone(cur.players), ball: cur.ball, arrows: [], text: '' };
  const steps = [...play.steps];
  steps.splice(i + 1, 0, copy);
  return { ...play, steps };
}

export function deleteStep(play: Play, i: number): Play {
  if (play.steps.length <= 1) return play;
  const steps = play.steps.filter((_, k) => k !== i);
  steps[0] = { ...steps[0]!, arrows: [] };
  return { ...play, steps };
}

export function moveStep(play: Play, i: number, dir: -1 | 1): Play {
  const j = i + dir;
  if (j < 0 || j >= play.steps.length) return play;
  const steps = [...play.steps];
  [steps[i], steps[j]] = [steps[j]!, steps[i]!];
  steps[0] = { ...steps[0]!, arrows: [] };
  return { ...play, steps };
}

export const hasDefense = (play: Play) => play.steps.some((s) => DEFENSE_IDS.some((d) => s.players[d]));

/** Savunmayı ekler (kural motoruyla yerleştirerek) ya da tamamen kaldırır. */
export function toggleDefense(play: Play): Play {
  if (hasDefense(play)) {
    return {
      ...play,
      steps: play.steps.map((s) => {
        const players = { ...s.players };
        for (const d of DEFENSE_IDS) delete players[d];
        return {
          ...s,
          players,
          ball: typeof s.ball === 'string' && !isOffense(s.ball) ? null : s.ball,
          arrows: s.arrows.filter((a) => isOffense(a.from) && (typeof a.to !== 'string' || isOffense(a.to))),
        };
      }),
    };
  }
  return {
    ...play,
    steps: play.steps.map((s) => {
      const players = { ...s.players };
      const offense = Object.fromEntries(OFFENSE_IDS.map((o) => [o, s.players[o]])) as Record<OffenseId, Point>;
      const halfOk = OFFENSE_IDS.every((o) => offense[o].y <= 14);
      const placed = typeof s.ball === 'string' && isOffense(s.ball) && halfOk ? placeManToMan({ offense, ball: s.ball }) : null;
      for (const d of DEFENSE_IDS) {
        const man = offense[matchupOf(d)];
        const p = placed ? placed[d].pos : add(man, scale(unit(sub(BASKET, man)), 1.2));
        players[d] = { x: round(p.x), y: round(p.y) };
      }
      return { ...s, players };
    }),
  };
}
