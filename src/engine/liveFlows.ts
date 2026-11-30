import { dist, easeInOut, lerpPt, type Point } from '../lib/geom';
import { OFFENSE_IDS, POSITIONS, defenseIdOf, type OffenseId, type Position } from '../plays/schema';
import { placeManToMan } from './manToMan';
import { ANIM } from '../anim/timeline';
import { BASE_FORMATION, SPOTS } from './spots';

/**
 * "Canlı izle" akışları: hücum kendi kendine oynar (pas, sürüş, kesme), savunma her an kural
 * motoruyla yerleşir. Her kare: bu karenin SONUNDA hücumcuların yeri ve top kimde; süre (sn).
 */
export type FlowFrame = { o?: Partial<Record<OffenseId, Point>>; ball: OffenseId; dur: number };
export type LiveFlow = { id: string; key: string; frames: FlowFrame[] };

export const LIVE_FLOWS: LiveFlow[] = [
  {
    id: 'ters-cevir',
    key: 'tersCevir',
    frames: [
      { o: BASE_FORMATION, ball: 'O1', dur: 1.5 },
      { ball: 'O2', dur: 1.8 },
      { ball: 'O1', dur: 1.6 },
      { ball: 'O3', dur: 1.6 },
      { ball: 'O4', dur: 1.6 },
      { o: { O5: SPOTS.lBlock }, ball: 'O4', dur: 2.0 },
      { ball: 'O3', dur: 1.6 },
      { ball: 'O1', dur: 1.6 },
      { ball: 'O2', dur: 1.6 },
    ],
  },
  {
    id: 'kanat-surus',
    key: 'kanatSurus',
    frames: [
      { o: BASE_FORMATION, ball: 'O1', dur: 1.2 },
      { ball: 'O2', dur: 1.6 },
      { o: { O2: { x: 9.4, y: 4.0 } }, ball: 'O2', dur: 2.2 },
      { ball: 'O3', dur: 1.5 },
      { o: { O2: SPOTS.rWing }, ball: 'O3', dur: 2.0 },
      { o: { O3: { x: 4.6, y: 3.6 } }, ball: 'O3', dur: 2.0 },
      { ball: 'O4', dur: 1.4 },
      { o: { O3: SPOTS.lWing }, ball: 'O4', dur: 1.8 },
    ],
  },
  {
    id: 'pas-kes',
    key: 'pasKes',
    frames: [
      { o: BASE_FORMATION, ball: 'O1', dur: 1.2 },
      { ball: 'O3', dur: 1.6 },
      { o: { O1: { x: 6.6, y: 2.8 } }, ball: 'O3', dur: 2.0 },
      { o: { O1: { x: 14.0, y: 1.4 }, O2: SPOTS.top }, ball: 'O3', dur: 2.4 },
      { ball: 'O2', dur: 1.6 },
      { ball: 'O1', dur: 1.6 },
      { o: { O2: SPOTS.rWing }, ball: 'O1', dur: 1.8 },
    ],
  },
  {
    id: 'pivota-pas',
    key: 'pivotaPas',
    frames: [
      { o: BASE_FORMATION, ball: 'O1', dur: 1.2 },
      { ball: 'O2', dur: 1.6 },
      { ball: 'O5', dur: 1.6 },
      { ball: 'O1', dur: 1.6 },
      { o: { O5: SPOTS.lBlock }, ball: 'O1', dur: 2.0 },
      { ball: 'O3', dur: 1.6 },
      { ball: 'O5', dur: 1.5 },
      { ball: 'O4', dur: 1.4 },
      { ball: 'O3', dur: 1.4 },
    ],
  },
];

/** Topun havada kaldığı süre: karenin ilk kısmı (en fazla 0,6 sn). */
const passTime = (dur: number) => Math.min(0.6, dur * 0.45);

export type FlowSample = {
  offense: Record<OffenseId, Point>;
  /** Ekranda topun yeri. */
  ball: Point;
  /** Savunmanın tepki verdiği top sahibi: pas havadayken alıcı (savunma pasla birlikte kayar). */
  holder: OffenseId;
  frame: number;
  /** Son top değişikliğinin zamanı (sn) — puanlamada tepki süresi için. */
  lastBallChange: number;
  done: boolean;
};

export const flowDuration = (f: LiveFlow) => f.frames.reduce((s, fr) => s + fr.dur, 0);

