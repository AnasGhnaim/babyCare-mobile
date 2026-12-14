import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { Platform } from 'react-native'
import { notificationsControllerRegister, notificationsControllerRemove } from '@/api/generated/me/me'
import { ApiError } from '@/lib/api-error'
import { storage } from '@/lib/storage'
import { notificationCategorySchema, type NotificationCategory } from './types'

const PUSH_TOKEN_KEY = 'babycare.pushToken'

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  })
}

export interface PushTarget {
  childId?: string
  category: NotificationCategory
}

/** Push payload from the API: `{ childId, category }`. Anything else is ignored. */
export function parsePushData(data: unknown): PushTarget | null {
  if (!data || typeof data !== 'object') return null
  const record = data as Record<string, unknown>
  const category = notificationCategorySchema.safeParse(record.category)
  if (!category.success) return null
  return { category: category.data, childId: typeof record.childId === 'string' ? record.childId : undefined }
}

function projectId(): string | undefined {
  const fromExtra = Constants.expoConfig?.extra?.eas?.projectId
  const id = Constants.easConfig?.projectId ?? (typeof fromExtra === 'string' ? fromExtra : undefined)
  return id || undefined
}

/**
 * Asks for notification permission the same way a camera tap does (the system dialog),
 * then registers the Expo token. Web, simulators, and builds without an EAS projectId skip quietly.
 */
export async function registerPushDevice(): Promise<void> {
  try {
    const token = await expoPushToken()
    if (!token) return
    const platform = Platform.OS === 'ios' ? 'ios' : 'android'
    await notificationsControllerRegister({ expoPushToken: token, platform })
    storage.set(PUSH_TOKEN_KEY, token)
  } catch (error) {
    if (!(error instanceof ApiError)) return
  }
}

/** Removes this device before logout. A missing token, or a 404, still lets logout continue. */
export async function unregisterPushDevice(): Promise<void> {
  const token = storage.getString(PUSH_TOKEN_KEY)
  if (!token) return
  try {
    await notificationsControllerRemove(token)
  } catch {
    // Sign-out still continues. Registering the same token later moves it to the current user.
  } finally {
    storage.remove(PUSH_TOKEN_KEY)
  }
}

async function expoPushToken(): Promise<string | null> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return null
  const id = projectId()
  if (!id) return null
  const current = await Notifications.getPermissionsAsync()
  const permission = current.granted ? current : await Notifications.requestPermissionsAsync()
  if (!permission.granted) return null
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'BabyCare',
      importance: AndroidImportance.DEFAULT,
    })
  }
  try {
    const token = await Notifications.getExpoPushTokenAsync({ projectId: id })
    return token.data
  } catch {
    // Simulators and builds without push credentials reject the token request.
    return null
  }
}
