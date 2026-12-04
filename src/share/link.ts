import { lt } from '../i18n';
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import {
  ARROW_TYPES, CATEGORIES, PLAYER_IDS, playSchema, portablePlay,
  type Arrow, type LocalizedText, type Play, type PlayerPositions, type Step,
} from '../plays/schema';

/**
 * Paylaşım linki biçimi: "1." + lz-string(JSON(kompakt oyun)).
 * Kompakt biçim: koordinatlar desimetre tamsayı, oyuncular dizin, adımlar arası sadece değişen oyuncular.
 * Sadece oyun şemasındaki alanlar yazılır; profil/isim gibi hiçbir kişisel veri girmez.
 */
const VERSION = '1';
const P = PLAYER_IDS;
type XY = [number, number];
const enc = (p: { x: number; y: number }): XY => [Math.round(p.x * 10), Math.round(p.y * 10)];
const dec = (a: XY) => ({ x: a[0] / 10, y: a[1] / 10 });
const isXY = (v: unknown): v is XY => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number');

type CArrow = [number, number, number | XY, number, XY[]?];
/** Linkte metinler yalnız şu anki dilde taşınır (iki dilli hazır oyunlar link uzunluğunu iki katına çıkarmasın). */
const one = (l: LocalizedText): LocalizedText => (typeof l === 'string' ? l : lt(l));
type CStep = { p: Record<string, XY | 0>; b: number | XY; a?: CArrow[]; x: LocalizedText; f?: Step['focusNote'] };
type CPlay = { t: LocalizedText; c: number; k: 0 | 1; m: 0 | 1; d: number; s: LocalizedText; st: CStep[] };

export function toCompact(play: Play): CPlay {
  let prev: PlayerPositions = {};
  const st = play.steps.map((s): CStep => {
    const cur = s.players as PlayerPositions;
    const p: Record<string, XY | 0> = {};
    P.forEach((id, i) => {
      const a = prev[id];
      const b = cur[id];
      if (b && (!a || enc(a)[0] !== enc(b)[0] || enc(a)[1] !== enc(b)[1])) p[i] = enc(b);
      else if (!b && a) p[i] = 0;
    });
    prev = cur;
    const b = s.ball === null ? -1 : typeof s.ball === 'string' ? P.indexOf(s.ball) : enc(s.ball);
    const out: CStep = { p, b, x: one(s.text) };
    if (s.arrows.length)
      out.a = s.arrows.map((a): CArrow => {
        const to = a.to === undefined ? -1 : typeof a.to === 'string' ? P.indexOf(a.to) : enc(a.to);
        const c: CArrow = [ARROW_TYPES.indexOf(a.type), P.indexOf(a.from), to, a.order ?? 0];
        if (a.via?.length) c.push(a.via.map(enc));
        return c;
      });
    if (s.focusNote && Object.keys(s.focusNote).length) out.f = Object.fromEntries(Object.entries(s.focusNote).map(([k, v]) => [k, one(v!)])) as Step['focusNote'];
    return out;
  });
  return {
    t: one(play.title),
    c: CATEGORIES.indexOf(play.category),
    k: play.court === 'full' ? 1 : 0,
    m: play.team === 'defense' ? 1 : 0,
    d: play.difficulty,
    s: one(play.summary),
    st,
  };
}

export function fromCompact(c: CPlay, id = 'paylasilan-oyun'): Play | null {
  try {
    let prev: Record<string, { x: number; y: number }> = {};
    const steps = c.st.map((s) => {
      const players: Record<string, { x: number; y: number }> = { ...prev };
      for (const [k, v] of Object.entries(s.p)) {
        const pid = P[Number(k)];
        if (!pid) throw new Error('oyuncu');
        if (v === 0) delete players[pid];
        else if (isXY(v)) players[pid] = dec(v);
      }
      prev = players;
      const ball = s.b === -1 ? null : typeof s.b === 'number' ? P[s.b] : isXY(s.b) ? dec(s.b) : undefined;
      const arrows = (s.a ?? []).map((a): Arrow => {
        const [ti, fi, to, order, via] = a;
        const arrow: Arrow = { type: ARROW_TYPES[ti]!, from: P[fi]! };
        if (to !== -1) arrow.to = typeof to === 'number' ? P[to]! : dec(to);
        if (order) arrow.order = order;
        if (via?.length) arrow.via = via.map(dec);
        return arrow;
      });
      return { players, ball, arrows, text: s.x, ...(s.f ? { focusNote: s.f } : {}) };
    });
    const r = playSchema.safeParse({
      id,
      title: c.t,
      category: CATEGORIES[c.c],
      court: c.k ? 'full' : 'half',
      team: c.m ? 'defense' : 'offense',
      difficulty: c.d,
      summary: c.s,
      steps,
    });
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

export function encodePlay(play: Play): string {
  // Önce şemadan geçir: bilinmeyen alanlar (kişisel veri olabilir) atılır.
  const clean = playSchema.parse(portablePlay(play));
  return VERSION + '.' + compressToEncodedURIComponent(JSON.stringify(toCompact(clean)));
}

export function decodePlay(payload: string): Play | null {
  const dot = payload.indexOf('.');
  if (dot < 0 || payload.slice(0, dot) !== VERSION) return null;
  try {
    const json = decompressFromEncodedURIComponent(payload.slice(dot + 1));
    if (!json) return null;
    return fromCompact(JSON.parse(json) as CPlay);
  } catch {
    return null;
  }
}

/** Paylaşım adresi: uygulamanın kendi adresi + #/p/<veri>. */
export function buildShareUrl(play: Play, appUrl: string): string {
  return appUrl.split('#')[0] + '#/p/' + encodePlay(play);
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Oyun metinlerinde çocuğun adı geçiyorsa yer tutucuyla değiştirir. */
export function redactName(play: Play, name: string | undefined, replacement: string): { play: Play; changed: boolean } {
  const n = name?.trim();
  if (!n || n.length < 2) return { play, changed: false };
  const re = new RegExp(`(^|[^\\p{L}])${escapeRe(n)}(?=$|[^\\p{L}])`, 'giu');
  let changed = false;
  const fix = (s: string) => {
    const out = s.replace(re, (_m, pre: string) => pre + replacement);
    if (out !== s) changed = true;
    return out;
  };
  const fixL = (l: LocalizedText): LocalizedText => (typeof l === 'string' ? fix(l) : Object.fromEntries(Object.entries(l).map(([k, v]) => [k, fix(v)])));
  const out: Play = {
    ...play,
    title: fixL(play.title),
    summary: fixL(play.summary),
    steps: play.steps.map((s) => ({
      ...s,
      text: fixL(s.text),
      ...(s.focusNote ? { focusNote: Object.fromEntries(Object.entries(s.focusNote).map(([k, v]) => [k, fixL(v!)])) } : {}),
    })),
  };
  return { play: out, changed };
}
