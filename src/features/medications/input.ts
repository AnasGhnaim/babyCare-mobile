import { z } from 'zod'
import { requiredText } from '@/lib/text-schema'

const MAX_DAYS = 90

/** "New authorization" form (parent). Dates are yyyy-MM-dd on the nursery's calendar. */
export const medicationInputSchema = z
  .object({
    childId: z.string(),
    medication: requiredText(80),
    dosage: requiredText(120),
    startDate: z.iso.date('validation.date'),
    endDate: z.iso.date('validation.date'),
    note: z.string().trim().max(300, 'validation.tooLong'),
  })
  .refine((v) => v.endDate >= v.startDate, { path: ['endDate'], message: 'validation.endBeforeStart' })
  .refine((v) => (Date.parse(v.endDate) - Date.parse(v.startDate)) / 86_400_000 < MAX_DAYS, {
    path: ['endDate'],
    message: 'validation.tooLong',
  })
export type MedicationInput = z.infer<typeof medicationInputSchema>
