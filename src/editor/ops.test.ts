import { describe, expect, it } from 'vitest';
import { addPass, addStepAfter, blankPlay, deleteStep, hasDefense, moveStep, moveWithArrow, setPlayerPos, toggleDefense } from './ops';
import { playSchema } from '../plays/schema';
import { decodePlay, encodePlay } from '../share/link';

describe('editör işlemleri', () => {
  it('boş saha geçerli bir oyun', () => {
    expect(playSchema.safeParse(blankPlay('benim-1', 'half', 'X')).success).toBe(true);
    expect(playSchema.safeParse(blankPlay('benim-2', 'full', 'X')).success).toBe(true);
  });
  it('adım ekle, ok çiz, pas ver, sırala, sil', () => {
    let p = blankPlay('benim-1', 'half', 'X');
    p = addStepAfter(p, 0);
    p = moveWithArrow(p, 1, 'O2', { x: 9, y: 3 }, 'cut');
    p = addPass(p, 1, 'O1', 'O2');
    expect(p.steps[1]!.arrows.map((a) => [a.type, a.order])).toEqual([['cut', 1], ['pass', 2]]);
    expect(p.steps[1]!.ball).toBe('O2');
    // aynı oyuncuya yeni hareket oku eskisinin yerine geçer
    p = moveWithArrow(p, 1, 'O2', { x: 10, y: 3 }, 'dribble');
    expect(p.steps[1]!.arrows.filter((a) => a.from === 'O2' && a.type !== 'pass')).toHaveLength(1);
    expect(playSchema.safeParse(p).success).toBe(true);
    p = addStepAfter(p, 1);
    expect(p.steps).toHaveLength(3);
    p = moveStep(p, 2, -1);
    expect(p.steps[0]!.arrows).toEqual([]);
    p = deleteStep(p, 0);
    expect(p.steps).toHaveLength(2);
    expect(p.steps[0]!.arrows).toEqual([]);
    expect(playSchema.safeParse(p).success).toBe(true);
  });
  it('ilk adımda ok çizilmez, sadece taşınır', () => {
    const p = moveWithArrow(blankPlay('benim-1', 'half', 'X'), 0, 'O3', { x: 3, y: 3 }, 'cut');
    expect(p.steps[0]!.arrows).toEqual([]);
    expect(p.steps[0]!.players.O3).toEqual({ x: 3, y: 3 });
  });
  it('savunma eklenip kaldırılabilir', () => {
    let p = addStepAfter(blankPlay('benim-1', 'half', 'X'), 0);
    p = toggleDefense(p);
    expect(hasDefense(p)).toBe(true);
    expect(p.steps.every((s) => s.players.D5)).toBe(true);
    p = setPlayerPos(p, 1, 'D1', { x: 7, y: 7 });
    p = toggleDefense(p);
    expect(hasDefense(p)).toBe(false);
    expect(playSchema.safeParse(p).success).toBe(true);
  });
  it('editörde çizilen oyun linkle paylaşılabilir', () => {
    let p = toggleDefense(addStepAfter(blankPlay('benim-1', 'full', 'Pres'), 0));
    p = moveWithArrow(p, 1, 'O1', { x: 7.5, y: 12 }, 'dribble');
    expect(decodePlay(encodePlay(p))!.steps).toEqual(p.steps);
  });
});
