import type { Question } from '../quiz/generate';

/** İstatistik için sorunun anahtarı: aynı soru hep aynı anahtarı alır. */
export function questionKey(q: Question): string {
  if (q.kind === 'defense') return `rol:${q.role}`;
  if (q.kind === 'situation') return `sit:${q.situationId}`;
  return `oyun:${q.playId}`;
}
