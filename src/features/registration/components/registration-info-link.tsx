import { useRouter } from 'expo-router'
import { ChevronRight, ClipboardList } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { PressableCard } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { flipStyle } from '@/lib/rtl'
import { useBrandColors } from '@/theme/brand'

/** Parent Settings row → the submitted registration form. */
export function RegistrationInfoLink() {
  const { t } = useTranslation()
  const router = useRouter()
  const colors = useBrandColors()
  const label = t('registration.info.title')
  return (
    <PressableCard
      onPress={() => router.push('/registration-info')}
      className="flex-row items-center gap-3"
      accessibilityLabel={label}
    >
      <View className="h-10 w-10 items-center justify-center rounded-full bg-primary-tint">
        <ClipboardList size={20} color={colors.primary} />
      </View>
      <Text variant="label" className="flex-1 text-[15px]">
        {label}
      </Text>
      <View style={flipStyle()}>
        <ChevronRight size={20} color={colors.muted} />
      </View>
    </PressableCard>
  )
}
