import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { STEPS } from '../types'

/** "Step 2 of 6", the step's name, and one bar segment per step (done and current filled). */
export function StepProgress({ step }: { step: number }) {
  const { t } = useTranslation()
  const total = STEPS.length
  const name = t(`registration.steps.${STEPS[step]!}`)
  return (
    <View
      className="gap-2"
      accessibilityRole="progressbar"
      accessibilityLabel={name}
      accessibilityValue={{
        min: 1,
        max: total,
        now: step + 1,
        text: t('registration.stepOf', { current: step + 1, total }),
      }}
    >
      <Text variant="caption" tone="primary" className="font-plex-semibold">
        {t('registration.stepOf', { current: step + 1, total })}
      </Text>
      <Text variant="title">{name}</Text>
      <View className="flex-row gap-1.5">
        {STEPS.map((s, i) => (
          <View key={s} className={cn('h-1.5 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-border')} />
        ))}
      </View>
    </View>
  )
}
