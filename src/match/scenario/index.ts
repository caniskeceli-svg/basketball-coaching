import type { Tx } from '../../academy/types';
import { dist, type Point } from '../../lib/geom';
import { laneClearance, nearestOpponentDist, defenseSpot } from '../engine/ai';
import { BASKET } from '../engine/court';
import { createMatch, setupInbound, shoot, step } from '../engine/sim';
import type { Difficulty, Format, Input, MatchState, Player, PlayerId, TeamId } from '../engine/types';

/**
 * Senaryo motoru: maç motorunu kısa, tek bir davranışı öğreten durumlarla başlatır ve
 * her karede başarı/başarısızlık koşullarını denetler. Saf TypeScript (test edilebilir).
 * Kullanıcı hep h1'dir. Senaryolarda faul kuralı kapalıdır (arcade): odak tek davranıştır.
 */
export type Cond =
  /** Kullanıcının pası boştaki arkadaşa ulaştı (atıldığı anda pas yolu ve alıcı açıktı). */
  | { k: 'passOpen' }
  /** Kullanıcı pas aldı (isteğe bağlı: potaya şu kadar yakınken). */
  | { k: 'catch'; near?: number }
  /** Kullanıcı ya da takımı sayı attı. */
  | { k: 'score'; by: 'user' | 'team' }
  /** Ribaund: kullanıcı / takım. */
  | { k: 'rebound'; by: 'user' | 'team' }
  /** Kullanıcı boş şut attı (en yakın rakip ≥ 1,8 m). */
  | { k: 'openShot' }
  /** Kullanıcı perde istedi, perde kuruldu ve sonra potaya 4 m'den yakına sürdü ya da boştakine pas verdi. */
  | { k: 'screenThen' }
  /** Kullanıcı potaya 4,5 m'den yakına sürdü, sonra boştakine pas verdi. */
  | { k: 'driveKick' }
  /** Pas verdikten sonra hareket etti (koç ölçüsü). */
  | { k: 'movedAfterPass' }
  /** Arkadaşlarından ≥ 3,5 m uzakta, boyalı dışında toplam şu kadar sn kaldı (top arkadaşındayken). */
  | { k: 'spaced'; secs: number }
  /** Bir noktaya şu yarıçapta şu kadar sn durdu. */
  | { k: 'reach'; at: Point; r: number; secs: number }
  /** Yardım savunması yaptı (koç ölçüsü). */
  | { k: 'helped' }
  /** Savunma topu kazandı (çalma, ribaund) ve rakip sayı atmadı. */
  | { k: 'stop' }
  /** Süre bitti; savunmada doğru yerde geçen süre oranı en az `min` (verilmezse yalnızca dayanmak yeter). */
  | { k: 'hold'; min?: number };

export type FailCond = { k: 'turnover' } | { k: 'oppScore' } | { k: 'contestedShot' } | { k: 'oppRebound' };

export type MatchScenario = {
  id: string;
  title: Tx;
  goal: Tx;
  coach: { start: Tx; hint: Tx; success: Tx; fail: Tx };
  format: Format;
  seconds: number;
  offense: TeamId;
  ball: PlayerId;
  start: Partial<Record<PlayerId, Point>>;
  /** Rakip davranışı: kolay = gevşek savunma / yavaş, zor = sıkı. */
  opp: Difficulty;
  /** Kullanıcı topu bu kenar noktasından oyuna sokar. */
  inbound?: Point;
  /** Başlangıçta bu oyuncu şut atar ve şut kaçar (ribaund senaryoları). */
  missedShot?: PlayerId;
  success: Cond[];
  /** Alternatif başarı: farklı ama geçerli bir çözüm (ör. pas yerine sayı). */
  alt?: Cond[];
  fail: FailCond[];
};

export type ScenarioMem = {
  t0: number;
  ev: number;
  pass: { to: PlayerId; open: boolean; at: number } | null;
  passes: number;
  hadBall: PlayerId | null;
  drove: boolean;
  screened: boolean;
  spaced: number;
  reach: number;
  helps0: number;
  moved0: number;
  def0: { good: number; total: number };
  shotSeen: number;
  flags: Set<string>;
};

export type ScenarioResult = { kind: 'success' | 'alt' | 'fail'; reason: string } | null;

const user = (s: MatchState) => s.players.find((p) => p.id === 'h1')!;
const byId = (s: MatchState, id: PlayerId) => s.players.find((p) => p.id === id)!;
const holder = (s: MatchState): Player | null => (s.ball.kind === 'held' ? byId(s, s.ball.holder) : null);

