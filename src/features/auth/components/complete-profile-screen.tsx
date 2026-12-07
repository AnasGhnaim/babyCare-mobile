import { zodResolver } from '@hookform/resolvers/zod'
import { UserRound } from 'lucide-react-native'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Screen } from '@/components/ui/screen'
import { errorCode } from '@/lib/api-error'
import { useUpdateProfile } from '../hooks'
import { profileSchema, type ProfileInput } from '../types'
import { AuthHeader } from './auth-header'
import { FormAlert } from './form-alert'

export function CompleteProfileScreen() {
  const { t } = useTranslation()
  const update = useUpdateProfile()
  const form = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name: '' } })
  const submit = () => void form.handleSubmit((values) => update.mutate(values))()

  return (
    <Screen footer={<Button label={t('common.continue')} onPress={submit} loading={update.isPending} fullWidth />}>
      <AuthHeader title={t('auth.profileTitle')} subtitle={t('auth.profileSubtitle')} icon={UserRound} />
      {update.error && <FormAlert message={t(`errors.${errorCode(update.error)}`)} />}
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label={t('auth.nameLabel')}
            placeholder={t('auth.namePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={submit}
            error={fieldState.error?.message}
            autoComplete="name"
            textContentType="name"
            returnKeyType="done"
            autoFocus
          />
        )}
      />
    </Screen>
  )
}
