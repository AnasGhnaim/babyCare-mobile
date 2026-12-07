import { z } from 'zod'

export const activityTypeSchema = z.enum(['FEEDING', 'SLEEP', 'DIAPER', 'MEAL', 'HEALTH', 'MEDICATION', 'PHOTO'])
export type ActivityType = z.infer<typeof activityTypeSchema>

const note = z.string().trim().max(500, 'validation.tooLong').optional()

/** Mobile contract addition: payloads typed per activity type (see docs/WEB_SYNC.md). */
export const feedingPayloadSchema = z.object({
  milkType: z.enum(['BREAST', 'FORMULA', 'MIXED']),
  offeredMl: z.number().int().positive(),
  note,
})
export const sleepPayloadSchema = z.object({ note })
export const diaperPayloadSchema = z.object({ kind: z.enum(['WET', 'DIRTY', 'BOTH', 'DRY']), note })
export const mealPayloadSchema = z.object({
  mealType: z.enum(['BREAKFAST', 'SNACK', 'LUNCH', 'DINNER']),
  items: z.string().trim().max(200, 'validation.tooLong'),
  amount: z.enum(['ALL', 'MOST', 'HALF', 'LITTLE', 'NONE']),
  note,
})
export const healthPayloadSchema = z.object({
  temperatureC: z.number().min(34).max(43).optional(),
  symptoms: z.array(z.string()),
  note,
})
export const medicationPayloadSchema = z.object({ medicationAuthId: z.string(), doseGiven: z.string(), note })
export const photoPayloadSchema = z.object({
  photoUrls: z.array(z.string()).min(1),
  caption: z.string().trim().max(200).optional(),
  note,
})

const base = z.object({
  id: z.string(),
  childId: z.string(),
  occurredAt: z.string(),
  /** SLEEP: woke up (null while sleeping). Other types: null. */
  endedAt: z.string().nullable(),
  recordedAt: z.string(),
  recordedBy: z.string(),
  /** FEEDING only. Completed = consumedMl >= offeredMl (derived, not stored). */
  consumedMl: z.number().nullable(),
  /** Mobile addition: soft delete. */
  deletedAt: z.string().nullable(),
})

export const activitySchema = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('FEEDING'), payload: feedingPayloadSchema }),
  base.extend({ type: z.literal('SLEEP'), payload: sleepPayloadSchema }),
  base.extend({ type: z.literal('DIAPER'), payload: diaperPayloadSchema }),
  base.extend({ type: z.literal('MEAL'), payload: mealPayloadSchema }),
  base.extend({ type: z.literal('HEALTH'), payload: healthPayloadSchema }),
  base.extend({ type: z.literal('MEDICATION'), payload: medicationPayloadSchema }),
  base.extend({ type: z.literal('PHOTO'), payload: photoPayloadSchema }),
])
export type Activity = z.infer<typeof activitySchema>
export type ActivityOf<T extends ActivityType> = Extract<Activity, { type: T }>

/** What screens get: the activity plus server-side joins and permissions. */
export type ActivityView = Activity & {
  recordedByName: string
  /** Recorded more than 10 minutes after it happened (or after waking, for sleep). */
  late: boolean
  /** The viewer recorded it today (nursery day) and it isn't deleted. */
  editable: boolean
  /** MEDICATION only: the authorized medication name. */
  medicationName?: string
}

/** Today's totals shown on the child screen and the parent's home. */
export interface DaySummary {
  milkMl: number
  sleepMinutes: number
  diapers: number
  meals: number
  lastDiaperAt: string | null
}

export const SYMPTOMS = ['FEVER', 'COUGH', 'RUNNY_NOSE', 'VOMITING', 'DIARRHEA', 'RASH', 'TEETHING', 'LOW_APPETITE'] as const
