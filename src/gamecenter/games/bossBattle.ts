/**
 * Basketball Boss Battle — özgün: art arda üç "patron" rakibe karşı 1'e 1 (5 sayıya kadar).
 * Her patronun davranışı ve sana özel bir görevi var:
 *  1) HIRSIZ: sürekli top çalmaya gelir → görev: en çok 2 top kaybı.
 *  2) DEV: uzun kolları potayı korur → görev: dışarıdan (2 sayılık) en az 2 isabet.
 *  3) GÖLGE: çok hızlı, seni gölge gibi izler → görev: onu bir kez çalımla sendelet.
 * Patronun can çubuğu senin sayılarınla azalır; o 5 sayıya ulaşırsa macera biter.
 */
import { arenaAI, arenaBot, ARENA_BUTTONS, AW, AH, checkBall, createArena, drawArena, human, makeBody, stepArena, type Arena } from './arena';
import { label } from '../draw';
import type { GameLogic, GameModule } from '../types';

const BOSSES = [
  { name: 'HIRSIZ', color: '#a855f7', speed: 6.4, defense: 0.8, shooting: 0.45, reach: 1.3, steal: 0.03 },
  { name: 'DEV', color: '#15803d', speed: 4.6, defense: 0.7, shooting: 0.5, reach: 2.0, steal: 0.004 },
  { name: 'GÖLGE', color: '#0f172a', speed: 7.8, defense: 0.6, shooting: 0.55, reach: 1.1, steal: 0.01 },
];
type S = { a: Arena; boss: number; beaten: number; missions: number; done: boolean; turnovers0: number; threes0: number; ankles0: number; intro: number };

function fight(seed: number, difficulty: number, boss: number): Arena {
  const b = BOSSES[boss]!;
  return createArena(seed + boss * 97, difficulty, { inside: 1, outside: 2, onFire: false, actionA: 'cross', makeItTakeIt: false, shotClock: 12 }, [
    makeBody({ team: 0, num: 7, x: 7.5, y: 9, color: '#dc2626', human: true, shooting: 0.62, defense: 0.55, speed: 6.6 }),
    makeBody({ team: 1, num: boss + 1, x: 7.5, y: 7.5, color: b.color, speed: b.speed * (0.9 + difficulty * 0.05), defense: b.defense, shooting: b.shooting + difficulty * 0.04, reach: b.reach, name: b.name }),
  ]);
}
const missionDone = (s: S) => {
  const a = s.a;
  return s.boss === 0 ? a.turnovers <= 2 : s.boss === 1 ? a.threes >= 2 : a.ankle >= 1;
};

const logic: GameLogic<S> = {
  width: AW, height: AH,
  create: ({ seed, difficulty }) => ({ a: fight(seed, difficulty, 0), boss: 0, beaten: 0, missions: 0, done: false, turnovers0: 0, threes0: 0, ankles0: 0, intro: 2 }),
  step: (s, input, dt) => {
    if (s.done) return;
    if (s.intro > 0) { s.intro -= dt; return; }
    const a = s.a;
    const B = BOSSES[s.boss]!;
    stepArena(a, input, dt, (ar, i) => {
      const d = arenaAI(a.difficulty + 1)(ar, i);
      if (ar.offense === 0 && ar.r() < B.steal) d.A = true;
      if (s.boss === 2 && ar.offense === 0) { const me = ar.bodies[human(ar)]!; d.mx = me.x - ar.bodies[i]!.x; d.my = me.y - 0.9 - ar.bodies[i]!.y; }
      return d;
    });
    if (a.score[0] >= 5 || a.score[1] >= 5) {
      if (a.score[0] >= 5) {
        s.beaten++;
        if (missionDone(s)) s.missions++;
        a.cues.push('win');
        if (s.boss === 2) { s.done = true; return; }
        s.boss++;
        const seed = Math.floor(a.r() * 1e9);
        s.a = fight(seed, a.difficulty, s.boss);
        checkBall(s.a, 0);
        s.intro = 2;
      } else { a.cues.push('lose'); s.done = true; }
    }
  },
  draw: (g, s) => {
    const B = BOSSES[s.boss]!;
    drawArena(g, s.a, { floor: s.boss === 2 ? '#334155' : s.boss === 1 ? '#a3e635' : '#e9d5ff', paint: B.color, line: '#fff' });
    const a = s.a;
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(AW / 2 - 150, 12, 300, 18);
    g.fillStyle = '#ef4444'; g.fillRect(AW / 2 - 150, 12, 300 * (1 - a.score[0] / 5), 18);
    label(g, `${B.name} · ${s.boss + 1}/3`, AW / 2, 50, 18, '#fff');
    label(g, `${a.score[1]}/5`, AW - 40, 30, 16, '#fca5a5');
    label(g, (missionDone(s) ? '✔ ' : '◻ ') + ['≤2 top kaybı', '2 dış isabet', '1 sendeletme'][s.boss], 110, AH - 20, 14, missionDone(s) ? '#86efac' : '#fff');
    if (s.intro > 0) label(g, `PATRON ${s.boss + 1}: ${B.name}`, AW / 2, AH / 2, 40, '#facc15');
  },
  over: (s) => s.done ? {
    score: s.beaten * 100 + s.missions * 50 + s.a.score[0] * 5,
    rating: Math.min(1, (s.beaten + s.missions * 0.5) / 4.5),
    won: s.beaten === 3,
    stats: { bosses: s.beaten, missions: s.missions },
    achievements: s.beaten === 3 ? ['boss-all'] : [],
  } : null,
  cues: (s) => s.a.cues.splice(0),
  hud: (s) => [{ label: 'boss', value: `${s.boss + 1}/3` }, { label: 'you', value: s.a.score[0] }, { label: 'rival', value: s.a.score[1] }],
};

const mod: GameModule<S> = {
  logic,
  buttons: ARENA_BUTTONS('⇄'),
  bot: (s) => {
    const b = arenaBot(s.a);
    const a = s.a; const me = a.bodies[human(a)]!; const d = a.bodies[1]!;
    if (a.ball.k === 'held' && a.bodies[a.ball.by] === me && Math.hypot(me.x - d.x, me.y - d.y) < 1.5 && me.cooldown <= 0 && a.r() < 0.06) b.pressed.push('a');
    return b;
  },
};
export default mod;
