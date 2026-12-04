import type { AcademyId, Tx } from '../../academy/types';
import { dist, type Point } from '../../lib/geom';
import { laneClearance, nearestOpponentDist, defenseSpot } from '../engine/ai';
import { BASKET } from '../engine/court';
import { createMatch, setHuman, setupInbound, shoot, step } from '../engine/sim';
import type { Difficulty, Format, GameEvent, Input, MatchState, Player, PlayerId, TeamId } from '../engine/types';

/**
 * Senaryo motoru: maç motorunu kısa, tek bir davranışı öğreten durumlarla başlatır ve
 * her karede başarı/başarısızlık koşullarını denetler. Saf TypeScript (test edilebilir).
 * Kullanıcı senaryonun izin verdiği oyuncuyu kontrol eder. Senaryolarda faul kuralı kapalıdır (arcade).
 */
export type Cond =
  /** Kullanıcının pası boştaki arkadaşa ulaştı (atıldığı anda pas yolu ve alıcı açıktı). */
  | { k: 'passOpen'; to?: PlayerId }
  /** Kullanıcı pas aldı (isteğe bağlı: potaya şu kadar yakınken). */
  | { k: 'catch'; near?: number; short?: true }
  /** Kullanıcı ya da takımı sayı attı (isteğe bağlı: senaryonun ilk `within` saniyesinde). */
  | { k: 'score'; by: 'user' | 'team'; within?: number; after?: number; pts?: number }
  /** Süre bitene kadar top hücumda kaldı (kayıp yok, rakip ribaund yok): skoru korumak. */
  | { k: 'keep' }
  /** Ribaund: kullanıcı / takım. */
  | { k: 'rebound'; by: 'user' | 'team' }
  /** Kullanıcı boş şut attı (en yakın rakip ≥ 1,8 m). */
  | { k: 'openShot' }
  /** Kullanıcı perde istedi, perde kuruldu ve sonra potaya 4 m'den yakına sürdü ya da boştakine pas verdi. */
  | { k: 'screenThen' }
  /** Perde kurulduktan sonra perdeyi kuran arkadaşa (roll/pop) açık pas. */
  | { k: 'screenPass' }
  /** Kullanıcı potaya 4,5 m'den yakına sürdü, sonra boştakine pas verdi. */
  | { k: 'driveKick' }
  /** Kullanıcı topla bu noktaya r metre yaklaştı (ör. dip çizgiden sürüş). */
  | { k: 'driveTo'; at: Point; r: number }
  /** Pas verdikten sonra hareket etti (koç ölçüsü). */
  | { k: 'movedAfterPass' }
  /** Kullanıcı pas verdi ve 4 sn içinde topu geri aldı (ver-kaç). */
  | { k: 'giveGo' }
  /** Takım top kaybetmeden en az n pas tamamladı. */
  | { k: 'teamPasses'; n: number }
  /** Kullanıcı en az `min` metrelik açık pas verdi (ör. ters taraf / skip pass). */
  | { k: 'longPass'; min: number }
  /** Kullanıcının pası potaya 3,2 m'den yakın arkadaşa açık ulaştı (pivota pas / high-low). */
  | { k: 'feedPost' }
  /** Top bir kanattan öbür kanada geçti ve kullanıcı topa dokundu (ball reversal). */
  | { k: 'swing' }
  /** Arkadaşlarından ≥ 3,5 m uzakta, boyalı dışında toplam şu kadar sn kaldı (top arkadaşındayken). */
  | { k: 'spaced'; secs: number }
  /** Bir noktaya şu yarıçapta şu kadar sn durdu. */
  | { k: 'reach'; at: Point; r: number; secs: number }
  /** Yardım savunması yaptı (koç ölçüsü). */
  | { k: 'helped' }
  /** Yardım ettikten sonra 2,5 sn içinde kendi oyuncusunun yanına döndü. */
  | { k: 'recovered' }
  /** Adamı topu alınca 1,6 sn içinde ona yaklaştı (closeout). */
  | { k: 'closeout' }
  /** Süre boyunca adamı (eşleşmesi) pas alamadı. Süre sonunda değerlendirilir. */
  | { k: 'denyCatch' }
  /** Kullanıcı top çaldı / pas arası yaptı. */
  | { k: 'stealUser' }
  /** Savunma topu kazandı (çalma, ribaund) ve rakip sayı atmadı. */
  | { k: 'stop' }
  /** Süre bitti; savunmada doğru yerde geçen süre oranı en az `min` (verilmezse yalnızca dayanmak yeter). */
  | { k: 'hold'; min?: number }
  /** Hepsi (sırası önemsiz) gerçekleşti. */
  | { k: 'all'; of: Cond[] };

