import { z } from 'zod';
import { ACADEMY_IDS } from '../academy/types';

export const OFFENSE_IDS = ['O1', 'O2', 'O3', 'O4', 'O5'] as const;
export const DEFENSE_IDS = ['D1', 'D2', 'D3', 'D4', 'D5'] as const;
export const PLAYER_IDS = [...OFFENSE_IDS, ...DEFENSE_IDS] as const;
export const CATEGORIES = ['temel', 'set', 'cizgi-disi', 'hizli-hucum', 'savunma', 'pres-geri-donus'] as const;
export const ARROW_TYPES = ['pass', 'cut', 'dribble', 'screen'] as const;
export const POSITIONS = [1, 2, 3, 4, 5] as const;

export type OffenseId = (typeof OFFENSE_IDS)[number];
export type DefenseId = (typeof DEFENSE_IDS)[number];
export type PlayerId = (typeof PLAYER_IDS)[number];
export type Category = (typeof CATEGORIES)[number];
export type ArrowType = (typeof ARROW_TYPES)[number];
export type Position = (typeof POSITIONS)[number];

export const playerIdSchema = z.enum(PLAYER_IDS);

/** Metre cinsinden nokta. Saha dışı (çizgi dışı atış) için biraz pay var. */
export const pointSchema = z.object({
  x: z.number().min(-1.5).max(16.5),
  y: z.number().min(-1.5).max(29.5),
});

/** Düz metin (varsayılan dil Türkçe) ya da dile göre metinler: { "tr": "...", "en": "..." } */
export const localizedTextSchema = z.union([z.string().max(400), z.record(z.string().min(2).max(5), z.string().max(400))]);
export type LocalizedText = z.infer<typeof localizedTextSchema>;

export const arrowSchema = z
  .object({
    type: z.enum(ARROW_TYPES),
    from: playerIdSchema,
    /** Pas için topu alan oyuncu. Koşu/sürme/perde için isteğe bağlı nokta; verilmezse oyuncunun bu adımdaki yeri. */
    to: z.union([playerIdSchema, pointSchema]).optional(),
    /** Eğri yollar için ara noktalar. */
    via: z.array(pointSchema).max(4).optional(),
    /** Okların sırası: 1 önce, 2 sonra... Aynı sayıdakiler birlikte olur. Varsayılan 1. */
    order: z.number().int().min(1).max(9).optional(),
  })
  .superRefine((a, ctx) => {
    if (a.type === 'pass') {
      if (typeof a.to !== 'string') ctx.addIssue({ code: 'custom', message: 'pass.to bir oyuncu olmalı' });
      else if (a.to === a.from) ctx.addIssue({ code: 'custom', message: 'oyuncu kendine pas veremez' });
    } else if (typeof a.to === 'string') {
      ctx.addIssue({ code: 'custom', message: `${a.type}.to bir nokta olmalı` });
    }
  });
export type Arrow = z.infer<typeof arrowSchema>;

const playersShape = Object.fromEntries([
  ...OFFENSE_IDS.map((id) => [id, pointSchema] as const),
  ...DEFENSE_IDS.map((id) => [id, pointSchema.optional()] as const),
]) as { [K in OffenseId]: typeof pointSchema } & { [K in DefenseId]: z.ZodOptional<typeof pointSchema> };

export const playersSchema = z.object(playersShape);
export type Players = z.infer<typeof playersSchema>;
export type PlayerPositions = Partial<Record<PlayerId, { x: number; y: number }>>;

export const focusNoteSchema = z
  .object({
    '1': localizedTextSchema, '2': localizedTextSchema, '3': localizedTextSchema, '4': localizedTextSchema, '5': localizedTextSchema,
    /** Savunmacı perspektifi (Faz 2B): D1–D5'in bu adımdaki görevi. */
    D1: localizedTextSchema, D2: localizedTextSchema, D3: localizedTextSchema, D4: localizedTextSchema, D5: localizedTextSchema,
  })
  .partial();

/** Oyuncu perspektifi: oyun boyunca bu oyuncunun görevi ("Senin görevin…"). */
export const roleSchema = z.object({
  task: localizedTextSchema,
  /** Kimi takip etmeli, nereye hareket etmeli, hangi durumda pas almalı / hangi savunma kararını vermeli. */
  follow: localizedTextSchema.optional(),
  move: localizedTextSchema.optional(),
  receive: localizedTextSchema.optional(),
  decide: localizedTextSchema.optional(),
});
export type Role = z.infer<typeof roleSchema>;

export const stepSchema = z.object({
  /** Bu adımın SONUNDA oyuncuların yeri (metre). Savunmacılar isteğe bağlı: yoksa çizilmez. */
  players: playersSchema,
  /** Top kimde: oyuncu, havadaki/yerdeki bir nokta ya da yok. */
  ball: z.union([playerIdSchema, pointSchema, z.null()]),
  /** Önceki adımdan bu adıma nasıl gelindiğini gösteren oklar. */
  arrows: z.array(arrowSchema).max(12).default([]),
  text: localizedTextSchema,
  /** Vurgulu oyuncuya özel cümle; anahtar pozisyon numarası (1–5). */
  focusNote: focusNoteSchema.optional(),
});
export type Step = z.infer<typeof stepSchema>;

const playFields = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,63}$/),
    title: localizedTextSchema,
    category: z.enum(CATEGORIES),
    court: z.enum(['half', 'full']),
    /** Oyunu hangi takımın gözünden izliyoruz: vurgu hücumcuya mı savunmacıya mı. */
    team: z.enum(['offense', 'defense']).default('offense'),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    summary: localizedTextSchema,
    steps: z.array(stepSchema).min(1).max(20),
    /** Perspektif: oyuncu başına görev açıklamaları (O1–O5, D1–D5). */
    roles: z.partialRecord(playerIdSchema, roleSchema).optional(),
  });

function courtLimit(play: z.infer<typeof playFields>, ctx: z.RefinementCtx) {
  if (play.court !== 'half') return;
  play.steps.forEach((s, i) => {
    for (const [id, pos] of Object.entries(s.players)) {
      if (pos && pos.y > 14.5) ctx.addIssue({ code: 'custom', path: ['steps', i, 'players', id], message: 'yarım sahada y ≤ 14' });
    }
  });
}

/** Kayıt ve aile yedeği sözleşmesi önceki istemcilerle uyumludur. */
export const playSchema = playFields.extend({ academy: z.enum(['rookie', 'rising', 'allstar']).optional() }).superRefine(courtLimit);
export const builtinPlaySchema = playFields.extend({ academy: z.enum(ACADEMY_IDS).optional() }).superRefine(courtLimit);
export type Play = z.infer<typeof builtinPlaySchema>;
export type PlayInput = z.input<typeof playSchema>;

/** Kütüphane sınıflandırması, kişisel kopyanın aile yedeği biçimini değiştirmez. */
export function portablePlay(play: Play): z.infer<typeof playSchema> {
  const { academy, ...geometry } = play;
  return academy === 'pro' || academy === 'elite' ? geometry : { ...geometry, ...(academy ? { academy } : {}) };
}

export const isOffense = (id: PlayerId): id is OffenseId => id.startsWith('O');
export const numberOf = (id: PlayerId): Position => Number(id.slice(1)) as Position;
export const offenseIdOf = (n: Position): OffenseId => `O${n}` as OffenseId;
export const defenseIdOf = (n: Position): DefenseId => `D${n}` as DefenseId;
export const matchupOf = (id: DefenseId): OffenseId => `O${id.slice(1)}` as OffenseId;
