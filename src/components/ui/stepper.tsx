import { Minus, Plus } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useBrandColors } from '@/theme/brand'
import { Text } from './text'

interface StepperProps {
  value: number
  onChange: (value: number) => void
  step: number
  min: number
  max: number
  /** Text shown for the value (e.g. "120 ml"). */
  format: (value: number) => string
  label?: string
  /** Smaller value text for long values (dates). */
  compact?: boolean
}

/** Big − / + buttons instead of typing a number. */
export function Stepper({ value, onChange, step, min, max, format, label, compact }: StepperProps) {
  const set = (next: number) => onChange(Math.min(max, Math.max(min, Math.round(next * 100) / 100)))
  return (
    <View className="gap-2">
      {label && <Text variant="label">{label}</Text>}
      <View className="h-16 flex-row items-center rounded-2xl border border-border bg-card">
        <StepButton icon="minus" disabled={value <= min} onPress={() => set(value - step)} />
        <Text variant={compact ? 'label' : 'title'} className="min-w-0 flex-1 text-center" numberOfLines={1} accessibilityLiveRegion="polite">
          {format(value)}
        </Text>
        <StepButton icon="plus" disabled={value >= max} onPress={() => set(value + step)} />
      </View>
    </View>
  )
}

function StepButton({ icon, disabled, onPress }: { icon: 'minus' | 'plus'; disabled: boolean; onPress: () => void }) {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const Icon = icon === 'minus' ? Minus : Plus
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={t(icon === 'minus' ? 'common.decrease' : 'common.increase')}
      className="h-16 w-16 items-center justify-center"
      style={{ opacity: disabled ? 0.35 : 1 }}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-primary-tint">
        <Icon size={22} color={colors.primary} />
      </View>
    </Pressable>
  )
}
