import { useRouter } from 'expo-router'
import { Pencil, Trash2 } from 'lucide-react-native'
import { useState, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Sheet, type SheetRef } from '@/components/ui/sheet'
import { useDeleteActivity } from '../hooks'
import type { ActivityView } from '../types'

/** Edit / delete for the teacher's own activities of today. Delete asks for confirmation. */
export function ActivityActionsSheet({
  ref,
  activity,
  onClose,
}: {
  ref: Ref<SheetRef>
  activity: ActivityView | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  const router = useRouter()
  const remove = useDeleteActivity()
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <Sheet ref={ref} title={activity ? t(`activityTypes.${activity.type}`) : undefined}>
        <Button
          label={t('child.edit')}
          icon={Pencil}
          variant="secondary"
          fullWidth
          onPress={() => {
            if (!activity) return
            onClose()
            router.push({
              pathname: '/log/[type]',
              params: { type: activity.type, childId: activity.childId, activityId: activity.id },
            })
          }}
        />
        <Button label={t('child.delete')} icon={Trash2} variant="outline" fullWidth onPress={() => setConfirming(true)} />
      </Sheet>
      <ConfirmDialog
        open={confirming}
        title={t('child.deleteTitle')}
        body={t('child.deleteBody')}
        confirmLabel={t('child.delete')}
        destructive
        loading={remove.isPending}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          if (!activity) return
          remove.mutate(activity.id, {
            onSettled: () => {
              setConfirming(false)
              onClose()
            },
          })
        }}
      />
    </>
  )
}
