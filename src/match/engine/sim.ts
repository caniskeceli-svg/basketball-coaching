import { add, dist, distToSegment, scale, sub, unit, type Point } from '../../lib/geom';
import { BASKET, BOUNDS, CHECK_SPOT, RIM_HEIGHT, SPACING_SPOTS, clampToCourt, shotPoints } from './court';
import { aiTarget, byId, defenseSpot, handlerDecision, helpNeeded, holderOf, nearestOpponentDist, opponents, spacingSpot, teammates } from './ai';
import { updateCoach } from './coach';
import type { Format, Input, MatchConfig, MatchState, Player, PlayerId, PlayerStats, TeamId } from './types';

/** Simülasyon adımı (sn). Motor sabit adımla ilerler: aynı tohum + aynı girdi → aynı maç. */
export const STEP = 1 / 60;
const PASS_SPEED = 11;
const RUN_SPEED = 4.6;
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
};

const emptyStats = (): PlayerStats => ({ pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, ast: 0, reb: 0, stl: 0, tov: 0, passes: 0 });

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
    events: [],
    coachTip: null,
    coachLog: [],
    coachMemory: {},
    ghost: null,
    winner: null,
    rngState: config.seed >>> 0,
  };
  setupCheck(s, 'home');
  return s;
}

/** Top kontrolü (check): hücum tepeden başlar, savunma adamını bulur. Yarım saha kuralı. */
export function setupCheck(s: MatchState, team: TeamId) {
  s.possession = team;
  s.phase = 'check';
  s.phaseUntil = s.time + 1.2;
  s.shotClock = s.config.shotClock;
  const offense = s.players.filter((p) => p.team === team);
  const handler = offense[0]!;
  const spots = [SPACING_SPOTS[1]!, SPACING_SPOTS[0]!, SPACING_SPOTS[2]!];
  offense.forEach((p, i) => {
    p.pos = i === 0 ? { ...CHECK_SPOT } : { ...spots[i - 1]! };
    p.vel = { x: 0, y: 0 };
    p.holdTime = 0;
    p.cutUntil = 0;
    p.aiTarget = i === 0 ? null : { ...spots[i - 1]! };
  });
  s.ball = { kind: 'held', holder: handler.id };
  s.ballPos = { ...handler.pos };
  s.ballZ = 1;
  for (const d of s.players.filter((p) => p.team !== team)) {
    d.pos = defenseSpot(s, d);
    d.vel = { x: 0, y: 0 };
  }
  s.lastPass = null;
  s.coachMemory['ai:mood'] = rand(s);
  s.coachMemory['ai:passes'] = 0;
  s.events.push({ kind: 'check', team, at: s.time });
}

const other = (t: TeamId): TeamId => (t === 'home' ? 'away' : 'home');

