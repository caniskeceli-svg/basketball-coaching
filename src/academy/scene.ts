import { finalFrame } from '../anim/timeline';
import type { Point } from '../lib/geom';
import { findBuiltin } from '../plays';
import { DEFENSE_IDS, type PlayerId, type PlayerPositions } from '../plays/schema';
import { makeDefenseQuestion, makeOffenseQuestion, makeSituationQuestion, placeCandidates, type Question } from '../quiz/generate';
import { SITUATIONS } from '../quiz/situations';
import type { PlaceSource, Scene } from './types';

export type SceneFrame = { court: 'half' | 'full'; players: PlayerPositions; ball: Point | null; holder: PlayerId | null };

/** Sahneyi çizilebilir kareye çevirir. Bulunamazsa null (doğrulama bunu yakalar). */
export function sceneFrame(sc: Scene): SceneFrame | null {
  if ('play' in sc) {
    const play = findBuiltin(sc.play);
    const st = play?.steps[sc.step];
    if (!play || !st) return null;
    const f = finalFrame(st);
    return { court: play.court, players: f.players, ball: f.ball, holder: typeof st.ball === 'string' ? st.ball : null };
  }
  if ('situation' in sc) {
    const s = SITUATIONS.find((x) => x.id === sc.situation);
    if (!s) return null;
    const holder = typeof s.ball === 'string' ? s.ball : null;
    return { court: 'half', players: s.players, ball: holder ? s.players[holder] ?? null : (s.ball as Point), holder };
  }
  const holder = typeof sc.ball === 'string' ? sc.ball : null;
  return { court: sc.court ?? 'half', players: sc.players, ball: holder ? sc.players[holder] ?? null : (sc.ball as Point | null), holder };
}

export const hasDefense = (f: SceneFrame) => DEFENSE_IDS.some((d) => f.players[d]);

/** "Doğru yere sürükle" sorusu üretir. `rng` kural motoru sorularında dizilişi seçer. */
export function placeQuestion(src: PlaceSource, rng: () => number): Question | null {
  if ('situation' in src) {
    const s = SITUATIONS.find((x) => x.id === src.situation);
    return s ? makeSituationQuestion(s) : null;
  }
  if ('defense' in src) return makeDefenseQuestion(rng, src.defense);
  const play = findBuiltin(src.play);
  if (!play) return null;
  const pool = placeCandidates(play).filter((c) => c.stepIndex === src.step);
  const c = pool[Math.floor(rng() * pool.length)];
  return c ? makeOffenseQuestion(c) : null;
}
