import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import { currentUser, hasMockUser } from '@/mocks/session'
import type { AppNotification, NotificationCategory } from './types'

/** In-app notifications, newest first. */
export async function listNotifications(): Promise<AppNotification[]> {
  if (!hasMockUser()) return []
  await delay(250)
  const user = currentUser()
  return db.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((n) => ({ ...n }))
}

export async function markAllRead(): Promise<void> {
  if (!hasMockUser()) return
  await delay(150)
  const user = currentUser()
  const now = new Date().toISOString()
  for (const n of db.notifications) if (n.userId === user.id && !n.readAt) n.readAt = now
}

export async function getMutedCategories(): Promise<NotificationCategory[]> {
  if (!hasMockUser()) return []
  await delay(150)
  return [...(db.mutedCategories[currentUser().id] ?? [])]
}

/** Mute or unmute one category for the signed-in guardian. */
export async function setCategoryMuted(category: NotificationCategory, muted: boolean): Promise<NotificationCategory[]> {
  if (!hasMockUser()) return []
  await delay(150)
  const user = currentUser()
  const current = new Set(db.mutedCategories[user.id] ?? [])
  if (muted) current.add(category)
  else current.delete(category)
  db.mutedCategories[user.id] = [...current]
  return [...current]
}
