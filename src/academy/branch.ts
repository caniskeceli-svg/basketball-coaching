import { add, dist, distToSegment, lerpPt, scale, sub, unit, type Point } from '../lib/geom';
import { BASKET } from '../court/dimensions';
import { DEFENSE_IDS, OFFENSE_IDS, type DefenseId, type OffenseId, type PlayerId, type PlayerPositions, type Step } from '../plays/schema';
import type { SceneFrame } from './scene';

/**
 * Karar dalları: bir seçeneğin sahadaki sonucu. Sonuç elle yazılmaz; eylemler veridir ve
 * sonuç sahnenin geometrisinden HESAPLANIR (pas yolu kapalıysa pas kesilir, açık alana koşan
 * boşa çıkar, gereksiz yardıma giden savunmacının adamı boş kalır…). Aynı eylem farklı
 * dizilişte farklı sonuç verir: koşula bağlı sonuç budur.
 */
export type Action =
  | { do: 'pass'; from: OffenseId; to: OffenseId }
  | { do: 'move'; who: OffenseId; to: Point }
  | { do: 'drive'; who: OffenseId; to: Point }
  | { do: 'shoot'; who: OffenseId }
  | { do: 'help'; who: DefenseId; to: Point }
  | { do: 'defend'; who: DefenseId; to: Point; against?: OffenseId };

export type OutcomeKind =
  | 'completed' | 'intercepted' | 'spaced' | 'clogged' | 'laneOpen' | 'blocked' | 'openShot' | 'contested'
  | 'manOpen' | 'helpStops' | 'positionGood' | 'positionBad';
export type Verdict = 'good' | 'bad' | 'neutral';

export const VERDICT: Record<OutcomeKind, Verdict> = {
  completed: 'good', intercepted: 'bad', spaced: 'good', clogged: 'bad', laneOpen: 'good', blocked: 'bad',
  openShot: 'good', contested: 'bad', manOpen: 'bad', helpStops: 'good', positionGood: 'good', positionBad: 'bad',
};

export type BranchStep = { players: PlayerPositions; ball: PlayerId | Point | null; arrows: Step['arrows']; outcome: OutcomeKind };
export type BranchResult = { steps: BranchStep[]; outcomes: OutcomeKind[]; verdict: Verdict };

const LANE = 0.9;
const isDef = (id: string): id is DefenseId => id.startsWith('D');
const manOf = (d: DefenseId) => ('O' + d.slice(1)) as OffenseId;
const defOf = (o: OffenseId) => ('D' + o.slice(1)) as DefenseId;

/** Pas yolundaki en tehlikeli savunmacı (pasörün kendi savunmacısı hariç). */
export function laneThreat(players: PlayerPositions, from: OffenseId, to: OffenseId): { d: DefenseId; gap: number; at: Point } | null {
  const a = players[from];
  const b = players[to];
  if (!a || !b) return null;
  let best: { d: DefenseId; gap: number; at: Point } | null = null;
  for (const d of DEFENSE_IDS) {
    const p = players[d];
    // Pasörün kendi savunmacısı ve alıcının ARKASINDA (pasöre alıcıdan uzak) duran savunmacı pası kesemez.
    if (!p || dist(p, a) <= 1.2 || dist(p, a) >= dist(b, a) - 0.3) continue;
    const gap = distToSegment(p, a, b);
    if (!best || gap < best.gap) {
      const ab = sub(b, a);
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / (ab.x ** 2 + ab.y ** 2 || 1)));
      best = { d, gap, at: lerpPt(a, b, t) };
    }
  }
  return best;
}

const nearestOther = (players: PlayerPositions, who: PlayerId, ids: readonly PlayerId[]) =>
  Math.min(99, ...ids.filter((i) => i !== who && players[i]).map((i) => dist(players[i]!, players[who]!)));

