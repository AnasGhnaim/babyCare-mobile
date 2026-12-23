import { zodResolver } from '@hookform/resolvers/zod'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { LogIn, UserPlus } from 'lucide-react-native'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { useApiFieldErrors } from '../form-error'
import { useLogin, useSignOutReason } from '../hooks'
import { loginSchema, type LoginInput } from '../types'
import { AuthHeader } from './auth-header'
import { EmailField, PasswordField } from './fields'
import { FormAlert } from './form-alert'
import { LanguageSwitch } from './language-switch'
import { CornerShapes, OrDivider, SignInLogo } from './sign-in-decor'

const background = require('../../../../assets/images/auth-background.png')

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
    <Screen
      className="justify-center"
      background={<Image source={background} contentFit="cover" style={{ flex: 1 }} accessible={false} />}
    >
      <Card className="gap-4 overflow-hidden rounded-3xl border-white/60 bg-card/95 px-6 pb-8 pt-16 shadow-xl">
        <CornerShapes />
        <AuthHeader title={t('auth.welcome')} subtitle={t('auth.loginDescription')} logo={<SignInLogo />} centered />
        {apiError && <FormAlert message={t(`errors.${apiError}`)} />}
        <EmailField
          control={form.control}
          name="email"
          label={t('auth.email')}
          onEdit={clearError}
          autoFocus
          withIcon
        />
        <View className="gap-1">
          <PasswordField
            control={form.control}
            name="password"
            label={t('auth.password')}
            onSubmitEditing={submit}
            onEdit={clearError}
            withIcon
          />
          <Button
            label={t('auth.forgotPassword')}
            variant="ghost"
            size="sm"
            className="self-center"
            onPress={() => router.push('/forgot-password')}
          />
        </View>
        <Button label={t('auth.signIn')} icon={LogIn} flipIcon onPress={submit} loading={login.isPending} fullWidth />
        <OrDivider label={t('auth.or')} />
        <Button
          label={t('auth.createAccount')}
          icon={UserPlus}
          variant="secondary"
          size="md"
          className="self-center"
          onPress={() => router.push('/sign-up')}
        />
        {__DEV__ && (
          <Text variant="caption" tone="muted" className="text-center">
            {t('auth.devHint')}
          </Text>
        )}
        {/* Last child, so it draws and takes touches above the corner shapes. */}
        <View className="absolute start-3 top-3">
          <LanguageSwitch />
        </View>
      </Card>
    </Screen>
  )
}
