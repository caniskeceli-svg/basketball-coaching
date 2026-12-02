import { findBuiltin } from '../plays';
import { findLesson } from '../academy';
import { SITUATION_DEFS, sitText } from '../quiz/situations';
import { lt, tDyn } from '../i18n';

/** Soru anahtarını okunur bir ada çevirir (rapordaki "zorlandığı konular" için). */
export function questionLabel(q: string): string {
  const [kind, a = '', b = ''] = q.split(':');
  if (kind === 'rol') return tDyn('progress.label.role', { role: tDyn(`engine.short.${a}`) });
  if (kind === 'sit') {
    const s = SITUATION_DEFS.find((x) => x.id === a);
    return s ? tDyn('progress.label.situation', { title: lt(sitText(s.title)), n: s.position }) : q;
  }
  if (kind === 'oyun') {
    const p = findBuiltin(a);
    return p ? tDyn('progress.label.play', { title: lt(p.title) }) : q;
  }
  if (kind === 'ak' || kind === 'iq') {
    const l = findLesson(a);
    if (a.startsWith('gorev-')) {
      const p = findBuiltin(a.slice(6));
      return p ? tDyn('progress.label.play', { title: lt(p.title) }) : q;
    }
    if (a.startsWith('taktik-')) {
      const p = findBuiltin(a.slice(7));
      return p ? tDyn('progress.label.play', { title: lt(p.title) }) : q;
    }
    return l ? tDyn('progress.label.lessonDecision', { title: lt(l.title) }) : q;
  }
  if (kind === 'ders') {
    const l = findLesson(a);
    if (!l) return q;
    return tDyn(b.startsWith('karar') ? 'progress.label.lessonDecision' : 'progress.label.lessonPlace', { title: lt(l.title) });
  }
  return q;
}
