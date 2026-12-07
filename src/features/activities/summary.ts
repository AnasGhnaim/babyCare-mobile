import { minutesBetween } from '@/lib/format'
import type { Activity, DaySummary } from './types'

/** Day totals from a day's (non-deleted) activities. Open sleeps are not counted yet. */
export function summarizeDay(activities: Activity[]): DaySummary {
  const summary: DaySummary = { milkMl: 0, sleepMinutes: 0, diapers: 0, meals: 0, lastDiaperAt: null }
  for (const a of activities) {
    if (a.type === 'FEEDING') summary.milkMl += a.consumedMl ?? 0
    if (a.type === 'SLEEP' && a.endedAt) summary.sleepMinutes += minutesBetween(a.occurredAt, a.endedAt)
    if (a.type === 'MEAL') summary.meals += 1
    if (a.type === 'DIAPER') {
      summary.diapers += 1
      if (!summary.lastDiaperAt || a.occurredAt > summary.lastDiaperAt) summary.lastDiaperAt = a.occurredAt
    }
  }
  return summary
}
