import type { Block, CategoryId, Option, Scene, SkillTag, Tx } from '../types';
import { learn, step, unit } from './kit';

type AdvancedAcademy = 'pro' | 'elite';
type LessonCase = {
  id: string;
  title: Tx;
  goal: Tx;
  teaching: Tx;
  assessment: Block;
  recap: Tx;
  practice?: Block[];
  scene?: Scene;
  play?: [id: string, frame: number];
  articles?: string;
  source?: 'nba-stats';
  tags?: SkillTag[];
};

export function answer(text: Tx, why: Tx, correct = false): Option {
  return { text, why, ...(correct ? { ok: true } : {}) };
}

export function quiz(q: Tx, ...options: Option[]): Extract<Block, { t: 'choice' }> {
  return { t: 'choice', q, options, assess: true, ...(options.filter((o) => o.ok).length > 1 ? { multi: true } : {}) };
}

export function decision(
  id: string, title: Tx, goal: Tx, teaching: Tx, q: Tx,
  right: [Tx, Tx], wrong: [Tx, Tx], details: Omit<LessonCase, 'id' | 'title' | 'goal' | 'teaching' | 'assessment' | 'recap'> = {},
): LessonCase {
  return { id, title, goal, teaching, assessment: quiz(q, answer(...right, true), answer(...wrong)), recap: right[1], ...details };
}

export function sequence(q: Tx, why: Tx, ...items: Tx[]): Block {
  return { t: 'order', q, why, items, assess: true };
}

export function scenario(id: string): Block {
  return { t: 'scenario', id };
}

export function cases(academy: AdvancedAcademy, cat: CategoryId, tags: SkillTag[], definitions: LessonCase[]) {
  return unit(academy, academy + '-' + cat, definitions.map((d) => {
    const view = d.scene ?? (d.play ? step(...d.play) : undefined);
    const assessment = d.assessment.t === 'choice' && view ? { ...d.assessment, scene: view } : d.assessment;
    const watch: Block[] = d.play ? [{ t: 'watch', play: d.play[0] }] : [];
    const lessonTags = d.tags ?? tags;
    const regulation: Block[] = lessonTags.some((tag) => tag === 'zone' || tag === 'press' || tag === 'pressBreak')
      ? [learn('Yaş grubuna ve organizasyona göre alan savunması veya pres kısıtlı olabilir. Maç talimatını koçunla kontrol et.',
        'Zone defense or pressing may be restricted by age group and competition. Check the event rules with your coach.')]
      : [];
    return {
      id: academy + '-' + d.id, cat, title: d.title, goal: d.goal, diff: academy === 'pro' ? 2 : 3,
      min: watch.length || d.practice?.length ? 4 : 3, tags: lessonTags,
      blocks: [learn(d.teaching.tr, d.teaching.en, d.scene), ...regulation, ...watch, ...(d.practice ?? []), assessment],
      recap: d.recap, src: [d.source ?? (d.articles ? 'fiba-rules' : 'wabc')],
      ...(d.play ? { plays: [d.play[0]] } : {}),
      ...(d.articles ? { ruleArticles: d.articles } : {}),
      ...(cat === 'physical' ? { minAge: academy === 'pro' ? 13 : 16 } : {}),
    };
  }));
}
