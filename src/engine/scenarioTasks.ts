import { dist, type Point } from '../lib/geom';
import type { OffenseId, Position } from '../plays/schema';
import { BASE_FORMATION, SPOTS } from './spots';

/**
 * "Top kimde?" görevleri: hazır bir diziliş, çocuğun savunduğu pozisyon ve sırayla yapılacak
 * küçük görevler. Her görevden sonra çocuğun savunmacısının kural motoruna göre nereye gittiği
 * ve nedeni gösterilir.
 */
export type ScenarioTask =
  | { kind: 'ball'; to: OffenseId }
  | { kind: 'move'; who: OffenseId; target: Point; where: WhereKey };

export type WhereKey = 'solKanat' | 'sagKanat' | 'sagKose' | 'potaDibi' | 'tepe';

export type GuidedScenario = {
  id: string;
  /** i18n: scenario.guided.<key>.title / .intro */
  key: string;
  you: Position;
  formation: Record<OffenseId, Point>;
  ball: OffenseId;
  tasks: ScenarioTask[];
};

export const MOVE_TOLERANCE = 1.4;

export type SceneState = { offense: Record<OffenseId, Point>; ball: OffenseId };

export function taskDone(task: ScenarioTask, s: SceneState): boolean {
  if (task.kind === 'ball') return s.ball === task.to;
  return dist(s.offense[task.who], task.target) <= MOVE_TOLERANCE;
}

export const GUIDED: GuidedScenario[] = [
  {
    id: 'topa-sahip',
    key: 'topaSahip',
    you: 1,
    formation: BASE_FORMATION,
    ball: 'O2',
    tasks: [
      { kind: 'ball', to: 'O1' },
      { kind: 'move', who: 'O1', target: { x: 3.0, y: 7.2 }, where: 'solKanat' },
      { kind: 'move', who: 'O1', target: { x: 7.5, y: 9.0 }, where: 'tepe' },
    ],
  },
  {
    id: 'taraf-degistir',
    key: 'tarafDegistir',
    you: 2,
    formation: BASE_FORMATION,
    ball: 'O1',
    tasks: [
      { kind: 'ball', to: 'O3' },
      { kind: 'ball', to: 'O1' },
      { kind: 'ball', to: 'O2' },
    ],
  },
  {
    id: 'kosedeki-adam',
    key: 'kosedekiAdam',
    you: 4,
    formation: BASE_FORMATION,
    ball: 'O1',
    tasks: [
      { kind: 'ball', to: 'O3' },
      { kind: 'ball', to: 'O1' },
      { kind: 'ball', to: 'O2' },
      { kind: 'ball', to: 'O4' },
    ],
  },
  {
    id: 'pivotu-savun',
    key: 'pivotuSavun',
    you: 5,
    formation: BASE_FORMATION,
    ball: 'O1',
    tasks: [
      { kind: 'ball', to: 'O2' },
      { kind: 'move', who: 'O2', target: SPOTS.rCorner, where: 'sagKose' },
      { kind: 'ball', to: 'O3' },
    ],
  },
  {
    id: 'kesen-adam',
    key: 'kesenAdam',
    you: 3,
    formation: BASE_FORMATION,
    ball: 'O2',
    tasks: [
      { kind: 'move', who: 'O3', target: { x: 9.2, y: 3.4 }, where: 'potaDibi' },
      { kind: 'move', who: 'O3', target: SPOTS.lWing, where: 'solKanat' },
      { kind: 'ball', to: 'O1' },
    ],
  },
];
