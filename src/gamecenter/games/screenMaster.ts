/**
 * Perde Ustası — pick and roll. 1) ZAMANLAMA: perdeci gelirken bekle (●'ye basma); perdeci durup
 * yeşil halka yandığı anda ● bas. Erken çıkarsan hareketli perde, geç kalırsan savunmacı perdenin
 * üstünden geçer. 2) OKUMA: savunma kapsamasını gör ve doğru seçeneği seç:
 *  hedge → dönen perdeciye pas · drop → orta mesafe şut · switch → uzun savunmacıya karşı sürüş ·
 *  perde tarafı kapatıldıysa (ICE) → perdeyi reddet, ters yöne sür.
 */
import { clamp, label, rng, token } from '../draw';
import type { GameLogic, GameModule } from '../types';
import { drawFeedback, drawTac, grade, lerp, newTac, tacHud, tacOutcome, tickTac, TH, TK, TW, type Pt, type Tac } from './tac';

type Cov = 'hedge' | 'drop' | 'switch' | 'ice';
const ANSWER: Record<Cov, 'roll' | 'pull' | 'drive' | 'reject'> = { hedge: 'roll', drop: 'pull', switch: 'drive', ice: 'reject' };
const COV_TR: Record<Cov, string> = { hedge: 'HEDGE', drop: 'DROP', switch: 'SWITCH', ice: 'TARAF KAPALI' };
type S = Tac & { r: () => number; phase: 'approach' | 'read'; setAt: number; walk: number; cov: Cov; timing: number; diff: number; perfect: number };

function setup(s: S) {
  s.phase = 'approach';
  s.walk = 0;
  s.setAt = 1.2 + s.r() * 1.2;
  const covs: Cov[] = s.diff === 1 ? ['hedge', 'drop', 'switch'] : ['hedge', 'drop', 'switch', 'ice'];
  s.cov = covs[Math.floor(s.r() * covs.length)]!;
  s.timer = s.limit = s.setAt + 1.6;
}
const BALL: Pt = { x: 7.5, y: 9.4 };
const screenPos = (s: S): Pt => lerp({ x: 10.5, y: 5.5 }, { x: 8.3, y: 8.7 }, clamp(s.walk / s.setAt, 0, 1));

const logic: GameLogic<S> = {
  width: TW, height: TH,
  create: ({ seed, difficulty }) => {
    const s = { ...newTac(10, 3), r: rng(seed), phase: 'approach', setAt: 1.5, walk: 0, cov: 'hedge', timing: 0, diff: difficulty, perfect: 0 } as S;
    setup(s);
    return s;
  },
  step: (s, input, dt) => {
    if (s.done || !tickTac(s, dt)) return;
    s.timer -= dt;
    const next = () => { s.round++; if (s.round >= s.rounds) { s.done = true; s.cues.push('buzzer'); } else setup(s); };
    if (s.phase === 'approach') {
      s.walk += dt;
      const window = 0.65 - s.diff * 0.12;
      if (input.pressed.has('go')) {
        const d = s.walk - s.setAt;
        if (d < 0) { grade(s, 0, 'erken çıktın: perde hareket halindeydi'); next(); return; }
        if (d > window) { grade(s, 10, 'geç kaldın: savunmacı perdenin üstünden geçti'); next(); return; }
        s.timing = Math.round(50 * (1 - d / window));
        if (s.timing > 40) s.perfect++;
        s.phase = 'read'; s.timer = s.limit = 2.4 - s.diff * 0.3; s.cues.push('tick');
        return;
      }
      if (s.walk > s.setAt + window + 0.3) { grade(s, 0, 'perdeyi kullanmadın'); next(); }
      return;
    }
    const choice = (['roll', 'pull', 'drive', 'reject'] as const).find((c) => input.pressed.has(c));
    if (choice) {
      const ok = ANSWER[s.cov] === choice;
      grade(s, (ok ? 50 : 0) + s.timing, ok ? `${COV_TR[s.cov]} → doğru okuma` : `${COV_TR[s.cov]} karşısında bu seçenek kapalı`);
      next();
    } else if (s.timer <= 0) { grade(s, s.timing / 2, 'karar vermedin'); next(); }
  },
  draw: (g, s) => {
    drawTac(g, s, s.phase === 'approach' ? 'Perde yerleşince ● bas (erken değil!)' : `Savunma: ${COV_TR[s.cov]} → Pas · Şut · Sürüş · Reddet`);
    const sc = screenPos(s);
    const set = s.walk >= s.setAt;
    if (set && s.phase === 'approach') { g.strokeStyle = '#22c55e'; g.lineWidth = 5; g.beginPath(); g.arc(sc.x * TK, sc.y * TK, 22, 0, Math.PI * 2); g.stroke(); }
    // savunma kapsaması görseli
    let bigD: Pt = lerp(sc, { x: 8, y: 5 }, 0.35), guard: Pt = { x: 7.6, y: 8.4 };
    if (s.phase === 'read') {
      if (s.cov === 'hedge') bigD = { x: 6.8, y: 8.6 };
      if (s.cov === 'drop') bigD = { x: 7.8, y: 4.6 };
      if (s.cov === 'switch') { bigD = { x: 7.2, y: 8.7 }; guard = { x: 8.6, y: 6.8 }; }
      if (s.cov === 'ice') { guard = { x: 8.4, y: 9.2 }; bigD = { x: 8.8, y: 7.4 }; }
    }
    token(g, guard.x * TK, guard.y * TK, 12, '#1d4ed8', '1');
    token(g, bigD.x * TK, bigD.y * TK, 14, '#1d4ed8', '5');
    token(g, sc.x * TK, sc.y * TK, 14, '#dc2626', '5');
    token(g, BALL.x * TK, BALL.y * TK, 13, '#dc2626', '1', '#facc15');
    g.fillStyle = '#f97316'; g.beginPath(); g.arc(BALL.x * TK + 12, BALL.y * TK + 10, 7, 0, Math.PI * 2); g.fill();
    token(g, 2 * TK, 6.4 * TK, 12, '#dc2626', '3'); token(g, 13 * TK, 2 * TK, 12, '#dc2626', '2');
    if (s.phase === 'read') label(g, COV_TR[s.cov], TW / 2, 40, 26, '#facc15');
    drawFeedback(g, s);
  },
  over: (s) => tacOutcome(s, 1000, { perfectTiming: s.perfect }),
  cues: (s) => s.cues.splice(0),
  hud: tacHud,
};

const mod: GameModule<S> = {
  logic,
  buttons: [
    { action: 'go', label: '●', keys: [' ', 'k'] },
    { action: 'roll', label: '➶', keys: ['1', 'j'] },
    { action: 'pull', label: '◎', keys: ['2', 'u'] },
    { action: 'drive', label: '⇧', keys: ['3', 'l'] },
    { action: 'reject', label: '↺', keys: ['4', 'h'] },
  ],
  bot: (s) => {
    if (s.feedback) return { held: [], pressed: [] };
    if (s.phase === 'approach') return { held: [], pressed: s.walk >= s.setAt + 0.05 ? ['go'] : [] };
    return { held: [], pressed: s.timer < s.limit - 0.4 ? [ANSWER[s.cov]] : [] };
  },
};
export default mod;
