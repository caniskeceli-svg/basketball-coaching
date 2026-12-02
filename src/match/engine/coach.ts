import { dist } from '../../lib/geom';
import { BASKET } from './court';
import { defenseSpot, helpNeeded, holderOf, laneClearance, nearestOpponentDist, spacingSpot, teammates } from './ai';
import type { CoachTip, Input, MatchState, Player } from './types';

/**
 * Sanal koç: kullanıcının oyuncusunu izler, kısa ve destekleyici ipuçları verir.
 * Tek doğru karar varsaymaz: ipuçları "düşün", "dene" diliyle verilir; övgüler de var.
 * Seviyeler: beginner (öneri halkası + ipuçları + övgü), intermediate (sadece ipuçları,
 * daha seyrek), advanced/pro (maç sırasında ipucu yok; maç sonu özetinde değerlendirme).
 * Metinler tr.json'da: match.coach.<key>.
 */
export const TIP_SHOW = 3.4;
const SAME_KEY_GAP = 9;
const ANY_GAP = 3.8;

const human = (s: MatchState): Player => s.players.find((p) => p.human && p.team === 'home') ?? s.players.find((p) => p.human)!;

/** Başlangıç seviyesinde oyunu durdurup anlatılan hatalar ("dur ve öğret"). */
export const TEACHABLE = ['findMan', 'moveAfterPass', 'spacing', 'help', 'overHelp'] as const;
const TEACH_GAP = 25;

function say(s: MatchState, key: string, tone: CoachTip['tone']) {
  const mem = s.coachMemory;
  const last = mem['tip:' + key] ?? -99;
  const lastAny = mem.lastTip ?? -99;
  const level = s.config.coach;
  const gapMul = level === 'intermediate' ? 1.8 : 1;
  if (s.time - last < SAME_KEY_GAP * gapMul || s.time - lastAny < ANY_GAP * gapMul) return;
  if (level === 'intermediate' && tone === 'praise') return;
  mem['tip:' + key] = s.time;
  // Başlangıç seviyesinde önemli hatalarda oyun durur, koç kısaca anlatır ve tekrar deneme sunar.
  if (level === 'beginner' && tone === 'tip' && (TEACHABLE as readonly string[]).includes(key) && s.time - (mem.lastTeach ?? -99) > TEACH_GAP) {
    mem.lastTeach = s.time;
    s.teach = { key, at: s.time };
  }
  mem.lastTip = s.time;
  const tip: CoachTip = { key, at: s.time, tone };
  s.coachLog.push(tip);
  if (level === 'beginner' || level === 'intermediate') s.coachTip = tip;
}

/** Durum belli bir süre boyunca sürdü mü? (memory'de başlangıç zamanı tutulur) */
function sustained(s: MatchState, key: string, cond: boolean, secs: number): boolean {
  const mem = s.coachMemory;
  if (!cond) {
    delete mem['since:' + key];
    return false;
  }
  mem['since:' + key] ??= s.time;
  return s.time - mem['since:' + key]! >= secs;
}

