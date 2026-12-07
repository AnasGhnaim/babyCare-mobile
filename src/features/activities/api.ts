import { randomUUID } from 'expo-crypto'
import { medicationStatus } from '@/features/medications/types'
import { ApiError } from '@/lib/api-error'
import { dayInZone, todayInZone } from '@/lib/format'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import { attendanceOn, nurseryTimezone, toActivityView } from '@/mocks/joins'
import { notifyGuardians } from '@/mocks/notify'
import { requireTeacherChild } from '@/mocks/session'
import { activityInputSchema, type ActivityInput } from './input'
import type { Activity, ActivityView } from './types'

/** Checks every server rule for a new or edited activity of today. */
function validate(input: ActivityInput) {
  const ctx = requireTeacherChild(input.childId)
  const timeZone = nurseryTimezone(ctx.member.nurseryId)
  const today = todayInZone(timeZone)
  const now = Date.now()

  for (const time of [input.occurredAt, input.endedAt]) {
    if (time && (new Date(time).getTime() > now + 60_000 || dayInZone(time, timeZone) !== today)) {
      throw new ApiError('activityLocked', 422)
    }
  }
  if (input.endedAt && input.endedAt < input.occurredAt) throw new ApiError('activityLocked', 422)

  // Consent first: it doesn't change during the day, so it's the more useful message.
  if (input.type === 'PHOTO' && !ctx.child.photoConsent) throw new ApiError('photoConsentMissing', 409)
  const attendance = attendanceOn(ctx.child.id, today, timeZone)
  if (input.type !== 'HEALTH' && (!attendance || attendance.checkOutAt)) throw new ApiError('childNotPresent', 409)
  if (input.type === 'MEDICATION') {
    const auth = db.medicationAuths.find((m) => m.id === input.payload.medicationAuthId && m.childId === ctx.child.id)
    if (!auth || medicationStatus(auth, today) !== 'ACTIVE') throw new ApiError('medicationNotAuthorized', 409)
  }
  return { ...ctx, timeZone }
}

function toStored(input: ActivityInput): Omit<Activity, 'id' | 'recordedAt' | 'recordedBy' | 'deletedAt'> {
  return {
    ...input,
    endedAt: input.type === 'SLEEP' ? (input.endedAt ?? null) : null,
    consumedMl: input.type === 'FEEDING' ? input.consumedMl : null,
  } as Omit<Activity, 'id' | 'recordedAt' | 'recordedBy' | 'deletedAt'>
}

export async function createActivity(raw: ActivityInput): Promise<ActivityView> {
  const input = activityInputSchema.parse(raw)
  await delay(300)
  const { user, timeZone } = validate(input)
  const activity = {
    ...toStored(input),
    // Client-generated ids make retries safe (offline queue, step 4).
    id: input.id ?? randomUUID(),
    recordedAt: new Date().toISOString(),
    recordedBy: user.id,
    deletedAt: null,
  } as Activity
  // Idempotent: a retried request returns what was already saved.
  const existing = db.activities.find((a) => a.id === activity.id)
  if (existing) return toActivityView(existing, user.id, timeZone)
  db.activities.push(activity)
  notifyNewActivity(activity)
  return toActivityView(activity, user.id, timeZone)
}

/** Own activities of today only. */
function findEditable(id: string) {
  const activity = db.activities.find((a) => a.id === id && !a.deletedAt)
  if (!activity) throw new ApiError('notFound', 404)
  const { user, member } = requireTeacherChild(activity.childId)
  const timeZone = nurseryTimezone(member.nurseryId)
  if (!toActivityView(activity, user.id, timeZone).editable) throw new ApiError('activityLocked', 403)
  return { activity, user, timeZone }
}

export async function updateActivity(id: string, raw: ActivityInput): Promise<ActivityView> {
  const input = activityInputSchema.parse(raw)
  await delay(300)
  const { activity, user, timeZone } = findEditable(id)
  if (input.type !== activity.type || input.childId !== activity.childId) throw new ApiError('activityLocked', 422)
  validate(input)
  // recordedAt is kept: editing doesn't hide a late recording.
  Object.assign(activity, toStored(input))
  return toActivityView(activity, user.id, timeZone)
}

/** Ends an open sleep ("Woke up"). */
export async function endSleep(id: string, endedAt = new Date().toISOString()): Promise<ActivityView> {
  await delay(250)
  const { activity, user, timeZone } = findEditable(id)
  if (activity.type !== 'SLEEP' || activity.endedAt) throw new ApiError('activityLocked', 409)
  if (endedAt < activity.occurredAt) throw new ApiError('activityLocked', 422)
  activity.endedAt = endedAt
  return toActivityView(activity, user.id, timeZone)
}

/** Soft delete. */
export async function deleteActivity(id: string): Promise<void> {
  await delay(250)
  const { activity } = findEditable(id)
  activity.deletedAt = new Date().toISOString()
}

export async function getActivity(id: string): Promise<ActivityView> {
  await delay(150)
  const activity = db.activities.find((a) => a.id === id && !a.deletedAt)
  if (!activity) throw new ApiError('notFound', 404)
  const { user, member } = requireTeacherChild(activity.childId)
  return toActivityView(activity, user.id, nurseryTimezone(member.nurseryId))
}

/** Parents hear about photos, medication doses and health notes right away. */
function notifyNewActivity(activity: Activity) {
  if (activity.type === 'PHOTO') notifyGuardians(activity.childId, 'PHOTOS', 'newPhotos')
  if (activity.type === 'HEALTH') notifyGuardians(activity.childId, 'ACTIVITIES', 'healthNote')
  if (activity.type === 'MEDICATION') {
    const medication = db.medicationAuths.find((m) => m.id === activity.payload.medicationAuthId)?.medication ?? ''
    notifyGuardians(activity.childId, 'MEDICATIONS', 'doseGiven', { medication })
  }
}
