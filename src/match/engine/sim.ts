import { add, dist, distToSegment, scale, sub, unit, type Point } from '../../lib/geom';
import { BASKET, BOUNDS, CHECK_SPOT, COURT_RECT, FT_SPOT, LANE_SPOTS, RIM_HEIGHT, SPACING_SPOTS, clampToCourt, inboundSpot, isOut, shotPoints } from './court';
import {
  aiTarget, byId, defenseSpot, handlerDecision, helpNeeded, holderOf, nearestOpponentDist, opponents, screenSpot, spacingSpot, teammates,
} from './ai';
import { updateCoach } from './coach';
import type { Format, Input, MatchConfig, MatchState, Player, PlayerId, PlayerStats, Restart, TeamId } from './types';

/** Simülasyon adımı (sn). Motor sabit adımla ilerler: aynı tohum + aynı girdi → aynı maç. */
export const STEP = 1 / 60;
const PASS_SPEED = 11;
export const RUN_SPEED = 4.6;
const CATCH_RADIUS = 1.3;
const GRAB_RADIUS = 0.75;

export const DEFAULT_CONFIG: MatchConfig = {
  format: '2v2',
  difficulty: 'easy',
  coach: 'beginner',
  targetScore: 11,
  gameSeconds: 240,
  shotClock: 14,
  seed: 1,
  rules: 'standard',
  switching: false,
};

const emptyStats = (): PlayerStats => ({ pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, ast: 0, reb: 0, stl: 0, tov: 0, passes: 0, pf: 0, ftm: 0, fta: 0 });

