import type { ActivityView, DaySummary } from '@/features/activities/types'
import type { AttendanceView, Presence } from '@/features/attendance/types'
import type { MedicationAuth } from '@/features/medications/types'
import type { NurseryBrand } from '@/features/nursery/types'
import { z } from 'zod'

export const childSchema = z.object({
  id: z.string(),
  nurseryId: z.string(),
  roomId: z.string(),
  name: z.string(),
  /** Calendar date, yyyy-MM-dd. */
  birthDate: z.string(),
  photoUrl: z.string().nullable(),
  allergies: z.string(),
  medicalNotes: z.string(),
  feedingInstructions: z.string(),
  photoConsent: z.boolean(),
  /** Archived children are hidden everywhere in mobile. */
  archivedAt: z.string().nullable(),
})
export type Child = z.infer<typeof childSchema>

export const childGuardianSchema = z.object({
  childId: z.string(),
  userId: z.string(),
  relation: z.string(),
  isPrimary: z.boolean(),
})
export type ChildGuardian = z.infer<typeof childGuardianSchema>

export const teacherAssignmentSchema = z.object({
  childId: z.string(),
  memberId: z.string(),
  kind: z.enum(['PRIMARY', 'BACKUP']),
})
export type TeacherAssignment = z.infer<typeof teacherAssignmentSchema>

export const authorizedPickupSchema = z.object({
  id: z.string(),
  childId: z.string(),
  name: z.string(),
  relation: z.string(),
  phone: z.string(),
  /** Soft removal: not offered at check-out, still shown by name in history. */
  removedAt: z.string().nullable(),
})
export type AuthorizedPickup = z.infer<typeof authorizedPickupSchema>

/** Row on the teacher's Today and Attendance lists. */
export interface TeacherChildItem {
  id: string
  name: string
  photoUrl: string | null
  birthDate: string
  roomId: string
  roomName: string
  allergies: string
  photoConsent: boolean
  /** PRIMARY or BACKUP assignment of the signed-in teacher. */
  isMine: boolean
  presence: Presence
  attendance: AttendanceView | null
  lastActivity: ActivityView | null
  /** Sleep with no wake-up time yet. */
  openSleep: ActivityView | null
}

export interface ChildGuardianView {
  userId: string
  name: string
  relation: string
  isPrimary: boolean
}

export interface TeacherChildDetail {
  child: Child
  roomName: string
  presence: Presence
  attendance: AttendanceView | null
  activities: ActivityView[]
  summary: DaySummary
  openSleep: ActivityView | null
  /** ACTIVE authorizations today, with doses already given today. */
  medications: (MedicationAuth & { dosesToday: number })[]
}

/** A child of the signed-in parent (child switcher). */
export interface ParentChildItem {
  id: string
  name: string
  photoUrl: string | null
  birthDate: string
  roomName: string
  nurseryName: string
  /** The child's nursery logo and colors: the parent app is painted in them. */
  brand: NurseryBrand
  /** The child's nursery clock: "today" and times follow it. */
  timezone: string
}

/** One nursery day of a child, as the parent sees it. */
export interface ChildDay {
  day: string
  isToday: boolean
  presence: Presence
  attendance: AttendanceView | null
  activities: ActivityView[]
  summary: DaySummary
  openSleep: ActivityView | null
}

export interface ChildProfile {
  child: Child
  roomName: string
  nurseryName: string
  teachers: { name: string; kind: 'PRIMARY' | 'BACKUP' }[]
  guardians: ChildGuardianView[]
  pickups: AuthorizedPickup[]
}

export interface PhotoItem {
  url: string
  activityId: string
  occurredAt: string
  caption: string | null
}
