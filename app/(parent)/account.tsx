import { SettingsScreen } from '@/features/auth/components/settings-screen'
import { NotificationPrefs } from '@/features/notifications/components/notification-prefs'
import { RegistrationInfoLink } from '@/features/registration/components/registration-info-link'

export default function AccountRoute() {
  return (
    <SettingsScreen back>
      <RegistrationInfoLink />
      <NotificationPrefs />
    </SettingsScreen>
  )
}
