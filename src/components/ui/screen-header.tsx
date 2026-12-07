import { useRouter } from 'expo-router'
import { ChevronLeft } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { flipStyle } from '@/lib/rtl'
import { colors } from '@/theme/tokens'
import { Text } from './text'

/** Header for stack screens: back button (points the right way in RTL), title, optional action. */
export function ScreenHeader({ title, action }: { title: string; action?: ReactNode }) {
  const router = useRouter()
  const { t } = useTranslation()
  return (
    <View className="h-14 flex-row items-center gap-2 px-2">
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        className="h-11 w-11 items-center justify-center rounded-full"
      >
        <View style={flipStyle()}>
          <ChevronLeft size={26} color={colors.text} />
        </View>
      </Pressable>
      <Text variant="heading" className="flex-1" numberOfLines={1}>
        {title}
      </Text>
      {action}
    </View>
  )
}
