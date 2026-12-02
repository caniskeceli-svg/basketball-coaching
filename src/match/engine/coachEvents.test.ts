import { describe, expect, it } from 'vitest';
import { createMatch } from './index';
import { updateCoach } from './coach';
import type { GameEvent, Input, MatchState } from './types';
import { findScenario, startScenario, evaluate } from '../scenario';

const NO: Input = { move: { x: 0, y: 0 }, pass: false, shoot: false, steal: false, sprint: false };

/** Kullanıcı hücumda, top kullanıcıda: olayı ekle, koçu çalıştır, söylediği ipucunu döndür. */
function tipAfter(ev: (s: MatchState) => GameEvent, prep?: (s: MatchState) => void): string | null {
  const s = createMatch({ seed: 3, coach: 'beginner', format: '2v2' });
  s.phase = 'live';
  s.ball = { kind: 'held', holder: 'h1' };
  s.time = 5;
  prep?.(s);
  updateCoach(s, NO); // ilk olay listesini işler
  s.coachTip = null;
  s.coachMemory.lastTip = -99;
  s.events.push(ev(s));
  updateCoach(s, NO);
  const tip = s.coachTip as MatchState['coachTip'];
  return tip?.key ?? null;
}

describe('koç mesajı gerçekleşen olayla eşleşir', () => {
  it('pas arası → "intercepted" (top kaybı genel mesajı değil)', () => {
    expect(tipAfter((s) => ({ kind: 'steal', by: 'a1', from: 'h1', at: s.time, pass: true }))).toBe('intercepted');
  });
  it('top sürerken çalınma → "stolen"', () => {
    expect(tipAfter((s) => ({ kind: 'steal', by: 'a1', from: 'h1', at: s.time }))).toBe('stolen');
  });
  it('takım arkadaşının top kaybı kullanıcıya hata olarak söylenmez', () => {
    expect(tipAfter((s) => ({ kind: 'steal', by: 'a2', from: 'h2', at: s.time })) ?? '').not.toMatch(/intercepted|stolen|turnover/);
  });
  it('hücum süresi → "shotClock"', () => {
    expect(tipAfter((s) => ({ kind: 'shotClock', team: 'home', at: s.time }))).toBe('shotClock');
  });
  it('top kullanıcıdan saha dışına → "outOfBounds"; başkasından çıkarsa söylenmez', () => {
    expect(tipAfter((s) => ({ kind: 'outOfBounds', team: 'away', at: s.time }))).toBe('outOfBounds');
    expect(tipAfter((s) => ({ kind: 'outOfBounds', team: 'away', at: s.time }), (s) => (s.ball = { kind: 'held', holder: 'h2' }))).not.toBe('outOfBounds');
  });
  it('rakip hücum süresi ihlali kullanıcıya hata olarak söylenmez', () => {
    expect(tipAfter((s) => ({ kind: 'shotClock', team: 'away', at: s.time }))).not.toBe('shotClock');
  });
  it('riskli ama yakalanan pas → "riskyPass" (sonuç ne olursa olsun pas yolu kapalıydı)', () => {
    const s = createMatch({ seed: 3, coach: 'beginner', format: '2v2' });
    s.phase = 'live';
    const h1 = s.players.find((p) => p.id === 'h1')!;
    const h2 = s.players.find((p) => p.id === 'h2')!;
    const a2 = s.players.find((p) => p.id === 'a2')!;
    h1.pos = { x: 7.5, y: 9 };
    h2.pos = { x: 12.5, y: 9 };
    a2.pos = { x: 10, y: 9.2 }; // tam pas yolunda
    s.time = 5;
    s.ball = { kind: 'pass', from: 'h1', to: 'h2', start: h1.pos, end: h2.pos, t0: 5, dur: 0.5, interceptBy: null };
    updateCoach(s, NO);
    expect(s.coachTip?.key).toBe('riskyPass');
  });
});

describe('senaryo başarısızlık nedeni gerçekleşen olaydan gelir', () => {
  const run = (id: string, ev: (t: number) => GameEvent) => {
    const sc = findScenario(id)!;
    const { s, mem } = startScenario(sc, 1);
    s.events.push(ev(s.time));
    return evaluate(sc, s, mem);
  };
  it('pas arası / top çalınma / arkadaşın kaybı / hücum süresi ayrı ayrı', () => {
    expect(run('bos-arkadas', (t) => ({ kind: 'steal', by: 'a2', from: 'h1', at: t, pass: true }))?.detail).toBe('intercepted');
    expect(run('bos-arkadas', (t) => ({ kind: 'steal', by: 'a1', from: 'h1', at: t }))?.detail).toBe('stolen');
    expect(run('bos-arkadas', (t) => ({ kind: 'steal', by: 'a2', from: 'h2', at: t }))?.detail).toBe('teamTurnover');
    expect(run('bos-arkadas', (t) => ({ kind: 'shotClock', team: 'home', at: t }))?.detail).toBe('shotClock');
  });
  it('olay yoksa başarısızlık da yok; süre dolunca "timeout"', () => {
    const sc = findScenario('bosa-cik')!;
    const { s, mem } = startScenario(sc, 1);
    expect(evaluate(sc, s, mem)).toBeNull();
    s.time = mem.t0 + sc.seconds + 0.1;
    expect(evaluate(sc, s, mem)).toMatchObject({ kind: 'fail', detail: 'timeout' });
  });
  it('rakip sayısı savunma senaryosunda "oppScore"', () => {
    expect(run('adam-pota', (t) => ({ kind: 'score', team: 'away', points: 2, by: 'a1', assist: null, at: t }))?.detail).toBe('oppScore');
  });
});
