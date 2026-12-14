import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { notifySuccess } from '@/lib/feedback'
import { useApiFieldErrors } from '../form-error'
import { useChangePassword } from '../hooks'
import { changePasswordSchema, type ChangePasswordInput } from '../types'
import { PasswordField } from './fields'
import { FormAlert } from './form-alert'

/** Teachers and parents: current password, then the new one twice. */
export function ChangePasswordScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const change = useChangePassword()
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  })
  useApiFieldErrors(form, change.error)
  const submit = () =>
    void form.handleSubmit((values) =>
      change.mutate(values, {
        onSuccess: () => {
          notifySuccess(t('auth.passwordChanged'))
          router.back()
        },
      }),
    )()
  const clearError = () => {
    if (change.error) change.reset()
    form.clearErrors()
  }

  return (
    <Screen footer={<Button label={t('auth.changePassword')} onPress={submit} loading={change.isPending} fullWidth />}>
      <ScreenHeader title={t('auth.changePassword')} />
      <Text tone="muted">{t('auth.changePasswordDescription')}</Text>
      {change.error && <FormAlert message={t(`errors.${errorCode(change.error)}`)} />}
      <PasswordField control={form.control} name="currentPassword" label={t('auth.currentPassword')} onEdit={clearError} />
      <PasswordField
        control={form.control}
        name="password"
        label={t('auth.newPassword')}
        hint={t('auth.passwordHint')}
        onEdit={clearError}
        isNew
      />
      <PasswordField
        control={form.control}
        name="confirmPassword"
        label={t('auth.confirmPassword')}
        onSubmitEditing={submit}
        onEdit={clearError}
        isNew
      />
    </Screen>
  )
}
