import {
  teacherViewsControllerGetChild,
  teacherViewsControllerListChildren,
  teacherViewsControllerListRooms,
} from '@/api/generated/teacher/teacher'
import { toActivityView } from '@/features/activities/map'
import { withPendingDetail, withPendingItem } from '@/features/activities/queue'
import { presenceOf } from '@/features/attendance/types'
import type { Room } from '@/features/nursery/types'
import { toBrand } from '@/features/nursery/types'
import { todayInZone } from '@/lib/format'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import {
  activitiesOn,
  attendanceOn,
  nurseryTimezone,
  roomName,
  summarizeDay,
  toAttendanceView,
  userName,
} from '@/mocks/joins'
import { currentUser, guardianChildren, hasMockUser, requireGuardianOf } from '@/mocks/session'
import type { ChildDay, ChildProfile, ParentChildItem, PhotoItem, TeacherChildDetail, TeacherChildItem } from './types'

/** All active (not archived) children of the teacher's nursery, with today's state. */
export async function listTeacherChildren(): Promise<TeacherChildItem[]> {
  const children = await teacherViewsControllerListChildren()
  return children.map((child) =>
    withPendingItem({
      ...child,
      lastActivity: child.lastActivity ? toActivityView(child.lastActivity) : null,
      openSleep: child.openSleep ? toActivityView(child.openSleep) : null,
    }),
  )
}

export async function listRooms(): Promise<Room[]> {
  return teacherViewsControllerListRooms()
}

export async function getTeacherChild(childId: string): Promise<TeacherChildDetail> {
  const detail = await teacherViewsControllerGetChild(childId)
  return withPendingDetail({
    ...detail,
    activities: detail.activities.map((activity) => toActivityView(activity)),
    openSleep: detail.openSleep ? toActivityView(detail.openSleep) : null,
  })
}

// ── Parent (still the in-memory mock; the parent migration owns these) ──

const nurseryOf = (id: string) => db.nurseries.find((n) => n.id === id)

/** The signed-in parent's children (archived ones are hidden). */
export async function listMyChildren(): Promise<ParentChildItem[]> {
  if (!hasMockUser()) return []
  await delay(250)
  const user = currentUser()
  return guardianChildren(user.id).flatMap((c) => {
    const nursery = nurseryOf(c.nurseryId)
    if (!nursery) return []
    return [
      {
        id: c.id,
        name: c.name,
        photoUrl: c.photoUrl,
        birthDate: c.birthDate,
        roomName: roomName(c.roomId),
        nurseryName: nursery.name,
        brand: toBrand(nursery),
        timezone: nursery.timezone,
      },
    ]
  })
}

/** Attendance + timeline of one nursery day (default today). Read-only for parents. */
export async function getChildDay(childId: string, day?: string): Promise<ChildDay> {
  await delay(300)
  const { user, child } = requireGuardianOf(childId)
  const timeZone = nurseryTimezone(child.nurseryId)
  const today = todayInZone(timeZone)
  const date = day && day <= today ? day : today
  const attendance = attendanceOn(child.id, date, timeZone)
  const activities = activitiesOn(child.id, date, timeZone, user.id).map((a) => ({ ...a, editable: false }))
  return {
    day: date,
    isToday: date === today,
    presence: presenceOf(attendance),
    attendance: attendance ? toAttendanceView(attendance) : null,
    activities,
    summary: summarizeDay(activities),
    openSleep: date === today ? (activities.findLast((a) => a.type === 'SLEEP' && !a.endedAt) ?? null) : null,
  }
}

/** Every photo of the child, newest first. */
export async function listChildPhotos(childId: string): Promise<PhotoItem[]> {
  if (!hasMockUser()) return []
  await delay(300)
  const { child } = requireGuardianOf(childId)
  return db.activities
    .filter((a) => a.childId === child.id && a.type === 'PHOTO' && !a.deletedAt)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .flatMap((a) =>
      a.type === 'PHOTO'
        ? a.payload.photoUrls.map((url) => ({
            url,
            activityId: a.id,
            occurredAt: a.occurredAt,
            caption: a.payload.caption ?? null,
          }))
        : [],
    )
}

export async function getChildProfile(childId: string): Promise<ChildProfile> {
  await delay(250)
  const { child } = requireGuardianOf(childId)
  const teachers = db.assignments
    .filter((a) => a.childId === child.id)
    .sort((a, b) => Number(b.kind === 'PRIMARY') - Number(a.kind === 'PRIMARY'))
    .map((a) => {
      const member = db.members.find((m) => m.id === a.memberId && m.active)
      return member ? { name: userName(member.userId), kind: a.kind } : null
    })
    .filter((t) => t !== null)
  return {
    child: { ...child },
    roomName: roomName(child.roomId),
    nurseryName: nurseryOf(child.nurseryId)?.name ?? '',
    teachers,
    guardians: db.guardians
      .filter((g) => g.childId === child.id)
      .map((g) => ({ userId: g.userId, name: userName(g.userId), relation: g.relation, isPrimary: g.isPrimary })),
    pickups: db.pickups.filter((p) => p.childId === child.id && !p.removedAt).map((p) => ({ ...p })),
  }
}
