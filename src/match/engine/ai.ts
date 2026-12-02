import { add, dist, distToSegment, scale, sub, unit, type Point } from '../../lib/geom';
import { BASKET, SPACING_SPOTS, clampToCourt, shotPoints } from './court';
import type { MatchState, Player, PlayerId } from './types';

/**
 * Kural tabanlı, deterministik yapay zekâ. Rastgelelik sadece motorun tohumlu üretecinden
 * gelir (bu dosyada yok): aynı durum → aynı karar. Ücretli yapay zekâ servisi gerekmez.
 */

export const byId = (s: MatchState, id: PlayerId): Player => s.players.find((p) => p.id === id)!;
export const teammates = (s: MatchState, p: Player) => s.players.filter((q) => q.team === p.team && q.id !== p.id);
export const opponents = (s: MatchState, p: Player) => s.players.filter((q) => q.team !== p.team);
export const holderOf = (s: MatchState): Player | null => (s.ball.kind === 'held' ? byId(s, s.ball.holder) : null);

/** En yakın rakibin uzaklığı (boşta mı?). */
export function nearestOpponentDist(s: MatchState, p: Player): number {
  return Math.min(99, ...opponents(s, p).map((o) => dist(o.pos, p.pos)));
}

/** Pas yolu ne kadar güvenli: rakiplerin pas çizgisine en yakın uzaklığı. */
export function laneClearance(s: MatchState, from: Player, to: Player): number {
  return Math.min(99, ...opponents(s, from).map((o) => distToSegment(o.pos, from.pos, to.pos)));
}

/** Savunmacının olması gereken yer (adam adama): top adamındaysa adamla pota arası; değilse yardım konumu. */
export function defenseSpot(s: MatchState, d: Player): Point {
  const man = byId(s, d.matchup);
  const h = holderOf(s);
  if (h && h.id === man.id) {
    // Kapanış (closeout): top sürücüsü durursa (şut hazırlığı) daha yakına bas.
    const still = Math.hypot(man.vel.x, man.vel.y) < 0.6 && man.holdTime > 0.4;
    return add(man.pos, scale(unit(sub(BASKET, man.pos)), still ? 0.75 : 1.0));
  }
  // Yardım: adamından potaya ve topa doğru biraz kay (top–adam–pota üçgeni).
  const ball = s.ballPos;
  const toBasket = sub(BASKET, man.pos);
  const toBall = sub(ball, man.pos);
  let spot = add(man.pos, add(scale(toBasket, 0.3), scale(toBall, 0.2)));
  // Adamından en fazla 3,5 m uzaklaş.
  if (dist(spot, man.pos) > 3.5) spot = add(man.pos, scale(unit(sub(spot, man.pos)), 3.5));
  return clampToCourt(spot);
}

/** Top sürene yardım gerekiyor mu: top potaya 3,2 m'den yakın ve kendi savunmacısı geride kaldı. */
export function helpNeeded(s: MatchState): { handler: Player; spot: Point } | null {
  const h = holderOf(s);
  if (!h || h.team !== s.possession) return null;
  const db = dist(h.pos, BASKET);
  if (db > 3.2) return null;
  const guard = opponents(s, h).find((o) => o.matchup === h.id);
  if (!guard || dist(guard.pos, BASKET) < db - 0.3) return null;
  return { handler: h, spot: add(h.pos, scale(unit(sub(BASKET, h.pos)), 0.9)) };
}

/** Topsuz hücumcu için boşluk noktası: toptan ve arkadaşlarından uzak, mevcut noktaya bağlılık. */
export function spacingSpot(s: MatchState, p: Player): Point {
  const ball = s.ballPos;
  const mates = teammates(s, p);
  let best = SPACING_SPOTS[0]!;
  let bestScore = -Infinity;
  for (const spot of SPACING_SPOTS) {
    const dBall = dist(spot, ball);
    if (dBall < 3.5) continue;
    const dMates = Math.min(99, ...mates.map((m) => dist(m.pos, spot)));
    // Topa ve arkadaşa uzak ol ama sahanın öbür ucuna koşma: yol uzunluğu cezalandırılır.
    let score = Math.min(dBall, 7) + Math.min(dMates, 5.5) * 0.8 - dist(p.pos, spot) * 0.35;
    if (p.aiTarget && dist(p.aiTarget, spot) < 0.1) score += 2.5;
    if (score > bestScore) {
      bestScore = score;
      best = spot;
    }
  }
  return best;
}

/** Kat etme (cut) yolu: potanın önüne, adamın geldiği tarafta. */
export const cutSpot = (p: Player): Point => ({ x: p.pos.x < 7.5 ? 6.6 : 8.4, y: 2.3 });

