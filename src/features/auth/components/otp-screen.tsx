import { useLocalSearchParams, useRouter } from 'expo-router'
import { MessageSquareText } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { LtrText, Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { formatPhone } from '@/lib/phone'
import { useRequestOtp, useVerifyOtp } from '../hooks'
import { otpCodeSchema } from '../types'
import { AuthHeader } from './auth-header'
import { FormAlert } from './form-alert'
import { OtpInput } from './otp-input'

const RESEND_AFTER = 30

export function OtpScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const { phone = '' } = useLocalSearchParams<{ phone: string }>()
  const [code, setCode] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [seconds, setSeconds] = useState(RESEND_AFTER)
  const verify = useVerifyOtp()
  const resend = useRequestOtp()

  useEffect(() => {
    if (seconds <= 0) return
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  const submit = (value = code) => {
    if (!otpCodeSchema.safeParse({ code: value }).success) return setInvalid(true)
    verify.mutate({ phone, code: value })
  }

  const onChange = (value: string) => {
    setCode(value)
    setInvalid(false)
    verify.reset()
    // Submit as soon as the sixth digit arrives (typed, pasted or autofilled).
    if (value.length === 6) submit(value)
  }

  const message = verify.error ? t(`errors.${errorCode(verify.error)}`) : invalid ? t('validation.otp') : null

  return (
    <Screen
      footer={
        <>
          <Button label={t('auth.verify')} onPress={() => submit()} loading={verify.isPending} fullWidth />
          <Button label={t('auth.changeNumber')} variant="ghost" onPress={() => router.back()} fullWidth />
        </>
      }
    >
      <AuthHeader title={t('auth.otpTitle')} icon={MessageSquareText} />
      <View className="-mt-4 gap-1">
        <Text tone="muted">{t('auth.otpSubtitle')}</Text>
        <LtrText variant="label">{formatPhone(phone)}</LtrText>
      </View>
      {message && <FormAlert message={message} />}
      <OtpInput value={code} onChange={onChange} error={!!message} label={t('auth.otpLabel')} />
      {__DEV__ && (
        <Text variant="caption" tone="muted">
          {t('auth.devHint')}
        </Text>
      )}
      <Button
        label={seconds > 0 ? t('auth.resendIn', { seconds }) : t('auth.resend')}
        variant="ghost"
        size="sm"
        disabled={seconds > 0}
        loading={resend.isPending}
        onPress={() => resend.mutate({ phone }, { onSuccess: () => setSeconds(RESEND_AFTER) })}
        className="self-start"
      />
    </Screen>
  )
}
