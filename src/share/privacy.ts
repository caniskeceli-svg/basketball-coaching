import { playSchema, type LocalizedText, type Play } from '../plays/schema';

/** Çizimin kimliğini ve kullanıcı metnini taşımadan saha verisini paylaş. */
export function publicPlay(play: Play, title: LocalizedText, id = 'paylasilan-oyun'): Play {
  return playSchema.parse({
    id, title, summary: '', category: play.category, court: play.court, team: play.team, difficulty: play.difficulty,
    steps: play.steps.map(({ players, ball, arrows }) => ({ players, ball, arrows, text: '' })),
  });
}
