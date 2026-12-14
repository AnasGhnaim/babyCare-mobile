import {
  notificationsControllerList,
  notificationsControllerMutes,
  notificationsControllerReadAll,
  notificationsControllerSetMuted,
} from '@/api/generated/me/me'
import type { AppNotification, NotificationCategory } from './types'

/** Notifications page through `before`. */
const PAGE_LIMIT = '30'

/** In-app notifications, newest first. */
export async function listNotifications(
  before?: string,
): Promise<{ items: AppNotification[]; nextCursor: string | null }> {
  return notificationsControllerList({ limit: PAGE_LIMIT, ...(before ? { before } : {}) })
}

export async function markAllRead(): Promise<void> {
  await notificationsControllerReadAll()
}

export async function getMutedCategories(): Promise<NotificationCategory[]> {
  return notificationsControllerMutes()
}

/** Mute or unmute one category for the signed-in user. */
export async function setCategoryMuted(category: NotificationCategory, muted: boolean): Promise<NotificationCategory[]> {
  return notificationsControllerSetMuted(category, { muted })
}
