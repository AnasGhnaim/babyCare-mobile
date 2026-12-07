import { SettingsScreen } from '@/features/auth/components/settings-screen'
import { NotificationPrefs } from '@/features/notifications/components/notification-prefs'

export default function AccountRoute() {
  return (
    <SettingsScreen back>
      <NotificationPrefs />
    </SettingsScreen>
  )
}
