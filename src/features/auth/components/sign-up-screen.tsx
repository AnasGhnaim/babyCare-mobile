import { zodResolver } from '@hookform/resolvers/zod'
import { UserRoundPlus } from 'lucide-react-native'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Screen } from '@/components/ui/screen'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Skeleton } from '@/components/ui/skeleton'
import { LtrText, Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { useApiFieldErrors } from '../form-error'
import { useInvitation, useSignUp } from '../hooks'
import { signUpSchema, type SignUpInput } from '../types'
import { AuthHeader } from './auth-header'
import { PasswordField } from './fields'
import { FormAlert } from './form-alert'

/** Invited teachers and parents create their account from the link in the invitation. */
export function SignUpScreen({ invitationToken }: { invitationToken?: string }) {
  const { t } = useTranslation()
  const invitation = useInvitation(invitationToken)

  if (!invitationToken) {
    return (
      <Screen>
        <ScreenHeader title="" />
        <AuthHeader title={t('auth.signUpTitle')} subtitle={t('auth.signUpLink')} icon={UserRoundPlus} compact />
        <FormAlert message={t('errors.invitationInvalid')} />
      </Screen>
    )
  }

  if (invitation.isPending) {
    return (
      <Screen>
        <ScreenHeader title="" />
        <View className="gap-4 pt-2">
          <Skeleton className="h-14 w-14 rounded-2xl" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
        </View>
      </Screen>
    )
  }

  if (invitation.isError || !invitation.data) {
    return (
      <Screen>
        <ScreenHeader title="" />
        <AuthHeader title={t('auth.signUpTitle')} subtitle={t('auth.signUpLink')} icon={UserRoundPlus} compact />
        <FormAlert message={t(`errors.${errorCode(invitation.error)}`)} />
      </Screen>
    )
  }

  if (invitation.data.role === 'ADMIN') {
    return (
      <Screen>
        <ScreenHeader title="" />
        <AuthHeader
          title={t('auth.signUpTitle')}
          subtitle={t('auth.signUpDescription', { nursery: invitation.data.nurseryName })}
          icon={UserRoundPlus}
          compact
        />
        <FormAlert message={t('errors.webOnly')} />
      </Screen>
    )
  }

  return <SignUpForm invitationToken={invitationToken} email={invitation.data.email} nurseryName={invitation.data.nurseryName} />
}

function SignUpForm({ invitationToken, email, nurseryName }: { invitationToken: string; email: string; nurseryName: string }) {
  const { t } = useTranslation()
  const signUp = useSignUp()
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { invitationToken, name: '', password: '', confirmPassword: '' },
  })
  useApiFieldErrors(form, signUp.error)
  const submit = () => void form.handleSubmit((values) => signUp.mutate(values))()
  const clearError = () => {
    if (signUp.error) signUp.reset()
    form.clearErrors()
  }

  return (
    <Screen footer={<Button label={t('auth.createAccount')} onPress={submit} loading={signUp.isPending} fullWidth />}>
      <ScreenHeader title="" />
      <AuthHeader
        title={t('auth.signUpTitle')}
        subtitle={t('auth.signUpDescription', { nursery: nurseryName })}
        icon={UserRoundPlus}
        compact
      />
      {signUp.error && <FormAlert message={t(`errors.${errorCode(signUp.error)}`)} />}
      <View className="gap-2">
        <Text variant="label">{t('auth.email')}</Text>
        <View className="h-14 justify-center rounded-2xl border border-border bg-card px-4">
          <LtrText numberOfLines={1}>{email}</LtrText>
        </View>
        <Text variant="caption" tone="muted">
          {t('auth.emailLocked')}
        </Text>
      </View>
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label={t('auth.fullName')}
            placeholder={t('auth.namePlaceholder')}
            value={field.value}
            onChangeText={(value) => {
              field.onChange(value)
              clearError()
            }}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="name"
            textContentType="name"
          />
        )}
      />
      <PasswordField control={form.control} name="password" label={t('auth.password')} hint={t('auth.passwordHint')} onEdit={clearError} isNew />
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
