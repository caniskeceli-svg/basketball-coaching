import { z } from 'zod';
import { localizedTextSchema, playerIdSchema } from '../plays/schema';

/**
 * Öğrenme yolu: üniteler → dersler. Her ders 4 adım: İzle (oyun), Neden? (kural),
 * Kendin dene (rehberli görev ya da oyundan "doğru yere sürükle"), Karar (çoktan seçmeli).
 * Metinler oyunlar gibi veridir (düz Türkçe ya da { tr, en }).
 */
export const decisionSchema = z
  .object({
    /** Durumun görüntüsü: hangi oyunun hangi adımı (0'dan), çocuk hangi oyuncu. */
    play: z.string(),
    step: z.number().int().min(0),
    you: playerIdSchema,
    question: localizedTextSchema,
    options: z.array(z.object({ text: localizedTextSchema, correct: z.boolean().optional() })).length(3),
    why: localizedTextSchema,
  })
  .refine((d) => d.options.filter((o) => o.correct).length === 1, { message: 'tam bir doğru seçenek olmalı' });
export type Decision = z.infer<typeof decisionSchema>;

export const practiceSchema = z.union([
  z.object({ kind: z.literal('guided'), id: z.string() }),
  /** Oyunun verilen adımlarından (0'dan) "doğru yere sürükle" soruları. */
  z.object({ kind: z.literal('place'), steps: z.array(z.number().int().min(1)).min(1), count: z.number().int().min(1).max(3) }),
]);

export const lessonSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: localizedTextSchema,
  play: z.string(),
  why: localizedTextSchema,
  practice: practiceSchema.optional(),
  decisions: z.array(decisionSchema).min(1).max(3),
  /** YouTube videoları: uygulamaya gömülmez, dokununca YouTube'da açılır (reklam/takip uygulamaya girmez). */
  videos: z
    .array(z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: z.string(), channel: z.string(), lang: z.enum(['tr', 'en']) }))
    .max(3)
    .default([]),
});
export type Lesson = z.infer<typeof lessonSchema>;

export const unitSchema = z.object({ id: z.string(), title: localizedTextSchema, lessons: z.array(lessonSchema).min(1) });
export type Unit = z.infer<typeof unitSchema>;
export const pathSchema = z.array(unitSchema).min(1);
