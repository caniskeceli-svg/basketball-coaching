import { makeRng } from '../lib/geom';

/** Top Sürme Ritmi: notalar (sol/sağ el vuruşları), zamanlama ve puan. Saf fonksiyonlar. */
export type Lane = 'L' | 'R';
export type Move = 'cross' | 'legs' | 'back' | 'speed';
export type Note = { t: number; lane: Lane; move?: Move; hit?: 'perfect' | 'good'; missed?: boolean };

export const DRIBBLE_SECONDS = 45;
export const PERFECT = 0.085;
export const GOOD = 0.18;

/** Aralık (sn): 0,72'den 0,36'ya hızlanır. */
export const beatAt = (t: number, duration = DRIBBLE_SECONDS) => 0.72 - 0.36 * Math.min(1, t / duration);

export function makeChart(seed: number, duration = DRIBBLE_SECONDS): Note[] {
  const rng = makeRng(seed);
  const notes: Note[] = [];
  let t = 1.6;
  let hand: Lane = 'R';
  let seg = 0;
  let speedShown = false;
  while (t < duration - 0.5) {
    const beat = beatAt(t, duration);
    const kind = seg < 2 ? 'same' : (['same', 'cross', 'cross', 'legs', 'back'] as const)[Math.floor(rng() * 5)]!;
    const other: Lane = hand === 'L' ? 'R' : 'L';
    let lanes: Lane[];
    if (kind === 'same') lanes = [hand, hand, hand, hand];
    else if (kind === 'cross') lanes = [hand, other, hand, other];
    else if (kind === 'legs') lanes = [hand, hand, other, other];
    else lanes = [hand, other, other, hand];
    const move: Move | undefined = kind === 'cross' ? 'cross' : kind === 'legs' ? 'legs' : kind === 'back' ? 'back' : undefined;
    lanes.forEach((lane, i) => {
      const n: Note = { t: +t.toFixed(3), lane };
      if (i === 0 && move) n.move = move;
      if (i === 0 && !speedShown && t > duration * 0.5) {
        n.move = 'speed';
        speedShown = true;
      }
      notes.push(n);
      t += beat;
    });
    hand = lanes[3]!;
    t += beat * (rng() < 0.3 ? 1 : 0); // ara sıra bir vuruş boşluk
    seg++;
  }
  return notes;
}

export type TapResult = { kind: 'perfect' | 'good'; note: Note } | { kind: 'none' };

/** Dokunuşu en yakın, vurulmamış ve o eldeki notayla eşleştirir. */
export function judgeTap(notes: Note[], time: number, lane: Lane): TapResult {
  let best: Note | null = null;
  let bestD = Infinity;
  for (const n of notes) {
    if (n.hit || n.missed || n.lane !== lane) continue;
    const d = Math.abs(n.t - time);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
    if (n.t - time > GOOD) break;
  }
  if (!best || bestD > GOOD) return { kind: 'none' };
  best.hit = bestD <= PERFECT ? 'perfect' : 'good';
  return { kind: best.hit, note: best };
}

/** Süresi geçen notaları "kaçtı" yapar; kaç tane kaçtığını döndürür. */
export function expire(notes: Note[], time: number): number {
  let n = 0;
  for (const note of notes) {
    if (!note.hit && !note.missed && time - note.t > GOOD) {
      note.missed = true;
      n++;
    }
  }
  return n;
}

/** Çarpan: her 8 seride bir artar (en fazla 4). */
export const multiplier = (combo: number) => Math.min(4, 1 + Math.floor(combo / 8));
export const notePoints = (kind: 'perfect' | 'good', combo: number) => (kind === 'perfect' ? 2 : 1) * multiplier(combo);
