import { add, clamp, dist, scale, sub, unit, type Point } from '../lib/geom';
import { DEFENSE_IDS, matchupOf, type DefenseId, type OffenseId } from '../plays/schema';
import { MAN_TO_MAN_CONFIG, type ManToManConfig } from './config';
import type { DefenderPlacement, DefenderRole, DefenseScheme, OffenseState } from './types';

export type Side = 'left' | 'right' | 'middle';

/** Hayali orta çizgiye (iki potayı birleştiren çizgi) göre taraf. */
export function sideOf(p: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG, band = 0): Side {
  const dx = p.x - cfg.midlineX;
  if (Math.abs(dx) <= band) return 'middle';
  return dx < 0 ? 'left' : 'right';
}

/** Top ortada mı (tepe)? */
export const ballInMiddle = (ball: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG) => sideOf(ball, cfg, cfg.middleBand) === 'middle';

/** Pivot bölgesinde mi: potaya yakın, boyalı alanın içinde ya da hemen yanında. */
export function isPostPlayer(p: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): boolean {
  return Math.abs(p.x - cfg.midlineX) <= cfg.post.maxDistFromMid && p.y <= cfg.post.maxY;
}

/** Top dip köşede mi? */
export function ballInCorner(ball: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): boolean {
  return ball.y <= cfg.cornerBall.maxY && Math.abs(ball.x - cfg.midlineX) >= cfg.cornerBall.minDistFromMid;
}

/** Topsuz bir hücumcu bir pas uzakta mı (top tarafı) yoksa iki pas uzakta mı (yardım tarafı)? */
export function isOnePassAway(man: Point, ball: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): boolean {
  if (ballInMiddle(ball, cfg)) return dist(man, ball) <= cfg.onePassMaxDist;
  const ballSide = sideOf(ball, cfg);
  const manSide = sideOf(man, cfg, 0.3);
  return manSide === 'middle' || manSide === ballSide;
}

const keepIn = (p: Point, cfg: ManToManConfig): Point => ({ x: clamp(p.x, cfg.minX, cfg.maxX), y: Math.max(cfg.minY, p.y) });

/** Topa sahip adam: adamı ile pota arasında, adama ~1 m. */
export function onBallSpot(man: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): Point {
  const d = Math.min(cfg.onBallDist, dist(man, cfg.basket) * 0.6);
  return keepIn(add(man, scale(unit(sub(cfg.basket, man)), d)), cfg);
}

/** Bir pas uzakta: adamı ile top arasındaki pas yolunda, biraz da potaya doğru. */
export function denySpot(man: Point, ball: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): Point {
  const toBall = unit(sub(ball, man));
  const toBasket = unit(sub(cfg.basket, man));
  const along = Math.min(cfg.denyBallDist, dist(man, ball) * 0.4);
  return keepIn(add(add(man, scale(toBall, along)), scale(toBasket, cfg.denyBasketDist)), cfg);
}

/**
 * Yardım tarafı: top–adam–pota üçgeni. Savunmacı orta çizgiye (top kanat/köşedeyse)
 * ya da boyalı alanın kenarına kayar; top–adam çizgisinin biraz altında (potaya yakın) durur
 * ki hem topu hem adamını görsün.
 */
export function helpSpot(man: Point, ball: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): { pos: Point; role: DefenderRole } {
  const mid = cfg.midlineX;
  const wide = Math.abs(ball.x - mid) > cfg.helpWideBallDist;
  const manSide = man.x >= mid ? 1 : -1;
  const target = wide ? 0 : cfg.paintHalfWidth;
  const offset = Math.min(target, Math.abs(man.x - mid) * 0.5);
  const x = mid + manSide * offset;
  // Top–adam doğrusunun bu x'teki noktası.
  const denom = man.x - ball.x;
  let yLine: number;
  if (Math.abs(denom) < 1e-6) yLine = (man.y + ball.y) / 2;
  else {
    const tt = clamp((x - ball.x) / denom, 0, 1);
    yLine = ball.y + tt * (man.y - ball.y);
  }
  let pos: Point = { x, y: Math.max(cfg.helpMinY, yLine - cfg.helpDrop) };
  const far = dist(pos, man);
  if (far > cfg.helpMaxFromMan) pos = add(man, scale(unit(sub(pos, man)), cfg.helpMaxFromMan));
  return { pos: keepIn(pos, cfg), role: wide ? 'helpMidline' : 'helpPaint' };
}

/** Pivot savunması: top yukarıdayken arkasında (pota tarafı), top dip köşedeyken yanında ve top tarafında. */
export function postSpot(post: Point, ball: Point, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): { pos: Point; role: DefenderRole } {
  if (ballInCorner(ball, cfg)) {
    return { pos: keepIn(add(post, scale(unit(sub(ball, post)), cfg.postSideDist)), cfg), role: 'postSide' };
  }
  const toBasket = sub(cfg.basket, post);
  const d = Math.min(cfg.postBehindDist, Math.max(0.5, Math.hypot(toBasket.x, toBasket.y) * 0.7));
  return { pos: keepIn(add(post, scale(unit(toBasket, { x: 0, y: -1 }), d)), cfg), role: 'postBehind' };
}

/** Tek bir savunmacının yeri ve rolü. Saf fonksiyon. */
export function placeDefender(id: DefenseId, state: OffenseState, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): DefenderPlacement {
  const guarding: OffenseId = matchupOf(id);
  const man = state.offense[guarding];
  const ball = state.offense[state.ball];
  if (guarding === state.ball) return { id, guarding, pos: onBallSpot(man, cfg), role: 'onBall' };
  const onePass = isOnePassAway(man, ball, cfg);
  if (onePass && isPostPlayer(man, cfg)) return { id, guarding, ...postSpot(man, ball, cfg) };
  if (onePass) return { id, guarding, pos: denySpot(man, ball, cfg), role: 'deny' };
  return { id, guarding, ...helpSpot(man, ball, cfg) };
}

/** Bütün savunmayı yerleştirir. Girdiyi değiştirmez. */
export function placeManToMan(state: OffenseState, cfg: ManToManConfig = MAN_TO_MAN_CONFIG): Record<DefenseId, DefenderPlacement> {
  return Object.fromEntries(DEFENSE_IDS.map((id) => [id, placeDefender(id, state, cfg)])) as Record<DefenseId, DefenderPlacement>;
}

export const manToMan: DefenseScheme = { id: 'man-to-man', place: (s) => placeManToMan(s) };

/** Kayıtlı savunma tipleri. Yenisi eklenince buraya yazılır. */
export const DEFENSE_SCHEMES: Record<string, DefenseScheme> = { [manToMan.id]: manToMan };
