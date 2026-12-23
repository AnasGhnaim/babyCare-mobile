import { Lock, Mail } from 'lucide-react-native'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { colors } from '@/theme/tokens'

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
  /** Mail / lock icon inside the field and a soft fill (sign in). */
  withIcon?: boolean
}

const filled = 'bg-background'

/** Sign-in email: no auto-capitalization, left-to-right. */
export function EmailField<T extends FieldValues>({
  control,
  name,
  label,
  onSubmitEditing,
  autoFocus,
  onEdit,
  withIcon,
}: FieldProps<T>) {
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
          leading={withIcon ? <Mail size={20} color={colors.muted} /> : undefined}
          className={withIcon ? filled : undefined}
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
  withIcon,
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
          leading={withIcon ? <Lock size={20} color={colors.muted} /> : undefined}
          className={withIcon ? filled : undefined}
        />
      )}
    />
  )
}
