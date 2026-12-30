import { ClipboardList, Users } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Screen } from '@/components/ui/screen'
import { Skeleton, SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { ActivityCard } from '@/features/activities/components/activity-card'
import { SummaryFilterBar, SummaryStrip, type SummaryType } from '@/features/activities/components/summary-strip'
import { useAuthGate } from '@/features/auth/hooks'
import { NotificationBell } from '@/features/notifications/components/notification-bell'
import { NurseryLogo } from '@/features/nursery/components/nursery-logo'
import { hourInZone, todayInZone } from '@/lib/format'
import { useChildDay, useSelectedChild } from '../parent-hooks'
import { ChildSwitcher } from './child-switcher'
import { DayNav } from './day-nav'
import { PresenceCard } from './presence-card'
import { serverNow } from '@/lib/server-time'

/** Parent home: who, where, and the day so far. Refreshes every 30 s while showing today. */
export function ParentHomeScreen() {
  const { t } = useTranslation()
  const { me } = useAuthGate()
  const { children, list, child, select } = useSelectedChild()
  const [day, setDayState] = useState<string | null>(null)
  // Tapping a summary tile shows only that type; another day or child starts unfiltered.
  const [filter, setFilter] = useState<SummaryType | null>(null)
  const setDay = (value: string | null) => {
    setDayState(value)
    setFilter(null)
  }
  const query = useChildDay(child?.id, day)

  if (children.isPending) {
    return (
      <Screen>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-28 rounded-2xl" />
        <SkeletonList count={3} />
      </Screen>
    )
  }
  if (children.error) {
    return (
      <Screen>
        <ErrorState error={children.error} onRetry={() => void children.refetch()} />
      </Screen>
    )
  }
  if (!child) {
    return (
      <Screen>
        <EmptyState icon={Users} title={t('home.noChildren')} />
      </Screen>
    )
  }

  const timeZone = child.timezone
  const firstName = (name: string) => name.split(' ')[0] ?? name
  const greeting = hourInZone(serverNow(), timeZone) < 12 ? 'greeting.morning' : 'greeting.afternoon'
  const data = query.data
  const activities = filter ? (data?.activities ?? []).filter((a) => a.type === filter) : (data?.activities ?? [])

  return (
    <Screen
      refreshing={query.isRefetching}
      onRefresh={() => {
        void children.refetch()
        void query.refetch()
      }}
    >
      <View className="flex-row items-center gap-3 pt-2">
        <View className="min-w-0 flex-1 gap-1">
          <Text tone="muted">{t(greeting, { name: firstName(me?.user?.name ?? '') })}</Text>
          <Text variant="display">{t('home.title', { name: firstName(child.name) })}</Text>
        </View>
        <NurseryLogo brand={child.brand} />
        <NotificationBell />
      </View>
      <ChildSwitcher
        list={list}
        selectedId={child.id}
        onSelect={(id) => {
          select(id)
          setDay(null)
        }}
      />
      <PresenceCard child={child} day={data} />
      <DayNav today={todayInZone(timeZone)} value={day} onChange={setDay} />
      {query.isPending ? (
        <SkeletonList count={3} />
      ) : query.error || !data ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <SummaryStrip summary={data.summary} selected={filter} onSelect={setFilter} />
          <SummaryFilterBar filter={filter} onClear={() => setFilter(null)} />
          {activities.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={t(filter ? 'child.summary.emptyFilter' : data.isToday ? 'home.emptyToday' : 'home.emptyDay')}
            />
          ) : (
            [...activities]
              .reverse()
              .map((activity) => <ActivityCard key={activity.id} activity={activity} timeZone={timeZone} />)
          )}
        </>
      )}
    </Screen>
  )
}
