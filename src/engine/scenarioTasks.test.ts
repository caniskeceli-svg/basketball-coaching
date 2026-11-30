import { describe, expect, it } from 'vitest';
import { GUIDED, taskDone, type SceneState } from './scenarioTasks';
import { placeManToMan } from './manToMan';
import { defenseIdOf } from '../plays/schema';

/** Görevleri sırayla "yapar" ve çocuğun savunmacısının rollerini döndürür. */
function play(sc: (typeof GUIDED)[number]) {
  let s: SceneState = { offense: { ...sc.formation }, ball: sc.ball };
  const me = defenseIdOf(sc.you);
  const roles = [placeManToMan(s).D1 && placeManToMan(s)[me].role];
  for (const task of sc.tasks) {
    expect(taskDone(task, s)).toBe(false); // görev başlamadan bitmiş olmasın
    s = task.kind === 'ball' ? { ...s, ball: task.to } : { ...s, offense: { ...s.offense, [task.who]: task.target } };
    expect(taskDone(task, s)).toBe(true);
    roles.push(placeManToMan(s)[me].role);
  }
  return roles;
}

describe('Top kimde? görevleri', () => {
  it('beş görev, benzersiz', () => {
    expect(GUIDED).toHaveLength(5);
    expect(new Set(GUIDED.map((g) => g.id)).size).toBe(5);
  });
  it('her görevde çocuğun savunmacısı öğretilmek istenen rollerden geçer', () => {
    const byId = Object.fromEntries(GUIDED.map((g) => [g.id, play(g)]));
    expect(byId['topa-sahip']).toEqual(['deny', 'onBall', 'onBall', 'onBall']);
    expect(byId['taraf-degistir']).toEqual(['deny', 'helpMidline', 'deny', 'onBall']);
    expect(byId['kosedeki-adam']).toEqual(['helpPaint', 'deny', 'helpPaint', 'helpMidline', 'onBall']);
    expect(byId['pivotu-savun']).toEqual(['postBehind', 'postBehind', 'postSide', 'helpMidline']);
    expect(byId['kesen-adam']![1]).toMatch(/^post|deny/);
    expect(byId['kesen-adam']![2]).toMatch(/^help/);
  });
});
