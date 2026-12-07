import type { TFunction } from 'i18next'
import { formatDuration, formatNumber, formatTime, minutesBetween } from '@/lib/format'
import type { Locale } from '@/lib/locale'
import type { ActivityView } from './types'

interface Ctx {
  t: TFunction
  locale: Locale
  timeZone: string
}

const ml = (value: number, { t, locale }: Ctx) => t('units.ml', { value: formatNumber(value, locale) })

/** One-line details for timeline cards (both apps). */
export function activityDetails(activity: ActivityView, ctx: Ctx): string {
  const { t, locale, timeZone } = ctx
  const time = (iso: string) => formatTime(iso, locale, timeZone)
  switch (activity.type) {
    case 'FEEDING': {
      const consumed = activity.consumedMl ?? 0
      const { offeredMl, milkType } = activity.payload
      const amount = consumed >= offeredMl ? ml(consumed, ctx) : t('log.feeding.ofOffered', { consumed: ml(consumed, ctx), offered: ml(offeredMl, ctx) })
      return `${amount} · ${t(`enums.milkType.${milkType}`)}`
    }
    case 'SLEEP':
      return activity.endedAt
        ? `${time(activity.occurredAt)} – ${time(activity.endedAt)} · ${formatDuration(minutesBetween(activity.occurredAt, activity.endedAt), t)}`
        : t('today.sleepingSince', { time: time(activity.occurredAt) })
    case 'DIAPER':
      return t(`enums.diaperKind.${activity.payload.kind}`)
    case 'MEAL': {
      const { mealType, amount, items } = activity.payload
      return [t(`enums.mealType.${mealType}`), t(`enums.mealAmount.${amount}`), items].filter(Boolean).join(' · ')
    }
    case 'HEALTH': {
      const { temperatureC, symptoms } = activity.payload
      const temp = temperatureC != null ? t('units.celsius', { value: temperatureC.toFixed(1) }) : null
      return [temp, ...symptoms.map((s) => t(`enums.symptom.${s}` as never))].filter(Boolean).join(' · ')
    }
    case 'MEDICATION':
      return [activity.medicationName, activity.payload.doseGiven].filter(Boolean).join(' · ')
    case 'PHOTO':
      return activity.payload.caption || t('log.photo.count', { count: activity.payload.photoUrls.length })
  }
}

/** Short summary for child cards: "Milk 120 ml · 10:30". */
export function activityShort(activity: ActivityView, ctx: Ctx): string {
  const { t, locale, timeZone } = ctx
  const label = t(`activityTypes.${activity.type}`)
  const at = formatTime(activity.endedAt ?? activity.occurredAt, locale, timeZone)
  const detail =
    activity.type === 'FEEDING'
      ? ml(activity.consumedMl ?? 0, ctx)
      : activity.type === 'DIAPER'
        ? t(`enums.diaperKind.${activity.payload.kind}`)
        : null
  return [detail ? `${label} ${detail}` : label, at].join(' · ')
}
