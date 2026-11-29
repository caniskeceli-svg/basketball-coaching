import { dist, easeInOut, lerpPt, pointAlong, polyLength, smoothPath, type Point } from '../lib/geom';
import { PLAYER_IDS, type Arrow, type ArrowType, type PlayerId, type PlayerPositions, type Step } from '../plays/schema';

/** Hızlar (m/sn, 1x hızda). Çocuklar takip edebilsin diye gerçekten yavaş. */
export const ANIM = {
  speed: { cut: 4, dribble: 3.5, screen: 3, pass: 9 } satisfies Record<ArrowType, number>,
  minPhase: 0.7,
  maxPhase: 2.4,
  driftOnly: 1.0,
  ballOffset: { x: 0.42, y: -0.42 },
} as const;

export type BallSpec = Step['ball'];

export type ResolvedArrow = {
  key: string;
  type: ArrowType;
  order: number;
  /** Ham yol (merkezden merkeze) – çizim için kırpılır. */
  points: Point[];
};

type Mover = { poly: Point[]; start: number; end: number };
type BallKey =
  | { kind: 'hold'; id: PlayerId; start: number; end: number }
  | { kind: 'fly'; start: number; end: number; from: Point; to: Point }
  | { kind: 'rest'; at: Point; start: number; end: number };

export type Timeline = {
  duration: number;
  phases: { order: number; start: number; end: number }[];
  from: PlayerPositions;
  to: PlayerPositions;
  movers: Partial<Record<PlayerId, Mover>>;
  ball: BallKey[];
  arrows: ResolvedArrow[];
};

const orderOf = (a: Arrow) => a.order ?? 1;
const isMove = (a: Arrow) => a.type !== 'pass';

function holderPoint(spec: BallSpec, posAt: (id: PlayerId) => Point | undefined): Point | null {
  if (spec === null) return null;
  if (typeof spec === 'string') {
    const p = posAt(spec);
    return p ? { x: p.x + ANIM.ballOffset.x, y: p.y + ANIM.ballOffset.y } : null;
  }
  return spec;
}

/**
 * Önceki adımdan (prev) bu adıma (step) geçişin zaman çizelgesi.
 * prev yoksa (ilk adım) hiçbir şey hareket etmez.
 */
