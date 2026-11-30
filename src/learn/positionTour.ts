import { playSchema, type Play, type Position } from '../plays/schema';
import { BASE_FORMATION } from '../engine/spots';

/**
 * "Pozisyonları tanıyalım" turu: her pozisyon için sahadaki bölgesi, tipik hareketini gösteren
 * kısa döngülü bir animasyon ve becerileri. Metinler tr.json'da (tour.*); burada sadece veri.
 */

export type Zone =
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number };

/** Pozisyonun genelde oynadığı bölge (metre, yarım saha). */
export const ZONES: Record<Position, Zone[]> = {
  1: [{ kind: 'ellipse', cx: 7.5, cy: 9.4, rx: 3.6, ry: 2.2 }],
  2: [{ kind: 'ellipse', cx: 12.8, cy: 5.0, rx: 2.0, ry: 4.0 }],
  3: [{ kind: 'ellipse', cx: 2.2, cy: 5.0, rx: 2.0, ry: 4.0 }],
  4: [
    { kind: 'ellipse', cx: 2.2, cy: 2.2, rx: 2.0, ry: 1.8 },
    { kind: 'ellipse', cx: 5.2, cy: 5.6, rx: 1.6, ry: 1.4 },
  ],
  5: [{ kind: 'rect', x: 5.05, y: 0, w: 4.9, h: 5.8 }],
};

export type Skill = 'dribble' | 'pass' | 'shoot' | 'drive' | 'cut' | 'rebound' | 'screen' | 'defend' | 'talk' | 'post' | 'run';

export const SKILLS: Record<Position, Skill[]> = {
  1: ['dribble', 'pass', 'talk', 'defend'],
  2: ['shoot', 'cut', 'run', 'defend'],
  3: ['drive', 'shoot', 'rebound', 'run'],
  4: ['screen', 'rebound', 'shoot', 'pass'],
  5: ['post', 'rebound', 'screen', 'defend'],
};

const P = (x: number, y: number) => ({ x, y });
const RIM = P(7.5, 1.6);
const base = { ...BASE_FORMATION };

/** Her pozisyonun tipik hareketi: kısa, sürekli dönen mini oyunlar (sadece hücum). */
const RAW: Record<Position, unknown> = {
  1: {
    id: 'tur-1', title: 'Oyun kurucu', category: 'temel', court: 'half', difficulty: 1, summary: '',
    steps: [
      { players: { ...base, O1: P(7.5, 13.2) }, ball: 'O1', text: '1 topu geri sahadan getirir.' },
      { players: base, ball: 'O1', arrows: [{ type: 'dribble', from: 'O1' }], text: 'Tepeye gelir, herkese bakar.' },
      { players: base, ball: 'O2', arrows: [{ type: 'pass', from: 'O1', to: 'O2' }], text: 'Topu boştaki arkadaşına verir.' },
      { players: base, ball: 'O1', arrows: [{ type: 'pass', from: 'O2', to: 'O1' }], text: 'Top yine ona döner.' },
      { players: base, ball: 'O3', arrows: [{ type: 'pass', from: 'O1', to: 'O3' }], text: 'Bu sefer öbür tarafa dağıtır.' },
    ],
  },
  2: {
    id: 'tur-2', title: 'Şutör', category: 'temel', court: 'half', difficulty: 1, summary: '',
    steps: [
      { players: { ...base, O2: P(14.1, 1.4) }, ball: 'O1', text: '2 köşede bekler.' },
      { players: base, ball: 'O1', arrows: [{ type: 'cut', from: 'O2', via: [P(13.6, 3.6)] }], text: 'Hızla kanada çıkıp boşa düşer.' },
      { players: base, ball: 'O2', arrows: [{ type: 'pass', from: 'O1', to: 'O2' }], text: 'Topu alır, ayaklarını hazırlar.' },
      { players: base, ball: RIM, text: 'Ve şut: sayı!' },
    ],
  },
  3: {
    id: 'tur-3', title: 'Kanat', category: 'temel', court: 'half', difficulty: 1, summary: '',
    steps: [
      { players: base, ball: 'O1', text: '3 sol kanatta.' },
      { players: base, ball: 'O3', arrows: [{ type: 'pass', from: 'O1', to: 'O3' }], text: 'Topu alır ve potaya bakar.' },
      { players: { ...base, O3: P(5.8, 2.8) }, ball: 'O3', arrows: [{ type: 'dribble', from: 'O3', via: [P(3.4, 4.6)] }], text: 'Boşluk görünce potaya sürer.' },
      { players: { ...base, O3: P(5.8, 2.8) }, ball: RIM, text: 'Turnike: sayı!' },
    ],
  },
  4: {
    id: 'tur-4', title: 'Uzun forvet', category: 'temel', court: 'half', difficulty: 1, summary: '',
    steps: [
      { players: base, ball: 'O1', text: '4 sol köşede.' },
      { players: { ...base, O4: P(6.4, 8.2) }, ball: 'O1', arrows: [{ type: 'screen', from: 'O4', via: [P(3.0, 5.2)] }], text: '1\'e perde yapmaya gelir.' },
      { players: { ...base, O4: P(4.6, 7.0), O1: P(9.8, 7.8) }, ball: 'O1', arrows: [{ type: 'dribble', from: 'O1', order: 1, via: [P(8.6, 9.4)] }, { type: 'cut', from: 'O4', order: 2 }], text: '1 perdeden çıkar, 4 açılır.' },
      { players: { ...base, O4: P(4.6, 7.0), O1: P(9.8, 7.8) }, ball: 'O4', arrows: [{ type: 'pass', from: 'O1', to: 'O4' }], text: 'Boşta kalan 4 topu alır.' },
    ],
  },
  5: {
    id: 'tur-5', title: 'Pivot', category: 'temel', court: 'half', difficulty: 1, summary: '',
    steps: [
      { players: base, ball: 'O2', text: '5 potanın yanında, sırtı potaya dönük.' },
      { players: base, ball: 'O5', arrows: [{ type: 'pass', from: 'O2', to: 'O5' }], text: 'Elini gösterir, topu ister.' },
      { players: { ...base, O5: P(8.7, 2.3) }, ball: 'O5', arrows: [{ type: 'dribble', from: 'O5' }], text: 'Bir sürüşle potanın önüne döner.' },
      { players: { ...base, O5: P(8.7, 2.3) }, ball: RIM, text: 'Potanın dibinden atar.' },
      { players: { ...base, O5: P(8.2, 2.0) }, ball: 'O5', arrows: [{ type: 'cut', from: 'O5' }], text: 'Kaçarsa ribaundu da o alır!' },
    ],
  },
};

export const TOUR_PLAYS: Record<Position, Play> = Object.fromEntries(
  Object.entries(RAW).map(([k, v]) => [k, playSchema.parse(v)]),
) as Record<Position, Play>;

/** "Sana hangisi uyabilir?" sorusu: sevdiği şey → pozisyon. */
export const FIT_OPTIONS: { key: string; position: Position }[] = [
  { key: 'dribble', position: 1 },
  { key: 'shoot', position: 2 },
  { key: 'drive', position: 3 },
  { key: 'screen', position: 4 },
  { key: 'rebound', position: 5 },
];
