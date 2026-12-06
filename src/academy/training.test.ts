import { describe, expect, it } from 'vitest';
import { dist } from '../lib/geom';
import { findScenario } from '../match/scenario';
import { findBuiltin } from '../plays';
import type { Answer } from '../stats/answers';
import { simulate } from './branch';
import { DICTIONARY, termsIn } from './dictionary';
import { FILM_CLIPS, loadFilm } from './film';
import { findLesson, LESSONS } from './index';
import { sceneFrame } from './scene';
import { DURATIONS, GOALS, PLACEMENT_ITEMS, PLACEMENT_TOPICS, TOPICS, placementKey, placementResult, startingAcademy, trainingPlan } from './training';
import { ACADEMY_IDS } from './types';

describe('kişisel çalışma planı', () => {
  it('her akademide, süre ve odakta tanımlı çalışmalara bağlanır', () => {
    for (const academy of ACADEMY_IDS) for (const minutes of DURATIONS) for (const goal of GOALS) {
      for (const topic of goal === 'topic' ? TOPICS : [TOPICS[0]]) {
        const plan = trainingPlan({ progress: {}, answers: [], academy, minutes, goal, topic, now: 1000 });
        expect(plan.steps).toHaveLength(minutes === 5 ? 4 : minutes === 10 ? 6 : 8);
        expect(plan.tips).toHaveLength(3);
        for (const step of plan.steps) {
          const content = step.kind === 'iq' ? findLesson(step.item.lesson)?.blocks[step.item.block]
            : step.kind === 'lesson' ? findLesson(step.id) : step.kind === 'play' ? findBuiltin(step.id) : findScenario(step.id);
          expect(content, JSON.stringify(step)).toBeTruthy();
        }
      }
    }
  });
  it('gerçek hata tekrarını seçer ve eksik beceriye öncelik verir', () => {
    const lesson = findLesson('pro-ice-omuz')!;
    const index = lesson.blocks.findIndex((b) => b.t === 'choice');
    const answers: Answer[] = [{ i: 'first', t: 10, s: 'ders', k: 'karar', p: 0, q: 'ak:' + lesson.id + ':' + index, ok: 0 }];
    const plan = trainingPlan({ progress: {}, answers, academy: 'pro', minutes: 10, goal: 'review', topic: 'offball', now: 1000 });
    expect(plan.steps[0]).toEqual({ kind: 'lesson', id: lesson.id });
    expect(plan.steps[2]).toMatchObject({ kind: 'iq', item: { lesson: lesson.id, block: index } });
  });
  it('yerleştirme önerisini kaydeder ve tüm akademilere serbest erişim sağlar', () => {
    expect(PLACEMENT_ITEMS).toHaveLength(12);
    expect(new Set(PLACEMENT_ITEMS.map((item) => item.lesson)).size).toBe(12);
    expect(placementResult(Array(12).fill(false))).toMatchObject({ academy: 'rookie', topics: PLACEMENT_TOPICS });
    expect(placementResult(PLACEMENT_ITEMS.map((item) => !item.advanced)).academy).toBe('allstar');
    expect(placementResult(Array(12).fill(true))).toMatchObject({ academy: 'elite', topics: [] });
    expect(startingAcademy({ [placementKey('rising')]: 10, [placementKey('pro')]: 11 })).toBe('pro');
    expect(startingAcademy({ ['ak:seen:elite-efg-iki-atili']: 20, ['elite-efg-iki-atili']: 1 })).toBe('elite');
    // Yalnız açılan (bitirilmeyen) üst seviye dersi seviyeyi yükseltmez.
    const rookie = LESSONS.find((l) => l.academy === 'rookie')!;
    expect(startingAcademy({ ['ak:seen:elite-efg-iki-atili']: 30, ['ak:seen:' + rookie.id]: 20, [rookie.id]: 1 })).toBe('rookie');
    expect(startingAcademy({ ['ak:seen:elite-efg-iki-atili']: 30 })).toBe('rookie');
  });

  it('Maça Hazırlan sorusu bitirilen ya da planda anlatılan dersten gelir', () => {
    const seen = { ['ak:seen:elite-efg-iki-atili']: 30 };
    for (const minutes of [5, 10, 15] as const) {
      const plan = trainingPlan({ progress: seen, answers: [], academy: startingAcademy(seen), minutes, goal: 'match', topic: 'offball', now: 1e12 });
      const taught = new Set(plan.steps.flatMap((s) => s.kind === 'lesson' ? [s.id] : []));
      for (const s of plan.steps) if (s.kind === 'iq') expect(taught.has(s.item.lesson)).toBe(true);
      expect(plan.steps.every((s) => s.kind !== 'lesson' || LESSONS.find((l) => l.id === s.id)!.academy === 'rookie')).toBe(true);
    }
  });
});

describe('film ve sözlük', () => {
  it('her kısa film geçerli kare, rol ve iki ayrı karar dalı içerir', () => {
    expect(FILM_CLIPS.map((clip) => clip.academy)).toEqual([...ACADEMY_IDS]);
    for (const clip of FILM_CLIPS) {
      const { frames } = loadFilm(clip);
      expect(frames[clip.moment], clip.id).toBeDefined();
      const frame = sceneFrame(frames[clip.decision]!)!;
      for (const role of clip.roles) {
        expect(frame.players[role.player], clip.id).toBeTruthy();
        expect(role.choices.map((choice) => simulate(frame, choice.actions).outcomes), clip.id).toHaveLength(2);
        for (const choice of role.choices) expect(simulate(frame, choice.actions).steps.length).toBeGreaterThan(0);
      }
    }
  });
  it('ilk film simülatörün hareketini ve yakın şutla temiz pasın farklı sonuçlarını kullanır', () => {
    const clip = FILM_CLIPS[0]!;
    const { frames } = loadFilm(clip);
    const before = sceneFrame(frames[0]!)!;
    const after = sceneFrame(frames.at(-1)!)!;
    expect(before.holder).toBe('O1');
    expect(dist(after.ball!, before.players.O1!)).toBeGreaterThan(0.3);
    expect(clip.roles[0].choices.map((choice) => simulate(before, choice.actions).outcomes.at(-1))).toEqual(['completed', 'contested']);
  });
  it('terimleri iki dilde bulur ve sözlükten canlı ders ve taktiklere bağlanır', () => {
    expect(termsIn('ICE savunması, kısa devrilme, eFG% ve closeout.', 'tr').map((x) => x.item.id)).toEqual(['ice', 'short-roll', 'efg', 'closeout']);
    expect(termsIn('An early ghost screen leads to a bail-out pass.', 'en').map((x) => x.item.id)).toContain('ghost');
    expect(termsIn('Motive edilmiş oyuncu', 'tr')).toEqual([]);
    for (const item of DICTIONARY) for (const ref of item.links ?? []) {
      const [kind, id] = ref.split(':');
      expect(kind === 'lesson' ? findLesson(id!) : findBuiltin(id!), ref).toBeTruthy();
    }
  });
});
