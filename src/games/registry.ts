import type { ComponentType } from 'react';
import type { GameId } from '../state/store';
import type { GameProps } from './types';
import { ShootGame } from './ShootGame';
import { PassGame } from './PassGame';
import { SlalomGame } from './SlalomGame';
import { TwoOrThreeGame } from './TwoOrThreeGame';
import { ReboundGame } from './ReboundGame';
import { RefereeGame } from './RefereeGame';
import { LadderGame } from './LadderGame';
import { ThreePointGame } from './ThreePointGame';
import { DunkGame } from './DunkGame';
import { ThunderGame } from './ThunderGame';

/** id: rota ve kayıt anahtarı; key: i18n anahtarı (games.<key>.*) */
export type GameDef = { id: GameId; key: string; Component: ComponentType<GameProps> };

export const GAMES: GameDef[] = [
  { id: 'sut-merdiveni', key: 'ladder', Component: LadderGame },
  { id: 'ucluk-yarismasi', key: 'uclukYarisma', Component: ThreePointGame },
  { id: 'smac', key: 'dunk', Component: DunkGame },
  { id: 'funderstruck', key: 'thunder', Component: ThunderGame },
  { id: 'sut-ustasi', key: 'sut', Component: ShootGame },
  { id: 'pas-yolu', key: 'pas', Component: PassGame },
  { id: 'slalom', key: 'slalom', Component: SlalomGame },
  { id: 'iki-mi-uc-mu', key: 'ikiUc', Component: TwoOrThreeGame },
  { id: 'ribaund-kap', key: 'ribaund', Component: ReboundGame },
  { id: 'hakem-ol', key: 'hakem', Component: RefereeGame },
];
