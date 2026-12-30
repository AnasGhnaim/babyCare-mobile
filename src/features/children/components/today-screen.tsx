import { useRouter } from 'expo-router'
import { Users } from 'lucide-react-native'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, RefreshControl, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { SheetRef } from '@/components/ui/sheet'
import { SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { useEndSleep } from '@/features/activities/hooks'
import { CheckOutSheet } from '@/features/attendance/components/check-out-sheet'
import type { Presence } from '@/features/attendance/types'
import { useAuthGate, useTimezone } from '@/features/auth/hooks'
import { hourInZone } from '@/lib/format'
import { NurseryLogo } from '@/features/nursery/components/nursery-logo'
import { useBrandColors } from '@/theme/brand'
import { filterChildren, useChildFilters, useTeacherChildren } from '../hooks'
import type { TeacherChildItem } from '../types'
import { ChildCard } from './child-card'
import { ChildFilters } from './child-filters'
import { QuickActionsSheet } from './quick-actions-sheet'
import { TodayCounters } from './today-counters'
import { serverNow } from '@/lib/server-time'

export function TodayScreen() {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const router = useRouter()
  const { me } = useAuthGate()
  const timeZone = useTimezone()
  const children = useTeacherChildren()
  const { scope, roomId, search } = useChildFilters()
  const endSleep = useEndSleep()
  const quickRef = useRef<SheetRef>(null)
  const checkOutRef = useRef<SheetRef>(null)
  const [quickChild, setQuickChild] = useState<TeacherChildItem | null>(null)
  const [checkOutChild, setCheckOutChild] = useState<TeacherChildItem | null>(null)

  // Counters follow scope and room, not the search box.
  const inScope = useMemo(() => filterChildren(children.data ?? [], { scope, roomId, search: '' }), [children.data, scope, roomId])
  const visible = useMemo(() => filterChildren(inScope, { scope: 'ALL', roomId: null, search }), [inScope, search])
  const counts = useMemo(() => {
    const result: Record<Presence, number> = { PRESENT: 0, NOT_ARRIVED: 0, LEFT: 0 }
    for (const c of inScope) result[c.presence] += 1
    return result
  }, [inScope])

  const name = me?.user?.name.split(' ')[0] ?? ''
  const greeting = hourInZone(serverNow(), timeZone) < 12 ? 'greeting.morning' : 'greeting.afternoon'

  const header = (
    <View className="gap-4 pb-2">
      <View className="flex-row items-center gap-3 pt-2">
        {me?.teacher && <NurseryLogo brand={me.teacher.brand} size={52} />}
        <View className="min-w-0 flex-1 gap-0.5">
          <Text tone="muted">{t(greeting, { name })}</Text>
          <Text variant="title" numberOfLines={2}>
            {me?.teacher?.nurseryName}
          </Text>
        </View>
      </View>
      <TodayCounters counts={counts} />
      <ChildFilters />
    </View>
  )

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <FlatList
        data={children.isSuccess ? visible : []}
        keyExtractor={(c) => c.id}
        contentContainerClassName="gap-3 px-5 pb-8"
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={children.isRefetching}
            onRefresh={() => void children.refetch()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          children.isPending ? (
            <SkeletonList />
          ) : children.error ? (
            <ErrorState error={children.error} onRetry={() => void children.refetch()} />
          ) : (
            <EmptyState icon={Users} title={t(search ? 'today.emptySearch' : scope === 'MINE' ? 'today.emptyMine' : 'today.empty')} />
          )
        }
        renderItem={({ item }) => (
          <ChildCard
            child={item}
            timeZone={timeZone}
            onPress={() => router.push({ pathname: '/child/[id]', params: { id: item.id } })}
            onLongPress={() => {
              setQuickChild(item)
              quickRef.current?.present()
            }}
            onWokeUp={(id) => endSleep.mutate(id)}
            wakingId={endSleep.isPending ? (endSleep.variables ?? null) : null}
          />
        )}
      />
      <QuickActionsSheet
        ref={quickRef}
        child={quickChild}
        onClose={() => quickRef.current?.dismiss()}
        onCheckOut={(child) => {
          quickRef.current?.dismiss()
          setCheckOutChild(child)
          checkOutRef.current?.present()
        }}
      />
      <CheckOutSheet ref={checkOutRef} child={checkOutChild} onDone={() => checkOutRef.current?.dismiss()} />
    </SafeAreaView>
  )
}
