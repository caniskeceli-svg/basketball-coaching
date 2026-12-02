import { useEffect, useMemo, useState } from "react";
import { useAppState } from "../../state/AppState";
import { answerId, type Answer } from "../../stats/answers";
import { href } from "../../lib/router";
import { lt, t } from "../../i18n";
import { findLesson, LESSONS } from "../index";
import * as G from "../progress";
import { isQuestion, type Block } from "../types";
import { BlockView } from "./LessonPlayer";

/** Hata tekrarı ve IQ oturumları için soru listesi: (ders, blok) çiftleri. */
export type QItem = { lesson: string; block: number; b: Block };

/** Hata kütüphanesinden tekrar listesi: aynı soru + aynı kavramdan başka bir soru (farklı pozisyon). */
export function reviewItems(answers: Answer[], limit = 8): QItem[] {
  const out: QItem[] = [];
  for (const m of G.mistakes(answers)) {
    const l = findLesson(m.lesson);
    const b = l?.blocks[m.block];
    if (!l || !b) continue;
    out.push({ lesson: l.id, block: m.block, b });
    // Aynı kavram, başka durum: aynı etiketli başka bir dersten bir soru.
    const other = LESSONS.find((x) => x.id !== l.id && x.tags.some((tg) => l.tags.includes(tg)) && x.blocks.some((bb) => isQuestion(bb) && bb.t !== 'watch' && !out.some((o) => o.lesson === x.id)));
    if (other) {
      const k = other.blocks.findIndex((bb) => isQuestion(bb) && bb.t !== 'watch');
      out.push({ lesson: other.id, block: k, b: other.blocks[k]! });
    }
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}

/** Soru oturumu (hata tekrarı, IQ merkezi): her soruyu sırayla gösterir ve kaydeder. */
export function QuestionSession({ items, src, title, backHref, timed }: { items: QItem[]; src: 'ak' | 'iq'; title: string; backHref: string; timed?: number }) {
  const { recordAnswer, profile } = useAppState();
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [seed] = useState(() => Date.now() % 1e9);
  const session = useMemo(() => (src === 'ak' ? 'rev' : 'iq') + answerId(), [src]);
  const [left, setLeft] = useState(timed ?? 0);
  const [answered, setAnswered] = useState(false);
  const cur = items[i];
  useTimer(!!timed && !!cur && !answered, () => {
    if (left > 1) { setLeft(left - 1); return; }
    if (cur) recordAnswer({ s: src === 'ak' ? 'ders' : 'quiz', k: 'karar', p: profile?.position ?? 0, q: G.qKey(src, cur.lesson, cur.block), ok: 0, g: session });
    setAnswered(false);
    setI((n) => n + 1);
    setLeft(timed ?? 0);
  });
  if (!cur)
    return (
      <div className="page">
        <div className="card center story-card">
          <p className="big-score">{t('iq.done', { n: score, total: items.length })}</p>
          <a className="btn btn-primary btn-big" href={backHref}>{t('common.back')}</a>
        </div>
      </div>
    );
  return (
    <div className="page page-player">
      <div className="title-row">
        <a className="icon-btn" href={backHref} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{title}</h1>
      </div>
      <p className="lesson-meta"><span>{t('iq.qOf', { n: i + 1, total: items.length })}</span>{timed ? <span className={left <= 5 ? 'timer low' : 'timer'}>⏱ {left}</span> : null}<span>{lt(findLesson(cur.lesson)?.title ?? { tr: '', en: '' })}</span></p>
      <BlockView key={i} b={cur.b} seed={seed + i}
        onAnswer={(o) => {
          setAnswered(true);
          if (!o.retryOk) setScore((s) => s + (o.ok && !o.hint ? 1 : 0));
          recordAnswer({ s: src === 'ak' ? 'ders' : 'quiz', k: cur.b.t === 'place' ? ('defense' in cur.b.from ? 'def' : 'off') : 'karar', p: profile?.position ?? 0, q: G.qKey(src, cur.lesson, cur.block, o.retryOk ? 'r' : o.hint ? 'h' : undefined), ok: o.ok ? 1 : 0, g: session, e: o.evidence });
        }}
        onNext={() => {
          setAnswered(false);
          setLeft(timed ?? 0);
          setI(i + 1);
        }} />
    </div>
  );
}

function useTimer(on: boolean, tick: () => void) {
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  });
}

/** #/ogren/tekrar: hata kütüphanesi tekrarı */
export function MistakeReview() {
  const { data, profile } = useAppState();
  const answers = profile ? data.answers[profile.id] ?? [] : [];
  // Oturum başında bir kez kurulur (cevaplar kaydedildikçe liste değişmesin).
  const [items] = useState(() => reviewItems(answers));
  if (!items.length)
    return (
      <div className="page"><div className="card center story-card"><p className="big-score">{t('academy.noMistakes')}</p><a className="btn btn-primary btn-big" href={href('ogren')}>{t('common.back')}</a></div></div>
    );
  return <QuestionSession items={items} src="ak" title={t('academy.fixTitle')} backHref={href('ogren')} />;
}
