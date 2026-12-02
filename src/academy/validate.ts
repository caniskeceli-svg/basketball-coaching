import { dist } from '../lib/geom';
import { findBuiltin } from '../plays';
import { DEFENSE_IDS, OFFENSE_IDS, type OffenseId, type PlayerId } from '../plays/schema';
import { placeCandidates } from '../quiz/generate';
import { SITUATIONS } from '../quiz/situations';
import { GUIDED } from '../engine/scenarioTasks';
import { findScenario } from '../match/scenario';
import { GAME_IDS } from '../state/store';
import { ACADEMIES, UNITS } from './academies';
import { sceneFrame, type SceneFrame } from './scene';
import { SOURCES } from './sources';
import { ACADEMY_IDS, CATEGORY_IDS, phaseOf, SKILL_TAGS, ZONE_IDS, type Block, type Lesson, type Option, type Scene, type Tx } from './types';
import { laneThreat, simulate } from './branch';
import { choiceId } from './choices';

/**
 * İçerik doğrulama. Bir ders "gerçek" sayılmak için: anlatım + en az bir etkileşim + en az bir
 * değerlendirme sorusu + yeterli metin içermeli; başlık/kazanım/çeviri eksiksiz; tüm bağlantılar
 * (taktik, oyun, senaryo, durum) çalışır olmalı. Yalnızca satır saymak ders saymak değildir.
 */
export type Issue = { lesson: string; msg: string };

const isTx = (v: unknown): v is Tx => !!v && typeof v === 'object' && 'tr' in v && 'en' in v;

/** Ders içindeki tüm iki dilli metinleri gezer. */
function walkTx(v: unknown, path: string, out: { path: string; tx: Tx }[]) {
  if (isTx(v)) out.push({ path, tx: v });
  else if (Array.isArray(v)) v.forEach((x, i) => walkTx(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'videos') walkTx(x, path ? `${path}.${k}` : k, out);
}

const words = (s: string) => new Set(s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2));
const jaccard = (a: Set<string>, b: Set<string>) => {
  let i = 0;
  for (const w of a) if (b.has(w)) i++;
  return i / Math.max(1, a.size + b.size - i);
};

/** Pas yolunda (pasörün kendi savunmacısı hariç) en yakın savunmacı uzaklığı. */
/** Pas yolunda en yakın savunmacı uzaklığı (dal simülasyonuyla aynı kural: branch.laneThreat). */
export function laneOpenness(f: SceneFrame, from: PlayerId, to: PlayerId): number {
  return laneThreat(f.players, from as OffenseId, to as OffenseId)?.gap ?? 99;
}
export const LANE_OPEN = 0.9;

function checkScene(sc: Scene | undefined, e: (m: string) => void): SceneFrame | null {
  if (!sc) return null;
  const f = sceneFrame(sc);
  if (!f) e(`sahne bulunamadı: ${JSON.stringify(sc)}`);
  return f;
}

