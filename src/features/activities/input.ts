import { z } from 'zod'
import {
  diaperPayloadSchema,
  feedingPayloadSchema,
  healthPayloadSchema,
  mealPayloadSchema,
  medicationPayloadSchema,
  photoPayloadSchema,
  sleepPayloadSchema,
} from './types'

const common = z.object({
  /** Optional client-generated id (safe retries). */
  id: z.string().optional(),
  childId: z.string(),
  occurredAt: z.string(),
})

/** What the log forms send. Times are UTC ISO strings. */
export const activityInputSchema = z.discriminatedUnion('type', [
  common.extend({
    type: z.literal('FEEDING'),
    consumedMl: z.number().int().min(0).max(1000),
    payload: feedingPayloadSchema,
  }),
  common.extend({ type: z.literal('SLEEP'), endedAt: z.string().nullable().optional(), payload: sleepPayloadSchema }),
  common.extend({ type: z.literal('DIAPER'), payload: diaperPayloadSchema }),
  common.extend({ type: z.literal('MEAL'), payload: mealPayloadSchema }),
  common.extend({ type: z.literal('HEALTH'), payload: healthPayloadSchema }),
  common.extend({ type: z.literal('MEDICATION'), payload: medicationPayloadSchema }),
  common.extend({ type: z.literal('PHOTO'), payload: photoPayloadSchema }),
])
export type ActivityInput = z.infer<typeof activityInputSchema> & { endedAt?: string | null }
