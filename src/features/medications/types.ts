import { z } from 'zod'

export const medicationAuthSchema = z.object({
  id: z.string(),
  childId: z.string(),
  medication: z.string(),
  dosage: z.string(),
  /** Calendar dates, yyyy-MM-dd. */
  startDate: z.string(),
  endDate: z.string(),
  /** Guardian who created the authorization. */
  approvedBy: z.string(),
  revokedAt: z.string().nullable(),
  /** Mobile addition: optional instructions from the guardian. */
  note: z.string().optional(),
})
export type MedicationAuth = z.infer<typeof medicationAuthSchema>

export type MedicationStatus = 'ACTIVE' | 'UPCOMING' | 'ENDED' | 'REVOKED'

export function medicationStatus({ startDate, endDate, revokedAt }: MedicationAuth, today: string): MedicationStatus {
  if (revokedAt) return 'REVOKED'
  if (today < startDate) return 'UPCOMING'
  return today > endDate ? 'ENDED' : 'ACTIVE'
}

export interface MedicationView extends MedicationAuth {
  status: MedicationStatus
  approvedByName: string
  /** MEDICATION activities that gave this medication, newest first. */
  doses: { id: string; occurredAt: string; doseGiven: string; recordedByName: string }[]
  canRevoke: boolean
}
