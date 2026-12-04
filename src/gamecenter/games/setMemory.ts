/**
 * Seti Hatırla — gerçek hazır taktiklerden (src/plays) biri izletilir; sonra hareketleri doğru
 * sırayla yeniden kur: sıradaki hamleyi (pas, kat etme, sürüş, perde) yapan oyuncuya dokun.
 * Kolayda hamlenin türü ipucu olarak görünür. 5 set; seriler uzadıkça puan artar.
 */
import { label, rng, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import { BUILTIN_PLAYS } from '../../plays';
import type { Play } from '../../plays/schema';
import { drawFeedback, drawTac, grade, newTac, pick, tacHud, tacOutcome, tickTac, TH, TK, TW, type Pt, type Tac } from './tac';

type Ev = { from: string; type: string; step: number };
type S = Tac & { r: () => number; play: Play; events: Ev[]; idx: number; phase: 'watch' | 'recall'; watchT: number; mistakes: number; diff: number; used: Set<string>; streak: number; bestStreak: number };

const CANDIDATES = () => BUILTIN_PLAYS.filter((p) => p.court === 'half' && p.steps.length >= 3 && p.steps.every((st) => Object.keys(st.players).every((k) => k.startsWith('O')) || true));
const EV_TR: Record<string, string> = { pass: 'PAS', cut: 'KAT ETME', dribble: 'SÜRÜŞ', screen: 'PERDE' };

function eventsOf(play: Play, max: number): Ev[] {
  const out: Ev[] = [];
  play.steps.forEach((st, i) => {
    if (i === 0) return;
    [...st.arrows].filter((a) => a.from.startsWith('O')).sort((a, b) => (a.order ?? 1) - (b.order ?? 1)).forEach((a) => out.push({ from: a.from, type: a.type, step: i }));
  });
  return out.slice(0, max);
}
function setup(s: S) {
  const list = CANDIDATES();
  let p = list[Math.floor(s.r() * list.length)]!;
  for (let k = 0; k < 10 && s.used.has(p.id); k++) p = list[Math.floor(s.r() * list.length)]!;
  s.used.add(p.id);
  s.play = p;
  s.events = eventsOf(p, 3 + s.round + s.diff);
  s.idx = 0; s.phase = 'watch'; s.watchT = 0; s.mistakes = 0;
  s.timer = s.limit = 30;
}
const stepDur = (s: S) => 1.6 - s.diff * 0.25;
function positions(s: S): Record<string, Pt> {
  const steps = s.play.steps;
  if (s.phase === 'recall') {
    const st = steps[Math.min(s.events[s.idx]?.step ?? steps.length - 1, steps.length - 1) - 1] ?? steps[0]!;
    return st.players as Record<string, Pt>;
  }
  const f = s.watchT / stepDur(s);
  const i = Math.min(steps.length - 1, Math.floor(f));
  const a = steps[i]!.players as Record<string, Pt>, b = (steps[i + 1] ?? steps[i]!).players as Record<string, Pt>;
  const t = Math.min(1, f - i);
  return Object.fromEntries(Object.keys(a).map((k) => [k, { x: a[k]!.x + ((b[k] ?? a[k]!).x - a[k]!.x) * t, y: a[k]!.y + ((b[k] ?? a[k]!).y - a[k]!.y) * t }]));
}

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(5, 30), r: rng(seed), play: BUILTIN_PLAYS[0]!, events: [], idx: 0, phase: 'watch', watchT: 0, mistakes: 0, diff: difficulty, used: new Set(), streak: 0, bestStreak: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    if (s.phase === 'watch') {
      s.watchT += dt;
      if (s.watchT > stepDur(s) * (s.play.steps.length - 1) + 0.8 || input.pressed.has('ok')) { s.phase = 'recall'; s.cues.push('whistle'); }
      return;
    }
    s.timer -= dt;
    const pos = positions(s);
    const off = Object.fromEntries(Object.entries(pos).filter(([k]) => k.startsWith('O')));
    const id = pick(input.pointer, off) ?? (['1', '2', '3', '4', '5'].map((n) => (input.pressed.has('o' + n) ? 'O' + n : null)).find(Boolean) ?? null);
    const finish = () => {
      s.round++;
      if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s);
    };
    if (id) {
      const want = s.events[s.idx]!;
      if (id === want.from) {
        s.idx++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
        s.points += 20 + s.streak * 2; s.cues.push('tick');
        if (s.idx >= s.events.length) { grade(s, 60 + 10 * s.events.length - 15 * s.mistakes, `${s.play.id}: set tamam!`); finish(); }
      } else {
        s.mistakes++; s.streak = 0; s.cues.push('miss');
        if (s.mistakes >= 3) { grade(s, 0, `doğrusu ${want.from.slice(1)} numaraydı`); finish(); }
      }
    } else if (s.timer <= 0) { grade(s, 0, 'süre doldu'); finish(); }
  },
  draw: (g, s) => {
    const want = s.events[s.idx];
    const hint = s.phase === 'watch' ? 'İzle ve hatırla…' : s.diff === 1 && want ? `Sıradaki: ${EV_TR[want.type] ?? want.type} — kim yaptı?` : 'Sıradaki hamleyi yapan oyuncuya dokun';
    drawTac(g, s, hint);
    const pos = positions(s);
    for (const [id, p] of Object.entries(pos)) token(g, p.x * TK, p.y * TK, 13, id.startsWith('O') ? '#dc2626' : '#1d4ed8', id.slice(1));
    if (s.phase === 'recall') label(g, `${s.idx}/${s.events.length}`, TW - 40, 30, 20, '#fff');
    drawFeedback(g, s);
  },
  over: (s) => tacOutcome(s, 1200, { bestStreak: s.bestStreak }),
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

const mod: GameModule<S> = {
  logic, pointer: true,
  buttons: [...['1', '2', '3', '4', '5'].map((n) => ({ action: 'o' + n, label: n, keys: [n] })), { action: 'ok', label: '▶', keys: [' ', 'Enter'] }],
  bot: (s) => {
    if (s.feedback) return { held: [], pressed: [] };
    if (s.phase === 'watch') return { held: [], pressed: s.watchT > 1 ? ['ok'] : [] };
    const want = s.events[s.idx];
    return { held: [], pressed: want && s.t % 0.5 < 0.02 ? ['o' + want.from.slice(1)] : [] };
  },
};
export default mod;
