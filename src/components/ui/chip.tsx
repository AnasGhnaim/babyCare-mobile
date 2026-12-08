import type { LucideIcon } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { cn } from '@/lib/cn'
import { useBrandColors } from '@/theme/brand'
import { Text } from './text'

interface ChipProps {
  label: string
  selected?: boolean
  onPress: () => void
  icon?: LucideIcon
  /** Big chips are the main input of the log forms (one-handed, no typing). */
  size?: 'md' | 'lg'
  className?: string
}

export function Chip({ label, selected, onPress, icon: Icon, size = 'md', className }: ChipProps) {
  const colors = useBrandColors()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      className={cn(
        'flex-row items-center justify-center gap-2 rounded-2xl border px-4',
        size === 'lg' ? 'min-h-14' : 'min-h-11',
        selected ? 'border-primary bg-primary' : 'border-border bg-card',
        className,
      )}
    >
      {Icon && <Icon size={18} color={selected ? colors.primaryForeground : colors.text} />}
      <Text variant="label" className={cn('text-center', selected ? 'text-primary-foreground' : 'text-text')}>
        {label}
      </Text>
    </Pressable>
  )
}

interface ChipGroupProps<T extends string | number> {
  options: readonly T[]
  label: (option: T) => string
  value: T | T[] | null | undefined
  onChange: (value: T) => void
  size?: 'md' | 'lg'
  /** Grid columns for big chips; wraps freely when omitted. */
  columns?: 2 | 3
}

/** Single or multiple choice: pass an array as `value` for multiple. */
export function ChipGroup<T extends string | number>({ options, label, value, onChange, size, columns }: ChipGroupProps<T>) {
  const isSelected = (o: T) => (Array.isArray(value) ? value.includes(o) : value === o)
  return (
    <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
      {options.map((option) => (
        <Chip
          key={String(option)}
          label={label(option)}
          selected={isSelected(option)}
          onPress={() => onChange(option)}
          size={size}
          className={columns === 2 ? 'basis-[48%] grow' : columns === 3 ? 'basis-[31%] grow' : undefined}
        />
      ))}
    </View>
  )
}
