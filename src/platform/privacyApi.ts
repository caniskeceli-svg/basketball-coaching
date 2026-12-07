import { createContext, useContext } from 'react';
import { z } from 'zod';

export const PrivacyBackend = createContext(false);
export const usePrivacyBackend = () => useContext(PrivacyBackend);
export const privacyAvailable = z.literal(true);

const count = z.number().int().nonnegative();
const instant = z.string();
const status = z.enum(['open','closed','renew']);

export const privacyDevice = z.object({
  acknowledged: z.boolean(),
  notice: z.string(), version: z.string(), consent: count.nullable(),
});
export type PrivacyDevice = z.infer<typeof privacyDevice>;

export const privacyState = z.object({
  status, version: z.string(), canChange: z.boolean(), grantRole:z.enum(['parent','school']).nullable(),
  canRequest: z.boolean(), requested: z.boolean(),
  history: z.array(z.object({
    id: count, version: z.string(), at: instant, allowed: z.boolean(), self: z.boolean(),
    actor: z.string().nullable(), role: z.enum(['parent','school','admin']),
  })),
});

const metric = z.object({ ref: z.string(), opens: count, seconds: count });
export const usageReport = z.object({
  players: count, devices: count, screens: z.array(metric), features: z.array(metric),
  daily: z.array(z.object({ day: z.string(), seconds: count })),
  anonymous: z.array(metric.extend({ kind: z.enum(['screen','feature']) })).nullable(),
});

export const erasureList = z.array(z.object({
  id: z.string().uuid(), name: z.string().nullable(), at: instant, status: z.enum(['pending','completed']),
}));

export const dataExport = z.object({ format: z.literal(1), exportedAt: instant }).passthrough();
