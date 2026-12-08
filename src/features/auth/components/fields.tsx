import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'

interface FieldProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  onSubmitEditing?: () => void
  autoFocus?: boolean
  /** Hint under the field (only when there's no error). */
  hint?: string
  /** Clear an API error once the user edits. */
  onEdit?: () => void
}

/** Sign-in email: no auto-capitalization, left-to-right. */
export function EmailField<T extends FieldValues>({ control, name, label, onSubmitEditing, autoFocus, onEdit }: FieldProps<T>) {
  const { t } = useTranslation()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          label={label}
          placeholder={t('auth.emailPlaceholder')}
          value={field.value as string}
          onChangeText={(value) => {
            field.onChange(value)
            onEdit?.()
          }}
          onBlur={field.onBlur}
          onSubmitEditing={onSubmitEditing}
          error={fieldState.error?.message}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          autoFocus={autoFocus}
        />
      )}
    />
  )
}

export function PasswordField<T extends FieldValues>({
  control,
  name,
  label,
  onSubmitEditing,
  hint,
  onEdit,
  isNew,
}: FieldProps<T> & { isNew?: boolean }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <PasswordInput
          label={label}
          value={field.value as string}
          onChangeText={(value) => {
            field.onChange(value)
            onEdit?.()
          }}
          onBlur={field.onBlur}
          onSubmitEditing={onSubmitEditing}
          error={fieldState.error?.message}
          hint={hint}
          isNew={isNew}
        />
      )}
    />
  )
}
