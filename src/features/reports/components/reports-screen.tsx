import { FileText } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Linking, View } from 'react-native'
import { Badge } from '@/components/ui/badge'
import { PressableCard } from '@/components/ui/card'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { useSelectedChild } from '@/features/children/parent-hooks'
import { notifyError } from '@/lib/feedback'
import { formatDay } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { useReports } from '../hooks'

export function ReportsScreen() {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const locale = useLocale()
  const { child } = useSelectedChild()
  const query = useReports(child?.id)

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ScreenHeader title={t('more.reports')} />
      {query.isPending ? (
        <SkeletonList count={3} />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data?.length ? (
        <EmptyState icon={FileText} title={t('reports.empty')} />
      ) : (
        query.data.map((r) => {
          const range = r.fromDate === r.toDate ? formatDay(r.fromDate, locale) : `${formatDay(r.fromDate, locale)} – ${formatDay(r.toDate, locale)}`
          const ready = !!r.pdfUrl
          return (
            <PressableCard
              key={r.id}
              disabled={!ready}
              onPress={() => r.pdfUrl && Linking.openURL(r.pdfUrl).catch(notifyError)}
              className="flex-row items-center gap-3"
              accessibilityLabel={`${t(`reports.period.${r.period}`)} ${range}`}
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-primary-tint">
                <FileText size={20} color={colors.primary} />
              </View>
              <View className="min-w-0 flex-1 gap-0.5">
                <Text variant="label">{t(`reports.period.${r.period}`)}</Text>
                <Text variant="caption" tone="muted">
                  {range}
                </Text>
              </View>
              {ready ? <Badge label={t('reports.open')} tone="primary" /> : <Badge label={t('reports.preparing')} tone="warning" />}
            </PressableCard>
          )
        })
      )}
    </Screen>
  )
}
