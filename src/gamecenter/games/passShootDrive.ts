/**
 * Pas mı, Şut mu, Sürüş mü? — top sende; savunmacılar hareket ediyor. Karar anındaki duruma göre
 * en iyi seçenek sahadan hesaplanır: boş şut (en yakın savunmacı ≥ 1,8 m ve menzil), açık sürüş
 * yolu (potaya giden yolda savunmacı yok) ya da açık arkadaş (pas yolu ve alıcı boş). Erken karar
 * bonus kazandırır; geç kalırsan şut saati biter.
 */
import { clamp, dist, rng, segDist, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import type { OffenseId } from '../../plays/schema';
import { BASKET, defenseFor, drawFeedback, drawPlayers, drawTac, formation, grade, laneGap, lerp, nearest, newTac, OIDS, pick, tacHud, tacOutcome, tickTac, TH, TK, TW, type Pt, type Tac } from './tac';

type Choice = 'shoot' | 'drive' | 'pass';
type S = Tac & { r: () => number; off: Record<OffenseId, Pt>; def: Record<string, Pt>; start: Record<string, Pt>; end: Record<string, Pt>; you: OffenseId; passMode: boolean; diff: number; picks: Record<Choice, number> };

function setup(s: S) {
  s.off = formation(s.r);
  s.you = 'O1';
  s.off.O1 = { x: 3 + s.r() * 9, y: 5.5 + s.r() * 3.5 };
  const base = defenseFor(s.off, 'O1');
  // Savunma hareketi: kendi savunmacın uzaktan gelir (closeout) ya da yardımcılar sürüş yoluna kayar.
  const kind = s.r();
  s.start = { ...base }; s.end = { ...base };
  const mine = base.D1!;
  if (kind < 0.4) s.start.D1 = lerp(mine, BASKET, 0.6);
  else if (kind < 0.75) { const helper = 'D' + (2 + Math.floor(s.r() * 4)); s.end[helper] = lerp(s.off.O1, BASKET, 0.45); }
  else { s.end.D1 = { x: mine.x + (s.r() - 0.5), y: mine.y + 0.3 }; }
  s.def = { ...s.start };
  s.passMode = false;
  s.timer = s.limit = 4.5 - s.diff * 0.5;
}

export function options(s: S) {
  const me = s.off[s.you];
  const defs = Object.values(s.def);
  const close = nearest(me, defs);
  const range = dist(me.x, me.y, BASKET.x, BASKET.y);
  const shoot = close >= 1.8 && range <= 7.4;
  const drive = defs.every((d) => segDist(d.x, d.y, me.x, me.y, BASKET.x, BASKET.y + 0.6) > 1.1) && range > 1.5;
  const passTargets = OIDS.filter((id) => id !== s.you && laneGap(me, s.off[id], defs) >= 0.95 && nearest(s.off[id], defs) >= 1.8);
  return { shoot, drive, passTargets };
}

function decide(s: S, c: Choice, target?: OffenseId) {
  const o = options(s);
  s.picks[c]++;
  const speed = clamp(s.timer / s.limit, 0, 1);
  const bonus = Math.round(20 * speed);
  const any = o.shoot || o.drive || o.passTargets.length > 0;
  let ok = false, text = '';
  if (c === 'shoot') { ok = o.shoot; text = ok ? 'boş şut!' : 'savunmacı çok yakın ya da uzak mesafe'; }
  else if (c === 'drive') { ok = o.drive; text = ok ? 'yol açıktı, potaya!' : 'yardım savunması yolu kapattı'; }
  else { ok = !!target && o.passTargets.includes(target); text = ok ? 'boştaki arkadaş!' : 'bu pas yolu kapalı ya da arkadaşın savunmalı'; }
  if (!ok && !any) { grade(s, 40, 'kolay seçenek yoktu, iyi deneme'); return; }
  grade(s, ok ? 80 + bonus : 0, text);
}

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(12, 4), r: rng(seed), off: {} as Record<OffenseId, Pt>, def: {}, start: {}, end: {}, you: 'O1' as OffenseId, passMode: false, diff: difficulty, picks: { shoot: 0, drive: 0, pass: 0 } } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    s.timer -= dt;
    const k = clamp(1 - s.timer / s.limit, 0, 1);
    for (const id of Object.keys(s.start)) s.def[id] = lerp(s.start[id]!, s.end[id]!, Math.min(1, k * 1.6));
    let done = false;
    if (input.pressed.has('shoot')) { decide(s, 'shoot'); done = true; }
    else if (input.pressed.has('drive')) { decide(s, 'drive'); done = true; }
    else if (input.pressed.has('pass')) {
      // Klavye: en açık arkadaşa; dokunmatik: önce Pas, sonra arkadaşa dokun.
      const best = options(s).passTargets[0];
      if (input.pointer) s.passMode = true; else { decide(s, 'pass', best); done = true; }
    } else if (input.pointer?.tapped) {
      const id = pick(input.pointer, s.off) as OffenseId | null;
      if (id && id !== s.you) { decide(s, 'pass', id); done = true; }
    }
    if (!done && s.timer <= 0) { grade(s, 0, 'şut saati bitti, karar ver!'); done = true; }
    if (done) { s.round++; if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s); }
  },
  draw: (g, s) => {
    drawTac(g, s, 'Şut • Sürüş • Pas (arkadaşa dokun)');
    drawPlayers(g, s.off, s.def, { you: s.you, ball: s.you });
    const me = s.off[s.you];
    token(g, me.x * TK, me.y * TK, 13, '#dc2626', '1', '#facc15');
    drawFeedback(g, s);
  },
  over: (s) => tacOutcome(s, 12 * 100, { shots: s.picks.shoot, drives: s.picks.drive, passes: s.picks.pass }),
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [
    { action: 'pass', label: '➶', keys: ['1', 'j'] },
    { action: 'shoot', label: '●', keys: ['2', 'k'] },
    { action: 'drive', label: '⇧', keys: ['3', 'l'] },
  ],
  bot: (s) => {
    if (s.feedback || s.timer > s.limit - 0.4) return { held: [], pressed: [] };
    const o = options(s);
    if (o.shoot) return { held: [], pressed: ['shoot'] };
    if (o.drive) return { held: [], pressed: ['drive'] };
    if (o.passTargets.length) return { held: [], pressed: ['pass'] };
    return { held: [], pressed: s.timer < 0.6 ? ['shoot'] : [] };
  },
};
export default mod;
