/**
 * Game Center SDK sözleşmesi (Faz 3).
 *
 * Her yeni oyun saf bir mantık modülüdür: `create → step → draw → over`. Kabuk (Shell) başlatma,
 * duraklatma, devam, yeniden başlatma, ses, klavye/dokunma, aktif süre ve kaydı üstlenir.
 * Mantık React'ten ve tarayıcıdan bağımsızdır; testlerde botla baştan sona oynatılır.
 *
 * İleride koç görevleri, kariyer görevleri, oyuncu özellikleri, turnuva, kupa, açılabilir saha ve
 * karakter özelleştirmesi bu sözleşmeye bağlanır: oyunlar `GameOutcome.stats` ile ölçülebilir
 * sayılar, `skills` ile beceri etiketleri ve `achievements` ile başarı kimlikleri döndürür;
 * `GameInit.loadout` ileride saha/karakter seçimini taşır (şimdilik boş).
 */

export type Difficulty = 1 | 2 | 3;
export type GameCategory = 'taktik' | 'beceri' | 'arcade' | 'sokak' | 'ikiKisilik';
export type ControlKind = 'keyboard' | 'touch' | 'pointer';

/** Kabuk tarafından her karede doldurulan girdi. Koordinatlar oyunun mantıksal biriminde. */
export type Input = {
  /** Basılı tutulan eylemler. */
  held: ReadonlySet<string>;
  /** Bu karede yeni basılan eylemler. */
  pressed: ReadonlySet<string>;
  /** İşaretçi (fare/dokunma), mantıksal koordinatta. */
  pointer: { x: number; y: number; down: boolean; tapped: boolean; released: boolean } | null;
};

export type GameInit = {
  seed: number;
  difficulty: Difficulty;
  players: 1 | 2;
  /** İleride: saha, forma, karakter. */
  loadout?: Record<string, string>;
};

export type GameOutcome = {
  /** Kişisel rekora yazılan puan (0..1.000.000). */
  score: number;
  /** 0..1 performans: XP hesabında kullanılır (sportif ölçüm değildir). */
  rating: number;
  /** İki kişilik ya da rakipli oyunlarda kazanan. */
  won?: boolean;
  winner?: 1 | 2;
  /** Oyuna özel sayılar (isabet, kombo, en uzun seri…). */
  stats?: Record<string, number>;
  /** Kazanılan oyun başarıları (catalog'taki kimlikler). */
  achievements?: string[];
};

/** Oyun mantığının üretebildiği ses ve titreşim işaretleri. */
export type Cue = 'bounce' | 'swish' | 'score' | 'miss' | 'rim' | 'whistle' | 'combo' | 'power' | 'hit' | 'buzzer' | 'win' | 'lose' | 'tick' | 'dunk' | 'steal';

export type HudItem = { label: string; value: string | number };

export interface GameLogic<S> {
  /** Mantıksal çizim alanı. */
  width: number;
  height: number;
  create(init: GameInit): S;
  /** Durumu dt saniye ilerletir (mutasyon). */
  step(s: S, input: Input, dt: number): void;
  draw(g: CanvasRenderingContext2D, s: S): void;
  /** Bittiğinde sonucu döndürür. */
  over(s: S): GameOutcome | null;
  /** Kabuğun ses için boşalttığı kuyruk. */
  cues(s: S): Cue[];
  /** Skor tablosu (i18n anahtarları `gc.hud.*`). */
  hud(s: S): HudItem[];
}

export type ButtonSpec = { action: string; label: string; keys: string[]; player?: 1 | 2 };

export type GameModule<S = unknown> = {
  logic: GameLogic<S>;
  /** Dokunmatik düğmeler ve klavye eşlemesi. */
  buttons: ButtonSpec[];
  /** İşaretçiyle (dokun/sürükle) oynanıyor mu? */
  pointer?: boolean;
  /** Testlerin ve "otomatik oynat" provasının kullandığı makul oyuncu. */
  bot?: (s: S, t: number) => { held: string[]; pressed: string[]; pointer?: Input['pointer'] };
};
