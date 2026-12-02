import { z } from 'zod';
import { playSchema } from '../plays/schema';
import { publicPlay } from '../share/privacy';
import { answerSchema } from '../stats/answers';
import { mergeData, toRemote } from '../sync/merge';
import { emptyData, GAME_IDS, gameStatsSchema, profileSchema, touchAll, type AppData } from './store';

const BACKUP_FORMAT = 'basket-taktik-yedek';
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
const key = z.string().refine((s) => !['__proto__', 'constructor', 'prototype'].includes(s));
const numbers = z.record(key, z.number());
const fileSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(2),
  mode: z.literal('personal').optional(),
  activeId: z.string().nullable().optional(),
  profiles: z.array(profileSchema.refine((p) => key.safeParse(p.id).success)),
  myPlays: z.array(playSchema),
  games: z.record(key, z.partialRecord(z.enum(GAME_IDS), gameStatsSchema)),
  progress: z.record(key, numbers).optional(),
  answers: z.record(key, z.array(answerSchema)).optional(),
  stamps: numbers.optional(),
  deleted: numbers.optional(),
});
export type BackupFile = z.infer<typeof fileSchema>;

export function exportBackup(d: AppData, now = Date.now()): string {
  const { version, profiles, activeId, myPlays, games, progress, answers, stamps, deleted, updatedAt } = d;
  return JSON.stringify({ version, profiles, activeId, myPlays, games, progress, answers, stamps, deleted, updatedAt,
    format: BACKUP_FORMAT, mode: 'personal', exportedAt: new Date(now).toISOString() });
}

/** Paylaşım dosyası saha çizimlerini içerir. Profil, ilerleme ve kaynak kimlikleri taşınmaz. */
export function exportPublicPlays(plays: AppData['myPlays'], title: (n: number) => string): string {
  return JSON.stringify({
    format: 'basket-taktik-taktikler',
    version: 1,
    plays: plays.map((play, i) => publicPlay(play, title(i + 1), 'paylasilan-' + (i + 1))),
  });
}

export function parseBackupFile(json: string): BackupFile | null {
  if (json.length > MAX_BACKUP_BYTES) return null;
  let value: unknown;
  try { value = JSON.parse(json) as unknown; }
  catch { return null; }
  const parsed = fileSchema.safeParse(value);
  if (!parsed.success) return null;
  const f = parsed.data;
  if (new Set(f.profiles.map((p) => p.id)).size !== f.profiles.length || new Set(f.myPlays.map((p) => p.id)).size !== f.myPlays.length) return null;
  if (f.mode === 'personal' && (f.activeId === undefined || !f.progress || !f.answers || !f.stamps || !f.deleted)) return null;
  return f;
}

/** Dosyayı var olan veriye ekler. Eski adsız format aynı cihazın profil adlarını kullanır. */
export function mergeBackupFile(d: AppData, file: BackupFile, placeholderName: (i: number) => string): AppData {
  let n = 0;
  const profiles = file.profiles.map((p) => {
    if (file.mode === 'personal') return p;
    const existing = d.profiles.find((x) => x.id === p.id);
    return { ...p, name: existing?.name ?? placeholderName(++n), jersey: existing?.jersey ?? '' };
  });
  const incoming: AppData = {
    ...emptyData(),
    profiles,
    myPlays: file.myPlays,
    games: file.games,
    progress: file.progress ?? {},
    answers: file.answers ?? {},
    stamps: file.stamps ?? {},
    deleted: file.deleted ?? {},
  };
  const merged = mergeData(d, toRemote(file.mode === 'personal' ? incoming : touchAll(incoming)));
  if (!d.activeId && merged.profiles.some((p) => p.id === file.activeId)) merged.activeId = file.activeId!;
  return merged;
}

export function importBackup(d: AppData, json: string, placeholderName: (i: number) => string): AppData | null {
  const file = parseBackupFile(json);
  return file && mergeBackupFile(d, file, placeholderName);
}
