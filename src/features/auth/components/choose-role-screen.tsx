import { ChevronRight, GraduationCap, Heart, type LucideIcon } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { PressableCard } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { flipStyle } from '@/lib/rtl'
import { colors } from '@/theme/tokens'
import { useAuthGate } from '../hooks'
import { useSessionStore } from '../store'
import { AuthHeader } from './auth-header'

export function ChooseRoleScreen() {
  const { t } = useTranslation()
  const { me } = useAuthGate()
  const setActiveRole = useSessionStore((s) => s.setActiveRole)

  return (
    <Screen>
      <AuthHeader title={t('auth.chooseRoleTitle')} subtitle={t('auth.chooseRoleSubtitle')} />
      <RoleCard
        icon={GraduationCap}
        title={t('roles.TEACHER')}
        body={t('auth.teacherRoleBody', { nursery: me?.teacher?.nurseryName ?? '' })}
        onPress={() => setActiveRole('TEACHER')}
      />
      <RoleCard
        icon={Heart}
        title={t('roles.PARENT')}
        body={t('auth.parentRoleBody')}
        onPress={() => setActiveRole('PARENT')}
      />
    </Screen>
  )
}

function RoleCard({ icon: Icon, title, body, onPress }: { icon: LucideIcon; title: string; body: string; onPress: () => void }) {
  return (
    <PressableCard onPress={onPress} className="flex-row items-center gap-4 p-5" accessibilityLabel={title}>
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary-tint">
        <Icon size={26} color={colors.primary} />
      </View>
      <View className="flex-1 gap-1">
        <Text variant="heading">{title}</Text>
        <Text variant="caption" tone="muted">
          {body}
        </Text>
      </View>
      <View style={flipStyle()}>
        <ChevronRight size={22} color={colors.muted} />
      </View>
    </PressableCard>
  )
}
