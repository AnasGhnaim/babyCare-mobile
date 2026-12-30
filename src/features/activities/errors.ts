import { ApiError } from '@/lib/api-error'
import { notifyError, notifyErrorMessage } from '@/lib/feedback'
import i18n from '@/lib/i18n'

/**
 * The API answers `activityLocked` for two things: a time that isn't today or is in the future
 * (422), and editing someone else's or an earlier day's activity (403/409). The shared message
 * is about the second, so a refused time gets its own. Undefined means: the usual message.
 */
export function activityErrorMessage(error: unknown): string | undefined {
  if (error instanceof ApiError && error.code === 'activityLocked' && error.status === 422) {
    return i18n.t('log.timeRefused')
  }
  return undefined
}

/** notifyError, with the clearer message for a refused time. */
export function notifyActivityError(error: unknown) {
  const message = activityErrorMessage(error)
  if (message) notifyErrorMessage(message)
  else notifyError(error)
}
