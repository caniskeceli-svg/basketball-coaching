import { describe, expect, it } from 'vitest';
import { dist, sub, unit, type Point } from '../../lib/geom';
import { defenseSpot, helpNeeded, nearestOpponentDist, laneClearance } from '../engine/ai';
import { BASKET } from '../engine/court';
import type { Input, MatchState, Player } from '../engine/types';
import { SCENARIOS, startScenario, stepScenario, type MatchScenario, type ScenarioResult } from './index';

const idle: Input = { move: { x: 0, y: 0 }, pass: false, shoot: false, steal: false, sprint: false };
const toward = (from: Point, to: Point): Point => (dist(from, to) < 0.3 ? { x: 0, y: 0 } : unit(sub(to, from)));

/** Basit "kullanıcı botu": senaryonun hedefine göre makul bir oyuncu gibi davranır. */
function bot(sc: MatchScenario, s: MatchState, t: number, mem: { screenAt: number }): Input {
  const me = s.players.find((p) => p.id === 'h1')!;
  const mates = s.players.filter((p) => p.team === 'home' && p !== me);
  const flat = (l: MatchScenario['success']): MatchScenario['success'] => l.flatMap((c) => (c.k === 'all' ? flat(c.of) : [c]));
  const conds = flat(sc.success.concat(sc.alt ?? []));
  const want = (k: string) => conds.some((c) => c.k === k);
  const mine = s.ball.kind === 'held' && s.ball.holder === 'h1';
  const best = (): Player | undefined => [...mates].sort((a, b) => nearestOpponentDist(s, b) + laneClearance(s, me, b) - (nearestOpponentDist(s, a) + laneClearance(s, me, a)))[0];
  if (s.possession === 'away' && sc.offense === 'away') {
    if (want('denyCatch')) {
      // Pas yolunu kapat: adamla top arasında, adama yakın.
      const man = s.players.find((p) => p.id === me.matchup)!;
      const t2 = { x: man.pos.x + (s.ballPos.x - man.pos.x) * 0.2, y: man.pos.y + (s.ballPos.y - man.pos.y) * 0.2 };
      return { ...idle, move: toward(me.pos, t2), sprint: dist(me.pos, t2) > 1.5 };
    }
    const help = helpNeeded(s);
    const target = help && help.handler.id !== me.matchup ? help.spot : defenseSpot(s, me);
    return { ...idle, move: toward(me.pos, target), sprint: dist(me.pos, target) > 2 };
  }
  if (s.ball.kind === 'shot' || s.ball.kind === 'loose') return { ...idle, move: toward(me.pos, s.ballPos), sprint: true };
  if (mine) {
    const b = best();
    if (want('feedPost')) {
      const low = [...mates].sort((a, b) => dist(a.pos, BASKET) - dist(b.pos, BASKET))[0]!;
      return { ...idle, move: toward(me.pos, low.pos), pass: t > 0.4 };
    }
    if (want('longPass')) {
      const far = [...mates].sort((a, b) => dist(b.pos, me.pos) - dist(a.pos, me.pos))[0]!;
      return { ...idle, move: toward(me.pos, far.pos), pass: t > 0.4 };
    }
    const late = conds.find((c) => c.k === 'score' && c.after);
    if (late && late.k === 'score' && t < late.after! - 2.2) return { ...idle, move: { x: Math.sin(t * 2) * 0.6, y: 0.2 } };
    const three = conds.some((c) => c.k === 'score' && c.pts === 3);
    if (three) {
      if (dist(me.pos, BASKET) > 6.9 && nearestOpponentDist(s, me) >= 1.6) return { ...idle, shoot: true };
      const open3 = mates.find((m) => dist(m.pos, BASKET) > 6.9 && nearestOpponentDist(s, m) >= 2 && laneClearance(s, me, m) >= 1);
      if (open3 && t > 0.6) return { ...idle, move: toward(me.pos, open3.pos), pass: true };
      return { ...idle, move: toward(me.pos, { x: 2.4, y: 7.6 }), sprint: true };
    }
    if (want('hold') || want('keep')) {
      const opp = s.players.find((p) => p.team === 'away')!;
      const away = unit(sub(me.pos, opp.pos));
      return { ...idle, move: { x: away.x + Math.sin(t * 2) * 0.8, y: away.y * 0.5 + 0.3 }, sprint: true };
    }
    if (sc.inbound) return { ...idle, move: b ? toward(me.pos, b.pos) : idle.move, pass: t > 0.8 };
    if (want('openShot') && nearestOpponentDist(s, me) >= 1.8) return { ...idle, shoot: true };
    if (want('screenThen')) {
      if (mem.screenAt < 0) { mem.screenAt = t; return { ...idle, callScreen: true }; }
      if (t - mem.screenAt < 2.2) return { ...idle, move: { x: Math.sin(t * 3), y: 0 } };
      if (t - mem.screenAt < 3.0) return { ...idle, move: toward(me.pos, BASKET) };
      return { ...idle, move: b ? toward(me.pos, b.pos) : idle.move, pass: true };
    }
    const drive = conds.find((c) => c.k === 'driveTo');
    if (drive && drive.k === 'driveTo') return { ...idle, move: toward(me.pos, drive.at), sprint: true };
    if (want('screenPass')) {
      if (mem.screenAt < 0) { mem.screenAt = t; return { ...idle, callScreen: true }; }
      if (t - mem.screenAt < 2.6) return { ...idle, move: { x: Math.sin(t * 3), y: 0 } };
      const h2 = s.players.find((p) => p.id === 'h2')!;
      return { ...idle, move: toward(me.pos, h2.pos), pass: t - mem.screenAt > 3.2 };
    }
    if ((want('score') && !want('passOpen') && sc.format === '1v1') || (sc.id === 'rs-bire-sifir')) {
      return dist(me.pos, BASKET) < 2 ? { ...idle, shoot: true } : { ...idle, move: toward(me.pos, BASKET), sprint: true };
    }
    const onlyScore = conds.every((c) => c.k === 'score');
    if (onlyScore && !three) {
      const d = nearestOpponentDist(s, me);
      if (dist(me.pos, BASKET) < 2.2) return { ...idle, shoot: true };
      if (d < 1.0 && b && laneClearance(s, me, b) >= 1) return { ...idle, move: toward(me.pos, b.pos), pass: true };
      return { ...idle, move: toward(me.pos, BASKET), sprint: true };
    }
    if (want('driveKick') && dist(me.pos, BASKET) > 4.3) return { ...idle, move: toward(me.pos, { x: 5.4, y: 3.0 }), sprint: true };
    if (want('score') && dist(me.pos, BASKET) < 2) return { ...idle, shoot: true };
    if (t > 0.5) return { ...idle, move: b ? toward(me.pos, b.pos) : idle.move, pass: true };
    return idle;
  }
  // Topsuz hücum
  const reach = sc.success.concat(sc.alt ?? []).find((c) => c.k === 'reach');
  if (reach && reach.k === 'reach') return { ...idle, move: toward(me.pos, reach.at) };
  if (want('spaced')) return { ...idle, move: toward(me.pos, { x: 2.1, y: 6.4 }) };
  if (want('movedAfterPass')) return { ...idle, move: toward(me.pos, { x: 11.0, y: 8.6 }) };
  if (want('giveGo')) return { ...idle, move: toward(me.pos, { x: 7.2, y: 2.6 }), sprint: true };
  if (want('teamPasses')) return { ...idle, move: toward(me.pos, t % 4 < 2 ? { x: 7.5, y: 9.4 } : { x: 9.5, y: 9.4 }) };
  if (want('catch') && sc.success.some((c) => c.k === 'catch' && c.near)) return { ...idle, move: toward(me.pos, { x: 7.5, y: 2.4 }), sprint: true };
  if (want('catch') && sc.id === 'rs-destek') return { ...idle, move: toward(me.pos, { x: 10.6, y: 8.2 }) };
  if (want('catch')) return { ...idle, move: toward(me.pos, t < 0.8 ? BASKET : { x: 2.0, y: 7.4 }), sprint: t > 0.8 };
  return idle;
}

