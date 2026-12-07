import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'
import i18n from './i18n'
import { errorCode } from './api-error'
import { toast } from '@/components/ui/toast'

const haptic = (run: () => Promise<void>) => {
  if (Platform.OS !== 'web') void run().catch(() => undefined)
}

/** Success feedback for teacher actions: a short message and a light haptic. */
export function notifySuccess(message: string) {
  haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  toast.success(message)
}

/** Shows `errors.<code>` for any API error. */
export function notifyError(error: unknown) {
  haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
  toast.error(i18n.t(`errors.${errorCode(error)}`))
}

export const tapHaptic = () => haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