function checkBlock(b: Block, l: Lesson, e: (m: string) => void) {
  switch (b.t) {
    case 'learn':
      if (b.text.tr.length < 30) e('anlatım çok kısa');
      if (b.text.tr.length > 240) e('anlatım çok uzun (Rookie: kısa ve görsel)');
      checkScene(b.scene, e);
      break;
    case 'watch': {
      const p = findBuiltin(b.play);
      if (!p) e(`taktik yok: ${b.play}`);
      if (b.pause) {
        if (!p || b.pause.step >= p.steps.length) e(`karar noktası adımı yok: ${b.play}/${b.pause.step}`);
        checkOptions(b.pause.options, false, e);
        checkBranches(b.pause.options, { play: b.play, step: b.pause.step }, e);
      }
      break;
    }
    case 'choice': {
      checkScene(b.scene, e);
      checkOptions(b.options, !!b.multi, e);
      checkBranches(b.options, b.scene, e);
      break;
    }
    case 'persp': {
      checkScene(b.scene, e);
      if (b.asks.length < 2) e('çoklu perspektif en az iki oyuncu sormalı');
      if (new Set(b.asks.map((a) => a.you)).size !== b.asks.length) e('perspektifte aynı oyuncu iki kez');
      const f = sceneFrame(b.scene);
      for (const a of b.asks) {
        if (f && !f.players[a.you]) e(`perspektif oyuncusu sahnede yok: ${a.you}`);
        checkOptions(a.options, false, e);
        checkBranches(a.options, b.scene, e);
      }
      break;
    }
    case 'order':
      if (b.items.length < 3) e('sıralama en az 3 madde olmalı');
      if (new Set(b.items.map((i) => i.tr)).size !== b.items.length) e('sıralamada tekrar eden madde');
      break;
    case 'zone':
      if (!ZONE_IDS.includes(b.zone)) e(`bölge yok: ${b.zone}`);
      checkScene(b.scene, e);
      break;
    case 'pass': {
      const f = checkScene(b.scene, e);
      if (!b.open.length) e('pas sorusunda doğru hedef yok');
      if (b.open.includes(b.you)) e('pas hedefi kendisi olamaz');
      if (f) {
        if (f.holder !== b.you) e(`pas sorusunda top ${b.you}'de değil`);
        for (const id of b.open) {
          if (!f.players[id] || !OFFENSE_IDS.includes(id as never)) e(`pas hedefi sahnede yok: ${id}`);
          else if (laneOpenness(f, b.you, id) < LANE_OPEN) e(`"açık" denen pas yolu kapalı: ${b.you}→${id} (${laneOpenness(f, b.you, id).toFixed(2)} m)`);
        }
        for (const id of Object.keys(b.wrong ?? {}) as PlayerId[]) {
          if (b.open.includes(id)) e(`hem doğru hem yanlış: ${id}`);
          const closed = laneOpenness(f, b.you, id) < LANE_OPEN;
          const guarded = DEFENSE_IDS.some((d) => f.players[d] && f.players[id] && dist(f.players[d]!, f.players[id]!) < 1.0);
          // "Yanlış" hedef ya kapalı olmalı ya da açıklaması daha iyi seçeneği anlatmalı (ör. "1 de boş ama…").
          if (!closed && !guarded && !/ama|but/i.test(b.wrong![id]!.tr + b.wrong![id]!.en)) e(`"yanlış" denen pas yolu açık: ${b.you}→${id}`);
        }
      }
      break;
    }
    case 'place': {
      const s = b.from;
      if ('situation' in s && !SITUATIONS.some((x) => x.id === s.situation)) e(`durum yok: ${s.situation}`);
      if ('play' in s) {
        const p = findBuiltin(s.play);
        if (!p) e(`taktik yok: ${s.play}`);
        else if (!placeCandidates(p).some((c) => c.stepIndex === s.step)) e(`sürükleme sorusu çıkmıyor: ${s.play}/${s.step}`);
      }
      break;
    }
    case 'draw': {
      const f = checkScene(b.scene, e);
      if (f && !f.players[b.you]) e(`çizim oyuncusu sahnede yok: ${b.you}`);
      if (f && f.players[b.you] && dist(f.players[b.you]!, b.to) < 1.5) e('çizim hedefi başlangıca çok yakın');
      break;
    }
    case 'guided':
      if (!GUIDED.some((g) => g.id === b.id)) e(`rehberli görev yok: ${b.id}`);
      break;
    case 'scenario':
      if (!findScenario(b.id)) e(`senaryo yok: ${b.id}`);
      break;
    case 'drill':
      if (b.steps.length < 2) e('antrenman en az 2 adım olmalı');
      break;
    case 'game':
      if (!GAME_IDS.includes(b.id)) e(`oyun yok: ${b.id}`);
      break;
  }
  void l;
}

/** Dallı seçenekler: sonuç sahneden hesaplanır ve "doğru" işaretiyle tutarlı olmalı. */
function checkBranches(opts: Option[], scene: Scene | undefined, e: (m: string) => void) {
  if (!opts.some((o) => o.act)) return;
  const f = scene ? sceneFrame(scene) : null;
  if (!f) return e('dallı seçenek için sahne gerekli');
  for (const o of opts) {
    if (!o.act) continue;
    const r = simulate(f, o.act);
    if (!r.steps.length) e(`dal animasyon üretmiyor: "${o.text.tr}"`);
    if (o.risky) continue;
    if (o.ok && r.verdict !== 'good') e(`"doğru" seçenek sahada kötü sonuçlanıyor (${r.outcomes.join(',')}): "${o.text.tr}"`);
    if (!o.ok && r.verdict === 'good') e(`"yanlış" seçenek sahada iyi sonuçlanıyor (${r.outcomes.join(',')}): "${o.text.tr}" — risky işaretle ya da sahneyi düzelt`);
  }
}

