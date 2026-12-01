import { useState } from 'react';
import { useAppState } from '../../state/AppState';
import { href } from '../../lib/router';
import { makeRng } from '../../lib/geom';
import { lt, t, tDyn } from '../../i18n';
import { BUILTIN_PLAYS } from '../../plays';
import { LESSONS } from '../index';
import * as G from '../progress';
import { isQuestion, type Block, type SkillTag } from '../types';
import { QuestionSession, reviewItems, type QItem } from './AcademyScreens';

/**
 * Basketbol IQ Merkezi: ders sorularından ve taktiklerden oluşan alıştırmalar.
 * Puan uygulama içi eğitim performansıdır; bilimsel zekâ ya da gerçek sportif yetenek ölçümü değildir.
 * Başlangıçta zaman baskısı yoktur; süreli mod isteğe bağlıdır.
 */
export const IQ_MODES = ['gunun', 'pozisyon', 'pas-sut', 'nereye', 'kimi', 'taktik', 'hakem', 'karisik', 'hatalar', 'sureli'] as const;
export type IqMode = (typeof IQ_MODES)[number];

const ICON: Record<IqMode, string> = { gunun: '📅', pozisyon: '🧭', 'pas-sut': '🎯', nereye: '🏃', kimi: '🛡️', taktik: '📋', hakem: '🧑‍⚖️', karisik: '🔀', hatalar: '🔁', sureli: '⏱️' };

/** Tüm ders soruları (karar noktalı izleme ve senaryolar hariç: IQ'da hızlı sorular). */
export function questionPool(filter: (b: Block, tags: SkillTag[], cat: string) => boolean): QItem[] {
  const out: QItem[] = [];
  for (const l of LESSONS)
    l.blocks.forEach((b, i) => {
      if (isQuestion(b) && b.t !== 'watch' && filter(b, l.tags, l.cat)) out.push({ lesson: l.id, block: i, b });
    });
  return out;
}

/** Taktik tanıma: bir taktiğin ortasından bir kare, üç taktik adı. */
export function tacticItems(rng: () => number, n: number): QItem[] {
  const plays = BUILTIN_PLAYS.filter((p) => p.steps.length >= 3);
  const out: QItem[] = [];
  const used = new Set<string>();
  while (out.length < n && used.size < plays.length) {
    const p = plays[Math.floor(rng() * plays.length)]!;
    if (used.has(p.id)) continue;
    used.add(p.id);
    const others = plays.filter((x) => x.id !== p.id && x.category === p.category).sort(() => rng() - 0.5).slice(0, 2);
    if (others.length < 2) continue;
    const opts = [p, ...others].sort(() => rng() - 0.5);
    const title = (x: typeof p) => lt(x.title);
    const b: Block = {
      t: 'choice',
      q: { tr: 'Bu hangi taktik?', en: 'Which play is this?' },
      scene: { play: p.id, step: Math.min(p.steps.length - 1, 2) },
      options: opts.map((o) =>
        o.id === p.id
          ? { text: { tr: title(o), en: title(o) }, ok: true as const, why: { tr: lt(p.summary), en: lt(p.summary) } }
          : { text: { tr: title(o), en: title(o) }, why: { tr: `Bu "${title(p)}": ${lt(p.summary)}`, en: `This is "${title(p)}": ${lt(p.summary)}` } },
      ),
    };
    out.push({ lesson: 'taktik-' + p.id, block: 0, b });
  }
  return out;
}

const pick = <T,>(rng: () => number, arr: T[], n: number) => [...arr].sort(() => rng() - 0.5).slice(0, n);

export function itemsFor(mode: IqMode, rng: () => number, answers: Parameters<typeof reviewItems>[0], day: number): QItem[] {
  switch (mode) {
    case 'gunun': {
      const pool = questionPool(() => true);
      return [pool[day % pool.length]!];
    }
    case 'pozisyon': return pick(rng, questionPool((b) => b.t === 'place' || b.t === 'draw' || b.t === 'zone'), 8);
    case 'pas-sut': return pick(rng, questionPool((b, tags) => b.t === 'pass' || (b.t === 'choice' && (tags.includes('passTarget') || tags.includes('shooting')))), 8);
    case 'nereye': return pick(rng, questionPool((b, tags) => (b.t === 'place' && !('defense' in b.from)) || (b.t === 'draw') || (b.t === 'choice' && (tags.includes('offball') || tags.includes('spacing')))), 8);
    case 'kimi': return pick(rng, questionPool((b, tags) => (b.t === 'place' && 'defense' in b.from) || (b.t === 'choice' && (tags.includes('manDefense') || tags.includes('help')))), 8);
    case 'taktik': return tacticItems(rng, 6);
    case 'hakem': return pick(rng, questionPool((b, _t, cat) => cat === 'rules' && (b.t === 'choice' || b.t === 'zone' || b.t === 'order')), 8);
    case 'karisik': return pick(rng, questionPool(() => true), 10);
    case 'hatalar': return reviewItems(answers, 10);
    case 'sureli': return pick(rng, questionPool((b) => b.t === 'choice' || b.t === 'pass' || b.t === 'zone'), 10);
  }
}

/** #/iq ve #/iq/<mod> */
export function IQCenter({ mode }: { mode?: string }) {
  const { data, profile } = useAppState();
  const answers = profile ? data.answers[profile.id] ?? [] : [];
  const day = Math.floor(Date.now() / 86400000);
  const [items] = useState(() => (mode && IQ_MODES.includes(mode as IqMode) ? itemsFor(mode as IqMode, makeRng(Date.now() % 1e9), answers, day) : []));
  if (mode && IQ_MODES.includes(mode as IqMode)) {
    if (!items.length) return <div className="page"><p className="hint">{t('academy.noMistakes')}</p><a className="btn btn-big" href={href('iq')}>{t('common.back')}</a></div>;
    return <QuestionSession items={items} src="iq" title={tDyn(`iq.mode.${mode}`)} backHref={href('iq')} timed={mode === 'sureli' ? 20 : undefined} />;
  }
  const score = G.iqScore(answers);
  const iqAns = answers.filter((a) => a.q.startsWith('iq:'));
  return (
    <div className="page iq-center">
      <h1>{t('iq.title')}</h1>
      <p className="lead">{t('iq.lead')}</p>
      <div className="card iq-score">
        <span className="big-score">{score ?? '—'}</span>
        <div>
          <b>{t('iq.scoreTitle')}</b>
          <p className="hint">{score === null ? t('iq.scoreNeed') : t('iq.scoreNote')}</p>
          <small>{t('iq.answered', { n: iqAns.length })}</small>
        </div>
      </div>
      <ul className="iq-modes">
        {IQ_MODES.map((m) => (
          <li key={m}>
            <a className="iq-mode" href={href('iq', m)}>
              <span aria-hidden="true">{ICON[m]}</span>
              <b>{tDyn(`iq.mode.${m}`)}</b>
              <small>{tDyn(`iq.desc.${m}`)}</small>
            </a>
          </li>
        ))}
      </ul>
      <p className="hint">{t('iq.timedNote')}</p>
    </div>
  );
}