/** Senaryoyu kurar: maçı oluşturur, oyuncuları yerleştirir, topu verir. */
export function startScenario(sc: MatchScenario, seed = 1): { s: MatchState; mem: ScenarioMem } {
  const s = createMatch({ format: sc.format, difficulty: sc.opp, coach: 'intermediate', targetScore: 99, gameSeconds: sc.seconds + 30, shotClock: 24, seed, rules: 'arcade', switching: false });
  s.possession = sc.offense;
  s.phase = 'live';
  s.next = null;
  for (const p of s.players) {
    const at = sc.start[p.id];
    if (at) p.pos = { ...at };
    p.setTarget = null;
    p.aiTarget = null;
    p.vel = { x: 0, y: 0 };
    if (p.team !== sc.offense && !at) p.pos = { x: 7.5, y: 6 };
  }
  s.ball = { kind: 'held', holder: sc.ball };
  s.lastTouch = sc.offense;
  for (const p of s.players) if (p.team !== sc.offense && !sc.start[p.id]) p.pos = defenseSpot(s, p);
  const b = byId(s, sc.ball);
  s.ballPos = { ...b.pos };
  // Savunma sertliği: kolayda savunmacılar yavaş ve beceriksiz, zorda sıkı.
  const k = { easy: 0.55, normal: 0.85, hard: 1.1 }[sc.opp];
  for (const p of s.players) if (p.team === 'away') {
    // Başlangıçta kısa bir süre top çalma yok: çocuk durumu görüp karar verebilsin.
    p.stealCooldown = 2.0;
    p.skill = { ...p.skill, defense: Math.min(1, p.skill.defense * k), speed: Math.min(1, p.skill.speed * (0.85 + 0.15 * k)) };
  }
  if (sc.inbound) {
    setupInbound(s, 'home', sc.inbound);
    const me = user(s);
    const prev = s.inbounder ? byId(s, s.inbounder) : null;
    if (prev && prev !== me) prev.setTarget = null;
    s.inbounder = me.id;
    me.pos = { ...sc.inbound };
    me.setTarget = { ...sc.inbound };
    s.ball = { kind: 'held', holder: me.id };
    s.ballPos = { ...me.pos };
    s.phaseUntil = s.time + 30; // kullanıcı karar verene kadar bekle
  }
  if (sc.missedShot) {
    shoot(s, byId(s, sc.missedShot));
    const shot = s.ball as MatchState['ball'];
    if (shot.kind === 'shot') shot.made = false;
  }
  s.events = [];
  const mem: ScenarioMem = {
    t0: s.time, ev: 0, pass: null, passes: 0, hadBall: holder(s)?.id ?? null, drove: false, screened: false, spaced: 0, reach: 0,
    helps0: s.metrics.helps, moved0: s.metrics.movedAfterPass, def0: { good: s.metrics.defenseGood, total: s.metrics.defenseTotal }, shotSeen: -1, flags: new Set(),
  };
  return { s, mem };
}

/** Bir kare ilerletir ve sonucu döndürür (null: devam). */
export function stepScenario(sc: MatchScenario, s: MatchState, mem: ScenarioMem, input: Input): ScenarioResult {
  // Senaryoda koçun "dur ve öğret" anı kullanılmaz; senaryonun kendi koç metni var.
  s.teach = null;
  step(s, input);
  return evaluate(sc, s, mem);
}

