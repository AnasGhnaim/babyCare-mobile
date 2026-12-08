import { zodResolver } from '@hookform/resolvers/zod'
import { UserRoundPlus } from 'lucide-react-native'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Screen } from '@/components/ui/screen'
import { ScreenHeader } from '@/components/ui/screen-header'
import { errorCode } from '@/lib/api-error'
import { useSignUp } from '../hooks'
import { signUpSchema, type SignUpInput } from '../types'
import { AuthHeader } from './auth-header'
import { EmailField, PasswordField } from './fields'
import { FormAlert } from './form-alert'

/** Invited teachers and parents create their account; signing up accepts the invitation. */
export function SignUpScreen() {
  const { t } = useTranslation()
  const signUp = useSignUp()
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', name: '', password: '', confirmPassword: '' },
  })
  const submit = () => void form.handleSubmit((values) => signUp.mutate(values))()
  const clearError = () => signUp.error && signUp.reset()

  return (
    <Screen footer={<Button label={t('auth.createAccount')} onPress={submit} loading={signUp.isPending} fullWidth />}>
      <ScreenHeader title="" />
      <AuthHeader title={t('auth.signUpTitle')} subtitle={t('auth.signUpDescription')} icon={UserRoundPlus} compact />
      {signUp.error && <FormAlert message={t(`errors.${errorCode(signUp.error)}`)} />}
      <EmailField control={form.control} name="email" label={t('auth.email')} onEdit={clearError} autoFocus />
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label={t('auth.fullName')}
            placeholder={t('auth.namePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="name"
            textContentType="name"
          />
        )}
      />
      <PasswordField
        control={form.control}
        name="password"
        label={t('auth.password')}
        hint={t('auth.passwordHint')}
        isNew
      />
      <PasswordField
        control={form.control}
        name="confirmPassword"
        label={t('auth.confirmPassword')}
        onSubmitEditing={submit}
        isNew
      />
    </Screen>
  )
}
