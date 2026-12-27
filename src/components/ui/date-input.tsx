import { useRef, useState, type ComponentRef } from 'react'
import { useTranslation } from 'react-i18next'
import { TextInput, View } from 'react-native'
import { cn } from '@/lib/cn'
import { toAsciiDigits } from '@/lib/phone'
import { Input } from './input'
import { Text } from './text'

interface DateInputProps {
  label: string
  /** yyyy-MM-dd when complete; a partial "y-m-d" while typing; '' when empty. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  /** i18n key or text. */
  error?: string
}

const split = (value: string) => {
  const [year = '', month = '', day = ''] = value.split('-')
  return { day, month, year }
}

/**
 * Day / month / year boxes with a number pad (birth dates go back decades: a calendar is
 * slow there). Moves to the next box when one is full. Day comes first, as on Jordanian
 * forms; the row follows the app direction.
 */
export function DateInput({ label, value, onChange, onBlur, error }: DateInputProps) {
  const { t } = useTranslation()
  const [parts, setParts] = useState(() => split(value))
  const monthRef = useRef<ComponentRef<typeof TextInput>>(null)
  const yearRef = useRef<ComponentRef<typeof TextInput>>(null)

  const update = (part: keyof typeof parts, raw: string, max: number) => {
    const next = { ...parts, [part]: toAsciiDigits(raw).replace(/\D/g, '').slice(0, max) }
    setParts(next)
    const { day, month, year } = next
    if (day && month && year.length === 4) onChange(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`)
    else onChange(day || month || year ? `${year}-${month}-${day}` : '')
    if (next[part].length === max) (part === 'day' ? monthRef : part === 'month' ? yearRef : null)?.current?.focus()
  }

  const box = 'text-center px-2'
  return (
    <View className="gap-2" accessibilityLabel={label}>
      <Text variant="label">{label}</Text>
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Input
            value={parts.day}
            onChangeText={(v) => update('day', v, 2)}
            onBlur={onBlur}
            placeholder={t('dateInput.day')}
            accessibilityLabel={`${label}, ${t('dateInput.day')}`}
            keyboardType="number-pad"
            maxLength={2}
            className={cn(box, error && 'border-destructive')}
          />
        </View>
        <View className="flex-1">
          <Input
            ref={monthRef}
            value={parts.month}
            onChangeText={(v) => update('month', v, 2)}
            onBlur={onBlur}
            placeholder={t('dateInput.month')}
            accessibilityLabel={`${label}, ${t('dateInput.month')}`}
            keyboardType="number-pad"
            maxLength={2}
            className={cn(box, error && 'border-destructive')}
          />
        </View>
        <View className="flex-[1.5]">
          <Input
            ref={yearRef}
            value={parts.year}
            onChangeText={(v) => update('year', v, 4)}
            onBlur={onBlur}
            placeholder={t('dateInput.year')}
            accessibilityLabel={`${label}, ${t('dateInput.year')}`}
            keyboardType="number-pad"
            maxLength={4}
            className={cn(box, error && 'border-destructive')}
          />
        </View>
      </View>
      {error && (
        <Text variant="caption" tone="destructive" accessibilityLiveRegion="polite">
          {t(error as never, { defaultValue: error })}
        </Text>
      )}
    </View>
  )
}