export function buildTimeline(prev: Step | null, step: Step): Timeline {
  const to = step.players as PlayerPositions;
  const from = (prev?.players ?? step.players) as PlayerPositions;
  const arrows = prev ? step.arrows : [];

  // Fazlar: okların order değerlerine göre.
  const orders = [...new Set(arrows.map(orderOf))].sort((a, b) => a - b);
  const phases: Timeline['phases'] = [];
  let t = 0;
  for (const o of orders) {
    let d: number = ANIM.minPhase;
    for (const a of arrows.filter((x) => orderOf(x) === o)) {
      const start = from[a.from] ?? to[a.from];
      let l = 0;
      if (a.type === 'pass') {
        const recv = typeof a.to === 'string' ? to[a.to] ?? from[a.to] : undefined;
        if (start && recv) l = dist(start, recv);
      } else {
        const end = to[a.from];
        if (start && end) l = polyLength(smoothPath([start, ...(a.via ?? []), end]));
      }
      d = Math.max(d, l / ANIM.speed[a.type]);
    }
    d = Math.min(ANIM.maxPhase, d);
    phases.push({ order: o, start: t, end: t + d });
    t += d;
  }
  // Hiç ok yoksa ama biri yer değiştirdiyse kısa bir kayma.
  const anyMoved = PLAYER_IDS.some((id) => {
    const a = from[id];
    const b = to[id];
    return a && b && dist(a, b) > 0.02;
  });
  const duration = phases.length ? t : anyMoved || (prev && JSON.stringify(prev.ball) !== JSON.stringify(step.ball)) ? ANIM.driftOnly : 0;
  const phaseOf = (o: number) => phases.find((p) => p.order === o)!;

  const movers: Timeline['movers'] = {};
  for (const a of arrows.filter(isMove)) {
    const start = from[a.from];
    const end = to[a.from];
    if (!start || !end || movers[a.from]) continue;
    const ph = phaseOf(orderOf(a));
    movers[a.from] = { poly: smoothPath([start, ...(a.via ?? []), end]), start: ph.start, end: ph.end };
  }

  const posAt = (id: PlayerId, time: number): Point | undefined => {
    const a = from[id];
    const b = to[id];
    if (!b) return time < duration ? a : undefined;
    if (!a) return b;
    const m = movers[id];
    if (m) {
      if (time <= m.start) return a;
      if (time >= m.end) return b;
      return pointAlong(m.poly, easeInOut((time - m.start) / (m.end - m.start)));
    }
    if (duration <= 0) return b;
    return lerpPt(a, b, easeInOut(Math.min(1, Math.max(0, time / duration))));
  };

  // Top
  const ball: BallKey[] = [];
  const initial: BallSpec = prev ? prev.ball : step.ball;
  let cursor = 0;
  let holder: BallSpec = initial;
  const passes = arrows
    .map((a, i) => ({ a, i }))
    .filter((x) => x.a.type === 'pass')
    .sort((x, y) => orderOf(x.a) - orderOf(y.a) || x.i - y.i);
  const pushHold = (until: number) => {
    if (until <= cursor) return;
    if (typeof holder === 'string') ball.push({ kind: 'hold', id: holder, start: cursor, end: until });
    else if (holder) ball.push({ kind: 'rest', at: holder, start: cursor, end: until });
    cursor = until;
  };
  const resolved: ResolvedArrow[] = [];
  for (const { a, i } of passes) {
    const ph = phaseOf(orderOf(a));
    pushHold(ph.start);
    const recv = a.to as PlayerId;
    const p0 = posAt(a.from, ph.start);
    const p1 = posAt(recv, ph.end);
    if (p0 && p1) {
      ball.push({
        kind: 'fly',
        start: ph.start,
        end: ph.end,
        from: { x: p0.x + ANIM.ballOffset.x, y: p0.y + ANIM.ballOffset.y },
        to: { x: p1.x + ANIM.ballOffset.x, y: p1.y + ANIM.ballOffset.y },
      });
      resolved.push({ key: `a${i}`, type: 'pass', order: orderOf(a), points: [p0, p1] });
    }
    cursor = ph.end;
    holder = recv;
  }
  // Son durum farklıysa (ör. şut, ribaund) topu son fazda oraya uçur.
  const sameSpec = JSON.stringify(holder) === JSON.stringify(step.ball);
  if (!sameSpec && step.ball !== null && duration > 0) {
    const lastStart = phases.length ? phases[phases.length - 1]!.start : 0;
    const flyStart = Math.max(cursor, lastStart);
    pushHold(flyStart);
    const p0 = holderPoint(holder, (id) => posAt(id, flyStart));
    const p1 = holderPoint(step.ball, (id) => posAt(id, duration));
    if (p0 && p1) ball.push({ kind: 'fly', start: flyStart, end: duration, from: p0, to: p1 });
    cursor = duration;
  }
  holder = step.ball;
  pushHold(Number.POSITIVE_INFINITY);

  arrows.forEach((a, i) => {
    if (!isMove(a)) return;
    const m = movers[a.from];
    if (!m) return;
    const start = from[a.from]!;
    const end = to[a.from]!;
    resolved.push({ key: `a${i}`, type: a.type, order: orderOf(a), points: [start, ...(a.via ?? []), end] });
  });
  resolved.sort((x, y) => x.order - y.order);

  return { duration, phases, from, to, movers, ball, arrows: resolved };
}

export type Frame = { players: PlayerPositions; ball: Point | null };

export function sampleTimeline(tl: Timeline, time: number): Frame {
  const players: PlayerPositions = {};
  const posAt = (id: PlayerId): Point | undefined => {
    const a = tl.from[id];
    const b = tl.to[id];
    if (!b) return time < tl.duration ? a : undefined;
    if (!a) return b;
    const m = tl.movers[id];
    if (m) {
      if (time <= m.start) return a;
      if (time >= m.end) return b;
      return pointAlong(m.poly, easeInOut((time - m.start) / (m.end - m.start)));
    }
    if (tl.duration <= 0 || time >= tl.duration) return b;
    return lerpPt(a, b, easeInOut(Math.max(0, time / tl.duration)));
  };
  for (const id of PLAYER_IDS) {
    const p = posAt(id);
    if (p) players[id] = p;
  }
  let ball: Point | null = null;
  const k = tl.ball.find((b) => time >= b.start && time < b.end) ?? tl.ball[tl.ball.length - 1];
  if (k) {
    if (k.kind === 'hold') {
      const p = players[k.id];
      ball = p ? { x: p.x + ANIM.ballOffset.x, y: p.y + ANIM.ballOffset.y } : null;
    } else if (k.kind === 'rest') ball = k.at;
    else ball = lerpPt(k.from, k.to, Math.min(1, (time - k.start) / (k.end - k.start)));
  }
  return { players, ball };
}

/** Adımın son hali (animasyonsuz). */
export function finalFrame(step: Step): Frame {
  return sampleTimeline(buildTimeline(null, step), 0);
}
