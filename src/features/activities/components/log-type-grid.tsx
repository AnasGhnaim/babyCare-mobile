import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { tapHaptic } from '@/lib/feedback'
import { ACTIVITY_TYPES, activityMeta } from '../meta'
import type { ActivityType } from '../types'

interface LogTypeGridProps {
  childId: string
  /** Not checked in: only HEALTH can be logged. */
  present: boolean
  photoConsent: boolean
  onPick?: () => void
}

/** The 7 activity types as big tiles (two columns, thumb-sized). */
export function LogTypeGrid({ childId, present, photoConsent, onPick }: LogTypeGridProps) {
  const { t } = useTranslation()
  const router = useRouter()
  const enabled = (type: ActivityType) => (type === 'HEALTH' || present) && (type !== 'PHOTO' || photoConsent)

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-3">
        {ACTIVITY_TYPES.map((type) => {
          const { icon: Icon, color, tint } = activityMeta(type)
          const disabled = !enabled(type)
          return (
            <Pressable
              key={type}
              disabled={disabled}
              onPress={() => {
                tapHaptic()
                onPick?.()
                router.push({ pathname: '/log/[type]', params: { type, childId } })
              }}
              accessibilityRole="button"
              accessibilityState={{ disabled }}
              className="h-20 grow basis-[46%] flex-row items-center gap-3 rounded-2xl px-4"
              style={{ backgroundColor: tint, opacity: disabled ? 0.4 : 1 }}
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-card">
                <Icon size={22} color={color} />
              </View>
              <Text variant="label" className="flex-1 text-[15px]">
                {t(`activityTypes.${type}`)}
              </Text>
            </Pressable>
          )
        })}
      </View>
      {!present && (
        <Text variant="caption" tone="muted">
          {t('child.notArrivedHint')}
        </Text>
      )}
      {present && !photoConsent && (
        <Text variant="caption" tone="muted">
          {t('errors.photoConsentMissing')}
        </Text>
      )}
    </View>
  )
}
