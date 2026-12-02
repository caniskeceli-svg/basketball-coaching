import type { SkillTag } from './types';

/**
 * Akademiler arası beceri haritası: "önce bu, sonra şu" ilişkileri (yönlü, döngüsüz).
 * Uyarlamalı öneri bir kavramda zorlanan oyuncuya önce temel kavramlarını önerir —
 * hangi akademide olursa olsun. Önceki akademiyi bitirmek zorunlu değildir.
 */
export const SKILL_EDGES: [SkillTag, SkillTag][] = [
  ['positions', 'spacing'], ['court', 'spacing'],
  ['spacing', 'passAngle'], ['passTarget', 'passAngle'], ['passAngle', 'offball'], ['offball', 'cutting'],
  ['afterPass', 'cutting'], ['cutting', 'relocation'], ['spacing', 'relocation'],
  ['cutting', 'motion'], ['relocation', 'motion'], ['motion', 'ballReversal'], ['passTarget', 'ballReversal'],
  ['screens', 'pnr'], ['screens', 'offballScreen'], ['offballScreen', 'motion'], ['timing', 'pnr'],
  ['manDefense', 'onball'], ['manDefense', 'help'], ['help', 'closeout'], ['help', 'rotation'], ['closeout', 'rotation'],
  ['rotation', 'zone'], ['communication', 'rotation'], ['help', 'communication'],
  ['rebound', 'boxOut'], ['transition', 'transitionD'], ['manDefense', 'transitionD'],
  ['inbound', 'pressBreak'], ['passTarget', 'pressBreak'],
  ['reading', 'timing'], ['timing', 'gameManagement'], ['reading', 'gameManagement'],
  ['dribble', 'footwork'], ['footwork', 'postPlay'], ['passTarget', 'postPlay'],
];

/** Bir kavramın (dolaylı olanlar dahil) temelleri, yakından uzağa. */
export function foundationsOf(tag: SkillTag): SkillTag[] {
  const out: SkillTag[] = [];
  const queue: SkillTag[] = [tag];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const [a, b] of SKILL_EDGES) if (b === cur && !out.includes(a) && a !== tag) {
      out.push(a);
      queue.push(a);
    }
  }
  return out;
}

/** Bu kavram üzerine kurulan ileri kavramlar. */
export const buildsOn = (tag: SkillTag): SkillTag[] => SKILL_EDGES.filter(([a]) => a === tag).map(([, b]) => b);