export type FailCond = { k: 'turnover' } | { k: 'oppScore' } | { k: 'contestedShot' } | { k: 'oppRebound' } | { k: 'manCatch' };

export type MatchScenario = {
  id: string;
  /** Hangi akademi için (müfredatla bağlantı). */
  academy?: AcademyId;
  title: Tx;
  goal: Tx;
  /** Koç metinleri: başlangıç, yarı sürede ipucu, başarı. Başarısızlık mesajı GERÇEKLEŞEN olaydan üretilir (failKey). */
  coach: { start: Tx; hint: Tx; success: Tx };
  format: Format;
  seconds: number;
  offense: TeamId;
  ball: PlayerId;
  start: Partial<Record<PlayerId, Point>>;
  /** Rakip davranışı: kolay = gevşek savunma / yavaş, zor = sıkı. */
  opp: Difficulty;
  /** Kullanıcı topu bu kenar noktasından oyuna sokar (inbounder verilirse o oyuncu sokar). */
  inbound?: Point;
  inbounder?: PlayerId;
  /** Başlangıçta bu oyuncu şut atar ve şut kaçar (ribaund senaryoları). */
  missedShot?: PlayerId;
  /** Başlangıç hücum süresi (oyun yönetimi senaryoları). */
  shotClock?: number;
  /** Son hücum gibi maç bağlamlarında ekranda görünen başlangıç skoru. */
  score?: MatchState['score'];
  /** Bu yapay zekâ hücumcuları yerlerinde kalır (pivot kilidi, pota altı perdesi sonrası). */
  anchors?: PlayerId[];
  /** Kullanıcının seçebileceği oyuncular (perspektif). İlki varsayılandır; verilmezse h1. */
  roles?: PlayerId[];
  success: Cond[];
  /** Alternatif başarı: farklı ama geçerli bir çözüm (ör. pas yerine sayı). */
  alt?: Cond[];
  fail: FailCond[];
};

export type ScenarioMem = {
  user: PlayerId;
  t0: number;
  ev: number;
  pass: { open: boolean; at: number; drove: boolean; screener: PlayerId | null } | null;
  catches: Extract<GameEvent, { kind: 'passCaught' }>[];
  scores: Extract<GameEvent, { kind: 'score' }>[];
  openLengths: number[];
  teamPasses: number;
  lastPass: Extract<GameEvent, { kind: 'passCaught' }> | null;
  hadBall: PlayerId | null;
  drove: boolean;
  screener: PlayerId | null;
  spaced: number;
  reach: Map<Cond, number>;
  helps0: number;
  def0: { good: number; total: number };
  shotSeen: number;
  helpAt: number;
  manCatchAt: number;
  /** Savunmada adamına 3 m'den yakın geçen kare / toplam kare (pas yolu savunması için). */
  nearMan: number;
  defFrames: number;
  sides: Set<'L' | 'R'>;
  touched: boolean;
  flags: Set<string>;
};

/**
 * reason: hangi koşul; detail: başarısızlıkta GERÇEKTEN ne oldu (pas arası, top çalındı, saha dışı,
 * hücum süresi, sıkışık şut, sayı yendi, ribaund kaçtı, süre doldu…). Koç mesajı detail'den seçilir.
 */
export type ScenarioResult = { kind: 'success' | 'alt' | 'fail'; reason: string; detail?: FailDetail } | null;
export const FAIL_DETAILS = ['intercepted', 'stolen', 'teamTurnover', 'outOfBounds', 'shotClock', 'contestedShot', 'oppScore', 'oppRebound', 'manCatch', 'timeout', 'timeoutDefense'] as const;
export type FailDetail = (typeof FAIL_DETAILS)[number];

const byId = (s: MatchState, id: PlayerId) => s.players.find((p) => p.id === id)!;
const holder = (s: MatchState): Player | null => (s.ball.kind === 'held' ? byId(s, s.ball.holder) : null);
export const scenarioRoles = (sc: MatchScenario): PlayerId[] => sc.roles ?? ['h1'];

