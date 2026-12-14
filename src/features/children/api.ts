import { toBrand, type Room } from '@/features/nursery/types'
import { presenceOf } from '@/features/attendance/types'
import { todayInZone } from '@/lib/format'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import {
  activeMedications,
  activitiesOn,
  attendanceOn,
  nurseryTimezone,
  openSleepOf,
  roomName,
  summarizeDay,
  toAttendanceView,
  userName,
} from '@/mocks/joins'
import { currentUser, guardianChildren, hasMockUser, requireGuardianOf, requireTeacher, requireTeacherChild } from '@/mocks/session'
import type { ChildDay, ChildProfile, ParentChildItem, PhotoItem, TeacherChildDetail, TeacherChildItem } from './types'

/** All active (not archived) children of the teacher's nursery, with today's state. */
export async function listTeacherChildren(): Promise<TeacherChildItem[]> {
  if (!hasMockUser()) return []
  await delay(300)
  const { user, member } = requireTeacher()
  const timeZone = nurseryTimezone(member.nurseryId)
  const today = todayInZone(timeZone)
  const mine = new Set(db.assignments.filter((a) => a.memberId === member.id).map((a) => a.childId))

  return db.children
    .filter((c) => c.nurseryId === member.nurseryId && !c.archivedAt)
    .map((child): TeacherChildItem => {
      const attendance = attendanceOn(child.id, today, timeZone)
      const activities = activitiesOn(child.id, today, timeZone, user.id)
      return {
        id: child.id,
        name: child.name,
        photoUrl: child.photoUrl,
        birthDate: child.birthDate,
        roomId: child.roomId,
        roomName: roomName(child.roomId),
        allergies: child.allergies,
        photoConsent: child.photoConsent,
        isMine: mine.has(child.id),
        presence: presenceOf(attendance),
        attendance: attendance ? toAttendanceView(attendance) : null,
        lastActivity: activities.at(-1) ?? null,
        openSleep: openSleepOf(activities),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'))
}

export async function listRooms(): Promise<Room[]> {
  if (!hasMockUser()) return []
  await delay(150)
  const { member } = requireTeacher()
  return db.rooms.filter((r) => r.nurseryId === member.nurseryId).map((r) => ({ ...r }))
}

export async function getTeacherChild(childId: string): Promise<TeacherChildDetail> {
  await delay(300)
  const { user, member, child } = requireTeacherChild(childId)
  const timeZone = nurseryTimezone(member.nurseryId)
  const today = todayInZone(timeZone)
  const attendance = attendanceOn(child.id, today, timeZone)
  const activities = activitiesOn(child.id, today, timeZone, user.id)
  return {
    child: { ...child },
    roomName: roomName(child.roomId),
    presence: presenceOf(attendance),
    attendance: attendance ? toAttendanceView(attendance) : null,
    activities,
    summary: summarizeDay(activities),
    openSleep: openSleepOf(activities),
    medications: activeMedications(child, today, activities),
  }
}

// ── Parent ──────────────────────────────────────────────────────────────────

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
    openSleep: date === today ? openSleepOf(activities) : null,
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
        ? a.payload.photoUrls.map((url) => ({ url, activityId: a.id, occurredAt: a.occurredAt, caption: a.payload.caption ?? null }))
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
