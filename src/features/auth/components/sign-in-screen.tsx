import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { useApiFieldErrors } from '../form-error'
import { useLogin, useSignOutReason } from '../hooks'
import { loginSchema, type LoginInput } from '../types'
import { AuthHeader } from './auth-header'
import { EmailField, PasswordField } from './fields'
import { FormAlert } from './form-alert'

export function SignInScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const login = useLogin()
  const reason = useSignOutReason((s) => s.code)
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  useApiFieldErrors(form, login.error)

  const submit = () =>
    void form.handleSubmit((values) => {
      useSignOutReason.getState().set(null)
      login.mutate(values)
    })()
  const clearError = () => {
    if (login.error) login.reset()
    form.clearErrors()
  }
  const apiError = login.error ? errorCode(login.error) : reason

  return (
    <Screen footer={<Button label={t('auth.signIn')} onPress={submit} loading={login.isPending} fullWidth />}>
      <AuthHeader title={t('auth.welcome')} subtitle={t('auth.loginDescription')} />
      {apiError && <FormAlert message={t(`errors.${apiError}`)} />}
      <EmailField control={form.control} name="email" label={t('auth.email')} onEdit={clearError} autoFocus />
      <View className="gap-1">
        <PasswordField
          control={form.control}
          name="password"
          label={t('auth.password')}
          onSubmitEditing={submit}
          onEdit={clearError}
        />
        <Button
          label={t('auth.forgotPassword')}
          variant="ghost"
          size="sm"
          className="self-start"
          onPress={() => router.push('/forgot-password')}
        />
      </View>
      <View className="mt-auto items-center gap-1 pt-6">
        <Text tone="muted">{t('auth.invited')}</Text>
        <Button label={t('auth.createAccount')} variant="secondary" size="md" onPress={() => router.push('/sign-up')} />
      </View>
      {__DEV__ && (
        <Text variant="caption" tone="muted" className="text-center">
          {t('auth.devHint')}
        </Text>
      )}
    </Screen>
  )
}
