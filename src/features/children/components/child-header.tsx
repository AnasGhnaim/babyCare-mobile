import { LogIn, LogOut, Undo2 } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Text } from '@/components/ui/text'
import { PresenceBadge } from '@/features/attendance/components/presence-badge'
import { useCheckIn, useUndoCheckIn, useUndoCheckOut } from '@/features/attendance/hooks'
import { formatAge, formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import type { TeacherChildDetail } from '../types'

/** Photo, name, age, room, presence and the attendance action for today. */
export function ChildHeader({
  detail,
  timeZone,
  onCheckOut,
}: {
  detail: TeacherChildDetail
  timeZone: string
  onCheckOut: () => void
}) {
  const { t } = useTranslation()
  const locale = useLocale()
  const { child, attendance, presence } = detail
  const checkIn = useCheckIn()
  const undoIn = useUndoCheckIn()
  const undoOut = useUndoCheckOut()
  const [confirm, setConfirm] = useState<'in' | 'out' | null>(null)
  const time = (iso: string) => formatTime(iso, locale, timeZone)

  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-4">
        <Avatar name={child.name} uri={child.photoUrl} size="lg" />
        <View className="flex-1 gap-1">
          <Text variant="title">{child.name}</Text>
          <Text tone="muted">
            {formatAge(child.birthDate, t)} · {detail.roomName}
          </Text>
          <PresenceBadge presence={presence} />
        </View>
      </View>
      {attendance && (
        <Text variant="caption" tone="muted">
          {attendance.checkOutAt
            ? t('attendance.collectedBy', {
                name: attendance.collectedByName ?? '',
                time: time(attendance.checkOutAt),
              })
            : t('attendance.arrivedBy', { time: time(attendance.checkInAt), name: attendance.checkInByName })}
        </Text>
      )}
      {presence === 'NOT_ARRIVED' && (
        <Button label={t('attendance.checkIn')} icon={LogIn} loading={checkIn.isPending} onPress={() => checkIn.mutate(child.id)} fullWidth />
      )}
      {presence === 'PRESENT' && (
        <View className="flex-row gap-2">
          <Button label={t('attendance.checkOut')} icon={LogOut} variant="secondary" onPress={onCheckOut} className="flex-1" />
          <Button label={t('attendance.undoCheckIn')} icon={Undo2} variant="ghost" size="lg" onPress={() => setConfirm('in')} />
        </View>
      )}
      {presence === 'LEFT' && (
        <Button label={t('attendance.undoCheckOut')} icon={Undo2} variant="ghost" onPress={() => setConfirm('out')} fullWidth />
      )}
      <ConfirmDialog
        open={!!confirm}
        title={t(confirm === 'in' ? 'attendance.undoCheckIn' : 'attendance.undoCheckOut')}
        body={t(confirm === 'in' ? 'attendance.undoCheckInBody' : 'attendance.undoCheckOutBody', { name: child.name })}
        confirmLabel={t('common.confirm')}
        destructive
        loading={undoIn.isPending || undoOut.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const undo = confirm === 'in' ? undoIn : undoOut
          undo.mutate(child.id, { onSettled: () => setConfirm(null) })
        }}
      />
    </Card>
  )
}
