import type { Activity, ActivityView } from '@/features/activities/types'
import { summarizeDay } from '@/features/activities/summary'
import type { Attendance, AttendanceView } from '@/features/attendance/types'
import type { Child } from '@/features/children/types'
import { medicationStatus } from '@/features/medications/types'
import { dayInZone, DEFAULT_TIMEZONE, isRecordedLate, todayInZone } from '@/lib/format'
import { db } from './db'

/** Server-side joins and lookups the real API will do. */

export const nurseryTimezone = (nurseryId: string) =>
  db.nurseries.find((n) => n.id === nurseryId)?.timezone ?? DEFAULT_TIMEZONE

export const userName = (userId: string) => db.users.find((u) => u.id === userId)?.name ?? ''

export const roomName = (roomId: string) => db.rooms.find((r) => r.id === roomId)?.name ?? ''

/** Today's attendance row on the nursery's clock (at most one per child per day). */
export const attendanceOn = (childId: string, day: string, timeZone: string) =>
  db.attendance.find((a) => a.childId === childId && dayInZone(a.checkInAt, timeZone) === day) ?? null

export function toAttendanceView(attendance: Attendance): AttendanceView {
  const pickup = attendance.pickupId ? db.pickups.find((p) => p.id === attendance.pickupId) : undefined
  const guardian = attendance.collectedByUserId
    ? db.guardians.find((g) => g.childId === attendance.childId && g.userId === attendance.collectedByUserId)
    : undefined
  return {
    ...attendance,
    checkInByName: userName(attendance.checkInBy),
    collectedByName: pickup?.name ?? (attendance.collectedByUserId ? userName(attendance.collectedByUserId) : null),
    collectedByRelation: pickup?.relation ?? guardian?.relation ?? null,
  }
}

export function toActivityView(activity: Activity, viewerId: string, timeZone: string): ActivityView {
  return {
    ...activity,
    recordedByName: userName(activity.recordedBy),
    late: isRecordedLate(activity),
    editable:
      activity.recordedBy === viewerId &&
      !activity.deletedAt &&
      dayInZone(activity.occurredAt, timeZone) === todayInZone(timeZone),
    medicationName:
      activity.type === 'MEDICATION'
        ? db.medicationAuths.find((m) => m.id === activity.payload.medicationAuthId)?.medication
        : undefined,
  }
}

/** Activities of one nursery day, oldest first, deleted ones hidden. */
export function activitiesOn(childId: string, day: string, timeZone: string, viewerId: string) {
  return db.activities
    .filter((a) => a.childId === childId && !a.deletedAt && dayInZone(a.occurredAt, timeZone) === day)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
    .map((a) => toActivityView(a, viewerId, timeZone))
}

export const openSleepOf = (activities: ActivityView[]) =>
  activities.findLast((a) => a.type === 'SLEEP' && !a.endedAt) ?? null

/** ACTIVE medication authorizations of a child on a day, with doses given that day. */
export function activeMedications(child: Child, day: string, activities: Activity[]) {
  return db.medicationAuths
    .filter((m) => m.childId === child.id && medicationStatus(m, day) === 'ACTIVE')
    .map((m) => ({
      ...m,
      dosesToday: activities.filter((a) => a.type === 'MEDICATION' && a.payload.medicationAuthId === m.id).length,
    }))
}

export { summarizeDay }
