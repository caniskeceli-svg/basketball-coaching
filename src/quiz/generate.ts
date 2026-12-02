import { add, clamp, dist, makeRng, scale, sub, unit, type Point } from '../lib/geom';
import { placeManToMan } from '../engine/manToMan';
import { BASE_FORMATION, SPOTS } from '../engine/spots';
import type { DefenderRole } from '../engine/types';
import type { CourtKind } from '../court/dimensions';
import { BASKET } from '../court/dimensions';
import { SITUATIONS, type Situation } from './situations';
import {
  DEFENSE_IDS, OFFENSE_IDS, POSITIONS, defenseIdOf, offenseIdOf,
  type LocalizedText, type OffenseId, type Play, type PlayerId, type PlayerPositions, type Position, type Step,
} from '../plays/schema';

/** Hedefe bu kadar yakınsa doğru sayılır (metre). */
export const CORRECT_RADIUS = 1.2;
export const QUESTIONS_PER_SESSION = 10;
const MIN_START_DIST = 2.2;

export type Question =
  | {
      kind: 'defense';
      court: CourtKind;
      playerId: PlayerId;
      position: Position;
      players: PlayerPositions;
      ball: Step['ball'];
      start: Point;
      target: Point;
      role: DefenderRole;
      ballHolder: OffenseId;
    }
  | {
      kind: 'offense';
      court: CourtKind;
      playerId: PlayerId;
      position: Position;
      players: PlayerPositions;
      ball: Step['ball'];
      start: Point;
      target: Point;
      /** Oyunun kimin gözünden olduğu: savunma oyunlarında taşınan oyuncu bir savunmacıdır. */
      team: 'offense' | 'defense';
      playId: string;
      playTitle: LocalizedText;
      stepText: LocalizedText;
      explanation: LocalizedText;
    }
  | {
      /** Elle yazılmış durum sorusu (situations.ts). */
      kind: 'situation';
      court: CourtKind;
      playerId: PlayerId;
      position: Position;
      players: PlayerPositions;
      ball: Step['ball'];
      start: Point;
      target: Point;
      team: 'offense' | 'defense';
      radius: number;
      situationId: string;
      title: LocalizedText;
      text: LocalizedText;
      explanation: LocalizedText;
    };

export const isCorrect = (q: Question, p: Point) => dist(p, q.target) <= (q.kind === 'situation' ? q.radius : CORRECT_RADIUS);

export function makeSituationQuestion(s: Situation): Question {
  return {
    kind: 'situation', court: 'half', playerId: s.mover, position: s.position, players: s.players, ball: s.ball,
    start: s.start, target: s.target, team: s.team, radius: s.radius, situationId: s.id, title: s.title, text: s.text, explanation: s.explanation,
  };
}

type Rng = () => number;
const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]!;

/** Savunma soruları için birkaç hücum dizilişi. */
const FORMATIONS: Record<OffenseId, Point>[] = [
  BASE_FORMATION,
  { O1: SPOTS.top, O2: SPOTS.rWing, O3: SPOTS.lWing, O4: SPOTS.lCorner, O5: SPOTS.rCorner },
  { O1: SPOTS.lSlot, O2: SPOTS.rSlot, O3: SPOTS.lCorner, O4: SPOTS.rCorner, O5: SPOTS.lBlock },
  { O1: SPOTS.top, O2: SPOTS.rCorner, O3: SPOTS.lWing, O4: SPOTS.lBlock, O5: SPOTS.rBlock },
  { O1: SPOTS.rSlot, O2: SPOTS.rCorner, O3: SPOTS.lWing, O4: SPOTS.lElbow, O5: SPOTS.rBlock },
];

/** Tipik bir hata noktası: çocukların sık yaptığı yanlış yerleşim. */
function mistakeSpot(role: DefenderRole, man: Point, target: Point, ball: Point, rng: Rng): Point {
  const toBasket = unit(sub(BASKET, man));
  const candidates: Point[] = [];
  switch (role) {
    case 'helpMidline':
    case 'helpPaint':
      candidates.push(add(man, scale(toBasket, 0.9))); // adamına yapışmış
      break;
    case 'deny':
      candidates.push(add(man, scale(toBasket, 2.6))); // çok geride
      candidates.push(add(man, scale(unit(sub(man, ball)), 1.0))); // top tarafının tersinde
      break;
    case 'onBall':
      candidates.push(add(man, scale(toBasket, 3.6))); // çok uzak
      candidates.push(add(man, scale(toBasket, -1.0))); // adamın arkasında
      break;
    case 'postBehind':
    case 'postSide':
      candidates.push(add(man, scale(toBasket, -1.4))); // önünde, uzakta
      candidates.push(add(man, scale(unit(sub(man, ball)), 1.5))); // top tarafının tersinde
      break;
  }
  for (let i = 0; i < 20; i++) candidates.push({ x: 1 + rng() * 13, y: 1 + rng() * 11.5 });
  const ok = candidates
    .map((p) => ({ x: clamp(p.x, 0.5, 14.5), y: clamp(p.y, 0.6, 13.4) }))
    .filter((p) => dist(p, target) >= MIN_START_DIST);
  return ok[0] ?? { x: target.x > 7.5 ? 2 : 13, y: 10 };
}

