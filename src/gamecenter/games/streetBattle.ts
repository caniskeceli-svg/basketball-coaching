/**
 * Street Battle — özgün 1'e 1 sokak basketbolu. 11'e kadar (içeriden 1, üçlükten 2), sayı atan topu
 * tutar. ⇄ çalım: önündeki savunmacıyı yanlış tarafa çekerse sendeler; başarılı çalımlar "Sokak
 * ölçeri"ni doldurur. Ölçer dolunca ★ özel hareket: rakip yere oturur, yol açılır. Üç rakip tipi:
 * Rüzgâr (hızlı), Duvar (blok), Kaplan (top çalar). Zorluk rakibi seçer.
 */
import { arenaAI, arenaBot, ARENA_BUTTONS, AW, AH, createArena, crossover, drawArena, human, makeBody, stepArena, type Arena } from './arena';
import { label } from '../draw';
import type { GameLogic, GameModule } from '../types';

type S = { a: Arena; done: boolean; rival: number; specials: number };
const RIVALS = [
  { name: 'RÜZGÂR', color: '#0ea5e9', speed: 7.2, defense: 0.3, shooting: 0.5, reach: 1.0 },
  { name: 'DUVAR', color: '#16a34a', speed: 5.0, defense: 0.55, shooting: 0.45, reach: 1.6 },
  { name: 'KAPLAN', color: '#f59e0b', speed: 6.6, defense: 0.75, shooting: 0.55, reach: 1.25 },
];

const logic: GameLogic<S> = {
  width: AW, height: AH,
  create: ({ seed, difficulty }) => {
    const r = RIVALS[difficulty - 1]!;
    const a = createArena(seed, difficulty, { inside: 1, outside: 2, onFire: false, actionA: 'cross', makeItTakeIt: true, shotClock: 12 }, [
      makeBody({ team: 0, num: 7, x: 7.5, y: 9, color: '#dc2626', human: true, shooting: 0.6, defense: 0.5, speed: 6.6 }),
      makeBody({ team: 1, num: 1, x: 7.5, y: 7.5, color: r.color, speed: r.speed, defense: r.defense, shooting: r.shooting, reach: r.reach, name: r.name }),
    ]);
    return { a, done: false, rival: difficulty - 1, specials: 0 };
  },
  step: (s, input, dt) => {
    if (s.done) return;
    const a = s.a;
    // ★ Özel hareket: ölçer doluyken savunmacı yere oturur.
    if (input.pressed.has('s') && a.meter >= 1 && a.ball.k === 'held' && a.bodies[a.ball.by]!.human) {
      a.meter = 0; s.specials++;
      const d = a.bodies[1]!;
      d.stun = 1.6;
      a.banner = { text: 'AYAK BİLEĞİ KIRAN!', t: 1.4 }; a.shake = 10; a.cues.push('power'); a.events.push('ankle-special');
    }
    stepArena(a, input, dt, (ar, i) => {
      const d = arenaAI(s.rival + 1)(ar, i);
      // Kaplan: daha sık çalma denemesi; Duvar: blok için zıplar.
      if (s.rival === 2 && ar.offense === 0 && ar.r() < 0.004) d.A = true;
      return d;
    });
    if (a.score[0] >= 11 || a.score[1] >= 11) { s.done = true; a.cues.push(a.score[0] > a.score[1] ? 'win' : 'lose'); }
  },
  draw: (g, s) => {
    drawArena(g, s.a, { floor: '#4b5563', paint: '#1f2937', line: '#fde047' });
    const a = s.a;
    label(g, `${a.score[0]} - ${a.score[1]}`, AW / 2, 30, 28);
    label(g, RIVALS[s.rival]!.name, AW - 70, 30, 16, RIVALS[s.rival]!.color);
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(20, AH - 30, 160, 14);
    g.fillStyle = a.meter >= 1 ? '#f43f5e' : '#38bdf8'; g.fillRect(20, AH - 30, 160 * a.meter, 14);
    label(g, a.meter >= 1 ? '★ HAZIR' : 'SOKAK', 100, AH - 36, 13);
  },
  over: (s) => s.done ? {
    score: s.a.score[0] * 10 + (s.a.score[0] > s.a.score[1] ? 60 + 20 * s.rival : 0) + s.a.ankle * 5,
    rating: Math.max(0, Math.min(1, (s.a.score[0] > s.a.score[1] ? 0.6 : 0.2) + (s.a.score[0] - s.a.score[1]) / 30)),
    won: s.a.score[0] > s.a.score[1],
    stats: { points: s.a.score[0], against: s.a.score[1], ankles: s.a.ankle, specials: s.specials, steals: s.a.steals },
    achievements: [...(s.a.ankle + s.specials > 0 ? ['street-ankle'] : []), ...(s.a.score[1] === 0 && s.a.score[0] >= 11 ? ['street-shutout'] : [])],
  } : null,
  cues: (s) => s.a.cues.splice(0),
  hud: (s) => [{ label: 'you', value: s.a.score[0] }, { label: 'rival', value: s.a.score[1] }, { label: 'shot', value: Math.ceil(s.a.shotClock) }],
};

function bot(s: S) {
  const b = arenaBot(s.a);
  const a = s.a;
  const me = a.bodies[human(a)]!, d = a.bodies[1]!;
  if (a.ball.k === 'held' && a.bodies[a.ball.by] === me) {
    if (a.meter >= 1) b.pressed.push('s');
    else if (Math.hypot(me.x - d.x, me.y - d.y) < 1.5 && me.cooldown <= 0 && Math.random() < 0.08) { b.pressed.push('a'); void crossover; }
  }
  return b;
}

const mod: GameModule<S> = {
  logic,
  buttons: [...ARENA_BUTTONS('⇄'), { action: 's', label: '★', keys: ['i', 'v'] }],
  bot,
};
export default mod;
