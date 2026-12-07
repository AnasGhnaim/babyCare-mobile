import { PauseCircle } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { colors } from '@/theme/tokens'
import { useSignOut } from '../hooks'

/** Full-screen state: nothing else is reachable while the nursery is suspended. */
export function SuspendedScreen() {
  const { t } = useTranslation()
  const signOut = useSignOut()
  return (
    <Screen footer={<Button label={t('auth.signOut')} variant="outline" onPress={signOut} fullWidth />}>
      <View className="flex-1 items-center justify-center gap-4 px-4">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-soft">
          <PauseCircle size={36} color={colors.warning} />
        </View>
        <Text variant="title" className="text-center">
          {t('auth.suspendedTitle')}
        </Text>
        <Text tone="muted" className="text-center">
          {t('auth.suspendedBody')}
        </Text>
      </View>
    </Screen>
  )
}
