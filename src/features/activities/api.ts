import { ApiError } from '@/lib/api-error'
import { activityInputSchema, type ActivityInput } from './input'
import { deleteLocalPhoto, ensureActivityPhoto, isRemoteUri, toJpeg } from './photos'
import {
  discardPrepared,
  flushActivityQueue,
  forgetPhotoFiles,
  optimisticActivity,
  prepareQueuedActivity,
  queuedActivity,
  rememberPhotoFiles,
  rememberedPhotoFiles,
  saveQueued,
  syncQueuedActivity,
  takeQueued,
  withQueueLock,
  type QueuedItem,
} from './queue'
import { deleteActivityOnServer, endSleepOnServer, getActivityOnServer, updateActivityOnServer } from './remote'
import type { ActivityView } from './types'
import { serverNow } from '@/lib/server-time'

const retryable = (error: unknown) =>
  error instanceof ApiError &&
  (error.code === 'network' || error.code === 'tooManyAttempts' || error.code === 'unauthorized')

async function photoFileIdsForUpdate(id: string, input: Extract<ActivityInput, { type: 'PHOTO' }>): Promise<string[]> {
  const local = input.payload.photoUrls.filter((uri) => !isRemoteUri(uri))
  if (local.length === input.payload.photoUrls.length && local.length > 0) {
    const uploaded: string[] = []
    const temps: string[] = []
    try {
      for (const uri of local) {
        const jpeg = await toJpeg(uri)
        temps.push(jpeg.uri)
        uploaded.push(await ensureActivityPhoto(input.childId, { localUri: jpeg.uri, size: jpeg.size }))
      }
      return uploaded
    } finally {
      for (const uri of temps) deleteLocalPhoto(uri)
    }
  }
  const remembered = rememberedPhotoFiles(id)
  if (remembered) return remembered
  throw new ApiError('fileInvalid')
}

/** Keeps the queued row's id. New photos replace the old JPEGs; an unchanged set is not uploaded again. */
async function replaceQueued(queued: QueuedItem, input: ActivityInput): Promise<QueuedItem> {
  const withId = { ...input, id: queued.input.id }
  if (withId.type === 'PHOTO') {
    const same =
      queued.photos.length === withId.payload.photoUrls.length &&
      queued.photos.every((photo, index) => photo.localUri === withId.payload.photoUrls[index])
    if (same) return { ...queued, input: withId }
  }
  const next = await prepareQueuedActivity(withId)
  discardPrepared(queued, { silent: true })
  return { ...next, userId: queued.userId ?? next.userId }
}

export async function createActivity(raw: ActivityInput): Promise<ActivityView> {
  const parsed = activityInputSchema.parse(raw)
  const view = await withQueueLock(async () => {
    const existing = parsed.id ? takeQueued(parsed.id) : undefined
    if (existing) return optimisticActivity(existing)
    const item = await prepareQueuedActivity(parsed)
    try {
      return await syncQueuedActivity(item)
    } catch (error) {
      if (!retryable(error)) {
        discardPrepared(item)
        throw error
      }
      saveQueued(item)
      return optimisticActivity(item)
    }
  })
  if (takeQueued(view.id)) void flushActivityQueue()
  return view
}

export async function updateActivity(id: string, raw: ActivityInput): Promise<ActivityView> {
  const input = activityInputSchema.parse(raw)
  return withQueueLock(async () => {
    const queued = takeQueued(id)
    if (queued) {
      const next = await replaceQueued(queued, input)
      saveQueued(next)
      return optimisticActivity(next)
    }
    const fileIds = input.type === 'PHOTO' ? await photoFileIdsForUpdate(id, input) : undefined
    const view = await updateActivityOnServer(id, input, fileIds)
    if (fileIds) rememberPhotoFiles(id, fileIds)
    return view
  })
}

export async function endSleep(id: string, endedAt = serverNow().toISOString()): Promise<ActivityView> {
  return withQueueLock(async () => {
    const queued = takeQueued(id)
    if (queued) {
      if (queued.input.type !== 'SLEEP' || queued.input.endedAt) throw new ApiError('activityLocked', 409)
      const next = { ...queued, input: { ...queued.input, endedAt } }
      saveQueued(next)
      return optimisticActivity(next)
    }
    return endSleepOnServer(id, endedAt)
  })
}

export async function deleteActivity(id: string): Promise<void> {
  return withQueueLock(async () => {
    const queued = takeQueued(id)
    if (queued) {
      discardPrepared(queued)
      return
    }
    await deleteActivityOnServer(id)
    forgetPhotoFiles(id)
  })
}

export async function getActivity(id: string): Promise<ActivityView> {
  return queuedActivity(id) ?? getActivityOnServer(id)
}
