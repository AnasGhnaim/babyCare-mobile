import { Bell } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Switch, View } from 'react-native'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Text } from '@/components/ui/text'
import { useBrandColors } from '@/theme/brand'
import { useMutedCategories, useSetCategoryMuted } from '../hooks'
import { notificationCategorySchema } from '../types'

/** Each guardian can mute categories; muted ones are not sent to them at all. */
export function NotificationPrefs() {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const muted = useMutedCategories()
  const setMuted = useSetCategoryMuted()

  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-2">
        <Bell size={18} color={colors.primary} />
        <Text variant="heading">{t('notifications.prefsTitle')}</Text>
      </View>
      {muted.isPending ? (
        <Skeleton className="h-32" />
      ) : (
        notificationCategorySchema.options.map((category) => {
          const enabled = !muted.data?.includes(category)
          return (
            <View key={category} className="min-h-11 flex-row items-center justify-between gap-3">
              <View className="min-w-0 flex-1">
                <Text variant="label">{t(`notifications.categories.${category}`)}</Text>
              </View>
              <Switch
                value={enabled}
                onValueChange={(on) => setMuted.mutate({ category, muted: !on })}
                trackColor={{ true: colors.primary, false: colors.border }}
                thumbColor={colors.card}
                accessibilityLabel={t(`notifications.categories.${category}`)}
              />
            </View>
          )
        })
      )}
    </Card>
  )
}
