import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { KeyRound, MailCheck } from 'lucide-react-native'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { ScreenHeader } from '@/components/ui/screen-header'
import { errorCode } from '@/lib/api-error'
import { useApiFieldErrors } from '../form-error'
import { useRequestPasswordReset } from '../hooks'
import { forgotPasswordSchema, type ForgotPasswordInput } from '../types'
import { AuthHeader } from './auth-header'
import { EmailField } from './fields'
import { FormAlert } from './form-alert'

/** Always reports success, so it doesn't reveal who has an account. The API emails a reset link. */
export function ForgotPasswordScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const reset = useRequestPasswordReset()
  const form = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } })
  useApiFieldErrors(form, reset.error)
  const submit = () => void form.handleSubmit((values) => reset.mutate(values))()
  const clearError = () => {
    if (reset.error) reset.reset()
    form.clearErrors()
  }

  if (reset.isSuccess) {
    return (
      <Screen footer={<Button label={t('auth.backToLogin')} onPress={() => router.back()} fullWidth />}>
        <AuthHeader
          title={t('auth.resetSentTitle')}
          subtitle={t('auth.resetSentDescription', { email: reset.variables.email })}
          icon={MailCheck}
        />
      </Screen>
    )
  }

  return (
    <Screen footer={<Button label={t('auth.sendLink')} onPress={submit} loading={reset.isPending} fullWidth />}>
      <ScreenHeader title="" />
      <AuthHeader title={t('auth.forgotTitle')} subtitle={t('auth.forgotDescription')} icon={KeyRound} compact />
      {reset.error && <FormAlert message={t(`errors.${errorCode(reset.error)}`)} />}
      <EmailField control={form.control} name="email" label={t('auth.email')} onSubmitEditing={submit} onEdit={clearError} autoFocus />
    </Screen>
  )
}
