import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { SkeletonList } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { LtrText, Text } from '@/components/ui/text'
import { formatAge, formatDay } from '@/lib/format'
import { formatPhone } from '@/lib/phone'
import { useLocale } from '@/lib/use-locale'
import { useChildProfile, useSelectedChild } from '../parent-hooks'
import { ChildAlerts } from './child-alerts'

/** Read-only: changes are made by the nursery on the web dashboard. */
export function ChildProfileScreen() {
  const { t } = useTranslation()
  const locale = useLocale()
  const { child } = useSelectedChild()
  const query = useChildProfile(child?.id)
  const p = query.data

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ScreenHeader title={t('more.profile')} />
      {query.isPending ? (
        <SkeletonList count={3} />
      ) : query.error || !p ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <View className="items-center gap-2 py-2">
            <Avatar name={p.child.name} uri={p.child.photoUrl} size="xl" />
            <Text variant="title" className="text-center">
              {p.child.name}
            </Text>
            <Text tone="muted" className="text-center">
              {formatAge(p.child.birthDate, t)} · {formatDay(p.child.birthDate, locale)}
            </Text>
          </View>
          <Section title={t('profile.nursery')}>
            <Line label={p.nurseryName} value={p.roomName} />
          </Section>
          <ChildAlerts child={p.child} />
          <Section title={t('profile.teachers')}>
            {p.teachers.length ? (
              p.teachers.map((teacher) => (
                <View key={teacher.name} className="flex-row items-center justify-between gap-2">
                  <Text>{teacher.name}</Text>
                  <Badge label={t(`profile.assignment.${teacher.kind}`)} tone={teacher.kind === 'PRIMARY' ? 'primary' : 'neutral'} />
                </View>
              ))
            ) : (
              <Text tone="muted">{t('profile.noTeachers')}</Text>
            )}
          </Section>
          <Section title={t('profile.guardians')}>
            {p.guardians.map((g) => (
              <Line key={g.userId} label={g.name} value={g.relation || t('roles.PARENT')} />
            ))}
          </Section>
          <Section title={t('profile.pickups')}>
            {p.pickups.length ? (
              p.pickups.map((pk) => (
                <View key={pk.id} className="gap-0.5">
                  <Line label={pk.name} value={pk.relation} />
                  <LtrText variant="caption" tone="muted">
                    {formatPhone(pk.phone)}
                  </LtrText>
                </View>
              ))
            ) : (
              <Text tone="muted">{t('profile.noPickups')}</Text>
            )}
          </Section>
          <Text variant="caption" tone="muted" className="text-center">
            {t('profile.readOnly')}
          </Text>
        </>
      )}
    </Screen>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="gap-3">
      <Text variant="heading">{title}</Text>
      {children}
    </Card>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="flex-1">{label}</Text>
      <Text tone="muted">{value}</Text>
    </View>
  )
}
