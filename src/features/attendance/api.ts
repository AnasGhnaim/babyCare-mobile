import {
  teacherAttendanceControllerCheckIn,
  teacherAttendanceControllerCheckOut,
  teacherAttendanceControllerCollectors,
  teacherAttendanceControllerUndoCheckIn,
  teacherAttendanceControllerUndoCheckOut,
} from '@/api/generated/attendance/attendance'
import type { AttendanceView, CheckOutInput, Collector } from './types'

export async function checkIn(childId: string): Promise<AttendanceView> {
  return teacherAttendanceControllerCheckIn(childId)
}

/** Guardians by name, then active authorized pickups. */
export async function listCollectors(childId: string): Promise<Collector[]> {
  const collectors = await teacherAttendanceControllerCollectors(childId)
  return collectors.map((collector) =>
    collector.kind === 'GUARDIAN'
      ? { kind: 'GUARDIAN', userId: collector.userId, name: collector.name, relation: collector.relation }
      : { kind: 'PICKUP', pickupId: collector.pickupId, name: collector.name, relation: collector.relation },
  )
}

export async function checkOut(childId: string, input: CheckOutInput): Promise<AttendanceView> {
  return teacherAttendanceControllerCheckOut(childId, input)
}

export async function undoCheckOut(childId: string): Promise<AttendanceView> {
  return teacherAttendanceControllerUndoCheckOut(childId)
}

export async function undoCheckIn(childId: string): Promise<void> {
  await teacherAttendanceControllerUndoCheckIn(childId)
}