function checkOptions(opts: Option[], multi: boolean, e: (m: string) => void) {
  if (opts.length < 2) e('en az 2 seçenek olmalı');
  const n = opts.filter((o) => o.ok).length;
  if (n === 0) e('doğru seçenek yok');
  if (!multi && n !== 1) e(`tek doğru beklenirken ${n} doğru var (multi değil)`);
  if (multi && n === opts.length) e('bütün seçenekler doğru: soru ayırt etmiyor');
  if (new Set(opts.map(choiceId)).size !== opts.length) e('seçenek kimliği benzersiz olmalı');
  if (new Set(opts.map((o) => o.text.tr)).size !== opts.length || new Set(opts.map((o) => o.text.en)).size !== opts.length) e('aynı seçenek iki kez');
  for (const o of opts) if (o.why.tr.length < 15) e(`açıklama çok kısa: "${o.text.tr}"`);
}

export const isInteractive = (b: Block) => !['learn', 'watch', 'drill', 'game'].includes(b.t) || (b.t === 'watch' && !!b.pause);
export const isAssessment = (b: Block) => phaseOf(b) === 'assess';

/** Gerçek (tamamlanabilir) ders mi? Placeholder / boş / sadece başlık olanlar sayılmaz. */
export function isRealLesson(l: Lesson): boolean {
  const learnText = l.blocks.filter((b) => b.t === 'learn').reduce((n, b) => n + (b.t === 'learn' ? b.text.tr.length : 0), 0);
  return learnText >= 40 && l.goal.tr.length >= 20 && l.blocks.some(isInteractive) && l.blocks.some(isAssessment);
}

