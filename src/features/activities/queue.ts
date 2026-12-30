import { meKey } from '@/features/auth/hooks'
import type { Me } from '@/features/auth/types'
import type { TeacherChildDetail, TeacherChildItem } from '@/features/children/types'
import { ApiError } from '@/lib/api-error'
import { notifyActivityError } from './errors'
import { queryClient } from '@/lib/query-client'
import { storage, tokenStorage } from '@/lib/storage'
import { randomUUID } from 'expo-crypto'
import { summarizeDay } from './summary'
import { activityInputSchema, type ActivityInput } from './input'
import { deleteLocalPhoto, ensureActivityPhoto, isRemoteUri, toJpeg, type LocalPhoto } from './photos'
import { createActivityOnServer } from './remote'
import type { ActivityView } from './types'
import { serverNow } from '@/lib/server-time'

const QUEUE_KEY = 'babycare.activityQueue'
const FILES_KEY = 'babycare.activityPhotoFiles'

export interface QueuedItem {
  /** The teacher who logged it. Another account on this phone leaves the row alone. */
  userId?: string
  input: ActivityInput & { id: string }
  photos: LocalPhoto[]
}

let listener: () => void = () => {}
let chain: Promise<unknown> = Promise.resolve()

export function setQueueListener(fn: () => void) {
  listener = fn
}

function changed() {
  listener()
}

function enqueueWork<T>(work: () => Promise<T>): Promise<T> {
  const run = chain.then(work, work)
  chain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

function currentUserId(): string | undefined {
  const token = tokenStorage.get()
  return queryClient.getQueryData<Me>([...meKey, token])?.user.id
}

function isQueuedItem(value: unknown): value is QueuedItem {
  if (!value || typeof value !== 'object') return false
  const item = value as QueuedItem
  return !!item.input && typeof item.input.id === 'string' && Array.isArray(item.photos)
}

function readQueue(): QueuedItem[] {
  const raw = storage.getString(QUEUE_KEY)
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isQueuedItem) : []
  } catch {
    return []
  }
}

function writeQueue(items: QueuedItem[]) {
  storage.set(QUEUE_KEY, JSON.stringify(items))
}

function findItem(id: string | undefined): QueuedItem | undefined {
  if (!id) return undefined
  return readQueue().find((item) => item.input.id === id)
}

function persist(item: QueuedItem) {
  const queue = readQueue()
  const index = queue.findIndex((queued) => queued.input.id === item.input.id)
  if (index === -1) queue.push(item)
  else queue[index] = item
  writeQueue(queue)
}

function removeItem(id: string) {
  writeQueue(readQueue().filter((item) => item.input.id !== id))
}

function deletePhotos(item: QueuedItem) {
  for (const photo of item.photos) deleteLocalPhoto(photo.localUri)
}

function readFiles(): Record<string, string[]> {
  const raw = storage.getString(FILES_KEY)
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as Record<string, string[]>
  } catch {
    return {}
  }
}

export function rememberPhotoFiles(activityId: string, fileIds: string[]) {
  const files = readFiles()
  files[activityId] = fileIds
  storage.set(FILES_KEY, JSON.stringify(files))
}

export function rememberedPhotoFiles(activityId: string): string[] | undefined {
  const ids = readFiles()[activityId]
  return ids?.length ? ids : undefined
}

export function forgetPhotoFiles(activityId: string) {
  const files = readFiles()
  if (!files[activityId]) return
  delete files[activityId]
  storage.set(FILES_KEY, JSON.stringify(files))
}

/** A saved row, or a later retry of the same id. Validation and activityLocked are not retried. */
function shouldQueue(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.code === 'network' || error.code === 'tooManyAttempts' || error.code === 'unauthorized')
  )
}

const byTime = (a: ActivityView, b: ActivityView) =>
  a.occurredAt.localeCompare(b.occurredAt) || a.id.localeCompare(b.id)

export function optimisticActivity(item: QueuedItem): ActivityView {
  const { input } = item
  const base = {
    id: input.id,
    childId: input.childId,
    occurredAt: input.occurredAt,
    endedAt: input.type === 'SLEEP' ? (input.endedAt ?? null) : null,
    recordedAt: serverNow().toISOString(),
    recordedBy: item.userId ?? '',
    recordedByName: '',
    consumedMl: input.type === 'FEEDING' ? input.consumedMl : null,
    deletedAt: null,
    late: false,
    editable: true,
  }
  if (input.type === 'PHOTO') {
    return {
      ...base,
      type: 'PHOTO',
      payload: {
        photoUrls: item.photos.map((photo) => photo.localUri),
        caption: input.payload.caption,
        note: input.payload.note,
      },
    }
  }
  if (input.type === 'MEDICATION') return { ...base, type: 'MEDICATION', payload: input.payload }
  if (input.type === 'FEEDING') return { ...base, type: 'FEEDING', payload: input.payload }
  if (input.type === 'SLEEP') return { ...base, type: 'SLEEP', payload: input.payload }
  if (input.type === 'DIAPER') return { ...base, type: 'DIAPER', payload: input.payload }
  if (input.type === 'MEAL') return { ...base, type: 'MEAL', payload: input.payload }
  return { ...base, type: 'HEALTH', payload: input.payload }
}

function pendingFor(childId: string): ActivityView[] {
  return readQueue()
    .filter((item) => item.input.childId === childId)
    .map(optimisticActivity)
    .sort(byTime)
}

