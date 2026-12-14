import { zodResolver } from '@hookform/resolvers/zod'
import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import { Check, KeyRound, Languages, LogOut, Repeat, UserRound } from 'lucide-react-native'
import { useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Input } from '@/components/ui/input'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { LtrText, Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import type { Locale } from '@/lib/locale'
import { formatPhone } from '@/lib/phone'
import { changeLocale } from '@/lib/rtl'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { useApiFieldErrors } from '../form-error'
import { useAuthGate, useSignOut, useUpdateLocale, useUpdateProfile } from '../hooks'
import { useSessionStore } from '../store'
import { profileSchema, type ProfileInput } from '../types'
import { FormAlert } from './form-alert'

/** Profile, language, role switch and sign-out. Shared by the teacher and parent apps. */
export function SettingsScreen({ children, back }: { children?: ReactNode; back?: boolean }) {
  const { t } = useTranslation()
  const router = useRouter()
  const { me, role } = useAuthGate()
  const signOut = useSignOut()
  const setActiveRole = useSessionStore((s) => s.setActiveRole)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const otherRole = me?.roles.find((r) => r !== role)

  return (
    <Screen>
      {back ? <ScreenHeader title={t('settings.title')} /> : <Text variant="title">{t('settings.title')}</Text>}
      {children}
      <Section icon={UserRound} title={t('settings.profile')}>
        {me && (
          <>
            <ProfileForm name={me.user.name} />
            <View className="gap-1">
              <LtrText variant="caption" tone="muted">
                {me.user.email}
              </LtrText>
              <LtrText variant="caption" tone="muted">
                {formatPhone(me.user.phone)}
              </LtrText>
            </View>
          </>
        )}
        <Button
          label={t('auth.changePassword')}
          icon={KeyRound}
          variant="outline"
          size="md"
          onPress={() => router.push('/change-password')}
        />
      </Section>
      <Section icon={Languages} title={t('settings.language')}>
        <LanguagePicker />
      </Section>
      {otherRole && (
        <Button
          label={t('settings.switchRole', { role: t(`roles.${otherRole}`) })}
          icon={Repeat}
          variant="secondary"
          onPress={() => setActiveRole(otherRole)}
          fullWidth
        />
      )}
      <Button
        label={t('settings.signOut')}
        icon={LogOut}
        variant="outline"
        onPress={() => setConfirmSignOut(true)}
        fullWidth
      />
      <Text variant="caption" tone="muted" className="text-center">
        {t('settings.version', { version: Constants.expoConfig?.version ?? '' })}
      </Text>
      <ConfirmDialog
        open={confirmSignOut}
        title={t('settings.signOut')}
        body={t('settings.signOutConfirm')}
        confirmLabel={t('settings.signOut')}
        destructive
        onConfirm={signOut}
        onCancel={() => setConfirmSignOut(false)}
      />
    </Screen>
  )
}

function Section({ icon: Icon, title, children }: { icon: typeof UserRound; title: string; children: ReactNode }) {
  const colors = useBrandColors()
  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-2">
        <Icon size={18} color={colors.primary} />
        <Text variant="heading">{title}</Text>
      </View>
      {children}
    </Card>
  )
}

function ProfileForm({ name }: { name: string }) {
  const { t } = useTranslation()
  const update = useUpdateProfile()
  const form = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), values: { name } })
  useApiFieldErrors(form, update.error)
  const submit = () =>
    void form.handleSubmit((values) => update.mutate(values, { onSuccess: () => form.reset(values) }))()

  return (
    <View className="gap-3">
      {update.error && <FormAlert message={t(`errors.${errorCode(update.error)}`)} />}
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label={t('auth.nameLabel')}
            value={field.value}
            onChangeText={(value) => {
              field.onChange(value)
              if (update.error) update.reset()
              form.clearErrors('name')
            }}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            hint={update.isSuccess && !form.formState.isDirty ? t('settings.saved') : undefined}
          />
        )}
      />
      {form.formState.isDirty && (
        <Button label={t('common.save')} size="md" onPress={submit} loading={update.isPending} />
      )}
    </View>
  )
}

function LanguagePicker() {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const current = useLocale()
  const updateLocale = useUpdateLocale()
  const [pending, setPending] = useState<Locale | null>(null)

  const choose = (locale: Locale) => {
    if (locale === current) return
    setPending(locale)
    // Saved to User.locale too; the restart happens either way.
    updateLocale.mutate(locale, { onSettled: () => void changeLocale(locale) })
  }

  return (
    <View className="gap-2">
      {(['ar', 'en'] as const).map((locale) => {
        const selected = locale === current
        return (
          <Pressable
            key={locale}
            onPress={() => choose(locale)}
            disabled={!!pending}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            className={cn(
              'h-14 flex-row items-center justify-between rounded-2xl border px-4',
              selected ? 'border-primary bg-primary-tint' : 'border-border bg-card',
            )}
          >
            <Text variant="label">{t(locale === 'ar' ? 'settings.languageAr' : 'settings.languageEn')}</Text>
            {selected && <Check size={20} color={colors.primary} />}
          </Pressable>
        )
      })}
      <Text variant="caption" tone="muted">
        {t('settings.languageRestart')}
      </Text>
    </View>
  )
}
