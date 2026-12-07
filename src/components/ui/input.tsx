import { useState, type ComponentRef, type Ref } from 'react'
import { TextInput, View, type TextInputProps } from 'react-native'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { colors } from '@/theme/tokens'
import { Text } from './text'

export interface InputProps extends TextInputProps {
  label?: string
  /** i18n key (zod messages are keys) or already-translated text. */
  error?: string
  hint?: string
  className?: string
  ref?: Ref<ComponentRef<typeof TextInput>>
}

export function Input({ label, error, hint, className, onFocus, onBlur, ...props }: InputProps) {
  const { t } = useTranslation()
  const [focused, setFocused] = useState(false)
  return (
    <View className="gap-2">
      {label && <Text variant="label">{label}</Text>}
      <TextInput
        placeholderTextColor={colors.muted}
        className={cn(
          'h-14 rounded-2xl border bg-card px-4 text-start font-plex text-[16px] text-text outline-none',
          error ? 'border-destructive' : focused ? 'border-primary' : 'border-border',
          className,
        )}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        accessibilityLabel={label}
        {...props}
      />
      {error ? (
        <Text variant="caption" tone="destructive" accessibilityLiveRegion="polite">
          {t(error as never, { defaultValue: error })}
        </Text>
      ) : hint ? (
        <Text variant="caption" tone="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  )
}