/** Senaryoyu kurar: maçı oluşturur, oyuncuları yerleştirir, topu verir. `user`: kontrol edilen oyuncu. */
export function startScenario(sc: MatchScenario, seed = 1, userId?: PlayerId): { s: MatchState; mem: ScenarioMem } {
  const uid = userId && scenarioRoles(sc).includes(userId) ? userId : scenarioRoles(sc)[0]!;
  const s = createMatch({ format: sc.format, difficulty: sc.opp, coach: 'intermediate', targetScore: 99, gameSeconds: sc.seconds + 30, shotClock: 24, seed, rules: 'arcade', switching: false });
  s.possession = sc.offense;
  if (sc.score) s.score = { ...sc.score };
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
  setHuman(s, byId(s, uid));
  s.ball = { kind: 'held', holder: sc.ball };
  s.lastTouch = sc.offense;
  for (const p of s.players) if (p.team !== sc.offense && !sc.start[p.id]) p.pos = defenseSpot(s, p);
  const b = byId(s, sc.ball);
  s.ballPos = { ...b.pos };
  if (sc.shotClock) s.shotClock = sc.shotClock;
  // Hücumcu: yerinde kalır. Savunmacı: yalnızca top oyuna girene kadar (çizgi dışı).
  for (const id of sc.anchors ?? []) { const a = byId(s, id); if (a.id !== uid) a.anchor = { ...a.pos }; }
  // Savunma sertliği: kolayda savunmacılar yavaş ve beceriksiz, zorda sıkı.
  const k = { easy: 0.55, normal: 0.85, hard: 1.1 }[sc.opp];
  for (const p of s.players) if (p.team === 'away') {
    // Başlangıçta kısa bir süre top çalma yok: çocuk durumu görüp karar verebilsin.
    p.stealCooldown = 2.0;
    p.skill = { ...p.skill, defense: Math.min(1, p.skill.defense * k), speed: Math.min(1, p.skill.speed * (0.85 + 0.15 * k)) };
  }
  if (sc.inbound) {
    setupInbound(s, 'home', sc.inbound);
    const inb = byId(s, sc.inbounder ?? uid);
    const prev = s.inbounder ? byId(s, s.inbounder) : null;
    if (prev && prev !== inb) prev.setTarget = null;
    s.inbounder = inb.id;
    inb.pos = { ...sc.inbound };
    inb.setTarget = { ...sc.inbound };
    s.ball = { kind: 'held', holder: inb.id };
    s.ballPos = { ...inb.pos };
    // Kullanıcı top çıkarıyorsa karar verene kadar bekle; yapay zekâ çıkarıyorsa birkaç saniye sonra atar.
    s.phaseUntil = s.time + (inb.id === uid ? 30 : 2.5);
  }
  if (sc.missedShot) {
    shoot(s, byId(s, sc.missedShot));
    const shot = s.ball as MatchState['ball'];
    if (shot.kind === 'shot') shot.made = false;
  }
  s.events = [];
  const mem: ScenarioMem = {
    user: uid, t0: s.time, ev: 0, pass: null, catches: [], scores: [], openLengths: [], teamPasses: 0, lastPass: null,
    hadBall: holder(s)?.id ?? null, drove: false, screener: null, spaced: 0, reach: new Map(),
    helps0: s.metrics.helps, def0: { good: s.metrics.defenseGood, total: s.metrics.defenseTotal }, shotSeen: -1,
    helpAt: -99, manCatchAt: -99, nearMan: 0, defFrames: 0, sides: new Set(), touched: false, flags: new Set(),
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
  const me = byId(s, mem.user);
  const f = mem.flags;
  const dt = 1 / 60;
  const mine = (id: PlayerId) => id === mem.user;
  const home = (id: PlayerId) => id.startsWith('h');
  // Olaylar → bayraklar. Hangi olay gerçekleştiyse onun bayrağı konur (koç mesajı buna göre).
  for (; mem.ev < s.events.length; mem.ev++) {
    const e = s.events[mem.ev]!;
    if (e.kind === 'score') {
      if (e.team === 'home') mem.scores.push(e);
      else f.add('oppScore');
    } else if (e.kind === 'passCaught') {
      if (home(e.from)) {
        mem.teamPasses++;
        for (const { x } of [e.start, e.end]) {
          if (x < 5.5) mem.sides.add('L');
          if (x > 9.5) mem.sides.add('R');
        }
        if (mine(e.from) || mine(e.to)) mem.touched = true;
        if (mine(e.from)) {
          mem.lastPass = e;
          const pass = mem.pass;
          if (pass?.at === e.startedAt && pass.open) {
            f.add('passOpen');
            f.add('passOpen:' + e.to);
            mem.openLengths.push(dist(e.start, e.end));
            if (dist(e.end, BASKET) < 3.2) f.add('feedPost');
            if (pass.drove) f.add('driveKick');
            if (pass.screener) f.add('screenThen');
            if (pass.screener === e.to) f.add('screenPass');
          }
        }
        if (mine(e.to)) {
          mem.catches.push(e);
          if (mem.lastPass?.to === e.from && e.at - mem.lastPass.at <= 4) f.add('giveGo');
        }
      } else if (e.to === me.matchup && sc.offense === 'away') {
        f.add('manCatch');
        mem.manCatchAt = e.at;
      }
    } else if (e.kind === 'steal') {
      if (home(e.by)) {
        f.add('stop');
        if (mine(e.by)) f.add('stealUser');
      } else {
        f.add('turnover');
        f.add(mine(e.from) ? (e.pass ? 'intercepted' : 'stolen') : 'teamTurnover');
      }
    } else if (e.kind === 'rebound') {
      if (home(e.by)) {
        f.add(mine(e.by) ? 'reboundUser' : 'reboundTeam');
        if (sc.offense === 'away') f.add('stop');
      } else f.add('oppRebound');
    } else if (e.kind === 'screen' && mine(e.for)) mem.screener = e.by;
    else if (e.kind === 'outOfBounds') {
      if (e.team === 'away' && sc.offense === 'home') {
        f.add('turnover');
        f.add('outOfBounds');
      } else if (sc.offense === 'away') f.add('stop');
    } else if (e.kind === 'shotClock') {
      if (e.team === 'home') {
        f.add('turnover');
        f.add('shotClock');
      } else f.add('stop');
    }
  }
  // Pas: atıldığı an açık mıydı?
  if (s.ball.kind === 'pass' && mem.pass?.at !== s.ball.t0 && mine(s.ball.from)) {
    const from = byId(s, s.ball.from);
    const to = byId(s, s.ball.to);
    mem.pass = {
      open: laneClearance(s, from, to) >= 1.0 && nearestOpponentDist(s, to) >= 1.5,
      at: s.ball.t0, drove: mem.drove, screener: mem.screener,
    };
  }
  const h = holder(s);
  if (h && h.id !== mem.hadBall) {
    mem.drove = false;
    if (h.team === 'away') {
      mem.teamPasses = 0;
      mem.lastPass = null;
      mem.screener = null;
      mem.sides.clear();
      mem.touched = false;
    }
    mem.hadBall = h.id;
  }
  if (mem.lastPass && s.time - mem.lastPass.startedAt <= 2 && dist(me.pos, mem.lastPass.start) > 1.6) f.add('movedAfterPass');
  if (h && mine(h.id) && dist(me.pos, BASKET) < 4.5) mem.drove = true;
  if (h && mine(h.id) && mem.screener && dist(me.pos, BASKET) < 4) f.add('screenThen');
  // Şut
  if (s.ball.kind === 'shot' && mine(s.ball.shooter) && mem.shotSeen !== s.ball.t0) {
    mem.shotSeen = s.ball.t0;
    const c = nearestOpponentDist(s, me);
    f.add(c >= 1.8 ? 'openShot' : c < 1.2 ? 'contestedShot' : 'okShot');
  }
  // Boşluk ve yer
  if (h && h.team === 'home' && !mine(h.id)) {
    const mates = s.players.filter((p) => p.team === 'home' && !mine(p.id));
    const near = Math.min(...mates.map((m) => dist(m.pos, me.pos)));
    const inPaint = Math.abs(me.pos.x - 7.5) < 2.45 && me.pos.y < 5.8;
    const afterPass = sc.success.some((c) => c.k === 'all' && c.of.some((part) => part.k === 'movedAfterPass'));
    if (near >= 3.5 && !inPaint && (!afterPass || mem.lastPass)) mem.spaced += dt;
  }
  // Savunma: yardım, dönüş, closeout
  if (sc.offense === 'away') {
    if (s.metrics.helps > mem.helps0 && mem.helpAt < 0) mem.helpAt = s.time;
    const man = byId(s, me.matchup);
    mem.defFrames++;
    if (dist(me.pos, man.pos) < 3) mem.nearMan++;
    if (mem.helpAt > 0 && s.time - mem.helpAt <= 2.5 && dist(me.pos, defenseSpot(s, me)) < 1.6 && dist(me.pos, man.pos) < 3) f.add('recovered');
    if (mem.manCatchAt > 0 && s.time - mem.manCatchAt <= 1.6 && dist(me.pos, man.pos) < 1.6) f.add('closeout');
  }
  const allConds = (list: Cond[]): Cond[] => list.flatMap((c) => (c.k === 'all' ? allConds(c.of) : [c]));
  for (const c of new Set(allConds(sc.success.concat(sc.alt ?? [])))) {
    if (c.k === 'reach') mem.reach.set(c, dist(me.pos, c.at) <= c.r ? (mem.reach.get(c) ?? 0) + dt : 0);
  }

  const elapsed = s.time - mem.t0;
  const expired = elapsed >= sc.seconds;
  const has = (c: Cond): boolean => {
    switch (c.k) {
      case 'passOpen': return f.has(c.to ? 'passOpen:' + c.to : 'passOpen');
      case 'catch': return mem.catches.some((e) => (c.near === undefined || dist(e.end, BASKET) < c.near) && (!c.short || dist(e.start, e.end) <= 6.5));
      case 'score':
        return mem.scores.some((e) => (c.by === 'team' || mine(e.by))
          && e.at - mem.t0 <= (c.within ?? sc.seconds)
          && e.at - mem.t0 >= (c.after ?? 0)
          && (c.pts === undefined || e.points === c.pts));
      case 'keep': return expired && s.possession === sc.offense && !f.has('turnover') && !f.has('oppRebound');
      case 'rebound': return f.has(c.by === 'user' ? 'reboundUser' : 'reboundTeam') || (c.by === 'team' && f.has('reboundUser'));
      case 'openShot': return f.has('openShot');
      case 'screenThen': return f.has('screenThen');
      case 'screenPass': return f.has('screenPass');
      case 'driveKick': return f.has('driveKick');
      case 'driveTo': return !!h && mine(h.id) && dist(me.pos, c.at) <= c.r;
      case 'movedAfterPass': return f.has('movedAfterPass');
      case 'giveGo': return f.has('giveGo');
      case 'teamPasses': return mem.teamPasses >= c.n && !f.has('turnover');
      case 'longPass': return mem.openLengths.some((len) => len >= c.min);
      case 'feedPost': return f.has('feedPost');
      case 'swing': return mem.sides.has('L') && mem.sides.has('R') && mem.touched;
      case 'spaced': return mem.spaced >= c.secs;
      case 'reach': return (mem.reach.get(c) ?? 0) >= c.secs;
      case 'helped': return s.metrics.helps > mem.helps0;
      case 'recovered': return f.has('recovered');
      case 'closeout': return f.has('closeout');
      case 'stealUser': return f.has('stealUser');
      case 'stop': return f.has('stop') && !f.has('oppScore');
      case 'denyCatch': return expired && !f.has('manCatch') && mem.defFrames > 0 && mem.nearMan / mem.defFrames >= 0.7;
      case 'hold': return expired && (c.min === undefined || defendRatio(s, mem) >= c.min);
      case 'all': return c.of.every(has);
    }
  };
  for (const c of sc.fail) if (f.has(c.k)) return { kind: 'fail', reason: c.k, detail: failDetail(c.k, f) };
  for (const c of sc.success) if (has(c)) return { kind: 'success', reason: c.k };
  for (const c of sc.alt ?? []) if (has(c)) return { kind: 'alt', reason: c.k };
  if (expired) {
    return { kind: 'fail', reason: 'timeout', detail: sc.offense === 'away' ? 'timeoutDefense' : 'timeout' };
  }
  return null;
}

/** Başarısızlığın gerçek nedeni (koç yalnızca gerçekleşen olay için konuşur). */
function failDetail(k: FailCond['k'], f: Set<string>): FailDetail {
  if (k === 'turnover') return f.has('intercepted') ? 'intercepted' : f.has('stolen') ? 'stolen' : f.has('outOfBounds') ? 'outOfBounds' : f.has('shotClock') ? 'shotClock' : 'teamTurnover';
  return k;
}

/** Savunmada doğru yerde geçen süre oranı (koçun ölçüsüyle aynı). */
export function defendRatio(s: MatchState, mem: ScenarioMem): number {
  const total = s.metrics.defenseTotal - mem.def0.total;
  return total > 0 ? (s.metrics.defenseGood - mem.def0.good) / total : 0;
}

export { SCENARIOS, findScenario } from './scenarios';
