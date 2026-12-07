import { Modal, Pressable, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { Button } from './button'
import { Text } from './text'

interface ConfirmDialogProps {
  open: boolean
  title: string
  body?: string
  confirmLabel: string
  /** Destructive actions (undo check-in, delete, revoke) get the red button. */
  destructive?: boolean
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  destructive,
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation()
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View className="flex-1 justify-end bg-black/40 p-4">
        <Pressable className="absolute inset-0" onPress={onCancel} accessibilityLabel={t('common.cancel')} />
        {/* Bottom-anchored so both buttons are within thumb reach. */}
        <View className="gap-4 rounded-3xl bg-card p-6" accessibilityViewIsModal>
          <Text variant="heading">{title}</Text>
          {body && <Text tone="muted">{body}</Text>}
          <View className="gap-2 pt-2">
            <Button
              label={confirmLabel}
              variant={destructive ? 'destructive' : 'primary'}
              loading={loading}
              onPress={onConfirm}
              fullWidth
            />
            <Button label={t('common.cancel')} variant="ghost" onPress={onCancel} disabled={loading} fullWidth />
          </View>
        </View>
      </View>
    </Modal>
  )
}
