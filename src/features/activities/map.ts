import type { ActivityViewDto } from '@/api/generated/model'
import type { ActivityView } from './types'

/**
 * Server photo lists may be empty, or contain nulls, until signed URLs are wired.
 * Screens render `string[]` and already hide an empty list.
 */
export function toActivityView(dto: ActivityViewDto | { type: string }): ActivityView {
  if (dto.type !== 'PHOTO') return dto as ActivityView
  const payload = (dto as { payload?: { photoUrls?: (string | null)[] | null; caption?: string; note?: string } })
    .payload
  const photoUrls = (payload?.photoUrls ?? []).filter((url): url is string => typeof url === 'string' && url.length > 0)
  return {
    ...(dto as ActivityView),
    type: 'PHOTO',
    payload: { photoUrls, caption: payload?.caption, note: payload?.note },
  }
}
