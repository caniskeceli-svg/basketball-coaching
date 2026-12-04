import type { ComponentType } from 'react';
import type { GameId } from '../state/store';
import type { GameProps } from '../games/types';
import type { ControlKind, GameCategory, GameModule } from './types';

/**
 * Oyun salonu kataloğu. Her oyun yalnız gerçekten desteklediği kategorilerde görünür.
 * - `sdk`: Faz 3 Game SDK oyunu, açıldığında yüklenir (`load`).
 * - `legacy`: Faz 1–2 mini oyunu; kimliği ve rekorları korunur, SDK kabuğunda oynatılır.
 * - `link`: kendi ekranı olan mod (hikâye, Sen Savun).
 * `group`: aynı mekaniğin varyantları tek oyun sayılır (30 oyun hedefi bu gruplarla sayılır).
 */
export type CatalogEntry = {
  id: string;
  kind: 'sdk' | 'legacy' | 'link';
  categories: GameCategory[];
  skills: string[];
  players: (1 | 2)[];
  controls: ControlKind[];
  /** Görsel üslup. */
  style: 'retro' | 'arcade' | 'modern2d' | 'taktik' | 'cizgi';
  featured?: boolean;
  isNew?: boolean;
  /** Oyuna özel başarı kimlikleri (i18n `gc.ach.<id>`). */
  achievements?: string[];
  group?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- her oyunun durumu farklı tiptedir
  load?: () => Promise<GameModule<any>>;
  legacy?: { gameId: GameId; key: string; load: () => Promise<ComponentType<GameProps>> };
  href?: string[];
  /** Hızlı tahmini süre (dk). */
  minutes: number;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- oyun modülleri durum tipine göre değişir
const mod = (p: Promise<{ default: GameModule<any> }>) => p.then((m) => m.default);
const leg = <K extends string>(p: Promise<Record<K, ComponentType<GameProps>>>, name: K) => p.then((m) => m[name]);

export const CATALOG: CatalogEntry[] = [
  // — Arcade (Faz 3, özgün) —
  { id: 'jam-arena', kind: 'sdk', categories: ['arcade'], skills: ['shooting', 'passing', 'transition'], players: [1], controls: ['keyboard', 'touch'], style: 'arcade', featured: true, isNew: true, minutes: 3, achievements: ['jam-onfire', 'jam-dunk3'], load: () => mod(import('./games/jamArena')) },
  { id: 'street-battle', kind: 'sdk', categories: ['sokak', 'arcade'], skills: ['dribble', 'onball', 'shooting'], players: [1], controls: ['keyboard', 'touch'], style: 'cizgi', featured: true, isNew: true, minutes: 4, achievements: ['street-ankle', 'street-shutout'], load: () => mod(import('./games/streetBattle')) },
  { id: 'crazy-basket', kind: 'sdk', categories: ['arcade', 'ikiKisilik'], skills: ['timing'], players: [1, 2], controls: ['keyboard', 'touch'], style: 'cizgi', featured: true, isNew: true, minutes: 3, achievements: ['crazy-sweep'], load: () => mod(import('./games/crazyBasket')) },
  { id: 'retro-hoops', kind: 'sdk', categories: ['arcade', 'ikiKisilik'], skills: ['shooting', 'timing'], players: [1, 2], controls: ['keyboard', 'touch'], style: 'retro', featured: true, isNew: true, minutes: 1, achievements: ['retro-super', 'retro-combo5'], load: () => mod(import('./games/retroHoops')) },
  { id: 'basket-pinball', kind: 'sdk', categories: ['arcade'], skills: ['timing'], players: [1], controls: ['keyboard', 'touch'], style: 'arcade', isNew: true, minutes: 3, achievements: ['pinball-basket'], load: () => mod(import('./games/pinball')) },
  { id: 'basket-pong', kind: 'sdk', categories: ['arcade', 'ikiKisilik'], skills: ['timing', 'reading'], players: [1, 2], controls: ['keyboard', 'touch'], style: 'retro', isNew: true, minutes: 2, achievements: ['pong-rally'], load: () => mod(import('./games/pong')) },
  { id: 'boss-battle', kind: 'sdk', categories: ['arcade', 'sokak'], skills: ['dribble', 'reading', 'onball'], players: [1], controls: ['keyboard', 'touch'], style: 'cizgi', isNew: true, minutes: 5, achievements: ['boss-all'], load: () => mod(import('./games/bossBattle')) },
  // — Taktik (Faz 3) —
  { id: 'bos-alan', kind: 'sdk', categories: ['taktik'], skills: ['spacing', 'offball'], players: [1], controls: ['pointer'], style: 'taktik', featured: true, isNew: true, minutes: 3, load: () => mod(import('./games/openSpace')) },
  { id: 'pas-sut-surus', kind: 'sdk', categories: ['taktik'], skills: ['reading', 'passTarget', 'shooting'], players: [1], controls: ['pointer', 'keyboard'], style: 'taktik', isNew: true, minutes: 3, load: () => mod(import('./games/passShootDrive')) },
  { id: 'sayisal-ustunluk', kind: 'sdk', categories: ['taktik'], skills: ['transition', 'reading'], players: [1], controls: ['pointer'], style: 'taktik', isNew: true, minutes: 3, load: () => mod(import('./games/advantage')) },
  { id: 'baskidan-kurtul', kind: 'sdk', categories: ['taktik'], skills: ['inbound', 'press', 'passAngle'], players: [1], controls: ['pointer'], style: 'taktik', isNew: true, minutes: 3, load: () => mod(import('./games/pressBreak')) },
  { id: 'takimini-kurtar', kind: 'sdk', categories: ['taktik'], skills: ['help', 'rotation', 'manDefense'], players: [1], controls: ['pointer'], style: 'taktik', isNew: true, minutes: 3, load: () => mod(import('./games/teamRescue')) },
  { id: 'seti-hatirla', kind: 'sdk', categories: ['taktik'], skills: ['setplay', 'positions'], players: [1], controls: ['pointer'], style: 'taktik', isNew: true, minutes: 4, load: () => mod(import('./games/setMemory')) },
  { id: 'perde-ustasi', kind: 'sdk', categories: ['taktik'], skills: ['pnr', 'screens', 'timing'], players: [1], controls: ['pointer', 'keyboard'], style: 'taktik', isNew: true, minutes: 3, load: () => mod(import('./games/screenMaster')) },
  { id: 'pas-arasi', kind: 'sdk', categories: ['taktik'], skills: ['manDefense', 'reading'], players: [1], controls: ['pointer'], style: 'taktik', isNew: true, minutes: 2, load: () => mod(import('./games/interception')) },
  // — Beceri (Faz 3) —
  { id: 'horse', kind: 'sdk', categories: ['beceri', 'ikiKisilik'], skills: ['shooting'], players: [1, 2], controls: ['pointer', 'keyboard'], style: 'modern2d', isNew: true, minutes: 4, load: () => mod(import('./games/horse')) },
  { id: 'around-world', kind: 'sdk', categories: ['beceri'], skills: ['shooting'], players: [1], controls: ['pointer', 'keyboard'], style: 'modern2d', isNew: true, minutes: 2, load: () => mod(import('./games/aroundWorld')) },
  { id: 'buzzer-beater', kind: 'sdk', categories: ['beceri'], skills: ['gameManagement', 'shooting'], players: [1], controls: ['pointer', 'keyboard'], style: 'modern2d', isNew: true, minutes: 3, load: () => mod(import('./games/buzzerBeater')) },
  { id: 'serbest-atis', kind: 'sdk', categories: ['beceri'], skills: ['shooting', 'mindset'], players: [1], controls: ['keyboard', 'touch'], style: 'modern2d', isNew: true, minutes: 2, load: () => mod(import('./games/freeThrow')) },
  { id: 'ribaund-savasi', kind: 'sdk', categories: ['beceri', 'arcade'], skills: ['rebound', 'boxOut', 'timing'], players: [1], controls: ['keyboard', 'touch'], style: 'cizgi', isNew: true, minutes: 2, load: () => mod(import('./games/reboundWar')) },
  { id: 'refleks', kind: 'sdk', categories: ['beceri'], skills: ['reading', 'timing'], players: [1], controls: ['keyboard', 'touch'], style: 'modern2d', isNew: true, minutes: 1, load: () => mod(import('./games/reflex')) },
  // — Mevcut mini oyunlar (kimlik ve rekor korunur) —
  { id: 'sut-merdiveni', kind: 'legacy', categories: ['beceri'], skills: ['shooting'], players: [1], controls: ['pointer'], style: 'modern2d', minutes: 3, legacy: { gameId: 'sut-merdiveni', key: 'ladder', load: () => leg(import('../games/LadderGame'), 'LadderGame') } },
  { id: 'ucluk-yarismasi', kind: 'legacy', categories: ['beceri'], skills: ['shooting', 'timing'], players: [1], controls: ['pointer'], style: 'modern2d', minutes: 2, legacy: { gameId: 'ucluk-yarismasi', key: 'uclukYarisma', load: () => leg(import('../games/ThreePointGame'), 'ThreePointGame') } },
  { id: 'smac', kind: 'legacy', categories: ['arcade'], skills: ['timing'], players: [1], controls: ['pointer'], style: 'arcade', minutes: 2, legacy: { gameId: 'smac', key: 'dunk', load: () => leg(import('../games/DunkGame'), 'DunkGame') } },
  { id: 'top-surme', kind: 'legacy', categories: ['beceri'], skills: ['dribble'], players: [1], controls: ['pointer'], style: 'modern2d', minutes: 2, legacy: { gameId: 'top-surme', key: 'dribble', load: () => leg(import('../games/DribbleGame'), 'DribbleGame') } },
  { id: 'sut-ustasi', kind: 'legacy', categories: ['beceri'], skills: ['shooting'], players: [1], controls: ['pointer'], style: 'modern2d', minutes: 2, legacy: { gameId: 'sut-ustasi', key: 'sut', load: () => leg(import('../games/ShootGame'), 'ShootGame') } },
  { id: 'pas-yolu', kind: 'legacy', categories: ['taktik'], skills: ['passTarget'], players: [1], controls: ['pointer'], style: 'taktik', minutes: 2, legacy: { gameId: 'pas-yolu', key: 'pas', load: () => leg(import('../games/PassGame'), 'PassGame') } },
  { id: 'slalom', kind: 'legacy', categories: ['beceri'], skills: ['dribble'], players: [1], controls: ['pointer'], style: 'modern2d', minutes: 2, legacy: { gameId: 'slalom', key: 'slalom', load: () => leg(import('../games/SlalomGame'), 'SlalomGame') } },
  { id: 'iki-mi-uc-mu', kind: 'legacy', categories: ['taktik'], skills: ['rules', 'court'], players: [1], controls: ['pointer'], style: 'taktik', minutes: 2, legacy: { gameId: 'iki-mi-uc-mu', key: 'ikiUc', load: () => leg(import('../games/TwoOrThreeGame'), 'TwoOrThreeGame') } },
  { id: 'hakem-ol', kind: 'legacy', categories: ['taktik'], skills: ['rules'], players: [1], controls: ['pointer'], style: 'cizgi', minutes: 2, legacy: { gameId: 'hakem-ol', key: 'hakem', load: () => leg(import('../games/RefereeGame'), 'RefereeGame') } },
  // — Kendi ekranı olan modlar —
  { id: 'canli-savun', kind: 'link', categories: ['taktik'], skills: ['manDefense', 'help'], players: [1], controls: ['pointer'], style: 'taktik', minutes: 3, href: ['oyunlar', 'savun'] },
  { id: 'like', kind: 'link', categories: ['beceri'], skills: ['shooting'], players: [1], controls: ['pointer'], style: 'cizgi', minutes: 5, group: 'hikaye', href: ['like'] },
  { id: 'funder-hikaye', kind: 'link', categories: ['arcade'], skills: ['shooting'], players: [1], controls: ['pointer'], style: 'cizgi', minutes: 5, group: 'hikaye', href: ['funderstruck'] },
];

export const findEntry = (id: string) => CATALOG.find((e) => e.id === id);
export const categoriesOf = (id: string): string[] => findEntry(id)?.categories ?? [];
/** 30 oyun hedefinin sayımı: varyant grupları tek sayılır. */
export const distinctGameCount = () => new Set(CATALOG.map((e) => e.group ?? e.id)).size;
export const GAME_CATEGORIES: GameCategory[] = ['taktik', 'beceri', 'arcade', 'sokak', 'ikiKisilik'];
