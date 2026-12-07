import { LogIn, LogOut, Undo2 } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import type { TeacherChildItem } from '@/features/children/types'
import { formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { colors } from '@/theme/tokens'

interface AttendanceRowProps {
  child: TeacherChildItem
  timeZone: string
  busy: boolean
  onCheckIn: () => void
  onCheckOut: () => void
  onUndo: () => void
}

export function AttendanceRow({ child, timeZone, busy, onCheckIn, onCheckOut, onUndo }: AttendanceRowProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const a = child.attendance
  const time = (iso: string) => formatTime(iso, locale, timeZone)
  const info = !a
    ? child.roomName
    : a.checkOutAt
      ? t('attendance.collectedBy', { name: a.collectedByName ?? '', time: time(a.checkOutAt) })
      : t('attendance.arrived', { time: time(a.checkInAt) })

  return (
    <View className="flex-row items-center gap-3 rounded-2xl border-hairline border-border bg-card p-3">
      <Avatar name={child.name} uri={child.photoUrl} size="sm" />
      <View className="min-w-0 flex-1 gap-0.5">
        <Text variant="label" numberOfLines={1}>
          {child.name}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {info}
        </Text>
      </View>
      {child.presence !== 'NOT_ARRIVED' && (
        <Pressable
          onPress={onUndo}
          accessibilityRole="button"
          accessibilityLabel={t(child.presence === 'LEFT' ? 'attendance.undoCheckOut' : 'attendance.undoCheckIn')}
          className="h-11 w-11 items-center justify-center rounded-full"
        >
          <Undo2 size={20} color={colors.muted} />
        </Pressable>
      )}
      {child.presence === 'NOT_ARRIVED' && (
        <Button
          label={t('attendance.in')}
          accessibilityLabel={t('attendance.checkIn')}
          icon={LogIn}
          size="sm"
          loading={busy}
          onPress={onCheckIn}
        />
      )}
      {child.presence === 'PRESENT' && (
        <Button
          label={t('attendance.out')}
          accessibilityLabel={t('attendance.checkOut')}
          icon={LogOut}
          size="sm"
          variant="secondary"
          onPress={onCheckOut}
        />
      )}
    </View>
  )
}
