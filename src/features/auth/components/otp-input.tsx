import { useRef, type ComponentRef } from 'react'
import { Pressable, TextInput, View } from 'react-native'
import { cn } from '@/lib/cn'
import { LtrText } from '@/components/ui/text'

const LENGTH = 6

/** Six boxes over one hidden input, so SMS autofill and paste work. Always LTR. */
export function OtpInput({
  value,
  onChange,
  error,
  label,
}: {
  value: string
  onChange: (value: string) => void
  error?: boolean
  label: string
}) {
  const input = useRef<ComponentRef<typeof TextInput>>(null)
  return (
    <Pressable onPress={() => input.current?.focus()} accessibilityLabel={label}>
      <View style={{ direction: 'ltr' }} className="flex-row justify-between gap-2">
        {Array.from({ length: LENGTH }, (_, i) => {
          const active = i === Math.min(value.length, LENGTH - 1)
          return (
            <View
              key={i}
              className={cn(
                'h-14 flex-1 items-center justify-center rounded-2xl border bg-card',
                error ? 'border-destructive' : active ? 'border-primary' : 'border-border',
              )}
            >
              <LtrText variant="title">{value[i] ?? ''}</LtrText>
            </View>
          )
        })}
      </View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={(text) => onChange(text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\D/g, '').slice(0, LENGTH))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        maxLength={LENGTH}
        caretHidden
        className="absolute h-full w-full opacity-0"
      />
    </Pressable>
  )
}
