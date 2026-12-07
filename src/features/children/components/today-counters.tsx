import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import type { Presence } from '@/features/attendance/types'
import { cn } from '@/lib/cn'

const tiles: { presence: Presence; className: string }[] = [
  { presence: 'PRESENT', className: 'bg-primary-tint' },
  { presence: 'NOT_ARRIVED', className: 'bg-soft' },
  { presence: 'LEFT', className: 'bg-[#E2ECF4]' },
]

/** Present / not arrived / checked out, for the children currently in scope. */
export function TodayCounters({ counts }: { counts: Record<Presence, number> }) {
  const { t } = useTranslation()
  return (
    <View className="flex-row gap-2">
      {tiles.map(({ presence, className }) => (
        <View key={presence} className={cn('flex-1 items-center gap-0.5 rounded-2xl px-2 py-3', className)}>
          <Text variant="title">{counts[presence]}</Text>
          <Text variant="caption" tone="muted" className="text-center">
            {t(`presence.${presence}`)}
          </Text>
        </View>
      ))}
    </View>
  )
}