/**
 * Perde yeri: top sürücüsünün savunmacısının yanında, sürücünün potaya gideceği tarafta.
 * Perdeci gövdesiyle savunmacının yolunu kapatır.
 */
export function screenSpot(s: MatchState, screener: Player, forP: Player): Point {
  const guard = opponents(s, forP).find((o) => o.matchup === forP.id) ?? forP;
  const toBasket = unit(sub(BASKET, forP.pos));
  const perp = { x: -toBasket.y, y: toBasket.x };
  const sideSign = (screener.pos.x - forP.pos.x) * perp.x + (screener.pos.y - forP.pos.y) * perp.y >= 0 ? 1 : -1;
  return clampToCourt(add(guard.pos, add(scale(perp, 0.6 * sideSign), scale(toBasket, -0.15))));
}

/** Perde kurulmuşsa top sürücüsü perdenin öbür tarafından potaya sürer. */
export function screenFor(s: MatchState, p: Player): Player | null {
  return teammates(s, p).find((m) => m.screen && m.screen.for === p.id && m.screen.state === 'set') ?? null;
}

/** Bir yapay zekâ oyuncusunun gitmek istediği yer. */
export function aiTarget(s: MatchState, p: Player): Point {
  const offense = p.team === s.possession;
  // Serbest top: en yakın iki oyuncu topa koşar.
  if (s.ball.kind === 'loose' || (s.ball.kind === 'shot' && s.time > s.ball.t0 + s.ball.dur * 0.7)) {
    const near = [...s.players].sort((a, b) => dist(a.pos, s.ballPos) - dist(b.pos, s.ballPos));
    const rank = near.findIndex((q) => q.id === p.id);
    if (rank <= 1 || (s.ball.kind === 'shot' && dist(p.pos, BASKET) < 4)) {
      return s.ball.kind === 'shot' ? s.ball.reboundSpot : s.ballPos;
    }
  }
  if (s.ball.kind === 'pass' && s.ball.to === p.id) return s.ball.end;
  // Şut havadayken: savunma adamını kutular (box out), hücumda potaya yakın olanlar ribaunda girer.
  if (s.ball.kind === 'shot' && !s.ball.ft) {
    if (!offense) {
      const man = byId(s, p.matchup);
      return clampToCourt(add(man.pos, scale(unit(sub(BASKET, man.pos)), 0.8)));
    }
    if (p.id !== s.ball.shooter && dist(p.pos, BASKET) < 6.5) return { x: BASKET.x + (p.pos.x < BASKET.x ? -1.6 : 1.6), y: BASKET.y + 1.4 };
    return p.pos;
  }
  if (!offense) {
    // Senaryo: çizgi dışında top çıkaranın savunmacısı topun bir yanında bekler (oyun başlayınca serbest).
    if (p.anchor && !p.human && s.phase !== 'live') return p.anchor;
    const help = helpNeeded(s);
    if (help && p.matchup !== help.handler.id) {
      // En yakın yardımcı savunmacı gider.
      const helpers = opponents(s, help.handler).filter((o) => o.matchup !== help.handler.id);
      const closest = helpers.sort((a, b) => dist(a.pos, help.spot) - dist(b.pos, help.spot))[0];
      if (closest?.id === p.id) return help.spot;
    }
    return defenseSpot(s, p);
  }
  const h = holderOf(s);
  if (h && h.id === p.id) return p.pos; // top sürücüsü ayrı karar verir
  if (p.anchor && !p.human) return p.anchor;
  // Perde: yerine git ve kur; sonra potaya dön (roll) ya da açıl (pop).
  if (p.screen && h) {
    if (p.screen.state === 'move' || p.screen.state === 'set') return screenSpot(s, p, byId(s, p.screen.for));
    if (p.screen.state === 'roll') return { x: BASKET.x + (p.pos.x < BASKET.x ? -0.7 : 0.7), y: BASKET.y + 1.0 };
    return popSpot(s, p);
  }
  if (p.cutUntil > s.time) return cutSpot(p);
  // Top sürücüsü sıkıştıysa en yakın arkadaş ona doğru gelip pas seçeneği olur.
  if (h && h.team === p.team && h.holdTime > 1.1 && nearestOpponentDist(s, h) < 1.2) {
    const closest = teammates(s, h).filter((m) => !m.screen).sort((a, b) => dist(a.pos, h.pos) - dist(b.pos, h.pos))[0];
    if (closest?.id === p.id) return clampToCourt(add(h.pos, scale(unit(sub(p.pos, h.pos)), 3.6)));
  }
  return spacingSpot(s, p);
}

