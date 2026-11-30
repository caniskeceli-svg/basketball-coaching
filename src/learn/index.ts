import raw from './path.json';
import { pathSchema, type Lesson, type Unit } from './schema';

/** Öğrenme yolu (doğrulanmış). Sıra: üniteler ve içindeki dersler dosyadaki gibi. */
export const PATH: Unit[] = pathSchema.parse(raw);
export const ALL_LESSONS: Lesson[] = PATH.flatMap((u) => u.lessons);
export const findLesson = (id: string) => ALL_LESSONS.find((l) => l.id === id);
export const nextLesson = (id: string) => ALL_LESSONS[ALL_LESSONS.findIndex((l) => l.id === id) + 1];
