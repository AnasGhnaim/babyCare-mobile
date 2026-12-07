import { LogIn, LogOut } from 'lucide-react-native'
import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Sheet, type SheetRef } from '@/components/ui/sheet'
import { LogTypeGrid } from '@/features/activities/components/log-type-grid'
import { useCheckIn } from '@/features/attendance/hooks'
import type { TeacherChildItem } from '../types'

interface QuickActionsSheetProps {
  ref: Ref<SheetRef>
  child: TeacherChildItem | null
  onClose: () => void
  onCheckOut: (child: TeacherChildItem) => void
}

/** Long-press on a child card: attendance action + log an activity without opening the child. */
export function QuickActionsSheet({ ref, child, onClose, onCheckOut }: QuickActionsSheetProps) {
  const { t } = useTranslation()
  const checkIn = useCheckIn()
  if (!child) return <Sheet ref={ref}>{null}</Sheet>

  return (
    <Sheet ref={ref} title={child.name}>
      {child.presence === 'NOT_ARRIVED' && (
        <Button
          label={t('attendance.checkIn')}
          icon={LogIn}
          loading={checkIn.isPending}
          onPress={() => checkIn.mutate(child.id, { onSuccess: onClose })}
          fullWidth
        />
      )}
      {child.presence === 'PRESENT' && (
        <Button label={t('attendance.checkOut')} icon={LogOut} variant="secondary" onPress={() => onCheckOut(child)} fullWidth />
      )}
      <LogTypeGrid
        childId={child.id}
        present={child.presence === 'PRESENT'}
        photoConsent={child.photoConsent}
        onPick={onClose}
      />
    </Sheet>
  )
}