export function withPendingDetail(detail: TeacherChildDetail): TeacherChildDetail {
  const pending = pendingFor(detail.child.id).filter(
    (activity) => !detail.activities.some((saved) => saved.id === activity.id),
  )
  if (!pending.length) return detail
  const activities = [...detail.activities, ...pending].sort(byTime)
  return {
    ...detail,
    activities,
    summary: summarizeDay(activities),
    openSleep: activities.findLast((activity) => activity.type === 'SLEEP' && !activity.endedAt) ?? null,
    medications: detail.medications.map((medication) => ({
      ...medication,
      dosesToday:
        medication.dosesToday +
        pending.filter(
          (activity) => activity.type === 'MEDICATION' && activity.payload.medicationAuthId === medication.id,
        ).length,
    })),
  }
}

export function withPendingItem(item: TeacherChildItem): TeacherChildItem {
  const pending = pendingFor(item.id)
  if (!pending.length) return item
  const byId = new Map<string, ActivityView>()
  if (item.lastActivity) byId.set(item.lastActivity.id, item.lastActivity)
  if (item.openSleep) byId.set(item.openSleep.id, item.openSleep)
  for (const activity of pending) byId.set(activity.id, activity)
  const activities = [...byId.values()].sort(byTime)
  return {
    ...item,
    lastActivity: activities.at(-1) ?? null,
    openSleep: activities.findLast((activity) => activity.type === 'SLEEP' && !activity.endedAt) ?? null,
  }
}

export function queuedActivity(id: string): ActivityView | undefined {
  const item = findItem(id)
  return item ? optimisticActivity(item) : undefined
}

export async function prepareQueuedActivity(raw: ActivityInput): Promise<QueuedItem> {
  const input = { ...raw, id: raw.id ?? randomUUID() }
  if (input.type !== 'PHOTO') return { userId: currentUserId(), input, photos: [] }

  const photos: LocalPhoto[] = []
  try {
    for (const uri of input.payload.photoUrls) {
      if (isRemoteUri(uri)) continue
      const jpeg = await toJpeg(uri)
      photos.push({ localUri: jpeg.uri, size: jpeg.size })
    }
  } catch (error) {
    for (const photo of photos) deleteLocalPhoto(photo.localUri)
    throw error
  }
  if (!photos.length) throw new ApiError('fileInvalid')
  return {
    userId: currentUserId(),
    input: { ...input, payload: { ...input.payload, photoUrls: photos.map((photo) => photo.localUri) } },
    photos,
  }
}

async function uploadAll(item: QueuedItem): Promise<string[] | undefined> {
  if (!item.photos.length) return undefined
  const fileIds: string[] = []
  for (const photo of item.photos) {
    if (!(photo.ready && photo.fileId)) {
      try {
        photo.fileId = await ensureActivityPhoto(item.input.childId, photo)
      } catch (error) {
        // The presigned object never landed. Forget the id and let a retry send the JPEG again.
        if (error instanceof ApiError && error.code === 'fileInvalid' && photo.fileId && !photo.ready) {
          photo.fileId = undefined
          persist(item)
          photo.fileId = await ensureActivityPhoto(item.input.childId, photo)
        } else {
          persist(item)
          throw error
        }
      }
      photo.ready = true
      persist(item)
    }
    if (!photo.fileId) throw new ApiError('fileInvalid')
    fileIds.push(photo.fileId)
  }
  rememberPhotoFiles(item.input.id, fileIds)
  return fileIds
}

/** Posts the activity. Completed photos stay on the item so a retry does not upload them again. */
export async function syncQueuedActivity(item: QueuedItem): Promise<ActivityView> {
  const fileIds = await uploadAll(item)
  const view = await createActivityOnServer(item.input, fileIds)
  removeItem(item.input.id)
  deletePhotos(item)
  return view
}

async function processQueue() {
  if (!tokenStorage.get()) return
  const userId = currentUserId()
  for (;;) {
    const item = readQueue().find((queued) => !userId || !queued.userId || queued.userId === userId)
    if (!item) return
    try {
      await syncQueuedActivity(item)
      changed()
    } catch (error) {
      if (shouldQueue(error)) return
      removeItem(item.input.id)
      deletePhotos(item)
      forgetPhotoFiles(item.input.id)
      notifyActivityError(error)
      changed()
    }
  }
}

export function flushActivityQueue(): Promise<void> {
  return enqueueWork(processQueue)
}

/** Runs `work` after any in-flight sync so two flushes cannot upload the same photo. */
export function withQueueLock<T>(work: () => Promise<T>): Promise<T> {
  return enqueueWork(work)
}

export function takeQueued(id: string): QueuedItem | undefined {
  return findItem(id)
}

export function saveQueued(item: QueuedItem) {
  persist(item)
  changed()
}

export function dropQueued(id: string) {
  const item = findItem(id)
  if (!item) return
  discardPrepared(item)
}

/** Drops a prepared row even when it was never written, and deletes its JPEGs. */
export function discardPrepared(item: QueuedItem, options?: { silent?: boolean }) {
  removeItem(item.input.id)
  deletePhotos(item)
  forgetPhotoFiles(item.input.id)
  if (!options?.silent) changed()
}

/** Parses once so callers can keep the exported ActivityInput contract. */
export function parseActivityInput(raw: ActivityInput): ActivityInput {
  return activityInputSchema.parse(raw)
}
