import { z } from 'zod';
import { playSchema } from '../src/plays/schema';
import { GAME_IDS, gameStatsSchema, profileSchema } from '../src/state/store';
import { answerSchema, MAX_ANSWERS } from '../src/stats/answers';

const key = z.string().regex(/^(?!(?:__proto__|constructor|prototype)$)/);
const numberMap = z.record(key, z.number().min(-Number.MAX_VALUE).max(Number.MAX_VALUE));
const familyData = z.strictObject({
  profiles: z.array(profileSchema.partial().required({ id: true })),
  myPlays: z.array(playSchema),
  games: z.record(key, z.partialRecord(z.enum(GAME_IDS), gameStatsSchema)),
  progress: z.record(key, numberMap).optional(),
  answers: z.record(key, z.array(answerSchema).max(MAX_ANSWERS)).optional(),
  stamps: numberMap,
  deleted: numberMap,
});

// Eski kopyalarda bulunmayan profil alanlarını istemci varsayılanlarıyla tamamlar.
// Taktik ve cevap şemalarının JSON Schema ile ifade edilemeyen kuralları SQL'dedir.
export const familyDataSchema = z.toJSONSchema(familyData, { target: 'draft-7', io: 'input', reused: 'ref' });
