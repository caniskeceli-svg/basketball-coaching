import type { Point } from '../lib/geom';
import type { PlayerId, PlayerPositions } from '../plays/schema';
import type { GameId } from '../state/store';
import type { Action } from './branch';

/**
 * Akademi ders modeli. Dersler veridir (src/academy/content/*), tek bir ders motoru
 * (screens/Lesson.tsx) hepsini oynatır. Metinler hep iki dilli: { tr, en }.
 */
export type Tx = { tr: string; en: string };

export const ACADEMY_IDS = ['rookie', 'rising', 'allstar', 'pro', 'elite'] as const;
export type AcademyId = (typeof ACADEMY_IDS)[number];

/** 12 eğitim kategorisi (her akademide aynı kategoriler, farklı derinlik). */
export const CATEGORY_IDS = ['rules', 'skills', 'passing', 'offball', 'offense', 'defense', 'sets', 'inbound', 'transition', 'iq', 'physical', 'mental'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/**
 * Beceri etiketleri: uyarlamalı öğrenme bunlara göre çalışır (soru değil kavram ölçülür).
 */
export const SKILL_TAGS = [
  'court', 'rules', 'dribble', 'shooting', 'passing', 'passTarget', 'afterPass', 'offball', 'spacing', 'cutting',
  'screens', 'onball', 'manDefense', 'help', 'rebound', 'transition', 'inbound', 'press', 'setplay', 'positions',
  'teamwork', 'mindset', 'fitness', 'footwork', 'reading',
  // Faz 2B: takım oyunu kavramları
  'passAngle', 'timing', 'relocation', 'pnr', 'offballScreen', 'motion', 'rotation', 'closeout', 'boxOut',
  'communication', 'transitionD', 'pressBreak', 'gameManagement', 'zone', 'postPlay', 'ballReversal',
] as const;
export type SkillTag = (typeof SKILL_TAGS)[number];

/** Saha bölgeleri: "dokun" soruları için (zones.ts geometriyi hesaplar). */
export const ZONE_IDS = [
  'paint', 'threeOut', 'threeIn', 'frontcourt', 'backcourt', 'ftLine', 'restricted', 'corner', 'wing', 'top', 'outOfBounds', 'centerCircle', 'helpSide', 'ballSide',
] as const;
export type ZoneId = (typeof ZONE_IDS)[number];

/** Bir sahne: bir oyunun adımı, bir quiz durumu ya da elle yazılmış diziliş. */
export type Scene =
  | { play: string; step: number }
  | { situation: string }
  | { players: PlayerPositions; ball: PlayerId | Point | null; court?: 'half' | 'full' };

/**
 * act: seçeneğin sahadaki sonucu (branch.ts hesaplar, animasyonla gösterilir).
 * risky: riskli ama her zaman kötü sonuçlanmayan karar; doğrulama sonucu zorlamaz.
 */
export type Option = { id?: string; text: Tx; ok?: true; why: Tx; act?: Action[]; risky?: true };

/** Ders blokları. Her blok bir öğrenme aşamasına düşer (phaseOf). */
export type Block =
  /** Kısa anlatım (1–2 cümle), istenirse bir sahne ile. Sesli okunabilir. */
  | { t: 'learn'; text: Tx; scene?: Scene; you?: PlayerId }
  /** Taktik animasyonu izle; `pause` verilirse o adımda durur ve soru sorar (karar noktası). */
  | { t: 'watch'; play: string; you?: PlayerId; note?: Tx; pause?: { step: number; q: Tx; options: Option[] } }
  /** Çoktan seçmeli; `multi` ise birden fazla doğru seçilir. `assess`: ders sonu değerlendirmesine sayılır. */
  | { t: 'choice'; q: Tx; scene?: Scene; you?: PlayerId; options: Option[]; multi?: true; assess?: true; hint?: Tx }
  /** Sıralama: maddeler doğru sırada yazılır, ekranda karışık gelir. */
  | { t: 'order'; q: Tx; items: Tx[]; why: Tx; assess?: true }
  /** Sahada doğru bölgeye dokun. */
  | { t: 'zone'; q: Tx; zone: ZoneId; court?: 'half' | 'full'; scene?: Scene; why: Tx; assess?: true }
  /** Pas hedefi seç: arkadaşına dokun. `open` doğru hedefler (birden fazla olabilir). */
  | { t: 'pass'; q: Tx; scene: Scene; you: PlayerId; open: PlayerId[]; why: Tx; wrong?: Partial<Record<PlayerId, Tx>>; assess?: true }
  /** Oyuncuyu doğru yere sürükle (kaynak: quiz durumu, oyun adımı ya da kural motoru). */
  | { t: 'place'; from: PlaceSource; assess?: true }
  /** Koşu yolunu çiz: parmağınla oyuncudan hedefe çiz; `avoid` oyuncusunun içinden geçme. */
  | { t: 'draw'; q: Tx; scene: Scene; you: PlayerId; to: Point; radius?: number; avoid?: PlayerId; why: Tx; assess?: true }
  /** "Top kimde?" rehberli savunma görevi (engine/scenarioTasks.ts). */
  | { t: 'guided'; id: string }
  /** Maç motoru senaryosu (match/scenario). */
  | { t: 'scenario'; id: string }
  /** Gerçek sahada antrenman: çocuk yapar ve işaretler (değerlendirilmez). */
  | { t: 'drill'; title: Tx; steps: Tx[]; reps: Tx; safety?: Tx }
  /** Aynı durum, farklı oyuncuların gözünden: her soru başka bir oyuncuyu vurgular (çoklu perspektif). */
  | { t: 'persp'; scene: Scene; asks: { you: PlayerId; q: Tx; options: Option[] }[]; assess?: true }
  /** Mini oyun görevi (isteğe bağlı, ders tamamlamayı engellemez). */
  | { t: 'game'; id: GameId; task: Tx };

export type PlaceSource =
  | { situation: string }
  | { play: string; step: number }
  /** Kural motoru: rastgele dizilişte bu pozisyondaki savunmacının doğru yeri (her seferinde farklı). */
  | { defense: 1 | 2 | 3 | 4 | 5 };

export const PHASES = ['learn', 'watch', 'decide', 'practice', 'assess', 'review'] as const;
export type Phase = (typeof PHASES)[number];

export function phaseOf(b: Block): Phase {
  switch (b.t) {
    case 'learn':
      return 'learn';
    case 'watch':
      return 'watch';
    case 'choice':
    case 'order':
    case 'zone':
    case 'pass':
    case 'draw':
    case 'persp':
      return b.assess ? 'assess' : 'decide';
    case 'place':
      return b.assess ? 'assess' : 'practice';
    default:
      return 'practice';
  }
}

/** Soru sayılan (cevabı kaydedilen) bloklar. */
export const isQuestion = (b: Block) => ['choice', 'order', 'zone', 'pass', 'place', 'draw', 'persp'].includes(b.t) || (b.t === 'watch' && !!b.pause);

export type ReviewStatus = 'draft' | 'internal' | 'expert';

export type Lesson = {
  /** Benzersiz kimlik. Eski 17 dersin kimlikleri aynen korunur (ilerleme kaybolmasın). */
  id: string;
  academy: AcademyId;
  unit: string;
  cat: CategoryId;
  title: Tx;
  /** Öğrenme kazanımı: "… yapabilir." */
  goal: Tx;
  diff: 1 | 2 | 3;
  /** Tahmini süre (dk). */
  min: number;
  /** Önerilen önceki dersler (rehber; kilit değildir). */
  prereq?: string[];
  tags: SkillTag[];
  /** İlgili taktikler ve oyunlar (blokların dışındakiler de olabilir). */
  plays?: string[];
  games?: GameId[];
  blocks: Block[];
  /** Ders sonu "akılda kalsın" cümlesi. */
  recap: Tx;
  /** İçerik sürümü. */
  v: number;
  /** Kaynaklar (sources.ts kimlikleri). */
  src: string[];
  /** Geçerli FIBA kural kitabında bu derste kullanılan maddeler. */
  ruleArticles?: string;
  review: ReviewStatus;
  /** Fiziksel antrenmanlarda: önerilen en küçük yaş ve not. */
  minAge?: number;
  /** YouTube videoları (uygulamaya gömülmez, dokununca YouTube'da açılır). */
  videos?: { id: string; title: string; channel: string; lang: 'tr' | 'en' }[];
};

/** Ders sırası, XP gibi türetilen alanlarla birlikte. */
export type LessonInfo = Lesson & { order: number; xp: number };

export type Unit = { id: string; academy: AcademyId; title: Tx; question: Tx; icon: string };

export type Academy = {
  id: AcademyId;
  title: Tx;
  ages: Tx;
  color: string;
  /** Hedef ders sayısı ve faz. */
  target: number;
  phase: '2A' | '2B' | '2C';
  focus: Tx;
};
