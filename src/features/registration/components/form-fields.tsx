import { Check } from 'lucide-react-native'
import { Controller, useFormContext, type FieldPath } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Pressable, View, type KeyboardTypeOptions } from 'react-native'
import { ChipGroup } from '@/components/ui/chip'
import { DateInput } from '@/components/ui/date-input'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { toAsciiDigits } from '@/lib/phone'
import { useBrandColors } from '@/theme/brand'
import { MARITAL_STATUSES, type RegistrationForm } from '../types'
import type ar from '@/locales/ar.json'

export type Name = FieldPath<RegistrationForm>
export type FieldLabel = keyof (typeof ar)['registration']['fields']
type Placeholder = keyof (typeof ar)['registration']['placeholders']

/** "father.mobile" → "mobile": labels are shared by the child, father and mother sections. */
export const leafOf = (name: string) => name.split('.').pop() as FieldLabel

export function useLabel(name: Name, optional?: boolean) {
  const { t } = useTranslation()
  const label = t(`registration.fields.${leafOf(name)}`)
  return optional ? `${label} (${t('registration.optional')})` : label
}

interface TextFieldProps {
  name: Name
  optional?: boolean
  multiline?: boolean
  keyboardType?: KeyboardTypeOptions
  placeholder?: Placeholder
  autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters'
  maxLength?: number
  /** Drops what the field can't hold as it is typed (e.g. letters in a phone number). */
  sanitize?: (value: string) => string
  /** Help under the field when there is no error. */
  hint?: string
}

export function TextField({
  name,
  optional,
  multiline,
  keyboardType,
  placeholder,
  autoCapitalize,
  maxLength,
  sanitize,
  hint,
}: TextFieldProps) {
  const { t } = useTranslation()
  const { control } = useFormContext<RegistrationForm>()
  const label = useLabel(name, optional)
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          label={label}
          value={(field.value as string | undefined) ?? ''}
          onChangeText={(v) => field.onChange(sanitize ? sanitize(v) : v)}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          hint={hint}
          maxLength={maxLength}
          placeholder={placeholder ? t(`registration.placeholders.${placeholder}`) : undefined}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : undefined}
          className={multiline ? 'h-24 py-3' : undefined}
        />
      )}
    />
  )
}

/** Digits, + and spaces only (Arabic-Indic digits become ASCII). */
const phoneChars = (v: string) =>
  toAsciiDigits(v)
    .replace(/[^\d+ ]/g, '')
    .slice(0, 17)

/** Phones: 079…, +962 79… or 00962 79…; the schema checks Jordan's numbering, api.ts stores E.164. */
export function PhoneField({
  name,
  optional,
  placeholder = 'phone',
}: {
  name: Name
  optional?: boolean
  placeholder?: Placeholder
}) {
  return (
    <TextField
      name={name}
      optional={optional}
      keyboardType="phone-pad"
      placeholder={placeholder}
      autoCapitalize="none"
      sanitize={phoneChars}
    />
  )
}

export function DateField({ name }: { name: Name }) {
  const { control } = useFormContext<RegistrationForm>()
  const label = useLabel(name)
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <DateInput
          label={label}
          value={(field.value as string | undefined) ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          maximumDate={new Date()}
        />
      )}
    />
  )
}

export function ChoiceError({ message }: { message?: string }) {
  const { t } = useTranslation()
  if (!message) return null
  return (
    <Text variant="caption" tone="destructive" accessibilityLiveRegion="polite">
      {t(message as never, { defaultValue: message })}
    </Text>
  )
}

/** Yes / No as two big chips. Starts unanswered. */
export function YesNoField({ name }: { name: Name }) {
  const { t } = useTranslation()
  const { control } = useFormContext<RegistrationForm>()
  const label = useLabel(name)
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-2">
          <Text variant="label">{label}</Text>
          <ChipGroup
            options={['yes', 'no'] as const}
            value={field.value === true ? 'yes' : field.value === false ? 'no' : null}
            onChange={(v) => field.onChange(v === 'yes')}
            label={(v) => t(`registration.${v}`)}
            columns={2}
          />
          <ChoiceError message={fieldState.error?.message} />
        </View>
      )}
    />
  )
}

export function MaritalStatusField({ name }: { name: Name }) {
  const { t } = useTranslation()
  const { control } = useFormContext<RegistrationForm>()
  const label = useLabel(name)
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-2">
          <Text variant="label">{label}</Text>
          <ChipGroup
            options={MARITAL_STATUSES}
            value={field.value as (typeof MARITAL_STATUSES)[number] | null}
            onChange={field.onChange}
            label={(v) => t(`registration.marital.${v}`)}
            columns={2}
          />
          <ChoiceError message={fieldState.error?.message} />
        </View>
      )}
    />
  )
}

/** A declaration to tick: a large row with a check box, the whole row is the target. */
export function CheckField({ name, text }: { name: Name; text: string }) {
  const colors = useBrandColors()
  const { control } = useFormContext<RegistrationForm>()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const checked = field.value === true
        return (
          <View className="gap-1">
            <Pressable
              onPress={() => field.onChange(!checked)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              accessibilityLabel={text}
              className={cn(
                'min-h-14 flex-row items-start gap-3 rounded-2xl border bg-card p-4',
                fieldState.error ? 'border-destructive' : checked ? 'border-primary' : 'border-border',
              )}
            >
              <View
                className={cn(
                  'mt-0.5 h-6 w-6 items-center justify-center rounded-md border-2',
                  checked ? 'border-primary bg-primary' : 'border-border bg-card',
                )}
              >
                {checked && <Check size={16} color={colors.primaryForeground} strokeWidth={3} />}
              </View>
              <Text className="flex-1">{text}</Text>
            </Pressable>
            <ChoiceError message={fieldState.error?.message} />
          </View>
        )
      }}
    />
  )
}
