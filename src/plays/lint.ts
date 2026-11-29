import { dist } from '../lib/geom';
import { lt } from '../i18n';
import { PLAYER_IDS, type Play } from './schema';

/** Cümle sayısı: . ! ? ile biten parçalar. Sıra sayıları ("1.") ve tırnak içi sözler sayılmaz. */
export function sentenceCount(text: string): number {
  return text
    .replace(/"[^"]*"/g, 'söz')
    .replace(/(\d)\./g, '$1')
    .split(/[.!?…]+(?:\s|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0).length;
}

/**
 * Hazır oyunlar için içerik kuralları (şemanın ötesinde). Hata mesajlarını döndürür.
 * Kullanıcı oyunlarına uygulanmaz.
 */
export function lintBuiltinPlay(play: Play): string[] {
  const errs: string[] = [];
  const e = (m: string) => errs.push(`${play.id}: ${m}`);
  if (play.steps.length < 3 || play.steps.length > 8) e(`adım sayısı 3–8 olmalı (${play.steps.length})`);
  play.steps.forEach((s, i) => {
    const text = lt(s.text);
    if (!text.trim()) e(`adım ${i + 1}: metin boş`);
    if (sentenceCount(text) > 2) e(`adım ${i + 1}: en fazla iki cümle ("${text}")`);
    if (text.length > 170) e(`adım ${i + 1}: metin çok uzun (${text.length})`);
    for (const n of Object.values(s.focusNote ?? {})) {
      if (sentenceCount(lt(n)) > 2) e(`adım ${i + 1}: focusNote en fazla iki cümle`);
    }
    if (i === 0 && s.arrows.length) e('ilk adım başlangıç dizilişidir, ok içermemeli');
    const prev = play.steps[i - 1];
    // Savunma ya hep var ya hiç yok (adım içinde).
    const defCount = PLAYER_IDS.filter((id) => id.startsWith('D') && s.players[id]).length;
    if (defCount !== 0 && defCount !== 5) e(`adım ${i + 1}: savunmacıların hepsi ya da hiçbiri olmalı`);
    // Oyuncular üst üste binmesin.
    const ids = PLAYER_IDS.filter((id) => s.players[id]);
    for (let a = 0; a < ids.length; a++)
      for (let b = a + 1; b < ids.length; b++)
        if (dist(s.players[ids[a]!]!, s.players[ids[b]!]!) < 0.55) e(`adım ${i + 1}: ${ids[a]} ve ${ids[b]} üst üste`);
    const movers = new Set<string>();
    for (const a of s.arrows) {
      if (!s.players[a.from]) e(`adım ${i + 1}: ok sahibi ${a.from} sahada yok`);
      if (a.type !== 'pass') {
        if (movers.has(a.from)) e(`adım ${i + 1}: ${a.from} için birden fazla hareket oku`);
        movers.add(a.from);
        if (prev) {
          const p0 = prev.players[a.from];
          const p1 = s.players[a.from];
          if (p0 && p1 && dist(p0, p1) < 0.3) e(`adım ${i + 1}: ${a.from} oku var ama yer değiştirmiyor`);
        }
        if (a.to && typeof a.to !== 'string' && s.players[a.from] && dist(a.to, s.players[a.from]!) > 0.05)
          e(`adım ${i + 1}: ${a.from} okunun ucu oyuncunun yeriyle aynı olmalı`);
      }
    }
    // Pas zinciri: ilk pas topu tutandan başlamalı, son pas bu adımdaki top sahibine gitmeli.
    const passes = s.arrows
      .map((a, k) => ({ a, k }))
      .filter((x) => x.a.type === 'pass')
      .sort((x, y) => (x.a.order ?? 1) - (y.a.order ?? 1) || x.k - y.k);
    if (prev && passes.length) {
      let holder = prev.ball;
      for (const { a } of passes) {
        if (a.from !== holder) e(`adım ${i + 1}: pas ${a.from}'den çıkıyor ama top ${JSON.stringify(holder)}'de`);
        holder = a.to as typeof holder;
      }
      if (typeof s.ball === 'string' && holder !== s.ball) e(`adım ${i + 1}: son pas ${JSON.stringify(holder)}'e gidiyor ama top ${s.ball}'de`);
    }
    if (prev && typeof prev.ball === 'string' && typeof s.ball === 'string' && prev.ball !== s.ball && !passes.length && s.ball.startsWith('O') && prev.ball.startsWith('O'))
      e(`adım ${i + 1}: top ${prev.ball}'den ${s.ball}'ye pas oku olmadan geçiyor`);
    // Top sürme sadece topu tutan oyuncu tarafından.
    for (const a of s.arrows.filter((x) => x.type === 'dribble')) {
      const has = passes.length ? s.ball === a.from : prev?.ball === a.from || s.ball === a.from;
      if (!has) e(`adım ${i + 1}: ${a.from} top sürüyor ama top onda değil`);
    }
  });
  return errs;
}
