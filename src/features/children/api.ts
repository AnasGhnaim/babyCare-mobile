import type { ChildDayDto, ChildDayDtoActivitiesItem, ChildDayDtoOpenSleep } from '@/api/generated/model'
import {
  parentViewsControllerDay,
  parentViewsControllerListChildren,
  parentViewsControllerPhotos,
  parentViewsControllerProfile,
} from '@/api/generated/parent/parent'
import {
  teacherViewsControllerGetChild,
  teacherViewsControllerListChildren,
  teacherViewsControllerListRooms,
} from '@/api/generated/teacher/teacher'
import { toActivityView } from '@/features/activities/map'
import { withPendingDetail, withPendingItem } from '@/features/activities/queue'
import type { ActivityView } from '@/features/activities/types'
import type { Room } from '@/features/nursery/types'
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

/** Photos page through `before`. The API default is 50; 30 keeps "load more" within a thumb scroll. */
const PHOTO_PAGE = '30'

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