export function updateCoach(s: MatchState, _input: Input) {
  const dt = 1 / 60;
  const me = human(s);
  if (s.coachTip && s.time - s.coachTip.at > TIP_SHOW) s.coachTip = null;
  s.ghost = null;
  s.passOptions = [];
  if (s.phase !== 'live') return;
  const mem = s.coachMemory;
  const holder = holderOf(s);
  const onOffense = me.team === s.possession;

  // Yeni olaylar: övgüler ve top kaybı.
  const from = mem.evIdx ?? 0;
  for (let i = from; i < s.events.length; i++) {
    const e = s.events[i]!;
    if (e.kind === 'score' && e.assist === me.id) say(s, 'goodPass', 'praise');
    else if (e.kind === 'score' && e.by === me.id) say(s, 'niceShot', 'praise');
    else if (e.kind === 'steal' && e.from === me.id) say(s, e.pass ? 'intercepted' : 'stolen', 'tip');
    else if (e.kind === 'outOfBounds' && e.team !== me.team && e.at - (mem.meHeld ?? -99) < 1.5) say(s, 'outOfBounds', 'tip');
    else if (e.kind === 'shotClock' && e.team === me.team) say(s, 'shotClock', 'tip');
    else if (e.kind === 'steal' && e.by === me.id) say(s, 'niceSteal', 'praise');
    else if (e.kind === 'rebound' && e.by === me.id) say(s, 'niceRebound', 'praise');
  }
  mem.evIdx = s.events.length;

  // Şut seçimi: kullanıcının şutu çıktığı an bir kez değerlendirilir.
  if (s.ball.kind === 'shot' && s.ball.shooter === me.id && mem.shotEval !== s.ball.t0) {
    mem.shotEval = s.ball.t0;
    const contest = nearestOpponentDist(s, me);
    const d = dist(me.pos, BASKET);
    if (contest < 1.2 && d > 3.5) {
      const mateOpen = teammates(s, me).some((m) => nearestOpponentDist(s, m) > 2.4);
      say(s, mateOpen ? 'betterShotPass' : 'betterShot', 'tip');
    }
  }

  // Riskli pas: kullanıcının pası atıldığı anda pas yolu kapalıysa (sonuç ne olursa olsun) bir kez.
  if (s.ball.kind === 'pass' && s.ball.from === me.id && mem.passEval !== s.ball.t0) {
    mem.passEval = s.ball.t0;
    const to = s.players.find((p) => p.id === (s.ball as { to: string }).to)!;
    if (!s.ball.interceptBy && laneClearance(s, me, to) < 0.8) say(s, 'riskyPass', 'tip');
  }
  if (holder?.id === me.id) mem.meHeld = s.time;

  // Ver-kaç: kullanıcı pas verdikten 1,5 sn sonra hareket etmiş mi?
  if (mem.humanPassAt !== undefined && s.time - mem.humanPassAt > 1.5) {
    const moved = dist(me.pos, { x: mem.humanPassX!, y: mem.humanPassY! }) > 1.6;
    if (moved) s.metrics.movedAfterPass++;
    else {
      s.metrics.stoodAfterPass++;
      say(s, 'moveAfterPass', 'tip');
    }
    delete mem.humanPassAt;
  }

  if (onOffense) {
    if (holder?.id === me.id) {
      // Pas seçenekleri (başlangıç ve orta seviyede sahada gösterilir).
      if (s.config.coach === 'beginner' || s.config.coach === 'intermediate') {
        s.passOptions = teammates(s, me).map((m) => ({ to: m.id, open: nearestOpponentDist(s, m) > 2 && laneClearance(s, me, m) > 1.0 }));
      }
      const pressured = nearestOpponentDist(s, me) < 1.3;
      if (me.holdTime > 1.2 && !pressured && nearestOpponentDist(s, me) > 2.4 && dist(me.pos, BASKET) < 5) say(s, 'shootNow', 'tip');
      const mateOpen = teammates(s, me).some((m) => nearestOpponentDist(s, m) > 2.5);
      if (me.holdTime > 1.6 && pressured && mateOpen) say(s, 'openTeammate', 'tip');
      if (me.holdTime > 4) say(s, 'dontHold', 'tip');
    } else if (holder && holder.team === me.team) {
      const d = dist(me.pos, holder.pos);
      s.metrics.spacingTotal += dt;
      if (d > 3.5) s.metrics.spacingGood += dt;
      if (sustained(s, 'crowd', d < 2.5, 1.6)) say(s, 'spacing', 'tip');
      if (sustained(s, 'still', Math.hypot(me.vel.x, me.vel.y) < 0.3 && nearestOpponentDist(s, me) < 1.2, 2.5)) say(s, 'getOpen', 'tip');
      // Boş alanı kapatma: arkadaş potaya sürerken boyalıda durmak.
      const inPaint = Math.abs(me.pos.x - BASKET.x) < 2.45 && me.pos.y < 5.8;
      if (sustained(s, 'clog', inPaint && dist(holder.pos, BASKET) < 6 && Math.hypot(holder.vel.x, holder.vel.y) > 1.5, 0.8)) say(s, 'cloggedLane', 'tip');
    }
  } else {
    const help = helpNeeded(s);
    const target = help && help.handler.id !== me.matchup ? help.spot : defenseSpot(s, me);
    const off = dist(me.pos, target);
    s.metrics.defenseTotal += dt;
    if (off < 1.6) s.metrics.defenseGood += dt;
    if (sustained(s, 'whoDefend', s.time - (mem.lastWho ?? -99) > 60 && me.team !== s.possession, 0.4)) {
      mem.lastWho = s.time;
      say(s, 'whoToGuard', 'tip');
    }
    if (help && help.handler.id !== me.matchup) {
      if (off < 1.3 && (mem.lastHelp ?? -9) < s.time - 2) {
        s.metrics.helps++;
        mem.lastHelp = s.time;
        say(s, 'niceHelp', 'praise');
      } else if (sustained(s, 'noHelp', off > 2.5, 0.8)) say(s, 'help', 'tip');
    } else if (sustained(s, 'lost', off > 2.8, 1.5)) {
      // Gereksiz yardım: yardım gerekmiyorken adamını bırakıp topa doğru gitmek.
      const ball = holder ?? null;
      const towardBall = !!ball && ball.id !== me.matchup && dist(me.pos, ball.pos) < dist(target, ball.pos) - 1.5;
      say(s, towardBall ? 'overHelp' : 'findMan', 'tip');
    }
  }

  if (s.config.coach === 'beginner') s.ghost = holder?.id === me.id ? null : suggestedFor(s, me);
}

function suggestedFor(s: MatchState, me: Player) {
  if (me.team !== s.possession) {
    const help = helpNeeded(s);
    return help && help.handler.id !== me.matchup ? help.spot : defenseSpot(s, me);
  }
  if (s.ball.kind === 'loose' || s.ball.kind === 'shot') return null;
  return spacingSpot(s, me);
}

/** Maç sonu koç özeti: güçlü yanlar ve çalışılacak konular (anahtarlar tr.json'da). */
export function coachSummary(s: MatchState): { good: string[]; work: string[] } {
  const m = s.metrics;
  const good: string[] = [];
  const work: string[] = [];
  const spacing = m.spacingTotal > 3 ? m.spacingGood / m.spacingTotal : null;
  const defense = m.defenseTotal > 3 ? m.defenseGood / m.defenseTotal : null;
  if (m.openPasses >= 2) good.push('openPasses');
  if (m.movedAfterPass > m.stoodAfterPass && m.movedAfterPass > 0) good.push('moveAfterPass');
  else if (m.stoodAfterPass > 0) work.push('moveAfterPass');
  if (spacing !== null) (spacing >= 0.6 ? good : work).push('spacing');
  if (defense !== null) (defense >= 0.55 ? good : work).push('defense');
  if (m.helps > 0) good.push('help');
  if (m.contestedShots > m.openShots) work.push('shotSelection');
  else if (m.openShots > 0) good.push('shotSelection');
  return { good, work };
}
