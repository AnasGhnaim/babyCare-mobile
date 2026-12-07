import { randomUUID } from 'expo-crypto'
import { ApiError } from '@/lib/api-error'
import { todayInZone } from '@/lib/format'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import { attendanceOn, nurseryTimezone, toAttendanceView, userName } from '@/mocks/joins'
import { notifyGuardians } from '@/mocks/notify'
import { requireTeacherChild } from '@/mocks/session'
import type { AttendanceView, CheckOutInput, Collector } from './types'

/** Times are always "now"; only today's row can change. */
function todayRow(childId: string) {
  const { user, member, child } = requireTeacherChild(childId)
  const timeZone = nurseryTimezone(member.nurseryId)
  return { user, child, row: attendanceOn(child.id, todayInZone(timeZone), timeZone) }
}

export async function checkIn(childId: string): Promise<AttendanceView> {
  await delay(250)
  const { user, child, row } = todayRow(childId)
  if (row?.checkOutAt) throw new ApiError('alreadyCheckedOut', 409)
  if (row) throw new ApiError('alreadyCheckedIn', 409)
  const attendance = {
    id: randomUUID(),
    childId: child.id,
    checkInAt: new Date().toISOString(),
    checkInBy: user.id,
    checkOutAt: null,
    checkOutBy: null,
    pickupId: null,
    collectedByUserId: null,
  }
  db.attendance.push(attendance)
  notifyGuardians(child.id, 'ATTENDANCE', 'checkedIn')
  return toAttendanceView(attendance)
}

/** Guardians by name, then active authorized pickups. Removed pickups are not offered. */
export async function listCollectors(childId: string): Promise<Collector[]> {
  await delay(200)
  const { child } = requireTeacherChild(childId)
  const guardians = db.guardians
    .filter((g) => g.childId === child.id)
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
    .map((g): Collector => ({ kind: 'GUARDIAN', userId: g.userId, name: userName(g.userId), relation: g.relation }))
  const pickups = db.pickups
    .filter((p) => p.childId === child.id && !p.removedAt)
    .map((p): Collector => ({ kind: 'PICKUP', pickupId: p.id, name: p.name, relation: p.relation }))
  return [...guardians, ...pickups]
}

export async function checkOut(childId: string, input: CheckOutInput): Promise<AttendanceView> {
  await delay(250)
  const { user, child, row } = todayRow(childId)
  if (!row) throw new ApiError('attendanceClosed', 409)
  if (row.checkOutAt) throw new ApiError('alreadyCheckedOut', 409)
  if ('pickupId' in input) {
    const pickup = db.pickups.find((p) => p.id === input.pickupId && p.childId === child.id)
    if (!pickup || pickup.removedAt) throw new ApiError('pickupNotAuthorized', 409)
    Object.assign(row, { pickupId: pickup.id, collectedByUserId: null })
  } else {
    const guardian = db.guardians.find((g) => g.childId === child.id && g.userId === input.guardianUserId)
    if (!guardian) throw new ApiError('pickupNotAuthorized', 409)
    Object.assign(row, { pickupId: null, collectedByUserId: guardian.userId })
  }
  Object.assign(row, { checkOutAt: new Date().toISOString(), checkOutBy: user.id })
  const view = toAttendanceView(row)
  notifyGuardians(child.id, 'ATTENDANCE', 'checkedOut', { name: view.collectedByName ?? '' })
  return view
}

/** Same day only. */
export async function undoCheckOut(childId: string): Promise<AttendanceView> {
  await delay(250)
  const { row } = todayRow(childId)
  if (!row?.checkOutAt) throw new ApiError('attendanceClosed', 409)
  Object.assign(row, { checkOutAt: null, checkOutBy: null, pickupId: null, collectedByUserId: null })
  return toAttendanceView(row)
}

/** Same day only, and only before check-out. */
export async function undoCheckIn(childId: string): Promise<void> {
  await delay(250)
  const { row } = todayRow(childId)
  if (!row) throw new ApiError('attendanceClosed', 409)
  if (row.checkOutAt) throw new ApiError('alreadyCheckedOut', 409)
  db.attendance.splice(db.attendance.indexOf(row), 1)
}
