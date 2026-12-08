import { ClipboardCheck } from 'lucide-react-native'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RefreshControl, SectionList, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { SheetRef } from '@/components/ui/sheet'
import { SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { useTimezone } from '@/features/auth/hooks'
import { ChildFilters } from '@/features/children/components/child-filters'
import { filterChildren, useChildFilters, useTeacherChildren } from '@/features/children/hooks'
import type { TeacherChildItem } from '@/features/children/types'
import { useBrandColors } from '@/theme/brand'
import { useCheckIn, useUndoCheckIn, useUndoCheckOut } from '../hooks'
import type { Presence } from '../types'
import { AttendanceRow } from './attendance-row'
import { CheckOutSheet } from './check-out-sheet'

const ORDER: Presence[] = ['NOT_ARRIVED', 'PRESENT', 'LEFT']

export function AttendanceScreen() {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const timeZone = useTimezone()
  const children = useTeacherChildren()
  const filters = useChildFilters()
  const checkIn = useCheckIn()
  const undoIn = useUndoCheckIn()
  const undoOut = useUndoCheckOut()
  const checkOutRef = useRef<SheetRef>(null)
  const [checkOutChild, setCheckOutChild] = useState<TeacherChildItem | null>(null)
  const [undoChild, setUndoChild] = useState<TeacherChildItem | null>(null)

  const sections = useMemo(() => {
    const visible = filterChildren(children.data ?? [], filters)
    return ORDER.map((presence) => ({ presence, data: visible.filter((c) => c.presence === presence) })).filter(
      (s) => s.data.length,
    )
  }, [children.data, filters])

  const undoLeft = undoChild?.presence === 'LEFT'

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <SectionList
        sections={children.isSuccess ? sections : []}
        keyExtractor={(c) => c.id}
        stickySectionHeadersEnabled={false}
        // NativeWind does not map contentContainerClassName on SectionList.
        contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View className="gap-4 pb-2 pt-2">
            <Text variant="display">{t('attendance.title')}</Text>
            <ChildFilters />
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text variant="label" tone="muted" className="pt-3">
            {t(`presence.${section.presence}`)} · {section.data.length}
          </Text>
        )}
        renderItem={({ item }) => (
          <AttendanceRow
            child={item}
            timeZone={timeZone}
            busy={checkIn.isPending && checkIn.variables === item.id}
            onCheckIn={() => checkIn.mutate(item.id)}
            onCheckOut={() => {
              setCheckOutChild(item)
              checkOutRef.current?.present()
            }}
            onUndo={() => setUndoChild(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={children.isRefetching} onRefresh={() => void children.refetch()} tintColor={colors.primary} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          children.isPending ? (
            <SkeletonList />
          ) : children.error ? (
            <ErrorState error={children.error} onRetry={() => void children.refetch()} />
          ) : (
            <EmptyState icon={ClipboardCheck} title={t('today.empty')} />
          )
        }
      />
      <CheckOutSheet ref={checkOutRef} child={checkOutChild} onDone={() => checkOutRef.current?.dismiss()} />
      <ConfirmDialog
        open={!!undoChild}
        title={t(undoLeft ? 'attendance.undoCheckOut' : 'attendance.undoCheckIn')}
        body={t(undoLeft ? 'attendance.undoCheckOutBody' : 'attendance.undoCheckInBody', { name: undoChild?.name ?? '' })}
        confirmLabel={t('common.confirm')}
        destructive
        loading={undoIn.isPending || undoOut.isPending}
        onCancel={() => setUndoChild(null)}
        onConfirm={() => {
          if (!undoChild) return
          ;(undoLeft ? undoOut : undoIn).mutate(undoChild.id, { onSettled: () => setUndoChild(null) })
        }}
      />
    </SafeAreaView>
  )
}
