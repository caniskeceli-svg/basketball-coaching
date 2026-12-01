import type { Point } from '../../lib/geom';

/**
 * Maç motoru veri modeli. Grafikten bağımsızdır: renderer'lar sadece bu durumu okur.
 * Koordinatlar uygulamanın geri kalanıyla aynı: metre, x 0→15, y 0→14 (yarım saha),
 * pota üstte (7.5, 1.575). z = yerden yükseklik (top için).
 */
export type TeamId = 'home' | 'away';
export type PlayerId = 'h1' | 'h2' | 'h3' | 'a1' | 'a2' | 'a3';
export type Format = '1v1' | '2v2' | '3v3';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type CoachLevel = 'beginner' | 'intermediate' | 'advanced' | 'pro';

export type Player = {
  id: PlayerId;
  team: TeamId;
  /** Formadaki numara (görünüm için). */
  number: number;
  pos: Point;
  vel: Point;
  /** Baktığı yön (birim vektör). */
  facing: Point;
  /** Savunmada tuttuğu rakip. */
  matchup: PlayerId;
  /** Kullanıcı mı kontrol ediyor? */
  human: boolean;
  /** 0–1: atış, pas, savunma, hız. */
  skill: { shoot: number; pass: number; defense: number; speed: number };
  /** Hücumda son pas verdiği an (ver-kaç için) ve "kat et" bitiş zamanı. */
  cutUntil: number;
  /** Bir sonraki top çalma denemesine kadar beklemesi gereken süre. */
  stealCooldown: number;
  /** Elinde top tuttuğu süre (karar için). */
  holdTime: number;
  /** Yapay zekânın seçtiği boşluk noktası (titremesin diye hatırlanır). */
  aiTarget: Point | null;
  /** Görünüm için: son eylem ve ne zaman. */
  action: { kind: 'none' | 'pass' | 'shoot' | 'steal' | 'catch'; at: number };
};

export type BallState =
  | { kind: 'held'; holder: PlayerId }
  | { kind: 'pass'; from: PlayerId; to: PlayerId; start: Point; end: Point; t0: number; dur: number; interceptBy: PlayerId | null }
  | { kind: 'shot'; shooter: PlayerId; start: Point; t0: number; dur: number; made: boolean; points: 2 | 3; reboundSpot: Point }
  | { kind: 'loose'; vel: Point; since: number }
  | { kind: 'dead' };

export type Phase = 'check' | 'live' | 'scored' | 'ended';

export type PlayerStats = {
  pts: number;
  fga: number;
  fgm: number;
  tpa: number;
  tpm: number;
  ast: number;
  reb: number;
  stl: number;
  tov: number;
  passes: number;
};

/** Takım oyunu ölçüleri (sadece kullanıcının oyuncusu için; sayı/asist dışındaki davranışlar). */
export type TeamPlayMetrics = {
  /** Boştaki arkadaşa verilen pas. */
  openPasses: number;
  /** Rakip yakınken (kapalı) atılan şut. */
  contestedShots: number;
  /** Rakip uzaktayken (boş) atılan şut. */
  openShots: number;
  /** Pas verdikten sonra hareket etti mi (ver-kaç / boşluğa koşu). */
  movedAfterPass: number;
  stoodAfterPass: number;
  /** Topsuz hücumda arkadaşından uzak (boş alan) geçen süre / toplam topsuz hücum süresi. */
  spacingGood: number;
  spacingTotal: number;
  /** Savunmada doğru yerde geçen süre / toplam savunma süresi. */
  defenseGood: number;
  defenseTotal: number;
  /** Yardım savunması yaptığı an sayısı. */
  helps: number;
};

export type CoachTip = { key: string; at: number; tone: 'tip' | 'praise' };

export type GameEvent =
  | { kind: 'score'; team: TeamId; points: number; by: PlayerId; assist: PlayerId | null; at: number }
  | { kind: 'miss'; by: PlayerId; at: number }
  | { kind: 'steal'; by: PlayerId; from: PlayerId; at: number }
  | { kind: 'rebound'; by: PlayerId; offensive: boolean; at: number }
  | { kind: 'shotClock'; team: TeamId; at: number }
  | { kind: 'check'; team: TeamId; at: number }
  | { kind: 'end'; at: number };

export type MatchConfig = {
  format: Format;
  difficulty: Difficulty;
  coach: CoachLevel;
  /** İlk bu sayıya ulaşan kazanır. */
  targetScore: number;
  /** Maç süresi (sn). */
  gameSeconds: number;
  /** Hücum süresi (sn). */
  shotClock: number;
  seed: number;
};

export type MatchState = {
  config: MatchConfig;
  time: number;
  gameClock: number;
  shotClock: number;
  phase: Phase;
  phaseUntil: number;
  possession: TeamId;
  players: Player[];
  ball: BallState;
  ballPos: Point;
  ballZ: number;
  score: Record<TeamId, number>;
  stats: Record<PlayerId, PlayerStats>;
  metrics: TeamPlayMetrics;
  /** Son pası veren (asist için) ve ne zaman. */
  lastPass: { from: PlayerId; to: PlayerId; at: number } | null;
  events: GameEvent[];
  /** Sanal koç: ekranda gösterilecek son ipucu ve ipucu geçmişi. */
  coachTip: CoachTip | null;
  coachLog: CoachTip[];
  coachMemory: Record<string, number>;
  /** Başlangıç seviyesinde kullanıcıya gösterilen önerilen yer. */
  ghost: Point | null;
  winner: TeamId | null;
  rngState: number;
};

/** Kullanıcı girdisi: hareket yönü (-1..1) ve o karede basılan düğmeler. */
export type Input = {
  move: Point;
  pass: boolean;
  shoot: boolean;
  /** Şut gücü (0–1; basılı tutup bırakınca). Verilmezse ideal güç sayılır. En iyi aralık 0,65–0,85. */
  shotPower?: number;
  /** Savunmada top çalma. */
  steal: boolean;
  /** Hızlı koşu. */
  sprint: boolean;
};

export const NO_INPUT: Input = { move: { x: 0, y: 0 }, pass: false, shoot: false, steal: false, sprint: false };
