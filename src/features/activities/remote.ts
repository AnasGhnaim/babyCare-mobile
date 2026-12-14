import {
  teacherActivitiesControllerCreate,
  teacherActivitiesControllerEndSleep,
  teacherActivitiesControllerGet,
  teacherActivitiesControllerRemove,
  teacherActivitiesControllerUpdate,
} from '@/api/generated/activities/activities'
import type { ActivityInputDto } from '@/api/generated/model'
import type { ActivityInput } from './input'
import { toActivityView } from './map'
import type { ActivityView } from './types'

/** The wire body. PHOTO sends file ids; the response comes back with photoUrls. */
export function toActivityDto(input: ActivityInput & { id?: string }, photoFileIds?: string[]): ActivityInputDto {
  const id = input.id
  switch (input.type) {
    case 'PHOTO':
      return {
        id,
        childId: input.childId,
        occurredAt: input.occurredAt,
        type: 'PHOTO',
        payload: { photoFileIds: photoFileIds ?? [], caption: input.payload.caption, note: input.payload.note },
      }
    case 'FEEDING':
      return {
        id,
        childId: input.childId,
        occurredAt: input.occurredAt,
        type: 'FEEDING',
        consumedMl: input.consumedMl,
        payload: input.payload,
      }
    case 'SLEEP':
      return {
        id,
        childId: input.childId,
        occurredAt: input.occurredAt,
        type: 'SLEEP',
        endedAt: input.endedAt ?? null,
        payload: input.payload,
      }
    case 'DIAPER':
      return { id, childId: input.childId, occurredAt: input.occurredAt, type: 'DIAPER', payload: input.payload }
    case 'MEAL':
      return { id, childId: input.childId, occurredAt: input.occurredAt, type: 'MEAL', payload: input.payload }
    case 'HEALTH':
      return { id, childId: input.childId, occurredAt: input.occurredAt, type: 'HEALTH', payload: input.payload }
    case 'MEDICATION':
      return { id, childId: input.childId, occurredAt: input.occurredAt, type: 'MEDICATION', payload: input.payload }
  }
}

export async function createActivityOnServer(
  input: ActivityInput & { id: string },
  photoFileIds?: string[],
): Promise<ActivityView> {
  return toActivityView(await teacherActivitiesControllerCreate(toActivityDto(input, photoFileIds)))
}

export async function updateActivityOnServer(
  id: string,
  input: ActivityInput,
  photoFileIds?: string[],
): Promise<ActivityView> {
  return toActivityView(await teacherActivitiesControllerUpdate(id, toActivityDto({ ...input, id }, photoFileIds)))
}

export async function getActivityOnServer(id: string): Promise<ActivityView> {
  return toActivityView(await teacherActivitiesControllerGet(id))
}

export async function deleteActivityOnServer(id: string): Promise<void> {
  await teacherActivitiesControllerRemove(id)
}

export async function endSleepOnServer(id: string, endedAt: string): Promise<ActivityView> {
  return toActivityView(await teacherActivitiesControllerEndSleep(id, { endedAt }))
}
