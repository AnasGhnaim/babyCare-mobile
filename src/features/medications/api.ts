import {
  parentMedicationsControllerCreate,
  parentMedicationsControllerList,
  parentMedicationsControllerRevoke,
} from '@/api/generated/parent/parent'
import { medicationInputSchema, type MedicationInput } from './input'
import type { MedicationView } from './types'

/** Active first, then upcoming, ended, revoked. The API already sorts them. */
export async function listMedications(childId: string): Promise<MedicationView[]> {
  return parentMedicationsControllerList(childId)
}

/** Any guardian may authorize; `approvedBy` records who. No back-dating. */
export async function createMedication(raw: MedicationInput): Promise<MedicationView> {
  const input = medicationInputSchema.parse(raw)
  return parentMedicationsControllerCreate(input.childId, {
    medication: input.medication,
    dosage: input.dosage,
    startDate: input.startDate,
    endDate: input.endDate,
    note: input.note || undefined,
  })
}

/** Any guardian may revoke an active or upcoming authorization. */
export async function revokeMedication(id: string): Promise<MedicationView> {
  return parentMedicationsControllerRevoke(id)
}