/** Akışın t anındaki hâli. Saf fonksiyon. */
export function sampleFlow(flow: LiveFlow, t: number): FlowSample {
  let prevPos = { ...BASE_FORMATION, ...(flow.frames[0]!.o ?? {}) } as Record<OffenseId, Point>;
  let prevBall = flow.frames[0]!.ball;
  let start = 0;
  let lastBallChange = 0;
  for (let i = 0; i < flow.frames.length; i++) {
    const fr = flow.frames[i]!;
    const endPos = { ...prevPos, ...(fr.o ?? {}) } as Record<OffenseId, Point>;
    const end = start + fr.dur;
    const passing = fr.ball !== prevBall;
    if (passing) lastBallChange = start;
    if (t < end || i === flow.frames.length - 1) {
      const local = Math.max(0, Math.min(fr.dur, t - start));
      const f = i === 0 ? 1 : easeInOut(local / fr.dur);
      const offense = {} as Record<OffenseId, Point>;
      for (const id of OFFENSE_IDS) offense[id] = lerpPt(prevPos[id], endPos[id], f);
      const off = (p: Point) => ({ x: p.x + ANIM.ballOffset.x, y: p.y + ANIM.ballOffset.y });
      let ball = off(offense[fr.ball]);
      if (passing && local < passTime(fr.dur)) ball = lerpPt(off(prevPos[prevBall]), off(offense[fr.ball]), local / passTime(fr.dur));
      return { offense, ball, holder: fr.ball, frame: i, lastBallChange, done: t >= flowDuration(flow) };
    }
    prevPos = endPos;
    prevBall = fr.ball;
    start = end;
  }
  throw new Error('akış boş');
}

/** Bu karede ne oldu? (anlatım için) */
export function frameEvent(flow: LiveFlow, i: number): { kind: 'start' } | { kind: 'pass'; from: OffenseId; to: OffenseId } | { kind: 'drive'; who: OffenseId } | { kind: 'move'; who: OffenseId[] } {
  if (i === 0) return { kind: 'start' };
  const fr = flow.frames[i]!;
  const prevBall = flow.frames[i - 1]!.ball;
  if (fr.ball !== prevBall) return { kind: 'pass', from: prevBall, to: fr.ball };
  const movers = Object.keys(fr.o ?? {}) as OffenseId[];
  if (movers.includes(fr.ball)) return { kind: 'drive', who: fr.ball };
  return { kind: 'move', who: movers };
}

// ---------------------------------------------------------------------------
// "Sen savun" puanlaması

/** Top değişince çocuğa tanınan tepki süresi (sn): bu sürede puan sayılmaz. */
export const REACT_GRACE = 0.9;
export const GOOD_DIST = 1.3;
export const OK_DIST = 2.5;

export const spotQuality = (me: Point, target: Point): 'good' | 'ok' | 'bad' => {
  const d = dist(me, target);
  return d <= GOOD_DIST ? 'good' : d <= OK_DIST ? 'ok' : 'bad';
};

/** Bir karelik puan katkısı: doğru yer 1, yakın 0,5, uzak 0. Tepki süresinde sayılmaz. */
export function scoreTick(me: Point, target: Point, t: number, lastBallChange: number): { counted: number; good: number } {
  if (t - lastBallChange < REACT_GRACE) return { counted: 0, good: 0 };
  const q = spotQuality(me, target);
  return { counted: 1, good: q === 'good' ? 1 : q === 'ok' ? 0.5 : 0 };
}

/** Savunmacının akış boyunca doğru yerinin toplam yolu (m). */
export function defenderTravel(flow: LiveFlow, pos: Position, step = 0.1): number {
  const id = defenseIdOf(pos);
  let total = 0;
  let prev: Point | null = null;
  for (let t = 0; t <= flowDuration(flow); t += step) {
    const s = sampleFlow(flow, t);
    const p = placeManToMan({ offense: s.offense, ball: s.holder })[id].pos;
    if (prev) total += dist(prev, p);
    prev = p;
  }
  return total;
}

/** "Sen savun" için varsayılan pozisyon: bu akışta savunmacısı en çok yer değiştiren. */
export function flowFocus(flow: LiveFlow): Position {
  return [...POSITIONS].sort((a, b) => defenderTravel(flow, b) - defenderTravel(flow, a))[0]!;
}

/** Savunmacı hiç kıpırdamazsa alacağı puan (0–1): alıştırmanın anlamlı olduğunu test etmek için. */
export function stationaryScore(flow: LiveFlow, pos: Position, step = 0.05): number {
  const id = defenseIdOf(pos);
  const s0 = sampleFlow(flow, 0);
  const me = placeManToMan({ offense: s0.offense, ball: s0.holder })[id].pos;
  let counted = 0;
  let good = 0;
  for (let t = 0; t <= flowDuration(flow); t += step) {
    const s = sampleFlow(flow, t);
    const tick = scoreTick(me, placeManToMan({ offense: s.offense, ball: s.holder })[id].pos, t, s.lastBallChange);
    counted += tick.counted;
    good += tick.good;
  }
  return counted ? good / counted : 0;
}