export function validateLessons(lessons: Lesson[]): Issue[] {
  const issues: Issue[] = [];
  const ids = new Set<string>();
  const unitIds = new Set(UNITS.map((u) => u.id));
  const sourceIds = new Set(SOURCES.map((s) => s.id));
  for (const l of lessons) {
    const e = (msg: string) => issues.push({ lesson: l.id, msg });
    if (ids.has(l.id)) e('tekrarlanan ders kimliği');
    ids.add(l.id);
    if (!/^[a-z0-9-]+$/.test(l.id)) e('geçersiz kimlik');
    if (!ACADEMY_IDS.includes(l.academy)) e('akademi yok');
    if (!CATEGORY_IDS.includes(l.cat)) e('kategori yok');
    if (!unitIds.has(l.unit)) e(`ünite yok: ${l.unit}`);
    if (!l.title.tr.trim() || !l.title.en.trim()) e('başlık eksik');
    if (l.goal.tr.length < 20 || l.goal.en.length < 20) e('öğrenme kazanımı eksik');
    if (l.recap.tr.length < 10) e('özet eksik');
    if (!l.tags.length || l.tags.some((t) => !SKILL_TAGS.includes(t))) e('beceri etiketi eksik/geçersiz');
    if (!l.src.length || l.src.some((s) => !sourceIds.has(s))) e('kaynak eksik/geçersiz');
    if (l.review === 'expert') e('uzman incelemesi yapılmadı: expert işaretlenemez');
    if (l.min < 1 || l.min > 15) e('süre 1–15 dk olmalı');
    for (const p of l.plays ?? []) if (!findBuiltin(p)) e(`ilgili taktik yok: ${p}`);
    for (const g of l.games ?? []) if (!GAME_IDS.includes(g)) e(`ilgili oyun yok: ${g}`);
    const tx: { path: string; tx: Tx }[] = [];
    walkTx(l, '', tx);
    for (const { path, tx: t } of tx) {
      if (!t.tr?.trim()) e(`Türkçe eksik: ${path}`);
      if (!t.en?.trim()) e(`İngilizce eksik: ${path}`);
    }
    if (!l.blocks.some((b) => b.t === 'learn')) e('anlatım (LEARN) yok');
    if (!l.blocks.some(isInteractive)) e('anlamlı etkileşim yok');
    if (!l.blocks.some(isAssessment)) e('değerlendirme sorusu yok');
    for (const b of l.blocks) checkBlock(b, l, e);
  }
  // Ön koşullar: var olmalı, döngü olmamalı.
  const byId = new Map(lessons.map((l) => [l.id, l]));
  for (const l of lessons) {
    for (const p of l.prereq ?? []) if (!byId.has(p)) issues.push({ lesson: l.id, msg: `ön koşul yok: ${p}` });
    const seen = new Set<string>();
    const visit = (id: string): boolean => {
      if (id === l.id && seen.size) return true;
      if (seen.has(id)) return false;
      seen.add(id);
      return (byId.get(id)?.prereq ?? []).some(visit);
    };
    if ((l.prereq ?? []).some(visit)) issues.push({ lesson: l.id, msg: 'ön koşul döngüsü' });
  }
  // Birbirini tekrar eden içerik: başlık aynı ya da anlatım metinleri çok benzer.
  const titles = new Map<string, string>();
  const bodies = lessons.map((l) => ({ id: l.id, w: words(l.blocks.filter((b) => b.t === 'learn').map((b) => (b.t === 'learn' ? b.text.tr : '')).join(' ')) }));
  for (const l of lessons) {
    const k = l.title.tr.toLocaleLowerCase('tr');
    if (titles.has(k)) issues.push({ lesson: l.id, msg: `aynı başlık: ${titles.get(k)}` });
    titles.set(k, l.id);
  }
  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++)
      if (jaccard(bodies[i]!.w, bodies[j]!.w) > 0.6) issues.push({ lesson: bodies[j]!.id, msg: `anlatımı ${bodies[i]!.id} ile çok benzer` });
  // Aynı öğrenme kazanımı iki derste olmamalı (Faz 2B kalite kontrolü).
  const goals = lessons.map((l) => ({ id: l.id, w: words(l.goal.tr) }));
  for (let i = 0; i < goals.length; i++)
    for (let j = i + 1; j < goals.length; j++)
      if (jaccard(goals[i]!.w, goals[j]!.w) > 0.7) issues.push({ lesson: goals[j]!.id, msg: `kazanımı ${goals[i]!.id} ile çok benzer` });
  for (const l of lessons) {
    const e = (msg: string) => issues.push({ lesson: l.id, msg });
    // Fiziksel yaş uygunluğu: fiziksel kategoride antrenman varsa önerilen en küçük yaş ve güvenlik notu yazılmalı.
    const drills = l.blocks.filter((b) => b.t === 'drill');
    if (l.cat === 'physical' && drills.length && !l.minAge) e('fiziksel antrenmanda minAge eksik');
    if (l.cat === 'physical' && drills.some((b) => b.t === 'drill' && !b.safety)) e('fiziksel antrenmanda güvenlik notu eksik');
    // Kural tutarlılığı: alan savunması ve tam saha pres dersleri yaş/organizasyon kısıtını söylemeli.
    const text = l.blocks.filter((b) => b.t === 'learn').map((b) => (b.t === 'learn' ? b.text.tr : '')).join(' ');
    if (l.academy !== 'rookie' && (l.tags.includes('zone') || (l.tags.includes('press') && /pres/i.test(l.title.tr) && /tam saha|tanı/i.test(l.title.tr + text))) && !/kısıtlı|yasak/.test(text))
      e('alan/pres dersi yaş ve organizasyon kısıtı notunu içermiyor');
    // Senaryo bağlantısı: dersin kullandığı senaryo başka bir akademiye aitse bilinçli olmalı (yalnızca kendi ya da önceki akademi).
    const order = ['rookie', 'rising', 'allstar', 'pro', 'elite'];
    for (const b of l.blocks)
      if (b.t === 'scenario') {
        const sc = findScenario(b.id);
        if (sc && order.indexOf(sc.academy ?? 'rookie') > order.indexOf(l.academy)) e(`senaryo daha ileri bir akademiden: ${b.id}`);
      }
  }
  return issues;
}

/** Akademi başına gerçek ders sayısı ve hedef. */
export function academyReport(lessons: Lesson[]) {
  return ACADEMIES.map((a) => {
    const list = lessons.filter((l) => l.academy === a.id);
    return { id: a.id, target: a.target, total: list.length, real: list.filter(isRealLesson).length };
  });
}
