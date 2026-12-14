import { randomUUID } from 'expo-crypto'
import { ApiError } from '@/lib/api-error'
import { todayInZone } from '@/lib/format'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import { nurseryTimezone, userName } from '@/mocks/joins'
import { hasMockUser, requireGuardianOf } from '@/mocks/session'
import { medicationInputSchema, type MedicationInput } from './input'
import { medicationStatus, type MedicationAuth, type MedicationView } from './types'

const ORDER = { ACTIVE: 0, UPCOMING: 1, ENDED: 2, REVOKED: 3 } as const

function toView(auth: MedicationAuth, today: string): MedicationView {
  const status = medicationStatus(auth, today)
  const doses = db.activities
    .filter((a) => a.type === 'MEDICATION' && !a.deletedAt && a.payload.medicationAuthId === auth.id)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .map((a) => ({
      id: a.id,
      occurredAt: a.occurredAt,
      doseGiven: a.type === 'MEDICATION' ? a.payload.doseGiven : '',
      recordedByName: userName(a.recordedBy),
    }))
  return {
    ...auth,
    status,
    approvedByName: userName(auth.approvedBy),
    doses,
    canRevoke: status === 'ACTIVE' || status === 'UPCOMING',
  }
}

/** Active first, then upcoming, ended, revoked. */
export async function listMedications(childId: string): Promise<MedicationView[]> {
  if (!hasMockUser()) return []
  await delay(300)
  const { child } = requireGuardianOf(childId)
  const today = todayInZone(nurseryTimezone(child.nurseryId))
  return db.medicationAuths
    .filter((m) => m.childId === child.id)
    .map((m) => toView(m, today))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.startDate.localeCompare(a.startDate))
}

/** Any guardian may authorize; `approvedBy` records who. No back-dating. */
export async function createMedication(raw: MedicationInput): Promise<MedicationView> {
  const input = medicationInputSchema.parse(raw)
  await delay(350)
  const { user, child } = requireGuardianOf(input.childId)
  const today = todayInZone(nurseryTimezone(child.nurseryId))
  if (input.startDate < today) throw new ApiError('invalidDates', 422)
  const auth: MedicationAuth = {
    id: randomUUID(),
    childId: child.id,
    medication: input.medication,
    dosage: input.dosage,
    startDate: input.startDate,
    endDate: input.endDate,
    approvedBy: user.id,
    revokedAt: null,
    note: input.note || undefined,
  }
  db.medicationAuths.push(auth)
  return toView(auth, today)
}

/** Any guardian may revoke an active or upcoming authorization. */
export async function revokeMedication(id: string): Promise<MedicationView> {
  await delay(300)
  const auth = db.medicationAuths.find((m) => m.id === id)
  if (!auth) throw new ApiError('notFound', 404)
  const { child } = requireGuardianOf(auth.childId)
  const today = todayInZone(nurseryTimezone(child.nurseryId))
  if (!toView(auth, today).canRevoke) throw new ApiError('medicationNotAuthorized', 409)
  auth.revokedAt = new Date().toISOString()
  return toView(auth, today)
}
