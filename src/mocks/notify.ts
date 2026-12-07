import { randomUUID } from 'expo-crypto'
import type { NotificationCategory } from '@/features/notifications/types'
import { db } from './db'

/** What the API will do with push later: notify every guardian of the child, unless they muted the category. */
export function notifyGuardians(childId: string, category: NotificationCategory, messageKey: string, params: Record<string, string> = {}) {
  const child = db.children.find((c) => c.id === childId)
  if (!child) return
  const firstName = child.name.split(' ')[0] ?? child.name
  for (const guardian of db.guardians.filter((g) => g.childId === childId)) {
    if (db.mutedCategories[guardian.userId]?.includes(category)) continue
    db.notifications.push({
      id: randomUUID(),
      userId: guardian.userId,
      childId,
      category,
      messageKey,
      params: { child: firstName, ...params },
      createdAt: new Date().toISOString(),
      readAt: null,
    })
  }
}