/** Perdeden sonra açılma: toptan 4 m'den uzak, perdeciye yakın boşluk noktası. */
function popSpot(s: MatchState, p: Player): Point {
  const spots = SPACING_SPOTS.filter((q) => dist(q, s.ballPos) > 4);
  return [...spots].sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0] ?? p.pos;
}

export type HandlerDecision = { kind: 'shoot' } | { kind: 'pass'; to: PlayerId } | { kind: 'drive'; dir: Point } | { kind: 'hold' } | { kind: 'screen'; by: PlayerId };

/** Top sürücüsü yapay zekâ: şut, pas ya da sürüş. Rastgelelik yok; eşikler zorluğa göre. */
export function handlerDecision(s: MatchState, p: Player): HandlerDecision {
  const dBasket = dist(p.pos, BASKET);
  const near = nearestOpponentDist(s, p);
  const pts = shotPoints(p.pos);
  if (s.shotClock < 1.6) return { kind: 'shoot' };
  if (dBasket < 1.7 && p.holdTime > 0.25) return { kind: 'shoot' };
  // Hücum başına değişen eğilim (motorun tohumlu üretecinden): bazen sürer, bazen paylaşır.
  const mood = s.coachMemory['ai:mood'] ?? 0.5;
  const shareFirst = mood > 0.45 && (s.coachMemory['ai:passes'] ?? 0) < 2;
  if (p.holdTime > 0.5 && near > 2.0 && !(shareFirst && p.holdTime < 1.2) && (dBasket < 6.2 || (pts === 3 && p.skill.shoot > 0.6 && p.holdTime > 1.0))) return { kind: 'shoot' };
  // Boştaki ya da potaya kat eden arkadaşa pas.
  if (p.holdTime > (shareFirst ? 0.45 : 1.1)) {
    const options = teammates(s, p)
      .map((m) => {
        const touches = s.coachMemory['touch:' + m.id] ?? 0;
        // Topa hiç dokunmamış arkadaşa küçük bir öncelik: 3'e 3'te kimse pasif kalmasın.
        return { m, open: nearestOpponentDist(s, m) + (touches === 0 ? 0.8 : 0), lane: laneClearance(s, p, m), cutting: m.cutUntil > s.time && dist(m.pos, BASKET) < 4 };
      })
      .filter((o) => o.lane > 0.7 && (o.open > 1.6 || o.cutting))
      .sort((a, b) => Number(b.cutting) - Number(a.cutting) || b.open - a.open);
    const best = options[0];
    if (best && (best.cutting || near < 1.2 || best.open > near + 0.5 || p.holdTime > 2.0)) return { kind: 'pass', to: best.m.id };
  }
  if (p.holdTime > 3.2) {
    const any = teammates(s, p)[0];
    return any ? { kind: 'pass', to: any.id } : { kind: 'shoot' };
  }
  // Pick and roll: tepede sıkıştıysa bir arkadaşı perdeye çağırır (hücum başına bir kez).
  const screener = screenFor(s, p);
  const pnrDone = (s.coachMemory['ai:pnr'] ?? 0) > 0;
  const anyScreen = teammates(s, p).some((m) => m.screen);
  if (!screener && !anyScreen && !pnrDone && mood > 0.2 && mood < 0.8 && p.holdTime > 0.6 && dBasket > 5.2 && near < 1.7) {
    const mate = teammates(s, p).filter((m) => m.cutUntil < s.time).sort((a, b) => dist(a.pos, p.pos) - dist(b.pos, p.pos))[0];
    if (mate) return { kind: 'screen', by: mate.id };
  }
  if (anyScreen && !screener && teammates(s, p).some((m) => m.screen?.state === 'move')) return { kind: 'hold' };
  // Sürüş: potaya doğru, en yakın savunmacıdan uzağa kıvrılarak; perde varsa perdenin öbür tarafından.
  const guard = opponents(s, p).sort((a, b) => dist(a.pos, p.pos) - dist(b.pos, p.pos))[0];
  let dir = unit(sub(BASKET, p.pos));
  if (screener) {
    const side = { x: -dir.y, y: dir.x };
    const toScreen = sub(screener.pos, p.pos);
    const sign = side.x * toScreen.x + side.y * toScreen.y >= 0 ? 1 : -1;
    return { kind: 'drive', dir: unit(add(dir, scale(side, 0.8 * sign))) };
  }
  if (guard && dist(guard.pos, p.pos) < 1.6) {
    const away = unit(sub(p.pos, guard.pos));
    const side = { x: -dir.y, y: dir.x };
    const sign = side.x * away.x + side.y * away.y >= 0 ? 1 : -1;
    dir = unit(add(dir, scale(side, 0.9 * sign)));
  }
  return { kind: 'drive', dir };
}
