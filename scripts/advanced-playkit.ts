import { build, T, type StepDef } from './playkit';
import type { AcademyId } from '../src/academy/types';
import type { Category, PlayerId } from '../src/plays/schema';

export function advancedPlay(
  number: number, academy: Extract<AcademyId, 'pro' | 'elite'>, id: string, title: ReturnType<typeof T>,
  summary: ReturnType<typeof T>, roles: Partial<Record<PlayerId, ReturnType<typeof T>>>, frames: StepDef[],
  category: Category = 'set', court: 'half' | 'full' = 'half',
) {
  build(number + '-' + id, {
    id, academy, title, summary, category, court, difficulty: 3,
    team: category === 'savunma' ? 'defense' : 'offense', defense: 'manual',
    roles: Object.fromEntries(Object.entries(roles).map(([player, task]) => [player, { task }])),
  }, frames);
}
