import { z } from 'zod'

export const notificationCategorySchema = z.enum(['ATTENDANCE', 'ACTIVITIES', 'PHOTOS', 'MEDICATIONS', 'REPORTS'])
export type NotificationCategory = z.infer<typeof notificationCategorySchema>

/** In-app notification (mobile only for now; push comes with the real API). */
export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  childId: z.string().nullable(),
  category: notificationCategorySchema,
  /** i18n key under `notifications.messages.*` and its params. */
  messageKey: z.string(),
  params: z.record(z.string(), z.string()),
  createdAt: z.string(),
  readAt: z.string().nullable(),
})
export type AppNotification = z.infer<typeof notificationSchema>
