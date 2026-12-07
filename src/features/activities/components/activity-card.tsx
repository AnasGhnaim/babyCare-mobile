import { Image } from 'expo-image'
import { Clock, Ellipsis } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Badge } from '@/components/ui/badge'
import { Text } from '@/components/ui/text'
import { formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { colors } from '@/theme/tokens'
import { activityDetails } from '../format'
import { activityMeta } from '../meta'
import type { ActivityView } from '../types'

interface ActivityCardProps {
  activity: ActivityView
  timeZone: string
  /** Shown only for the teacher's own activities of today. */
  onActions?: () => void
}

/** Timeline entry: type color + icon, time, details, who recorded it, late badge, photos. */
export function ActivityCard({ activity, timeZone, onActions }: ActivityCardProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const { icon: Icon, color, tint } = activityMeta(activity.type)
  const note = activity.payload.note
  const photos = activity.type === 'PHOTO' ? activity.payload.photoUrls : []

  return (
    <View className="flex-row gap-3 rounded-2xl border-hairline border-border bg-card p-4">
      <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: tint }}>
        <Icon size={20} color={color} />
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text variant="heading" className="flex-1">
            {t(`activityTypes.${activity.type}`)}
          </Text>
          <Text variant="caption" tone="muted">
            {formatTime(activity.occurredAt, locale, timeZone)}
          </Text>
          {onActions && (
            <Pressable
              onPress={onActions}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('child.activityActions')}
              className="-me-2 h-9 w-9 items-center justify-center rounded-full"
            >
              <Ellipsis size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>
        <Text>{activityDetails(activity, { t, locale, timeZone })}</Text>
        {!!note && <Text tone="muted">{note}</Text>}
        {photos.length > 0 && (
          <View className="flex-row flex-wrap gap-2 pt-1">
            {photos.map((uri) => (
              <Image key={uri} source={{ uri }} style={{ width: 72, height: 72, borderRadius: 12 }} contentFit="cover" />
            ))}
          </View>
        )}
        <View className="flex-row flex-wrap items-center gap-2 pt-1">
          <Text variant="caption" tone="muted">
            {t('child.recordedBy', { name: activity.recordedByName })}
          </Text>
          {activity.late && <Badge label={t('child.late')} tone="warning" icon={Clock} />}
        </View>
      </View>
    </View>
  )
}
