import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { formatDuration, formatNumber } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { activityMeta } from '../meta'
import type { ActivityType, DaySummary } from '../types'

/** Today's totals: milk, sleep, diapers, meals. */
export function SummaryStrip({ summary }: { summary: DaySummary }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const tiles: { type: ActivityType; value: string; label: string }[] = [
    { type: 'FEEDING', value: t('units.ml', { value: formatNumber(summary.milkMl, locale) }), label: t('child.summary.milk') },
    {
      type: 'SLEEP',
      value: summary.sleepMinutes ? formatDuration(summary.sleepMinutes, t) : '—',
      label: t('child.summary.sleep'),
    },
    { type: 'DIAPER', value: formatNumber(summary.diapers, locale), label: t('child.summary.diapers') },
    { type: 'MEAL', value: formatNumber(summary.meals, locale), label: t('child.summary.meals') },
  ]
  return (
    <View className="flex-row gap-2">
      {tiles.map(({ type, value, label }) => {
        const { icon: Icon, color, tint } = activityMeta(type)
        return (
          <View key={type} className="flex-1 items-center gap-1 rounded-2xl px-1 py-3" style={{ backgroundColor: tint }}>
            <Icon size={18} color={color} />
            <Text variant="label" className="text-center" numberOfLines={1} adjustsFontSizeToFit>
              {value}
            </Text>
            <Text variant="caption" tone="muted" className="text-center text-[12px]" numberOfLines={1}>
              {label}
            </Text>
          </View>
        )
      })}
    </View>
  )
}
