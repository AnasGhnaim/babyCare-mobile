import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { formatDuration, formatNumber } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { activityMeta } from '../meta'
import type { ActivityType, DaySummary } from '../types'

/** The tile types, with the `child.summary.*` key of each label. */
export const SUMMARY_LABELS = {
  FEEDING: 'child.summary.milk',
  SLEEP: 'child.summary.sleep',
  DIAPER: 'child.summary.diapers',
  MEAL: 'child.summary.meals',
} as const satisfies Partial<Record<ActivityType, string>>

export type SummaryType = keyof typeof SUMMARY_LABELS

interface SummaryStripProps {
  summary: DaySummary
  /** With `onSelect`, tiles are buttons that filter by their type; tap the selected one again to clear. */
  selected?: SummaryType | null
  onSelect?: (type: SummaryType | null) => void
}

/** Today's totals: milk, sleep, diapers, meals. */
export function SummaryStrip({ summary, selected = null, onSelect }: SummaryStripProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const values: Record<SummaryType, string> = {
    FEEDING: t('units.ml', { value: formatNumber(summary.milkMl, locale) }),
    SLEEP: summary.sleepMinutes ? formatDuration(summary.sleepMinutes, t) : '—',
    DIAPER: formatNumber(summary.diapers, locale),
    MEAL: formatNumber(summary.meals, locale),
  }

  return (
    <View className="flex-row gap-2">
      {(Object.keys(SUMMARY_LABELS) as SummaryType[]).map((type) => {
        const { icon: Icon, color, tint } = activityMeta(type)
        const label = t(SUMMARY_LABELS[type])
        const isSelected = selected === type
        const tile = (pressed: boolean) => (
          <View
            className={cn(
              'items-center gap-1 rounded-2xl border-2 px-1 py-3',
              selected && !isSelected && 'opacity-50',
              pressed && 'opacity-70',
            )}
            style={{ backgroundColor: tint, borderColor: isSelected ? color : 'transparent' }}
          >
            <Icon size={18} color={color} />
            <Text variant="label" className="text-center" numberOfLines={1} adjustsFontSizeToFit>
              {values[type]}
            </Text>
            <Text variant="caption" tone="muted" className="text-center text-[12px]" numberOfLines={1}>
              {label}
            </Text>
          </View>
        )
        if (!onSelect) {
          return (
            <View key={type} className="flex-1">
              {tile(false)}
            </View>
          )
        }
        return (
          <Pressable
            key={type}
            className="flex-1"
            onPress={() => onSelect(isSelected ? null : type)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${label}: ${values[type]}`}
          >
            {({ pressed }) => tile(pressed)}
          </Pressable>
        )
      })}
    </View>
  )
}

/**
 * Above a filtered timeline: "Milk only" and a Show all button. Without a filter it shows
 * `title` as a plain heading, or nothing.
 */
export function SummaryFilterBar({
  filter,
  onClear,
  title,
}: {
  filter: SummaryType | null
  onClear: () => void
  title?: string
}) {
  const { t } = useTranslation()
  if (!filter) return title ? <Text variant="heading">{title}</Text> : null
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text variant="heading" className="flex-1">
        {t('child.summary.filteredBy', { type: t(SUMMARY_LABELS[filter]) })}
      </Text>
      <Button label={t('child.summary.showAll')} variant="ghost" size="sm" onPress={onClear} />
    </View>
  )
}
