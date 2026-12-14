import type { ChildDayDto, ChildDayDtoActivitiesItem, ChildDayDtoOpenSleep } from '@/api/generated/model'
import {
  parentViewsControllerDay,
  parentViewsControllerListChildren,
  parentViewsControllerPhotos,
  parentViewsControllerProfile,
} from '@/api/generated/parent/parent'
import type { ActivityView } from '@/features/activities/types'
import { presenceOf } from '@/features/attendance/types'
import type { Room } from '@/features/nursery/types'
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
} from '@/mocks/joins'
import { hasMockUser, requireTeacher, requireTeacherChild } from '@/mocks/session'
import type { ChildDay, ChildProfile, ParentChildItem, PhotoItem, TeacherChildDetail, TeacherChildItem } from './types'

/** Photos page through `before`. The API default is 50; 30 keeps "load more" within a thumb scroll. */
const PHOTO_PAGE = '30'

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

/** Unsigned photo files stay null. Drop them so the gallery only receives real URLs. */
function signedPhotoUrls(urls: readonly (string | null)[]): string[] {
  return urls.filter((url): url is string => !!url)
}

function toActivity(activity: ChildDayDtoActivitiesItem | NonNullable<ChildDayDtoOpenSleep>): ActivityView {
  if (activity.type !== 'PHOTO') return activity
  return { ...activity, payload: { ...activity.payload, photoUrls: signedPhotoUrls(activity.payload.photoUrls) } }
}

function toChildDay(dto: ChildDayDto): ChildDay {
  return {
    day: dto.day,
    isToday: dto.isToday,
    presence: dto.presence,
    attendance: dto.attendance,
    activities: dto.activities.map(toActivity),
    summary: dto.summary,
    openSleep: dto.openSleep ? toActivity(dto.openSleep) : null,
  }
}

/** The signed-in parent's children (archived ones are hidden). */
export async function listMyChildren(): Promise<ParentChildItem[]> {
  return parentViewsControllerListChildren()
}

/** Attendance + timeline of one nursery day (default today). Read-only for parents. */
export async function getChildDay(childId: string, day?: string): Promise<ChildDay> {
  return toChildDay(await parentViewsControllerDay(childId, day ? { date: day } : undefined))
}

/** One page of photos, newest first. `before` is the previous page's `nextCursor`. */
export async function listChildPhotos(
  childId: string,
  before?: string,
): Promise<{ items: PhotoItem[]; nextCursor: string | null }> {
  const page = await parentViewsControllerPhotos(childId, { limit: PHOTO_PAGE, ...(before ? { before } : {}) })
  return {
    nextCursor: page.nextCursor,
    items: page.items.flatMap((item) =>
      item.url ? [{ url: item.url, activityId: item.activityId, occurredAt: item.occurredAt, caption: item.caption }] : [],
    ),
  }
}

export async function getChildProfile(childId: string): Promise<ChildProfile> {
  return parentViewsControllerProfile(childId)
}
