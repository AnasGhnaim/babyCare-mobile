import { differenceInMinutes, differenceInMonths } from 'date-fns'
import { formatInTimeZone } from 'date-fns-tz'
import type { TFunction } from 'i18next'
import type { Locale } from './locale'
import { serverNow } from './server-time'

export const DEFAULT_TIMEZONE = 'Asia/Amman'
const LATE_AFTER_MS = 10 * 60_000

/** Jordanian month names, Latin digits (matches phone numbers). */
const intlTag: Record<Locale, string> = { ar: 'ar-JO-u-nu-latn', en: 'en-GB' }

type DateInput = Date | string

export const formatNumber = (value: number, locale: Locale) => new Intl.NumberFormat(intlTag[locale]).format(value)

export const formatDate = (date: DateInput, locale: Locale, timeZone = DEFAULT_TIMEZONE) =>
  new Intl.DateTimeFormat(intlTag[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(
    new Date(date),
  )

export const formatTime = (date: DateInput, locale: Locale, timeZone = DEFAULT_TIMEZONE) =>
  new Intl.DateTimeFormat(intlTag[locale], { hour: 'numeric', minute: '2-digit', hour12: true, timeZone }).format(
    new Date(date),
  )

/** Calendar date (yyyy-MM-dd): no timezone applies. */
export const formatDay = (day: string, locale: Locale) => formatDate(`${day}T12:00:00Z`, locale, 'UTC')

/** Months until two years old, then whole years. Plurals come from i18n (`age.*`). */
export function formatAge(birthDate: string, t: TFunction) {
  const months = differenceInMonths(new Date(todayInZone()), new Date(birthDate))
  return months < 24 ? t('age.months', { count: months }) : t('age.years', { count: Math.floor(months / 12) })
}

/** "1 h 30 min" style durations, plurals from i18n (`duration.*`). */
export function formatDuration(minutes: number, t: TFunction) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return t('duration.minutes', { count: m })
  if (!m) return t('duration.hours', { count: h })
  return t('duration.hoursMinutes', { hours: h, minutes: m })
}

export const minutesBetween = (from: DateInput, to: DateInput) => differenceInMinutes(new Date(to), new Date(from))

/** Calendar day (yyyy-MM-dd) on the nursery's clock. */
export const dayInZone = (date: DateInput, timeZone = DEFAULT_TIMEZONE) =>
  formatInTimeZone(date, timeZone, 'yyyy-MM-dd')

export const todayInZone = (timeZone = DEFAULT_TIMEZONE) => dayInZone(serverNow(), timeZone)

/** Hour of day (0–23) on the nursery's clock. */
export const hourInZone = (date: DateInput, timeZone = DEFAULT_TIMEZONE) =>
  Number(formatInTimeZone(date, timeZone, 'H'))

/** Logged more than 10 minutes after it happened; timed activities (sleep) count from their end. */
export const isRecordedLate = ({
  occurredAt,
  endedAt,
  recordedAt,
}: {
  occurredAt: DateInput
  endedAt: DateInput | null
  recordedAt: DateInput
}) => new Date(recordedAt).getTime() - new Date(endedAt ?? occurredAt).getTime() > LATE_AFTER_MS
