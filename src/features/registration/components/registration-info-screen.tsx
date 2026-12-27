import { CircleCheck, ClipboardList } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Card } from '@/components/ui/card'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { Skeleton, SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { ChildSwitcher } from '@/features/children/components/child-switcher'
import { useSelectedChild } from '@/features/children/parent-hooks'
import { formatDate } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { useRegistration } from '../hooks'
import { RegistrationSummary } from './registration-summary'

const DECLARATIONS = ['medicalResponsibility', 'pickupPolicy', 'accurate'] as const

/** Settings → "Child registration information": the submitted form, read-only. */
export function RegistrationInfoScreen() {
  const { t } = useTranslation()
  const locale = useLocale()
  const colors = useBrandColors()
  const { list, child, select } = useSelectedChild()
  const query = useRegistration(child?.id)
  const data = query.data

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ScreenHeader title={t('registration.info.title')} />
      <ChildSwitcher list={list} selectedId={child?.id} onSelect={select} />
      {query.isPending ? (
        <View className="gap-3">
          <Skeleton className="h-6 w-1/2" />
          <SkeletonList count={3} />
        </View>
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !data ? (
        <EmptyState icon={ClipboardList} title={t('registration.info.empty')} />
      ) : (
        <>
          <Text tone="muted">
            {t('registration.info.submittedOn', { date: formatDate(data.submittedAt, locale, child?.timezone) })}
          </Text>
          <RegistrationSummary data={data} />
          <Card className="gap-3">
            <Text variant="heading">{t('registration.declarationsTitle')}</Text>
            {DECLARATIONS.map((key) => (
              <View key={key} className="flex-row items-start gap-3">
                <CircleCheck size={20} color={colors.primary} />
                <Text className="flex-1">{t(`registration.declarations.${key}`)}</Text>
              </View>
            ))}
            <View className="gap-0.5 border-t-hairline border-border pt-2">
              <Text variant="caption" tone="muted">
                {t('registration.fields.signatureName')}
              </Text>
              <Text>{data.declarations.signatureName}</Text>
            </View>
          </Card>
        </>
      )}
    </Screen>
  )
}
