import { z } from 'zod'

export const attendanceSchema = z.object({
  id: z.string(),
  childId: z.string(),
  checkInAt: z.string(),
  checkInBy: z.string(),
  checkOutAt: z.string().nullable(),
  checkOutBy: z.string().nullable(),
  /** Authorized pickup; null when a guardian collected the child. */
  pickupId: z.string().nullable(),
  /** Mobile addition: the guardian who collected the child (null for a pickup). */
  collectedByUserId: z.string().nullable(),
})
export type Attendance = z.infer<typeof attendanceSchema>

export type Presence = 'NOT_ARRIVED' | 'PRESENT' | 'LEFT'

export function presenceOf(attendance: Attendance | null): Presence {
  if (!attendance) return 'NOT_ARRIVED'
  return attendance.checkOutAt ? 'LEFT' : 'PRESENT'
}

export interface AttendanceView extends Attendance {
  checkInByName: string
  /** Guardian or pickup name. Removed pickups still show by name. */
  collectedByName: string | null
  collectedByRelation: string | null
}

/** Who may collect the child at check-out. Nothing is preselected. */
export type Collector =
  | { kind: 'GUARDIAN'; userId: string; name: string; relation: string }
  | { kind: 'PICKUP'; pickupId: string; name: string; relation: string }

export type CheckOutInput = { guardianUserId: string } | { pickupId: string }
