import { Building2, MailOpen } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { errorCode } from '@/lib/api-error'
import { formatDate } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { colors } from '@/theme/tokens'
import { useAcceptInvitation, useAuthGate, useSkipInvitations } from '../hooks'
import type { InvitationItem } from '../types'
import { AuthHeader } from './auth-header'
import { FormAlert } from './form-alert'

export function InvitationsScreen() {
  const { t } = useTranslation()
  const { me } = useAuthGate()
  const accept = useAcceptInvitation()
  const skip = useSkipInvitations()
  const [acceptingId, setAcceptingId] = useState<string | null>(null)
  const canSkip = !!me?.roles.length

  return (
    <Screen footer={canSkip ? <Button label={t('common.later')} variant="ghost" onPress={skip} fullWidth /> : undefined}>
      <AuthHeader title={t('auth.invitationsTitle')} subtitle={t('auth.invitationsSubtitle')} icon={MailOpen} />
      {accept.error && <FormAlert message={t(`errors.${errorCode(accept.error)}`)} />}
      {me?.invitations.map((invitation) => (
        <InvitationCard
          key={invitation.id}
          invitation={invitation}
          loading={accept.isPending && acceptingId === invitation.id}
          disabled={accept.isPending}
          onAccept={() => {
            setAcceptingId(invitation.id)
            accept.mutate(invitation.id)
          }}
        />
      ))}
    </Screen>
  )
}

function InvitationCard({
  invitation,
  loading,
  disabled,
  onAccept,
}: {
  invitation: InvitationItem
  loading: boolean
  disabled: boolean
  onAccept: () => void
}) {
  const { t } = useTranslation()
  const locale = useLocale()
  const isTeacher = invitation.role === 'TEACHER'
  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary-tint">
          <Building2 size={22} color={colors.primary} />
        </View>
        <View className="flex-1 gap-1">
          <Text variant="heading">{invitation.nurseryName}</Text>
          <Badge label={t(`roles.${isTeacher ? 'TEACHER' : 'PARENT'}`)} tone={isTeacher ? 'info' : 'primary'} />
        </View>
      </View>
      <Text>
        {isTeacher
          ? t('auth.invitationRoleTeacher')
          : t('auth.invitationRoleParent', { child: invitation.childName ?? '' })}
      </Text>
      <Text variant="caption" tone="muted">
        {t('auth.invitationExpires', { date: formatDate(invitation.expiresAt, locale) })}
      </Text>
      <Button label={t('auth.accept')} onPress={onAccept} loading={loading} disabled={disabled} fullWidth />
    </Card>
  )
}
