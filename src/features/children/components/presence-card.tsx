import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Text } from '@/components/ui/text'
import { PresenceBadge } from '@/features/attendance/components/presence-badge'
import { cn } from '@/lib/cn'
import { formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import type { ChildDay, ParentChildItem } from '../types'

/** "Arrived 7:45 · with Salma" — the first thing a parent looks for. */
export function PresenceCard({ child, day }: { child: ParentChildItem; day: ChildDay | undefined }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const a = day?.attendance
  const time = (iso: string) => formatTime(iso, locale, child.timezone)
  const present = day?.presence === 'PRESENT'

  const lines = !a
    ? [t(day?.isToday === false ? 'home.absentThatDay' : 'home.notArrived')]
    : [
        t('home.arrived', { time: time(a.checkInAt), name: a.checkInByName }),
        ...(a.checkOutAt
          ? [t('home.left', { time: time(a.checkOutAt), name: [a.collectedByName, a.collectedByRelation && `(${a.collectedByRelation})`].filter(Boolean).join(' ') })]
          : []),
      ]

  return (
    <View className={cn('gap-3 rounded-2xl border p-4', present ? 'border-[#9FD6BC] bg-primary-tint' : 'border-border bg-card')}>
      <View className="flex-row items-center gap-3">
        <Avatar name={child.name} uri={child.photoUrl} />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="heading" numberOfLines={1}>
            {child.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {child.roomName}
          </Text>
        </View>
        {day && <PresenceBadge presence={day.presence} />}
      </View>
      {lines.map((line) => (
        <Text key={line} tone="muted">
          {line}
        </Text>
      ))}
    </View>
  )
}
