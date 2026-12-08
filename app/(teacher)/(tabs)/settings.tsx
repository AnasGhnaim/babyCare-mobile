import { SettingsScreen } from '@/features/auth/components/settings-screen'
import { MyProfileCard } from '@/features/staff/components/my-profile-card'

export default function TeacherSettingsRoute() {
  return (
    <SettingsScreen>
      <MyProfileCard />
    </SettingsScreen>
  )
}
