/**
 * Jam Arena — özgün 2'ye 2 arcade basketbol. 2 dakikalık hızlı maç, turbo (⚡), turbo ile smaç,
 * üst üste üç sayıda "Ateşlendin!" (isabet ve hız artar), itme ile top çalma, kombo ve büyük
 * görsel/ses geri bildirimi. Rakip seviyesi zorlukla artar.
 */
import { arenaAI, arenaBot, ARENA_BUTTONS, AW, AH, createArena, drawArena, makeBody, stepArena, type Arena } from './arena';
import { label } from '../draw';
import type { GameLogic, GameModule } from '../types';

type S = { a: Arena; time: number; done: boolean; level: number };
const GAME_TIME = 120;

const logic: GameLogic<S> = {
  width: AW, height: AH,
  create: ({ seed, difficulty }) => {
    const lv = difficulty;
    const a = createArena(seed, difficulty, { inside: 2, outside: 3, onFire: true, actionA: 'pass', makeItTakeIt: false, shotClock: 14 }, [
      makeBody({ team: 0, num: 7, x: 7.5, y: 9, color: '#dc2626', human: true, shooting: 0.65, defense: 0.55, speed: 6.6 }),
      makeBody({ team: 0, num: 11, x: 11, y: 6, color: '#ef4444', shooting: 0.55, defense: 0.45 }),
      makeBody({ team: 1, num: 3, x: 7.5, y: 7.5, color: '#2563eb', shooting: 0.4 + lv * 0.1, defense: 0.3 + lv * 0.15, speed: 5.4 + lv * 0.4 }),
      makeBody({ team: 1, num: 9, x: 10.5, y: 5, color: '#1d4ed8', shooting: 0.35 + lv * 0.1, defense: 0.3 + lv * 0.15, speed: 5.2 + lv * 0.4 }),
    ]);
    return { a, time: GAME_TIME, done: false, level: lv };
  },
  step: (s, input, dt) => {
    if (s.done) return;
    s.time -= dt;
    if (s.time <= 0 && s.a.ball.k !== 'shot') { s.done = true; s.a.cues.push('buzzer'); return; }
    stepArena(s.a, input, dt, arenaAI(s.level));
  },
  draw: (g, s) => {
    drawArena(g, s.a, { floor: '#f2c48d', paint: '#7c3aed' });
    label(g, `${s.a.score[0]} - ${s.a.score[1]}`, AW / 2, 30, 28, '#fff');
    if (s.a.fire > 0) label(g, '🔥 ' + Math.ceil(s.a.fire), 60, 30, 20, '#f97316');
  },
  over: (s) => s.done ? {
    score: Math.max(0, s.a.score[0] * 10 + (s.a.score[0] > s.a.score[1] ? 100 : 0)),
    rating: Math.max(0, Math.min(1, (s.a.score[0] > s.a.score[1] ? 0.55 : 0.3) + (s.a.score[0] - s.a.score[1]) / 40)),
    won: s.a.score[0] > s.a.score[1],
    stats: { points: s.a.score[0], against: s.a.score[1], dunks: s.a.dunks, steals: s.a.steals, threes: s.a.threes },
    achievements: [...(s.a.events.includes('onfire') ? ['jam-onfire'] : []), ...(s.a.dunks >= 3 ? ['jam-dunk3'] : [])],
  } : null,
  cues: (s) => s.a.cues.splice(0),
  hud: (s) => [{ label: 'us', value: s.a.score[0] }, { label: 'time', value: `${Math.floor(Math.max(0, s.time) / 60)}:${String(Math.floor(Math.max(0, s.time) % 60)).padStart(2, '0')}` }, { label: 'them', value: s.a.score[1] }, { label: 'shot', value: Math.ceil(s.a.shotClock) }],
};

const mod: GameModule<S> = { logic, buttons: ARENA_BUTTONS('⇄'), bot: (s) => arenaBot(s.a) };
export default mod;
