import { useState, type ComponentRef, type ReactNode, type Ref } from 'react'
import { TextInput, View, type TextInputProps } from 'react-native'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { isRTL } from '@/lib/rtl'
import { colors } from '@/theme/tokens'
import { Text } from './text'

export interface InputProps extends TextInputProps {
  label?: string
  /** i18n key (zod messages are keys) or already-translated text. */
  error?: string
  hint?: string
  className?: string
  /** Shown inside the field at the end, e.g. a show-password button (at most 44pt wide). */
  trailing?: ReactNode
  /** Decorative icon inside the field at the start (20pt). */
  leading?: ReactNode
  ref?: Ref<ComponentRef<typeof TextInput>>
}

export function Input({ label, error, hint, className, trailing, leading, onFocus, onBlur, ...props }: InputProps) {
  const { t } = useTranslation()
  const [focused, setFocused] = useState(false)
  return (
    <View className="gap-2">
      {label && <Text variant="label">{label}</Text>}
      <View className="justify-center">
        <TextInput
          placeholderTextColor={colors.muted}
          className={cn(
            'h-14 rounded-2xl border bg-card px-4 text-start font-plex text-[16px] text-text outline-none',
            trailing && 'pe-14',
            leading && 'ps-12',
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
          // The field follows the app direction, not its content (web guesses it from the text),
          // so start/end padding and the trailing button stay on the same side.
          style={[{ writingDirection: isRTL() ? 'rtl' : 'ltr' }, props.style]}
        />
        {leading && (
          <View className="absolute start-4" pointerEvents="none">
            {leading}
          </View>
        )}
        {trailing && <View className="absolute end-1">{trailing}</View>}
      </View>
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