export function evaluate(sc: MatchScenario, s: MatchState, mem: ScenarioMem): ScenarioResult {
  const me = user(s);
  const f = mem.flags;
  const dt = 1 / 60;
  // Olaylar
  for (; mem.ev < s.events.length; mem.ev++) {
    const e = s.events[mem.ev]!;
    if (e.kind === 'score') f.add(e.team === 'home' ? (e.by === 'h1' ? 'scoreUser' : 'scoreTeam') : 'oppScore');
    else if (e.kind === 'steal') f.add(e.by.startsWith('a') ? 'turnover' : 'stop');
    else if (e.kind === 'rebound') {
      if (e.by.startsWith('h')) {
        f.add(e.by === 'h1' ? 'reboundUser' : 'reboundTeam');
        if (sc.offense === 'away') f.add('stop');
      } else f.add('oppRebound');
    } else if (e.kind === 'screen' && e.for === 'h1') mem.screened = true;
    else if (e.kind === 'outOfBounds' || e.kind === 'shotClock') f.add(e.team === 'away' && sc.offense === 'home' ? 'turnover' : 'stop');
  }
  if (f.has('scoreUser')) f.add('scoreTeam');
  // Pas: atıldığı an açık mıydı?
  if (s.ball.kind === 'pass' && s.ball.from === 'h1' && (!mem.pass || mem.pass.at !== s.ball.t0)) {
    const to = byId(s, s.ball.to);
    mem.pass = { to: to.id, open: laneClearance(s, me, to) >= 1.0 && nearestOpponentDist(s, to) >= 1.5, at: s.ball.t0 };
  }
  const h = holder(s);
  if (h && h.id !== mem.hadBall) {
    if (mem.pass && h.id === mem.pass.to) {
      mem.passes++;
      if (mem.pass.open) f.add('passOpen');
      if (mem.drove && mem.pass.open) f.add('driveKick');
      if (mem.screened && mem.pass.open) f.add('screenThen');
      mem.pass = null;
    }
    if (h.id === 'h1') {
      f.add('catch');
      if (dist(me.pos, BASKET) < 3.2) f.add('catchNear');
    }
    mem.hadBall = h.id;
  }
  if (h?.id === 'h1' && dist(me.pos, BASKET) < 4.5) mem.drove = true;
  if (h?.id === 'h1' && mem.screened && dist(me.pos, BASKET) < 4) f.add('screenThen');
  // Şut
  if (s.ball.kind === 'shot' && s.ball.shooter === 'h1' && mem.shotSeen !== s.ball.t0) {
    mem.shotSeen = s.ball.t0;
    const c = nearestOpponentDist(s, me);
    f.add(c >= 1.8 ? 'openShot' : c < 1.2 ? 'contestedShot' : 'okShot');
  }
  // Boşluk ve yer
  if (h && h.team === 'home' && h.id !== 'h1') {
    const mates = s.players.filter((p) => p.team === 'home' && p.id !== 'h1');
    const near = Math.min(...mates.map((m) => dist(m.pos, me.pos)));
    const inPaint = Math.abs(me.pos.x - 7.5) < 2.45 && me.pos.y < 5.8;
    if (near >= 3.5 && !inPaint) mem.spaced += dt;
  }
  for (const c of sc.success.concat(sc.alt ?? [])) if (c.k === 'reach') mem.reach = dist(me.pos, c.at) <= c.r ? mem.reach + dt : 0;

  const has = (c: Cond): boolean => {
    switch (c.k) {
      case 'passOpen': return f.has('passOpen');
      case 'catch': return c.near ? f.has('catchNear') : f.has('catch');
      case 'score': return f.has(c.by === 'user' ? 'scoreUser' : 'scoreTeam');
      case 'rebound': return f.has(c.by === 'user' ? 'reboundUser' : 'reboundTeam') || (c.by === 'team' && f.has('reboundUser'));
      case 'openShot': return f.has('openShot');
      case 'screenThen': return f.has('screenThen');
      case 'driveKick': return f.has('driveKick');
      case 'movedAfterPass': return s.metrics.movedAfterPass > mem.moved0;
      case 'spaced': return mem.spaced >= c.secs;
      case 'reach': return mem.reach >= c.secs;
      case 'helped': return s.metrics.helps > mem.helps0;
      case 'stop': return f.has('stop') && !f.has('oppScore');
      case 'hold': return false; // süre sonunda değerlendirilir
    }
  };
  const failed = (c: FailCond) => f.has(c.k);
  for (const c of sc.fail) if (failed(c)) return { kind: 'fail', reason: c.k };
  for (const c of sc.success) if (has(c)) return { kind: 'success', reason: c.k };
  for (const c of sc.alt ?? []) if (has(c)) return { kind: 'alt', reason: c.k };
  if (s.time - mem.t0 >= sc.seconds) {
    const ratio = defendRatio(s, mem);
    for (const [list, kind] of [[sc.success, 'success'], [sc.alt ?? [], 'alt']] as const) {
      for (const c of list) if (c.k === 'hold' && (c.min === undefined || ratio >= c.min)) return { kind, reason: 'hold' };
    }
    return { kind: 'fail', reason: 'timeout' };
  }
  return null;
}

/** Savunmada doğru yerde geçen süre oranı (koçun ölçüsüyle aynı). */
export function defendRatio(s: MatchState, mem: ScenarioMem): number {
  const total = s.metrics.defenseTotal - mem.def0.total;
  return total > 0 ? (s.metrics.defenseGood - mem.def0.good) / total : 0;
}

export { SCENARIOS, findScenario } from './scenarios';
