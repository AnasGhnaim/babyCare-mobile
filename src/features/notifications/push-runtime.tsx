import { useRouter } from 'expo-router'
import * as Notifications from 'expo-notifications'
import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import { useAuthGate, useMe } from '@/features/auth/hooks'
import { useSessionStore } from '@/features/auth/store'
import { parsePushData, registerPushDevice, type PushTarget } from './push'
import { notificationRoutes } from './routes'

/**
 * Registers the device after login and session restore, and opens the child's screen when a push is tapped.
 * The mock only notified guardians, so a teacher-only account does not change screens.
 */
export function PushRuntime() {
  if (Platform.OS === 'web') return null
  return <NativePushRuntime />
}

function NativePushRuntime() {
  const token = useSessionStore((s) => s.token)
  const setActiveRole = useSessionStore((s) => s.setActiveRole)
  const setSelectedChild = useSessionStore((s) => s.setSelectedChild)
  const me = useMe()
  const { gate } = useAuthGate()
  const router = useRouter()
  const last = Notifications.useLastNotificationResponse()
  const handled = useRef<string | null>(null)
  const pending = useRef<PushTarget | null>(null)

  useEffect(() => {
    if (!token) return
    void registerPushDevice()
  }, [token])

  useEffect(() => {
    if (!token) {
      pending.current = null
      return
    }
    if (last && last.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
      const id = last.notification.request.identifier
      if (handled.current !== id) {
        handled.current = id
        pending.current = parsePushData(last.notification.request.content.data)
        Notifications.clearLastNotificationResponse()
      }
    }

    const target = pending.current
    if (!target || !me.data) return
    if (!me.data.roles.includes('PARENT') || me.data.suspended || gate === 'signedOut' || gate === 'error') {
      pending.current = null
      return
    }
    if (target.childId) setSelectedChild(target.childId)
    if (gate !== 'parent') {
      setActiveRole('PARENT')
      return
    }
    pending.current = null
    router.navigate(notificationRoutes[target.category])
  }, [token, last, me.data, gate, setActiveRole, setSelectedChild, router])

  return null
}