/** Eylemleri sırayla uygular; her eylem bir animasyon adımı ve hesaplanmış bir sonuç üretir. */
export function simulate(frame: SceneFrame, actions: Action[]): BranchResult {
  let players: PlayerPositions = { ...frame.players };
  let ball: PlayerId | Point | null = frame.holder ?? frame.ball;
  const steps: BranchStep[] = [];
  const push = (outcome: OutcomeKind, arrows: Step['arrows']) => steps.push({ players: { ...players }, ball, arrows, outcome });
  for (const a of actions) {
    if (a.do === 'pass') {
      const threat = laneThreat(players, a.from, a.to);
      if (threat && threat.gap < LANE) {
        // Pas arası: savunmacı pas çizgisine adım atar ve topu kapar.
        players = { ...players, [threat.d]: threat.at };
        ball = threat.d;
        push('intercepted', [{ type: 'cut', from: threat.d }, { type: 'pass', from: a.from, to: threat.d, order: 1 }]);
        break;
      }
      ball = a.to;
      push('completed', [{ type: 'pass', from: a.from, to: a.to }]);
    } else if (a.do === 'move') {
      players = { ...players, [a.who]: a.to };
      // Hücumcuyu takip eden savunmacı da gelir (adam adama): adamla pota arasına.
      const d = defOf(a.who);
      if (players[d]) players = { ...players, [d]: add(a.to, scale(unit(sub(BASKET, a.to)), 1.0)) };
      const crowd = nearestOther(players, a.who, OFFENSE_IDS);
      push(crowd < 2.6 ? 'clogged' : 'spaced', [{ type: 'cut', from: a.who }, ...(players[d] ? [{ type: 'cut' as const, from: d }] : [])]);
    } else if (a.do === 'drive') {
      const start = players[a.who]!;
      // En yakın yardımcı savunmacı yola çıkar; yol üstünde 1,4 m içinde biri varsa yol kapalıdır.
      const helpers = DEFENSE_IDS.filter((d) => players[d] && d !== defOf(a.who));
      const blocker = helpers.map((d) => ({ d, gap: distToSegment(players[d]!, start, a.to) })).sort((x, y) => x.gap - y.gap)[0];
      if (blocker && blocker.gap < 1.4) {
        const stop = lerpPt(start, a.to, 0.7);
        players = { ...players, [a.who]: stop, [blocker.d]: add(stop, scale(unit(sub(BASKET, stop)), 0.8)) };
        ball = a.who;
        push('blocked', [{ type: 'dribble', from: a.who }, { type: 'cut', from: blocker.d }]);
      } else {
        players = { ...players, [a.who]: a.to };
        ball = a.who;
        push('laneOpen', [{ type: 'dribble', from: a.who }]);
      }
    } else if (a.do === 'shoot') {
      const me = players[a.who]!;
      const c = Math.min(99, ...DEFENSE_IDS.filter((d) => players[d]).map((d) => dist(players[d]!, me)));
      if (c < 1.3) {
        const d = DEFENSE_IDS.filter((x) => players[x]).sort((x, y) => dist(players[x]!, me) - dist(players[y]!, me))[0]!;
        players = { ...players, [d]: lerpPt(players[d]!, me, 0.5) };
      }
      ball = { ...BASKET };
      push(c < 1.3 ? 'contested' : 'openShot', [{ type: 'pass', from: a.who, to: { ...BASKET } }]);
    } else if (a.do === 'help' || a.do === 'defend') {
      players = { ...players, [a.who]: a.to };
      const man = a.do === 'defend' && a.against ? a.against : manOf(a.who);
      const holder = typeof ball === 'string' && !isDef(ball) ? (ball as OffenseId) : null;
      if (a.do === 'help') {
        // Yardım gerçekten gerekli miydi? Top sürenin kendi savunmacısı onunla pota arasındaysa gerekmez.
        const h = holder ? players[holder] : null;
        const hd = holder ? players[defOf(holder)] : null;
        const beaten = !!(h && hd && dist(hd, BASKET) > dist(h, BASKET) - 0.3);
        if (!beaten && holder && players[man]) {
          // Gereksiz yardım: adamı boş kalır ve top ona gider.
          const lane = laneThreat(players, holder, man);
          if (!lane || lane.gap >= LANE) {
            ball = man;
            push('manOpen', [{ type: 'cut', from: a.who }, { type: 'pass', from: holder, to: man, order: 1 }]);
            continue;
          }
        }
        push(beaten ? 'helpStops' : 'positionGood', [{ type: 'cut', from: a.who }]);
      } else {
        // Savunma yeri: adamla pota arasında mı (kol boyu tolerans)?
        const m = players[man];
        const good = !!m && distToSegment(a.to, m, BASKET) < 1.2 && dist(a.to, m) < 4;
        push(good ? 'positionGood' : 'positionBad', [{ type: 'cut', from: a.who }]);
      }
    }
  }
  const outcomes = steps.map((s) => s.outcome);
  const verdict: Verdict = outcomes.some((o) => VERDICT[o] === 'bad') ? 'bad' : outcomes.length ? 'good' : 'neutral';
  return { steps, outcomes, verdict };
}
