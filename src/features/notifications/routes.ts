import type { NotificationCategory } from './types'

/** Where a notification opens. Attendance and health notes both live on the child's day. */
export const notificationRoutes = {
  ATTENDANCE: '/home',
  ACTIVITIES: '/home',
  PHOTOS: '/photos',
  MEDICATIONS: '/medications',
  REPORTS: '/reports',
} as const satisfies Record<NotificationCategory, '/home' | '/photos' | '/medications' | '/reports'>
