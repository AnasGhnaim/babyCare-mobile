import { hourInZone } from '@/lib/format'
import type { ActivityInput } from '../../input'
import type { ActivityType, ActivityView, SYMPTOMS } from '../../types'
import { serverNow } from '@/lib/server-time'

/** Flat form state shared by all 7 log forms; each form uses its own fields. */
export interface LogValues {
  occurredAt: string
  endedAt: string | null
  note: string
  milkType: 'BREAST' | 'FORMULA' | 'MIXED'
  offeredMl: number
  consumedMl: number
  kind: 'WET' | 'DIRTY' | 'BOTH' | 'DRY' | null
  mealType: 'BREAKFAST' | 'SNACK' | 'LUNCH' | 'DINNER'
  items: string
  amount: 'ALL' | 'MOST' | 'HALF' | 'LITTLE' | 'NONE' | null
  temperatureC: number | null
  symptoms: (typeof SYMPTOMS)[number][]
  medicationAuthId: string | null
  doseGiven: string
  photoUrls: string[]
  caption: string
}

function mealTypeAt(date: Date, timeZone: string): LogValues['mealType'] {
  const hour = hourInZone(date, timeZone)
  if (hour < 10) return 'BREAKFAST'
  if (hour >= 12 && hour < 15) return 'LUNCH'
  return hour >= 17 ? 'DINNER' : 'SNACK'
}

/** New form: time = now, sensible defaults, nothing that needs typing. */
export function defaultValues(timeZone: string, medication?: { id: string; dosage: string }): LogValues {
  const now = serverNow()
  return {
    occurredAt: now.toISOString(),
    endedAt: null,
    note: '',
    milkType: 'FORMULA',
    offeredMl: 120,
    consumedMl: 120,
    kind: null,
    mealType: mealTypeAt(now, timeZone),
    items: '',
    amount: null,
    temperatureC: null,
    symptoms: [],
    medicationAuthId: medication?.id ?? null,
    doseGiven: medication?.dosage ?? '',
    photoUrls: [],
    caption: '',
  }
}

/** Edit form: start from the saved activity. */
export function valuesFrom(activity: ActivityView, timeZone: string): LogValues {
  const base = { ...defaultValues(timeZone), occurredAt: activity.occurredAt, endedAt: activity.endedAt, note: activity.payload.note ?? '' }
  switch (activity.type) {
    case 'FEEDING':
      return { ...base, ...activity.payload, note: base.note, consumedMl: activity.consumedMl ?? 0 }
    case 'DIAPER':
      return { ...base, kind: activity.payload.kind }
    case 'MEAL':
      return { ...base, ...activity.payload, note: base.note }
    case 'HEALTH':
      return { ...base, temperatureC: activity.payload.temperatureC ?? null, symptoms: activity.payload.symptoms as LogValues['symptoms'] }
    case 'MEDICATION':
      return { ...base, ...activity.payload, note: base.note }
    case 'PHOTO':
      return { ...base, photoUrls: activity.payload.photoUrls, caption: activity.payload.caption ?? '' }
    case 'SLEEP':
      return base
  }
}

/** Builds the API input; zod (activityInputSchema) does the final validation. */
export function toInput(type: ActivityType, childId: string, v: LogValues, id?: string): ActivityInput {
  const note = v.note.trim() || undefined
  const common = { id, childId, occurredAt: v.occurredAt }
  switch (type) {
    case 'FEEDING':
      return { ...common, type, consumedMl: v.consumedMl, payload: { milkType: v.milkType, offeredMl: v.offeredMl, note } }
    case 'SLEEP':
      return { ...common, type, endedAt: v.endedAt, payload: { note } }
    case 'DIAPER':
      return { ...common, type, payload: { kind: v.kind!, note } }
    case 'MEAL':
      return { ...common, type, payload: { mealType: v.mealType, items: v.items.trim(), amount: v.amount!, note } }
    case 'HEALTH':
      return { ...common, type, payload: { temperatureC: v.temperatureC ?? undefined, symptoms: v.symptoms, note } }
    case 'MEDICATION':
      return { ...common, type, payload: { medicationAuthId: v.medicationAuthId ?? '', doseGiven: v.doseGiven.trim(), note } }
    case 'PHOTO':
      return { ...common, type, payload: { photoUrls: v.photoUrls, caption: v.caption.trim() || undefined, note } }
  }
}

/** Form fields a zod issue path points to (for inline errors). */
export const fieldOf = (path: PropertyKey[]): keyof LogValues | 'form' => {
  const last = String(path.at(-1) ?? '')
  const map: Record<string, keyof LogValues> = { kind: 'kind', amount: 'amount', photoUrls: 'photoUrls', doseGiven: 'doseGiven', medicationAuthId: 'medicationAuthId' }
  return map[last] ?? 'form'
}