/** Tohumlu rastgele sayı (mulberry32); durum MatchState içinde saklanır. */
export function rand(s: MatchState): number {
  s.rngState = (s.rngState + 0x6d2b79f5) >>> 0;
  let t = s.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const PER_TEAM: Record<Format, number> = { '1v1': 1, '2v2': 2, '3v3': 3 };

function makePlayer(id: PlayerId, team: TeamId, number: number, matchup: PlayerId, human: boolean, cfg: MatchConfig): Player {
  // Rakip takım zorluğa göre biraz daha iyi/kötü; kullanıcının takımı sabit.
  const aiBoost = team === 'away' ? { easy: -0.12, normal: 0, hard: 0.1 }[cfg.difficulty] : 0;
  const base = 0.6 + aiBoost;
  return {
    id, team, number, matchup, human,
    pos: { x: 7.5, y: 9 }, vel: { x: 0, y: 0 }, facing: { x: 0, y: -1 },
    skill: { shoot: base, pass: base, defense: base, speed: 0.85 + aiBoost * 0.5 },
    cutUntil: 0, stealCooldown: 0, holdTime: 0, aiTarget: null,
    action: { kind: 'none', at: -9 },
    screen: null, hungUntil: 0, burstUntil: 0, burstDir: { x: 0, y: 0 }, setTarget: null,
  };
}

export function createMatch(partial: Partial<MatchConfig> = {}): MatchState {
  const config = { ...DEFAULT_CONFIG, ...partial };
  const n = PER_TEAM[config.format];
  const homeIds = (['h1', 'h2', 'h3'] as const).slice(0, n);
  const awayIds = (['a1', 'a2', 'a3'] as const).slice(0, n);
  const players: Player[] = [
    ...homeIds.map((id, i) => makePlayer(id, 'home', [7, 11, 23][i]!, awayIds[i]!, i === 0, config)),
    ...awayIds.map((id, i) => makePlayer(id, 'away', [4, 9, 15][i]!, homeIds[i]!, false, config)),
  ];
  const stats = Object.fromEntries(players.map((p) => [p.id, emptyStats()])) as Record<PlayerId, PlayerStats>;
  const s: MatchState = {
    config,
    time: 0,
    gameClock: config.gameSeconds,
    shotClock: config.shotClock,
    phase: 'check',
    phaseUntil: 1.2,
    possession: 'home',
    players,
    ball: { kind: 'dead' },
    ballPos: { ...CHECK_SPOT },
    ballZ: 1,
    score: { home: 0, away: 0 },
    stats,
    metrics: { openPasses: 0, contestedShots: 0, openShots: 0, movedAfterPass: 0, stoodAfterPass: 0, spacingGood: 0, spacingTotal: 0, defenseGood: 0, defenseTotal: 0, helps: 0 },
    lastPass: null,
    events: [{ kind: 'start', at: 0 }],
    coachTip: null,
    coachLog: [],
    coachMemory: {},
    ghost: null,
    winner: null,
    rngState: config.seed >>> 0,
    next: null,
    ft: null,
    inbounder: null,
    lastTouch: null,
    passOptions: [],
    teach: null,
  };
  setupCheck(s, 'home', true);
  return s;
}

const other = (t: TeamId): TeamId => (t === 'home' ? 'away' : 'home');

function resetPossessionState(s: MatchState) {
  s.shotClock = s.config.shotClock;
  s.lastPass = null;
  s.coachMemory['ai:mood'] = rand(s);
  s.coachMemory['ai:passes'] = 0;
  s.coachMemory['ai:pnr'] = 0;
  for (const p of s.players) {
    p.holdTime = 0;
    p.cutUntil = 0;
    p.screen = null;
    p.hungUntil = 0;
    p.burstUntil = 0;
    touchCount(s, p.id, true);
  }
}

/** Hücum başına topa dokunma sayısı (yapay zekâ herkesi oyuna katmak için kullanır). */
export function touchCount(s: MatchState, id: PlayerId, reset = false): number {
  if (reset) s.coachMemory['touch:' + id] = 0;
  return s.coachMemory['touch:' + id] ?? 0;
}

/**
 * Top kontrolü (check): hücum tepeden başlar. Oyuncular yeni yerlerine YÜRÜR (ışınlanma yok);
 * instant=true sadece maç başında. Yarım saha sokak kuralı; resmî kural değildir.
 */
export function setupCheck(s: MatchState, team: TeamId, instant = false) {
  s.possession = team;
  s.phase = 'check';
  s.phaseUntil = s.time + (instant ? 1.2 : 1.8);
  s.next = null;
  s.ft = null;
  s.inbounder = null;
  resetPossessionState(s);
  const offense = s.players.filter((p) => p.team === team);
  const handler = handlerFor(s, team);
  const spots = [SPACING_SPOTS[1]!, SPACING_SPOTS[0]!, SPACING_SPOTS[2]!];
  let k = 0;
  for (const p of offense) {
    p.setTarget = p === handler ? { ...CHECK_SPOT } : { ...spots[k++]! };
    p.aiTarget = p === handler ? null : { ...p.setTarget };
  }
  s.ball = { kind: 'held', holder: handler.id };
  s.lastTouch = team;
  for (const d of s.players.filter((p) => p.team !== team)) d.setTarget = null; // savunma adamını takip eder
  if (instant) {
    for (const p of s.players) {
      if (p.setTarget) p.pos = { ...p.setTarget };
      p.vel = { x: 0, y: 0 };
    }
    for (const d of s.players.filter((p) => p.team !== team)) d.pos = defenseSpot(s, d);
  }
  s.ballPos = { ...handler.pos };
  s.ballZ = 1;
  s.events.push({ kind: 'check', team, at: s.time });
}

/** Hücumu kim başlatır: kullanıcının takımında (eğitim maçı) kullanıcı; yoksa 1 numara. */
function handlerFor(s: MatchState, team: TeamId): Player {
  const offense = s.players.filter((p) => p.team === team);
  return offense.find((p) => p.human) ?? offense[0]!;
}

/** Top çıkarma: top saha dışından (en yakın kenar noktası) oyuna girer. */
export function setupInbound(s: MatchState, team: TeamId, spot: Point) {
  s.possession = team;
  s.phase = 'inbound';
  s.phaseUntil = s.time + 2.2;
  s.next = null;
  resetPossessionState(s);
  const offense = s.players.filter((p) => p.team === team);
  // Top çıkaran: kullanıcı değilse, kenara en yakın yapay zekâ oyuncusu (tek kişilikse kendisi).
  const ai = offense.filter((p) => !p.human);
  const inb = (ai.length && offense.length > 1 ? ai : offense).sort((a, b) => dist(a.pos, spot) - dist(b.pos, spot))[0]!;
  s.inbounder = inb.id;
  inb.setTarget = { ...spot };
  for (const p of offense) if (p !== inb) p.setTarget = null;
  s.ball = { kind: 'held', holder: inb.id };
  s.lastTouch = team;
}

/** Serbest atış dizilişi: atıcı çizgide, diğerleri koridorda (savunma potaya yakın yerlerde). */
function setupFreeThrow(s: MatchState, shooter: PlayerId, total: number) {
  const sh = byId(s, shooter);
  s.possession = sh.team;
  s.phase = 'freethrow';
  s.next = null;
  s.ft = { shooter, left: total, total, readyAt: s.time + 1.6 };
  s.ball = { kind: 'held', holder: shooter };
  sh.setTarget = { ...FT_SPOT };
  const def = s.players.filter((p) => p.team !== sh.team);
  const off = s.players.filter((p) => p.team === sh.team && p.id !== shooter);
  def.forEach((p, i) => (p.setTarget = { ...LANE_SPOTS[i % 2 === 0 ? 0 : 1]!, y: LANE_SPOTS[0]!.y + Math.floor(i / 2) * 1.6 }));
  off.forEach((p, i) => (p.setTarget = { ...LANE_SPOTS[i % 2 === 0 ? 2 : 3]! }));
  for (const p of s.players) {
    p.holdTime = 0;
    p.screen = null;
  }
}

/** Ölü top: kısa ara, sonra `next` ile oyun yeniden başlar. */
function deadBall(s: MatchState, next: Restart, delay = 1.0) {
  s.phase = 'scored';
  s.phaseUntil = s.time + delay;
  s.next = next;
  s.ball = { kind: 'dead' };
  s.possession = next.kind === 'ft' ? byId(s, next.shooter).team : next.team;
}

function shotChance(s: MatchState, p: Player): number {
  const d = dist(p.pos, BASKET);
  let c = d < 1.6 ? 0.72 : d < 4 ? 0.52 : d < 6.75 ? 0.42 : Math.max(0.05, 0.34 - (d - 6.9) * 0.08);
  const contest = nearestOpponentDist(s, p);
  c *= contest < 0.9 ? 0.45 : contest < 1.8 ? 0.72 : contest < 2.6 ? 0.9 : 1;
  if (Math.hypot(p.vel.x, p.vel.y) > 3 && d > 2) c *= 0.85;
  c *= 0.7 + 0.6 * p.skill.shoot;
  if (p.team === 'home') c *= { easy: 1.15, normal: 1, hard: 0.95 }[s.config.difficulty];
  return Math.min(0.92, Math.max(0.03, c));
}

/** Şut çubuğu: ideal bölgeye (0,65–0,85) yakın bırakmak isabeti artırır (lonski67/hoops'taki güç çubuğu fikri). */
export function powerFactor(power: number | undefined): number {
  if (power === undefined) return 1;
  const d = Math.abs(power - 0.75);
  return d < 0.1 ? 1.2 : d < 0.2 ? 1.0 : 0.6;
}

function reboundSpotFor(s: MatchState, from: Point): Point {
  // Kaçan şut çoğunlukla karşı tarafa, 1,5–3 m uzağa düşer.
  const side = from.x < 7.5 ? 1 : -1;
  const ang = (rand(s) - 0.5) * 1.2;
  const r = 1.5 + rand(s) * 1.5;
  return clampToCourt({ x: BASKET.x + side * Math.cos(ang) * r, y: BASKET.y + Math.abs(Math.sin(ang)) * r + 0.6 });
}

export function shoot(s: MatchState, p: Player, power?: number) {
  const points = shotPoints(p.pos);
  const chance = Math.min(0.95, shotChance(s, p) * powerFactor(power));
  let made = rand(s) < chance;
  const st = s.stats[p.id];
  const contestDist = nearestOpponentDist(s, p);
  if (p.human) {
    if (contestDist < 1.2) s.metrics.contestedShots++;
    else if (contestDist > 2.2) s.metrics.openShots++;
  }
  // Şut faulü (kurallı oyunda): savunmacı çok yakınken atılan şutta küçük olasılık.
  let and1 = false;
  if (s.config.rules === 'standard' && contestDist < 0.8) {
    const fouler = opponents(s, p).sort((a, b) => dist(a.pos, p.pos) - dist(b.pos, p.pos))[0]!;
    if (rand(s) < 0.2) {
      foul(s, fouler, p, true);
      if (made) and1 = true;
      else {
        // Kaçan şutta faul: deneme sayılmaz, 2 ya da 3 serbest atış.
        s.ball = { kind: 'shot', shooter: p.id, start: { ...p.pos }, t0: s.time, dur: 0.75 + dist(p.pos, BASKET) * 0.06, made: false, points, reboundSpot: reboundSpotFor(s, p.pos) };
        s.coachMemory['pendingFt'] = points;
        p.action = { kind: 'shoot', at: s.time };
        p.holdTime = 0;
        s.lastTouch = p.team;
        return;
      }
    }
  }
  st.fga++;
  if (points === 3) st.tpa++;
  if (and1) made = true;
  const d = dist(p.pos, BASKET);
  s.ball = { kind: 'shot', shooter: p.id, start: { ...p.pos }, t0: s.time, dur: 0.75 + d * 0.06, made, points, reboundSpot: reboundSpotFor(s, p.pos), and1 };
  p.action = { kind: 'shoot', at: s.time };
  p.holdTime = 0;
  s.lastTouch = p.team;
}

function foul(s: MatchState, by: Player, on: Player, shooting: boolean) {
  s.stats[by.id].pf++;
  s.events.push({ kind: 'foul', by: by.id, on: on.id, shooting, at: s.time });
}

export function passTo(s: MatchState, from: Player, to: Player) {
  // Alıcının koşu yönüne biraz önden at.
  const d0 = dist(from.pos, to.pos);
  const dur = Math.max(0.25, d0 / PASS_SPEED);
  const end = clampToCourt(add(to.pos, scale(to.vel, dur * 0.8)));
  let interceptBy: PlayerId | null = null;
  for (const o of opponents(s, from)) {
    const dd = distToSegment(o.pos, from.pos, end);
    const along = dist(from.pos, o.pos) / Math.max(0.1, dist(from.pos, end));
    if (dd < 0.8 && along > 0.15 && along < 0.95) {
      const diff = o.team === 'away' ? { easy: 0.6, normal: 0.85, hard: 1 }[s.config.difficulty] : 0.9;
      const p = ((0.8 - dd) / 0.8) * 0.55 * (0.5 + o.skill.defense) * diff;
      if (rand(s) < p) {
        interceptBy = o.id;
        break;
      }
    }
  }
  s.ball = { kind: 'pass', from: from.id, to: to.id, start: { ...from.pos }, end, t0: s.time, dur, interceptBy };
  s.stats[from.id].passes++;
  s.coachMemory['ai:passes'] = (s.coachMemory['ai:passes'] ?? 0) + 1;
  if (from.human && nearestOpponentDist(s, to) > 2.0) s.metrics.openPasses++;
  s.lastPass = { from: from.id, to: to.id, at: s.time };
  s.lastTouch = from.team;
  from.action = { kind: 'pass', at: s.time };
  from.holdTime = 0;
  // Ver-kaç: yapay zekâ pas verdikten sonra çoğunlukla potaya kat eder, bazen boşluğa açılır.
  if (!from.human && rand(s) < 0.6) from.cutUntil = s.time + 1.4;
  if (from.screen) from.screen = null;
  if (from.human) {
    s.coachMemory.humanPassAt = s.time;
    s.coachMemory.humanPassX = from.pos.x;
    s.coachMemory.humanPassY = from.pos.y;
  }
}

/** Kullanıcının pas hedefi: hareket yönündeki ya da en boştaki arkadaş. */
export function humanPassTarget(s: MatchState, p: Player, move: Point): Player | null {
  const mates = teammates(s, p);
  if (!mates.length) return null;
  const m = Math.hypot(move.x, move.y);
  if (m > 0.3) {
    const dir = unit(move);
    return [...mates].sort((a, b) => {
      const da = unit(sub(a.pos, p.pos));
      const db = unit(sub(b.pos, p.pos));
      return db.x * dir.x + db.y * dir.y - (da.x * dir.x + da.y * dir.y);
    })[0]!;
  }
  return [...mates].sort((a, b) => nearestOpponentDist(s, b) - nearestOpponentDist(s, a))[0]!;
}

function grab(s: MatchState, p: Player) {
  s.ball = { kind: 'held', holder: p.id };
  p.holdTime = 0;
  p.action = { kind: 'catch', at: s.time };
  s.lastTouch = p.team;
  s.coachMemory['touch:' + p.id] = touchCount(s, p.id) + 1;
  // Oyuncu değiştirme açıksa: hücumda top kimdeyse kullanıcı onu yönetir.
  if (s.config.switching && p.team === 'home' && !p.human) setHuman(s, p);
}

/** Kullanıcının kontrol ettiği oyuncuyu değiştirir (aynı takımda). */
export function setHuman(s: MatchState, p: Player) {
  for (const q of s.players) if (q.team === p.team) q.human = q === p;
}

function score(s: MatchState, shooter: Player, points: number) {
  s.score[shooter.team] += points;
  const st = s.stats[shooter.id];
  st.pts += points;
  if (points >= 2) {
    st.fgm++;
    if (points === 3) st.tpm++;
  }
  const lp = s.lastPass;
  const assist = points >= 2 && lp && lp.to === shooter.id && s.time - lp.at < 4 ? lp.from : null;
  if (assist) s.stats[assist].ast++;
  s.events.push({ kind: 'score', team: shooter.team, points, by: shooter.id, assist, at: s.time });
  if (s.score[shooter.team] >= s.config.targetScore) {
    endGame(s, shooter.team);
    return true;
  }
  return false;
}

function endGame(s: MatchState, winner: TeamId | null) {
  s.phase = 'ended';
  s.winner = winner;
  s.ball = { kind: 'dead' };
  s.events.push({ kind: 'end', at: s.time });
}

function turnover(s: MatchState, by: Player, newTeam: TeamId) {
  s.stats[by.id].tov++;
  deadBall(s, { kind: 'check', team: newTeam }, 1.0);
}

/** Bir simülasyon adımı (STEP saniye). input: kullanıcının oyuncusu için. */
export function step(s: MatchState, input: Input): MatchState {
  if (s.phase === 'ended' || s.teach) return s;
  const dt = STEP;
  s.time += dt;

  if (s.phase === 'scored' && s.time >= s.phaseUntil && s.next) {
    const n = s.next;
    if (n.kind === 'check') setupCheck(s, n.team);
    else if (n.kind === 'inbound') setupInbound(s, n.team, n.spot);
    else setupFreeThrow(s, n.shooter, n.total);
  }
  if (s.phase === 'check' && s.time >= s.phaseUntil) {
    s.phase = 'live';
    for (const p of s.players) p.setTarget = null;
  }
  if (s.phase === 'inbound') updateInbound(s, input);
  if (s.phase === 'freethrow') updateFreeThrow(s, input);

  if (s.phase === 'live') {
    s.gameClock -= dt;
    s.shotClock -= dt;
    if (s.gameClock <= 0) {
      s.gameClock = 0;
      endGame(s, s.score.home === s.score.away ? null : s.score.home > s.score.away ? 'home' : 'away');
      return s;
    }
    if (s.shotClock <= 0 && (s.ball.kind === 'held' || s.ball.kind === 'pass')) {
      s.events.push({ kind: 'shotClock', team: s.possession, at: s.time });
      const h = holderOf(s) ?? byId(s, (s.ball as { from: PlayerId }).from);
      turnover(s, h, other(s.possession));
    }
  }

  if (s.phase === 'live') handleSwitchAndScreens(s, input);
  moveAll(s, input);
  if (s.phase === 'live') {
    updateBall(s, input);
    for (const p of s.players) p.stealCooldown = Math.max(0, p.stealCooldown - dt);
  } else if (s.ball.kind === 'held') {
    const h = byId(s, s.ball.holder);
    s.ballPos = add(h.pos, scale(h.facing, 0.35));
    s.ballZ = 1;
  } else if (s.ball.kind === 'shot') {
    updateBall(s, input); // serbest atış uçuşu
  }
  updateCoach(s, input);
  return s;
}

function updateInbound(s: MatchState, input: Input) {
  const inb = s.inbounder ? byId(s, s.inbounder) : null;
  if (!inb || s.ball.kind !== 'held') return;
  inb.holdTime += STEP;
  const ready = dist(inb.pos, inb.setTarget ?? inb.pos) < 0.4 && inb.holdTime > 1.0;
  const auto = s.time >= s.phaseUntil + (inb.human ? 2.5 : 0);
  if ((inb.human && input.pass && inb.holdTime > 0.6) || (ready && s.time >= s.phaseUntil - 0.8) || auto) {
    const mates = teammates(s, inb);
    const to = inb.human && Math.hypot(input.move.x, input.move.y) > 0.3 ? humanPassTarget(s, inb, input.move) : [...mates].sort((a, b) => nearestOpponentDist(s, b) - nearestOpponentDist(s, a))[0];
    s.phase = 'live';
    s.inbounder = null;
    inb.setTarget = null;
    if (to) passTo(s, inb, to);
  }
}

function updateFreeThrow(s: MatchState, input: Input) {
  const ft = s.ft;
  if (!ft || s.ball.kind !== 'held') return;
  const sh = byId(s, ft.shooter);
  if (s.time < ft.readyAt) return;
  // Kullanıcı atmayı unutursa 10 sn sonra kendiliğinden atar (oyun takılmasın).
  const go = sh.human ? input.shoot || s.time > ft.readyAt + 10 : s.time > ft.readyAt + 0.6;
  if (!go) return;
  const power = sh.human ? input.shotPower : undefined;
  const chance = Math.min(0.95, (0.55 + 0.3 * sh.skill.shoot) * powerFactor(power) * (sh.team === 'home' ? { easy: 1.15, normal: 1, hard: 0.95 }[s.config.difficulty] : 1));
  const made = rand(s) < chance;
  s.stats[sh.id].fta++;
  s.ball = { kind: 'shot', shooter: sh.id, start: { ...sh.pos }, t0: s.time, dur: 0.9, made, points: 1, reboundSpot: reboundSpotFor(s, sh.pos), ft: true };
  sh.action = { kind: 'shoot', at: s.time };
  ft.left--;
}

function handleSwitchAndScreens(s: MatchState, input: Input) {
  const me = s.players.find((p) => p.human && p.team === 'home');
  if (!me) return;
  // Oyuncu değiştir: savunmada topa en yakın arkadaşa geç.
  if (input.switchPlayer && s.config.switching && me.team !== s.possession) {
    const mates = s.players.filter((p) => p.team === me.team);
    const next = [...mates].sort((a, b) => dist(a.pos, s.ballPos) - dist(b.pos, s.ballPos))[0]!;
    if (next !== me) setHuman(s, next);
    else if (mates.length > 1) setHuman(s, mates[(mates.indexOf(me) + 1) % mates.length]!);
  }
  // Perde çağır: top sendeyken en yakın arkadaş gelip savunmacına perde yapar.
  if (input.callScreen && holderOf(s) === me) {
    const mate = teammates(s, me).sort((a, b) => dist(a.pos, me.pos) - dist(b.pos, me.pos))[0];
    if (mate) {
      mate.screen = { for: me.id, state: 'move', until: s.time + 3.5 };
      mate.cutUntil = 0;
    }
  }
  // Crossover: kısa süre hızlı ve yan yöne; yakındaki savunmacı bir an takılabilir.
  if (input.move2 && holderOf(s) === me && me.burstUntil < s.time - 0.8) {
    const m = Math.hypot(input.move.x, input.move.y) > 0.2 ? unit(input.move) : { x: -me.facing.y, y: me.facing.x };
    me.burstDir = m;
    me.burstUntil = s.time + 0.35;
    me.action = { kind: 'cross', at: s.time };
    const guard = opponents(s, me).find((o) => o.matchup === me.id);
    if (guard && dist(guard.pos, me.pos) < 1.6 && rand(s) < 0.55 - guard.skill.defense * 0.2) guard.hungUntil = s.time + 0.5;
  }
}

function moveAll(s: MatchState, input: Input) {
  const dt = STEP;
  const holder = holderOf(s);
  const live = s.phase === 'live';
  for (const p of s.players) {
    let desired: Point;
    const target = p.setTarget;
    if (p.human && s.inbounder !== p.id && s.phase !== 'freethrow' && (live || (Math.hypot(input.move.x, input.move.y) > 0.1 && (s.phase === 'check' || s.phase === 'inbound')))) {
      const m = Math.min(1, Math.hypot(input.move.x, input.move.y));
      const dir = m > 0.05 ? unit(input.move) : { x: 0, y: 0 };
      desired = scale(dir, m * RUN_SPEED * (input.sprint ? 1.25 : 1) * (p === holder ? 0.88 : 1));
      if (p.burstUntil > s.time) desired = scale(p.burstDir, RUN_SPEED * 1.5);
    } else if (s.phase === 'scored' && !target) {
      desired = { x: 0, y: 0 };
    } else if (!live && target) {
      // Ölü top: yeni yerine yürü.
      const to = sub(target, p.pos);
      const d = Math.hypot(to.x, to.y);
      desired = d > 0.05 ? scale(unit(to), Math.min(RUN_SPEED * 0.85, d * 3)) : { x: 0, y: 0 };
    } else if (p === holder && live && !p.human) {
      const dec = handlerDecision(s, p);
      desired = dec.kind === 'drive' ? scale(dec.dir, RUN_SPEED * 0.8 * p.skill.speed) : { x: 0, y: 0 };
    } else {
      // Topsuz hücumcu sıkı tutuluyorsa potaya kat eder (savunmacısından kurtulmak için).
      if (live && p.team === s.possession && holder && holder !== p && !p.screen && p.cutUntil < s.time - 2.2 && nearestOpponentDist(s, p) < 1.3 && holder.holdTime > 0.5) {
        p.cutUntil = s.time + 1.3;
      }
      const t = aiTarget(s, p);
      if (p.team === s.possession && p !== holder) p.aiTarget = t;
      const to = sub(t, p.pos);
      const d = Math.hypot(to.x, to.y);
      const defending = p.team !== s.possession;
      const speed = Math.min(RUN_SPEED * p.skill.speed * (defending ? 0.92 : 1), d * 3);
      desired = d > 0.05 ? scale(unit(to), speed) : { x: 0, y: 0 };
    }
    // Perdeye takılan savunmacı yavaşlar.
    if (p.hungUntil > s.time) desired = scale(desired, 0.2);
    const k = Math.min(1, dt * (p.team !== s.possession && !p.human ? 6 : 9));
    p.vel = { x: p.vel.x + (desired.x - p.vel.x) * k, y: p.vel.y + (desired.y - p.vel.y) * k };
    const outOk = s.inbounder === p.id;
    p.pos = outOk ? add(p.pos, scale(p.vel, dt)) : clampToCourt(add(p.pos, scale(p.vel, dt)));
    if (Math.hypot(p.vel.x, p.vel.y) > 0.3) p.facing = unit(p.vel);
    else if (p.team !== s.possession) p.facing = unit(sub(byId(s, p.matchup).pos, p.pos));
    else p.facing = unit(sub(holder && holder !== p ? holder.pos : BASKET, p.pos));
  }
  if (live) updateScreens(s);
  // Oyuncular üst üste binmesin.
  for (let i = 0; i < s.players.length; i++)
    for (let j = i + 1; j < s.players.length; j++) {
      const a = s.players[i]!;
      const b = s.players[j]!;
      const d = dist(a.pos, b.pos);
      if (d < 0.55 && d > 1e-6) {
        const push = scale(unit(sub(a.pos, b.pos)), (0.55 - d) / 2);
        a.pos = s.inbounder === a.id ? a.pos : clampToCourt(add(a.pos, push));
        b.pos = s.inbounder === b.id ? b.pos : clampToCourt(sub(b.pos, push));
      }
    }
}

/** Perde durumları: yerine varınca kurar; savunmacı içinden geçmeye çalışırsa takılır; sonra pota/açılma. */
function updateScreens(s: MatchState) {
  for (const p of s.players) {
    const sc = p.screen;
    if (!sc) continue;
    const forP = byId(s, sc.for);
    if (s.time > sc.until || p.team !== s.possession) {
      p.screen = null;
      continue;
    }
    if (sc.state === 'move' && dist(p.pos, screenSpot(s, p, forP)) < 0.45) {
      sc.state = 'set';
      sc.until = s.time + 1.4;
      p.action = { kind: 'screen', at: s.time };
      s.events.push({ kind: 'screen', by: p.id, for: forP.id, at: s.time });
    }
    if (sc.state === 'set') {
      const guard = opponents(s, p).find((o) => o.matchup === forP.id);
      if (guard && dist(guard.pos, p.pos) < 0.75 && guard.hungUntil < s.time) guard.hungUntil = s.time + 0.8;
      if (s.time > sc.until - 0.3 || dist(forP.pos, p.pos) > 2.4) {
        // Perdeden sonra: çoğunlukla potaya dön (roll), bazen açıl (pop).
        sc.state = rand(s) < 0.65 ? 'roll' : 'pop';
        sc.until = s.time + 1.6;
        if (sc.state === 'roll') p.cutUntil = s.time + 1.6;
      }
    }
  }
}

function updateBall(s: MatchState, input: Input) {
  const dt = STEP;
  const b = s.ball;
  if (b.kind === 'held') {
    const h = byId(s, b.holder);
    h.holdTime += dt;
    const moving = Math.hypot(h.vel.x, h.vel.y) > 0.4;
    s.ballPos = add(h.pos, scale(h.facing, 0.35));
    s.ballZ = moving ? 0.15 + Math.abs(Math.sin(s.time * 9)) * 0.85 : 1.0;
    if (h.human) {
      if (input.shoot) shoot(s, h, input.shotPower);
      else if (input.pass) {
        const to = humanPassTarget(s, h, input.move);
        if (to) passTo(s, h, to);
      }
    } else {
      const dec = handlerDecision(s, h);
      if (dec.kind === 'shoot') shoot(s, h);
      else if (dec.kind === 'pass') passTo(s, h, byId(s, dec.to));
      else if (dec.kind === 'screen') {
        const mate = byId(s, dec.by);
        mate.screen = { for: h.id, state: 'move', until: s.time + 3.5 };
        mate.cutUntil = 0;
        s.coachMemory['ai:pnr'] = (s.coachMemory['ai:pnr'] ?? 0) + 1;
      }
    }
    if (s.ball.kind !== 'held') return;
    // Top çalma: kullanıcı (düğmeyle) ya da yapay zekâ savunmacısı (yakınsa, küçük olasılıkla).
    for (const d of opponents(s, h)) {
      if (dist(d.pos, h.pos) > 1.15 || d.stealCooldown > 0) continue;
      let tryIt = false;
      let p = 0;
      if (d.human) {
        tryIt = input.steal;
        p = 0.32;
      } else if (moving || h.holdTime > 1) {
        const rate = { easy: 0.06, normal: 0.12, hard: 0.2 }[s.config.difficulty] * (h.human ? 1 : 0.6);
        tryIt = rand(s) < rate * dt * 4;
        p = 0.5 + d.skill.defense * 0.3;
      }
      if (!tryIt) continue;
      d.stealCooldown = 0.9;
      d.action = { kind: 'steal', at: s.time };
      const r = rand(s);
      if (r < p) {
        s.stats[d.id].stl++;
        s.events.push({ kind: 'steal', by: d.id, from: h.id, at: s.time });
        grab(s, d);
        turnover(s, h, d.team);
        return;
      }
      // Başarısız deneme: kurallı oyunda bazen faul (top hücumda kalır, kenardan çıkar), bazen top sekip serbest kalır.
      if (s.config.rules === 'standard' && r > 1 - 0.18) {
        foul(s, d, h, false);
        deadBall(s, { kind: 'inbound', team: h.team, spot: inboundSpot(h.pos) }, 1.2);
        return;
      }
      if (r > p && r < p + 0.12) {
        s.ball = { kind: 'loose', vel: scale(unit(sub(h.pos, d.pos)), 3), since: s.time };
        s.ballZ = 0.6;
        s.lastTouch = d.team;
        return;
      }
    }
    return;
  }
  if (b.kind === 'pass') {
    const f = Math.min(1, (s.time - b.t0) / b.dur);
    s.ballPos = { x: b.start.x + (b.end.x - b.start.x) * f, y: b.start.y + (b.end.y - b.start.y) * f };
    s.ballZ = 1.1 + Math.sin(Math.PI * f) * 0.4;
    if (b.interceptBy) {
      const o = byId(s, b.interceptBy);
      if (dist(o.pos, s.ballPos) < 0.7 || f >= 1) {
        s.stats[o.id].stl++;
        s.events.push({ kind: 'steal', by: o.id, from: b.from, at: s.time, pass: true });
        grab(s, o);
        turnover(s, byId(s, b.from), o.team);
      }
      return;
    }
    if (f >= 1) {
      const r = byId(s, b.to);
      if (dist(r.pos, b.end) < CATCH_RADIUS) {
        s.events.push({ kind: 'passCaught', from: b.from, to: r.id, startedAt: b.t0, at: s.time, start: b.start, end: { ...r.pos } });
        grab(s, r);
      } else s.ball = { kind: 'loose', vel: scale(unit(sub(b.end, b.start)), 2.5), since: s.time };
    }
    return;
  }
  if (b.kind === 'shot') {
    const f = Math.min(1, (s.time - b.t0) / b.dur);
    s.ballPos = { x: b.start.x + (BASKET.x - b.start.x) * f, y: b.start.y + (BASKET.y - b.start.y) * f };
    const apex = RIM_HEIGHT + 1.2 + dist(b.start, BASKET) * 0.08;
    s.ballZ = 2.1 * (1 - f) + RIM_HEIGHT * f + Math.sin(Math.PI * f) * (apex - (2.1 + RIM_HEIGHT) / 2);
    if (f >= 1) resolveShot(s, b);
    return;
  }
  if (b.kind === 'loose') {
    s.ballPos = add(s.ballPos, scale(b.vel, dt));
    b.vel = scale(b.vel, 0.96);
    const age = s.time - b.since;
    s.ballZ = Math.max(0.25, RIM_HEIGHT - age * 4) + Math.abs(Math.sin(age * 7)) * Math.max(0, 0.6 - age * 0.3);
    // Saha dışı: topa en son dokunan takımın rakibi kenardan çıkarır.
    if (isOut(s.ballPos)) {
      const team = s.lastTouch ? other(s.lastTouch) : other(s.possession);
      s.events.push({ kind: 'outOfBounds', team, at: s.time });
      deadBall(s, { kind: 'inbound', team, spot: inboundSpot(s.ballPos) }, 1.1);
      return;
    }
    if (s.ballZ > 2.2) return;
    const near = [...s.players].sort((a, c) => dist(a.pos, s.ballPos) - dist(c.pos, s.ballPos))[0]!;
    if (dist(near.pos, s.ballPos) < GRAB_RADIUS) {
      const offensive = near.team === s.possession;
      s.stats[near.id].reb++;
      s.events.push({ kind: 'rebound', by: near.id, offensive, at: s.time });
      grab(s, near);
      near.action = { kind: 'rebound', at: s.time };
      if (offensive) s.shotClock = s.config.shotClock;
      else deadBall(s, { kind: 'check', team: near.team }, 0.9);
    }
  }
}

function resolveShot(s: MatchState, b: Extract<MatchState['ball'], { kind: 'shot' }>) {
  const shooter = byId(s, b.shooter);
  if (b.ft) {
    s.events.push({ kind: 'freeThrow', by: shooter.id, made: b.made, at: s.time });
    if (b.made) {
      s.stats[shooter.id].ftm++;
      if (score(s, shooter, 1)) return;
    }
    const ft = s.ft;
    if (ft && ft.left > 0) {
      s.ball = { kind: 'held', holder: shooter.id };
      ft.readyAt = s.time + 1.0;
      return;
    }
    s.ft = null;
    if (b.made) deadBall(s, { kind: 'check', team: other(shooter.team) }, 1.0);
    else {
      // Son serbest atış kaçtı: top oyunda, ribaund mücadelesi.
      s.phase = 'live';
      for (const p of s.players) p.setTarget = null;
      s.ball = { kind: 'loose', vel: scale(sub(b.reboundSpot, BASKET), 1.6), since: s.time };
      s.ballZ = RIM_HEIGHT;
      s.lastTouch = shooter.team;
      s.shotClock = s.config.shotClock;
      s.events.push({ kind: 'rim', at: s.time });
    }
    return;
  }
  const pendingFt = s.coachMemory['pendingFt'];
  if (pendingFt) {
    // Kaçan şutta faul: serbest atışlar.
    delete s.coachMemory['pendingFt'];
    s.events.push({ kind: 'rim', at: s.time });
    deadBall(s, { kind: 'ft', shooter: shooter.id, total: pendingFt }, 1.0);
    return;
  }
  if (b.made) {
    if (score(s, shooter, b.points)) return;
    if (b.and1) deadBall(s, { kind: 'ft', shooter: shooter.id, total: 1 }, 1.4);
    else deadBall(s, { kind: 'check', team: other(shooter.team) }, 1.4);
    return;
  }
  s.events.push({ kind: 'miss', by: shooter.id, at: s.time });
  s.events.push({ kind: 'rim', at: s.time });
  const v = scale(sub(b.reboundSpot, BASKET), 1.6);
  s.ball = { kind: 'loose', vel: v, since: s.time };
  s.ballZ = RIM_HEIGHT;
  s.lastTouch = shooter.team;
  s.shotClock = s.config.shotClock;
}

/** Kullanıcının oyuncusu için önerilen yer (sanal koç, başlangıç seviyesi). */
export function suggestedSpot(s: MatchState, p: Player): Point | null {
  if (s.phase !== 'live') return null;
  if (s.ball.kind === 'held' && s.ball.holder === p.id) return null;
  if (p.team !== s.possession) {
    const help = helpNeeded(s);
    if (help && help.handler.id !== p.matchup) return help.spot;
    return defenseSpot(s, p);
  }
  if (s.ball.kind === 'loose' || s.ball.kind === 'shot') return null;
  return spacingSpot(s, p);
}

export { BOUNDS, COURT_RECT };
