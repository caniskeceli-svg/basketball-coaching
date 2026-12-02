import { BUILTIN_PLAYS } from '../plays';
import type { PlayerId } from '../plays/schema';
import { lt } from '../i18n';
import type { Block } from './types';
import type { QItem } from './ui/QuestionSession';
import { shuffle } from '../lib/geom';

/**
 * Görev tanıma (çoklu perspektif): taktiklerde yazılı oyuncu görevlerinden (play.roles) üretilir.
 * Aynı adımda farklı oyuncuların görevleri seçenek olur; doğru olan vurgulanan oyuncunun görevidir.
 */
export function roleItems(rng: () => number, n: number): QItem[] {
  const out: QItem[] = [];
  const plays = shuffle(rng, BUILTIN_PLAYS.filter((p) => p.roles && Object.keys(p.roles).length >= 3));
  for (const p of plays) {
    if (out.length >= n) break;
    const ids = Object.keys(p.roles!) as PlayerId[];
    const you = ids[Math.floor(rng() * ids.length)]!;
    const others = shuffle(rng, ids.filter((x) => x !== you)).slice(0, 2);
    const role = (id: PlayerId) => p.roles![id]!;
    const who = (id: PlayerId) => (id.startsWith('D') ? { tr: `Savunma ${id.slice(1)}`, en: `Defense ${id.slice(1)}` } : { tr: `Hücum ${id.slice(1)}`, en: `Offense ${id.slice(1)}` });
    const tx = (v: unknown) => (typeof v === 'string' ? { tr: v, en: v } : (v as { tr: string; en: string }));
    const opts = [you, ...others].map((id) => {
      const task = tx(role(id).task);
      return id === you
        ? { id, text: task, ok: true as const, why: { tr: `Doğru: ${who(you).tr} oyuncusunun görevi bu.`, en: `Right: this is ${who(you).en}'s job.` } }
        : { id, text: task, why: { tr: `Bu ${who(id).tr} oyuncusunun görevi.`, en: `That is ${who(id).en}'s job.` } };
    });
    if (new Set(opts.map((o) => o.text.tr)).size !== opts.length || new Set(opts.map((o) => o.text.en)).size !== opts.length) continue;
    const b: Block = {
      t: 'choice',
      q: { tr: `"${lt(p.title, 'tr')}" taktiğinde vurgulu oyuncu (${who(you).tr}) sensin. Görevin hangisi?`, en: `In "${lt(p.title, 'en')}" you are the highlighted player (${who(you).en}). Which is your job?` },
      scene: { play: p.id, step: Math.min(1, p.steps.length - 1) },
      you,
      options: opts,
    };
    out.push({ lesson: 'gorev-' + p.id, block: [...ids].sort().indexOf(you), b });
  }
  return out;
}