function play(sc: MatchScenario, seed: number, useBot: boolean): ScenarioResult {
  const { s, mem } = startScenario(sc, seed);
  const bm = { screenAt: -1 };
  for (let i = 0; i < 60 * (sc.seconds + 2); i++) {
    const r = stepScenario(sc, s, mem, useBot ? bot(sc, s, i / 60, bm) : idle);
    if (r) return r;
  }
  return null;
}

describe('maç motoru eğitim senaryoları', () => {
  it('Faz 2B hedefleri: toplam ≥ 51, Rising ve All-Star her biri ≥ 15', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(51);
    expect(SCENARIOS.filter((s) => s.academy === 'rising').length).toBeGreaterThanOrEqual(15);
    expect(SCENARIOS.filter((s) => s.academy === 'allstar').length).toBeGreaterThanOrEqual(15);
  });
  it('en az 20 senaryo, kimlikler benzersiz', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
  });
  for (const sc of SCENARIOS) {
    it(`${sc.id}: kurulum doğru (kullanıcı h1, top doğru oyuncuda, süre sınırlı)`, () => {
      const { s } = startScenario(sc, 1);
      expect(s.players.find((p) => p.id === 'h1')?.human).toBe(true);
      if (!sc.missedShot) expect(s.ball.kind === 'held' && s.ball.holder).toBe(sc.ball);
      const r = play(sc, 1, false);
      expect(r).not.toBeNull(); // her senaryo süre içinde biter
    });
    it(`${sc.id}: oynanabilir (bot 6 denemenin en az birinde başarıyor)`, () => {
      const results = [1, 2, 3, 4, 5, 6].map((seed) => play(sc, seed, true));
      expect(results.some((r) => r && r.kind !== "fail"), JSON.stringify(results)).toBe(true);
    });
  }
  it('hiçbir şey yapmamak hücum senaryolarının çoğunu çözmez', () => {
    const off = SCENARIOS.filter((s) => s.offense === 'home' && !s.success.some((c) => c.k === 'hold'));
    const solvedIdle = off.filter((sc) => [1, 2, 3].every((seed) => play(sc, seed, false)?.kind === 'success'));
    expect(solvedIdle.map((s) => s.id)).toEqual([]);
  });
});
