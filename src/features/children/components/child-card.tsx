import { TriangleAlert } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { PressableCard } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { activityShort } from '@/features/activities/format'
import { activityMeta } from '@/features/activities/meta'
import { PresenceBadge } from '@/features/attendance/components/presence-badge'
import { formatAge, formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { colors } from '@/theme/tokens'
import type { TeacherChildItem } from '../types'

interface ChildCardProps {
  child: TeacherChildItem
  timeZone: string
  onPress: () => void
  onLongPress: () => void
  onWokeUp: (activityId: string) => void
  wakingId: string | null
}

export function ChildCard({ child, timeZone, onPress, onLongPress, onWokeUp, wakingId }: ChildCardProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const ctx = { t, locale, timeZone }
  const sleep = child.openSleep
  const last = child.lastActivity

  return (
    <PressableCard onPress={onPress} onLongPress={onLongPress} delayLongPress={350} className="gap-3" accessibilityLabel={child.name}>
      <View className="flex-row items-center gap-3">
        <Avatar name={child.name} uri={child.photoUrl} />
        <View className="min-w-0 flex-1 gap-0.5">
          <View className="flex-row items-center gap-1.5">
            <Text variant="heading" className="min-w-0 shrink" numberOfLines={1}>
              {child.name}
            </Text>
            {!!child.allergies && <TriangleAlert size={16} color={colors.destructive} accessibilityLabel={t('child.allergies')} />}
          </View>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {formatAge(child.birthDate, t)} · {child.roomName}
          </Text>
        </View>
        <PresenceBadge presence={child.presence} />
      </View>

      {sleep ? (
        <View className="flex-row items-center gap-3 rounded-xl px-3 py-2" style={{ backgroundColor: activityMeta('SLEEP').tint }}>
          <Text variant="label" className="flex-1" style={{ color: activityMeta('SLEEP').color }}>
            {t('today.sleepingSince', { time: formatTime(sleep.occurredAt, locale, timeZone) })}
          </Text>
          <Button
            label={t('today.wokeUp')}
            size="sm"
            variant="outline"
            loading={wakingId === sleep.id}
            onPress={() => onWokeUp(sleep.id)}
          />
        </View>
      ) : last ? (
        <LastActivity text={activityShort(last, ctx)} color={activityMeta(last.type).color} />
      ) : child.presence === 'PRESENT' ? (
        <Text variant="caption" tone="muted">
          {t('today.noActivityYet')}
        </Text>
      ) : null}
    </PressableCard>
  )
}

function LastActivity({ text, color }: { text: string; color: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      <Text variant="caption" tone="muted" numberOfLines={1}>
        {text}
      </Text>
    </View>
  )
}
