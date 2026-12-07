import { useState } from 'react'
import { TextInput, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { groupNational, nationalDigits } from '@/lib/phone'
import { colors } from '@/theme/tokens'
import { LtrText, Text } from './text'

interface PhoneInputProps {
  label: string
  value: string
  onChangeText: (value: string) => void
  onSubmitEditing?: () => void
  error?: string
  autoFocus?: boolean
}

/**
 * Jordanian mobile number. The row is always LTR (+962 first), even in Arabic.
 * Accepts pasted 079…, 00962…, +962… and Arabic-Indic digits; the value is the grouped national number.
 */
export function PhoneInput({ label, value, onChangeText, error, ...props }: PhoneInputProps) {
  const { t } = useTranslation()
  const [focused, setFocused] = useState(false)
  return (
    <View className="gap-2">
      <Text variant="label">{label}</Text>
      <View
        style={{ direction: 'ltr' }}
        className={cn(
          'h-14 flex-row items-center rounded-2xl border bg-card',
          error ? 'border-destructive' : focused ? 'border-primary' : 'border-border',
        )}
      >
        <View className="h-full justify-center border-e border-border px-4">
          <LtrText variant="label" tone="muted">
            +962
          </LtrText>
        </View>
        <TextInput
          value={value}
          onChangeText={(text) => onChangeText(groupNational(nationalDigits(text)))}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          maxLength={14}
          placeholder={t('auth.phonePlaceholder')}
          placeholderTextColor={colors.muted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          returnKeyType="done"
          accessibilityLabel={label}
          style={{ writingDirection: 'ltr', textAlign: 'left' }}
          className="h-full min-w-0 flex-1 px-4 font-plex-medium outline-none text-[17px] tracking-wide text-text"
          {...props}
        />
      </View>
      {error && (
        <Text variant="caption" tone="destructive" accessibilityLiveRegion="polite">
          {t(error as never, { defaultValue: error })}
        </Text>
      )}
    </View>
  )
}
