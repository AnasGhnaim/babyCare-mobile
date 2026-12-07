import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { PhoneInput } from '@/components/ui/phone-input'
import { Screen } from '@/components/ui/screen'
import { errorCode } from '@/lib/api-error'
import { useRequestOtp, useSignOutReason } from '../hooks'
import { requestOtpSchema, type RequestOtpInput } from '../types'
import { AuthHeader } from './auth-header'
import { FormAlert } from './form-alert'

export function PhoneScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const requestOtp = useRequestOtp()
  const reason = useSignOutReason((s) => s.code)
  const form = useForm<RequestOtpInput, unknown, { phone: string }>({
    resolver: zodResolver(requestOtpSchema),
    defaultValues: { phone: '' },
  })

  const submit = () =>
    void form.handleSubmit(({ phone }) => {
      useSignOutReason.getState().set(null)
      requestOtp.mutate({ phone }, { onSuccess: () => router.push({ pathname: '/otp', params: { phone } }) })
    })()

  const apiError = requestOtp.error ? errorCode(requestOtp.error) : reason

  return (
    <Screen
      footer={<Button label={t('auth.sendCode')} onPress={submit} loading={requestOtp.isPending} fullWidth />}
    >
      <AuthHeader title={t('auth.phoneTitle')} subtitle={t('auth.phoneSubtitle')} />
      {apiError && <FormAlert message={t(`errors.${apiError}`)} />}
      <Controller
        control={form.control}
        name="phone"
        render={({ field, fieldState }) => (
          <PhoneInput
            label={t('auth.phoneLabel')}
            value={field.value}
            onChangeText={(value) => {
              field.onChange(value)
              if (requestOtp.error) requestOtp.reset()
            }}
            onSubmitEditing={submit}
            error={fieldState.error?.message}
            autoFocus
          />
        )}
      />
    </Screen>
  )
}