function changePossession(s: MatchState, team: TeamId, delay = 0.9) {
  s.phase = 'scored';
  s.phaseUntil = s.time + delay;
  s.possession = team;
  s.ball = { kind: 'dead' };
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

export function shoot(s: MatchState, p: Player, power?: number) {
  const points = shotPoints(p.pos);
  const chance = Math.min(0.95, shotChance(s, p) * powerFactor(power));
  const made = rand(s) < chance;
  const st = s.stats[p.id];
  st.fga++;
  if (points === 3) st.tpa++;
  if (p.human) {
    if (nearestOpponentDist(s, p) < 1.2) s.metrics.contestedShots++;
    else if (nearestOpponentDist(s, p) > 2.2) s.metrics.openShots++;
  }
  // Kaçan şut çoğunlukla karşı tarafa, 1,5–3 m uzağa düşer.
  const side = p.pos.x < 7.5 ? 1 : -1;
  const ang = (rand(s) - 0.5) * 1.2;
  const r = 1.5 + rand(s) * 1.5;
  const reboundSpot = clampToCourt({ x: BASKET.x + side * Math.cos(ang) * r, y: BASKET.y + Math.abs(Math.sin(ang)) * r + 0.6 });
  const d = dist(p.pos, BASKET);
  s.ball = { kind: 'shot', shooter: p.id, start: { ...p.pos }, t0: s.time, dur: 0.75 + d * 0.06, made, points, reboundSpot };
  p.action = { kind: 'shoot', at: s.time };
  p.holdTime = 0;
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
  from.action = { kind: 'pass', at: s.time };
  from.holdTime = 0;
  // Ver-kaç: yapay zekâ pas verdikten sonra potaya kat eder (her zaman değil: boşluk da önemli).
  if (!from.human && rand(s) < 0.55) from.cutUntil = s.time + 1.3;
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
}

function score(s: MatchState, shooter: Player, points: 2 | 3) {
  s.score[shooter.team] += points;
  const st = s.stats[shooter.id];
  st.pts += points;
  st.fgm++;
  if (points === 3) st.tpm++;
  const lp = s.lastPass;
  const assist = lp && lp.to === shooter.id && s.time - lp.at < 4 ? lp.from : null;
  if (assist) s.stats[assist].ast++;
  s.events.push({ kind: 'score', team: shooter.team, points, by: shooter.id, assist, at: s.time });
  if (s.score[shooter.team] >= s.config.targetScore) {
    s.phase = 'ended';
    s.winner = shooter.team;
    s.events.push({ kind: 'end', at: s.time });
    return;
  }
  changePossession(s, other(shooter.team), 1.4);
}

function turnover(s: MatchState, by: Player, newTeam: TeamId) {
  s.stats[by.id].tov++;
  changePossession(s, newTeam, 1.0);
}

/** Bir simülasyon adımı (STEP saniye). input: kullanıcının oyuncusu (h1) için. */
export function step(s: MatchState, input: Input): MatchState {
  if (s.phase === 'ended') return s;
  const dt = STEP;
  s.time += dt;

  if (s.phase === 'scored' && s.time >= s.phaseUntil) setupCheck(s, s.possession);
  if (s.phase === 'check' && s.time >= s.phaseUntil) s.phase = 'live';

  if (s.phase === 'live') {
    s.gameClock -= dt;
    s.shotClock -= dt;
    if (s.gameClock <= 0) {
      s.gameClock = 0;
      s.phase = 'ended';
      s.winner = s.score.home === s.score.away ? null : s.score.home > s.score.away ? 'home' : 'away';
      s.events.push({ kind: 'end', at: s.time });
      return s;
    }
    if (s.shotClock <= 0 && (s.ball.kind === 'held' || s.ball.kind === 'pass')) {
      s.events.push({ kind: 'shotClock', team: s.possession, at: s.time });
      const h = holderOf(s) ?? byId(s, (s.ball as { from: PlayerId }).from);
      turnover(s, h, other(s.possession));
    }
  }

  moveAll(s, input);
  if (s.phase === 'live') {
    updateBall(s, input);
    for (const p of s.players) p.stealCooldown = Math.max(0, p.stealCooldown - dt);
  } else if (s.ball.kind === 'held') {
    const h = byId(s, s.ball.holder);
    s.ballPos = add(h.pos, scale(h.facing, 0.35));
  }
  updateCoach(s, input);
  return s;
}

function moveAll(s: MatchState, input: Input) {
  const dt = STEP;
  const holder = holderOf(s);
  for (const p of s.players) {
    let desired: Point;
    if (p.human) {
      const m = Math.min(1, Math.hypot(input.move.x, input.move.y));
      const dir = m > 0.05 ? unit(input.move) : { x: 0, y: 0 };
      desired = scale(dir, m * RUN_SPEED * (input.sprint ? 1.25 : 1) * (p === holder ? 0.88 : 1));
    } else if (s.phase === 'scored' || (s.phase === 'check' && p.team === s.possession)) {
      desired = { x: 0, y: 0 };
    } else if (p === holder && s.phase === 'live') {
      const dec = handlerDecision(s, p);
      desired = dec.kind === 'drive' ? scale(dec.dir, RUN_SPEED * 0.8 * p.skill.speed) : { x: 0, y: 0 };
    } else {
      // Topsuz hücumcu sıkı tutuluyorsa potaya kat eder (savunmacısından kurtulmak için).
      if (s.phase === 'live' && p.team === s.possession && holder && holder !== p && p.cutUntil < s.time - 2.2 && nearestOpponentDist(s, p) < 1.3 && holder.holdTime > 0.5) {
        p.cutUntil = s.time + 1.3;
      }
      const target = aiTarget(s, p);
      if (p.team === s.possession && !(p === holder)) p.aiTarget = target;
      const to = sub(target, p.pos);
      const d = Math.hypot(to.x, to.y);
      const defending = p.team !== s.possession;
      const speed = Math.min(RUN_SPEED * p.skill.speed * (defending ? 0.92 : 1), d * 3);
      desired = d > 0.05 ? scale(unit(to), speed) : { x: 0, y: 0 };
    }
    const k = Math.min(1, dt * (p.team !== s.possession && !p.human ? 6 : 9));
    p.vel = { x: p.vel.x + (desired.x - p.vel.x) * k, y: p.vel.y + (desired.y - p.vel.y) * k };
    p.pos = clampToCourt(add(p.pos, scale(p.vel, dt)));
    if (Math.hypot(p.vel.x, p.vel.y) > 0.3) p.facing = unit(p.vel);
    else if (p.team !== s.possession) p.facing = unit(sub(byId(s, p.matchup).pos, p.pos));
    else p.facing = unit(sub(BASKET, p.pos));
  }
  // Oyuncular üst üste binmesin.
  for (let i = 0; i < s.players.length; i++)
    for (let j = i + 1; j < s.players.length; j++) {
      const a = s.players[i]!;
      const b = s.players[j]!;
      const d = dist(a.pos, b.pos);
      if (d < 0.55 && d > 1e-6) {
        const push = scale(unit(sub(a.pos, b.pos)), (0.55 - d) / 2);
        a.pos = clampToCourt(add(a.pos, push));
        b.pos = clampToCourt(sub(b.pos, push));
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
      if (rand(s) < p) {
        s.stats[d.id].stl++;
        s.events.push({ kind: 'steal', by: d.id, from: h.id, at: s.time });
        grab(s, d);
        turnover(s, h, d.team);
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
        s.events.push({ kind: 'steal', by: o.id, from: b.from, at: s.time });
        grab(s, o);
        turnover(s, byId(s, b.from), o.team);
      }
      return;
    }
    if (f >= 1) {
      const r = byId(s, b.to);
      if (dist(r.pos, b.end) < CATCH_RADIUS) grab(s, r);
      else s.ball = { kind: 'loose', vel: scale(unit(sub(b.end, b.start)), 2), since: s.time };
    }
    return;
  }
  if (b.kind === 'shot') {
    const f = Math.min(1, (s.time - b.t0) / b.dur);
    s.ballPos = { x: b.start.x + (BASKET.x - b.start.x) * f, y: b.start.y + (BASKET.y - b.start.y) * f };
    const apex = RIM_HEIGHT + 1.2 + dist(b.start, BASKET) * 0.08;
    s.ballZ = 2.1 * (1 - f) + RIM_HEIGHT * f + Math.sin(Math.PI * f) * (apex - (2.1 + RIM_HEIGHT) / 2);
    if (f >= 1) {
      const shooter = byId(s, b.shooter);
      if (b.made) score(s, shooter, b.points);
      else {
        s.events.push({ kind: 'miss', by: shooter.id, at: s.time });
        const v = scale(sub(b.reboundSpot, BASKET), 1.6);
        s.ball = { kind: 'loose', vel: v, since: s.time };
        s.ballZ = RIM_HEIGHT;
        s.shotClock = s.config.shotClock;
      }
    }
    return;
  }
  if (b.kind === 'loose') {
    s.ballPos = clampToCourt(add(s.ballPos, scale(b.vel, dt)));
    b.vel = scale(b.vel, 0.96);
    const age = s.time - b.since;
    s.ballZ = Math.max(0.25, RIM_HEIGHT - age * 4) + Math.abs(Math.sin(age * 7)) * Math.max(0, 0.6 - age * 0.3);
    if (s.ballZ > 2.2) return;
    const near = [...s.players].sort((a, c) => dist(a.pos, s.ballPos) - dist(c.pos, s.ballPos))[0]!;
    if (dist(near.pos, s.ballPos) < GRAB_RADIUS) {
      const offensive = near.team === s.possession;
      s.stats[near.id].reb++;
      s.events.push({ kind: 'rebound', by: near.id, offensive, at: s.time });
      grab(s, near);
      if (offensive) s.shotClock = s.config.shotClock;
      else changePossession(s, near.team, 0.9);
    }
  }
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

export { BOUNDS };
