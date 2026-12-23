import { useLocalSearchParams } from 'expo-router'
import { ClipboardList, Plus } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Fab } from '@/components/ui/fab'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { Sheet, type SheetRef } from '@/components/ui/sheet'
import { Skeleton, SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { ActivityActionsSheet } from '@/features/activities/components/activity-actions-sheet'
import { ActivityCard } from '@/features/activities/components/activity-card'
import { LogTypeGrid } from '@/features/activities/components/log-type-grid'
import { SummaryFilterBar, SummaryStrip, type SummaryType } from '@/features/activities/components/summary-strip'
import { useEndSleep } from '@/features/activities/hooks'
import { activityMeta } from '@/features/activities/meta'
import type { ActivityView } from '@/features/activities/types'
import { CheckOutSheet } from '@/features/attendance/components/check-out-sheet'
import { useTimezone } from '@/features/auth/hooks'
import { formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { useTeacherChild } from '../hooks'
import { ChildAlerts } from './child-alerts'
import { ChildHeader } from './child-header'
import { MedicationsDue } from './medications-due'

export function ChildScreen() {
  const { t } = useTranslation()
  const locale = useLocale()
  const timeZone = useTimezone()
  const { id } = useLocalSearchParams<{ id: string }>()
  const query = useTeacherChild(id)
  const endSleep = useEndSleep()
  const logRef = useRef<SheetRef>(null)
  const checkOutRef = useRef<SheetRef>(null)
  const actionsRef = useRef<SheetRef>(null)
  const [selected, setSelected] = useState<ActivityView | null>(null)
  // Tapping a summary tile shows only that type in the timeline.
  const [filter, setFilter] = useState<SummaryType | null>(null)
  const detail = query.data
  const all = detail?.activities ?? []
  const activities = filter ? all.filter((a) => a.type === filter) : all

  return (
    <View className="flex-1 bg-background">
      <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()} className="pb-28">
        <ScreenHeader title={detail?.child.name ?? ''} />
        {query.isPending ? (
          <View className="gap-3">
            <Skeleton className="h-40 rounded-2xl" />
            <SkeletonList count={3} />
          </View>
        ) : query.error || !detail ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <ChildHeader detail={detail} timeZone={timeZone} onCheckOut={() => checkOutRef.current?.present()} />
            <ChildAlerts child={detail.child} />
            {detail.openSleep && (
              <View
                className="flex-row items-center gap-3 rounded-2xl p-4"
                style={{ backgroundColor: activityMeta('SLEEP').tint }}
              >
                <Text variant="label" className="flex-1" style={{ color: activityMeta('SLEEP').color }}>
                  {t('today.sleepingSince', { time: formatTime(detail.openSleep.occurredAt, locale, timeZone) })}
                </Text>
                <Button
                  label={t('today.wokeUp')}
                  size="sm"
                  loading={endSleep.isPending}
                  onPress={() => endSleep.mutate(detail.openSleep!.id)}
                />
              </View>
            )}
            <SummaryStrip summary={detail.summary} selected={filter} onSelect={setFilter} />
            <MedicationsDue detail={detail} />
            <SummaryFilterBar filter={filter} onClear={() => setFilter(null)} title={t('child.timeline')} />
            {activities.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title={t(filter ? 'child.summary.emptyFilter' : 'child.emptyTimeline')}
              />
            ) : (
              [...activities].reverse().map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  timeZone={timeZone}
                  onActions={
                    activity.editable
                      ? () => {
                          setSelected(activity)
                          actionsRef.current?.present()
                        }
                      : undefined
                  }
                />
              ))
            )}
          </>
        )}
      </Screen>
      {detail && <Fab label={t('child.logActivity')} icon={Plus} onPress={() => logRef.current?.present()} />}
      {detail && (
        <>
          <Sheet ref={logRef} title={t('child.logActivity')}>
            <LogTypeGrid
              childId={detail.child.id}
              present={detail.presence === 'PRESENT'}
              photoConsent={detail.child.photoConsent}
              onPick={() => logRef.current?.dismiss()}
            />
          </Sheet>
          <CheckOutSheet ref={checkOutRef} child={detail.child} onDone={() => checkOutRef.current?.dismiss()} />
        </>
      )}
      <ActivityActionsSheet ref={actionsRef} activity={selected} onClose={() => actionsRef.current?.dismiss()} />
    </View>
  )
}