export function makeDefenseQuestion(rng: Rng, position: Position): Question {
  const base = pick(rng, FORMATIONS);
  const offense = Object.fromEntries(
    OFFENSE_IDS.map((id) => [id, { x: clamp(base[id].x + (rng() - 0.5) * 1.2, 0.5, 14.5), y: clamp(base[id].y + (rng() - 0.5) * 1.2, 0.6, 13) }]),
  ) as Record<OffenseId, Point>;
  // Kendi adamında top olmasın her zaman: çeşitlilik için %25.
  const mine = offenseIdOf(position);
  const others = OFFENSE_IDS.filter((id) => id !== mine);
  const ballHolder = rng() < 0.25 ? mine : pick(rng, others);
  const placement = placeManToMan({ offense, ball: ballHolder });
  const playerId = defenseIdOf(position);
  const target = placement[playerId].pos;
  const players: PlayerPositions = { ...offense };
  for (const id of DEFENSE_IDS) players[id] = placement[id].pos;
  const start = mistakeSpot(placement[playerId].role, offense[mine], target, offense[ballHolder], rng);
  players[playerId] = start;
  return { kind: 'defense', court: 'half', playerId, position, players, ball: ballHolder, start, target, role: placement[playerId].role, ballHolder };
}

type OffenseCandidate = { play: Play; stepIndex: number; position: Position };

/** Hücum sorusu olabilecek adımlar: hücum oyunlarında oyuncunun belirgin yer değiştirdiği adımlar. */
export function offenseCandidates(plays: Play[]): OffenseCandidate[] {
  const out: OffenseCandidate[] = [];
  for (const play of plays) {
    if (play.team !== 'offense') continue;
    play.steps.forEach((s, i) => {
      if (i === 0) return;
      const prev = play.steps[i - 1]!;
      for (const n of POSITIONS) {
        const id = offenseIdOf(n);
        if (dist(prev.players[id], s.players[id]) >= MIN_START_DIST) out.push({ play, stepIndex: i, position: n });
      }
    });
  }
  return out;
}

/** Bir oyunun, kendi takımının oyuncuları için "doğru yere sürükle" soruları (hücum ya da savunma). */
export function placeCandidates(play: Play): OffenseCandidate[] {
  const out: OffenseCandidate[] = [];
  play.steps.forEach((s, i) => {
    if (i === 0) return;
    const prev = play.steps[i - 1]!;
    for (const n of POSITIONS) {
      const id = play.team === 'defense' ? defenseIdOf(n) : offenseIdOf(n);
      const a = prev.players[id];
      const b = s.players[id];
      if (a && b && dist(a, b) >= MIN_START_DIST) out.push({ play, stepIndex: i, position: n });
    }
  });
  return out;
}

export function makeOffenseQuestion(c: OffenseCandidate): Question {
  const step = c.play.steps[c.stepIndex]!;
  const prev = c.play.steps[c.stepIndex - 1]!;
  const playerId = c.play.team === 'defense' ? defenseIdOf(c.position) : offenseIdOf(c.position);
  const start = prev.players[playerId]!;
  const target = step.players[playerId]!;
  const players: PlayerPositions = { ...(step.players as PlayerPositions), [playerId]: start };
  return {
    kind: 'offense',
    team: c.play.team,
    court: c.play.court,
    playerId,
    position: c.position,
    players,
    ball: step.ball,
    start,
    target,
    playId: c.play.id,
    playTitle: c.play.title,
    stepText: step.text,
    explanation: step.focusNote?.[String(c.position) as '1'] ?? step.text,
  };
}

/**
 * Bir oturumluk soru üretir. position verilmişse ona öncelik verilir
 * (o pozisyon için hücum sorusu kalmazsa savunma sorusu sorulur).
 */
export function generateQuiz(opts: { seed: number; plays: Play[]; position: Position | null; count?: number; situations?: Situation[] }): Question[] {
  const rng = makeRng(opts.seed);
  const count = opts.count ?? QUESTIONS_PER_SESSION;
  const all = offenseCandidates(opts.plays);
  const situations = opts.situations ?? SITUATIONS;
  const qs: Question[] = [];
  const used = new Set<string>();
  for (let i = 0; i < count; i++) {
    const pos: Position = opts.position ?? pick(rng, POSITIONS);
    // Sıra: tek sorular oyunlardan (hücum), 4. ve 8. sıra rastgele savunma, kalanlar durum soruları.
    const slot = i % 2 === 1 ? 'play' : i % 4 === 0 && i > 0 ? 'defense' : 'situation';
    if (slot === 'situation') {
      const pool = situations.filter((s) => s.position === pos && !used.has(`s:${s.id}`));
      if (pool.length) {
        const s = pick(rng, pool);
        used.add(`s:${s.id}`);
        qs.push(makeSituationQuestion(s));
        continue;
      }
    }
    const wantOffense = slot === 'play' && rng() >= 0.2;
    // Pozisyon önceliği: o pozisyon için hücum sorusu kalmadıysa aynı pozisyonla savunma sorusu sorulur.
    const pool = all.filter((c) => c.position === pos && !used.has(`${c.play.id}:${c.stepIndex}:${c.position}`));
    if (wantOffense && pool.length) {
      const c = pick(rng, pool);
      used.add(`${c.play.id}:${c.stepIndex}:${c.position}`);
      qs.push(makeOffenseQuestion(c));
    } else {
      qs.push(makeDefenseQuestion(rng, pos));
    }
  }
  return qs;
}
