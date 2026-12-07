// Same records as babycare-web/src/mocks/seed-records.ts (same ids and times), with the mobile
// contract additions: typed activity payloads, Activity.deletedAt, Attendance.collectedByUserId.
import { addDays, addMinutes, subDays } from 'date-fns'
import { fromZonedTime } from 'date-fns-tz'
import type { Activity } from '@/features/activities/types'
import type { Attendance } from '@/features/attendance/types'
import type { MedicationAuth } from '@/features/medications/types'
import type { Report } from '@/features/reports/types'
import { dayInZone, DEFAULT_TIMEZONE } from '@/lib/format'
import { seedMembers } from './seed'
import { seedAssignments, seedChildren, seedGuardians, seedPickups, seedTeacherMembers } from './seed-people'

const now = new Date()
const ATTENDANCE_DAYS = 20
const ACTIVITY_DAYS = 4
/** Detailed records only where the demo logins look first. */
const detailedNurseries = ['n-1', 'n-2']

export const at = (day: string, minutes: number) =>
  addMinutes(fromZonedTime(`${day}T00:00:00`, DEFAULT_TIMEZONE), minutes)

/** Jordanian week: Friday and Saturday off. Includes today when it is a working day. */
export const workingDays = Array.from({ length: ATTENDANCE_DAYS }, (_, i) => dayInZone(subDays(now, i))).filter(
  (day) => ![5, 6].includes(new Date(day).getUTCDay()),
)

const memberUserId = (memberId: string) =>
  [...seedMembers, ...seedTeacherMembers].find((m) => m.id === memberId)?.userId ?? 'u-admin-1'

const children = seedChildren.filter((c) => detailedNurseries.includes(c.nurseryId))

const teacherOf = new Map(
  seedAssignments.filter((a) => a.kind === 'PRIMARY').map((a) => [a.childId, memberUserId(a.memberId)]),
)
const recorder = (childId: string) => teacherOf.get(childId) ?? 'u-admin-1'

const primaryGuardian = (childId: string) =>
  seedGuardians.find((g) => g.childId === childId && g.isPrimary)?.userId ?? ''

export const seedAttendance: Attendance[] = children.flatMap((child, c) =>
  workingDays.flatMap((day, d): Attendance[] => {
    if ((c + d * 3) % 11 === 0) return []
    const checkIn = at(day, 7 * 60 + 30 + ((c * 7 + d * 5) % 75))
    if (checkIn > now) return []
    const checkOut = at(day, 14 * 60 + ((c * 11 + d * 7) % 120))
    // One forgotten check-out on the previous working day.
    const left = checkOut <= now && !(c === 5 && d === 1)
    const pickup = seedPickups.find((p) => p.childId === child.id)
    const pickupId = left && pickup && d % 3 === 1 ? pickup.id : null
    return [
      {
        id: `at-${c}-${d}`,
        childId: child.id,
        checkInAt: checkIn.toISOString(),
        checkInBy: recorder(child.id),
        checkOutAt: left ? checkOut.toISOString() : null,
        checkOutBy: left ? recorder(child.id) : null,
        pickupId,
        collectedByUserId: left && !pickupId ? primaryGuardian(child.id) || null : null,
      },
    ]
  }),
)

type Slot = { minutes: number; duration?: number } & (
  | Pick<Extract<Activity, { type: 'FEEDING' }>, 'type' | 'payload' | 'consumedMl'>
  | Pick<Extract<Activity, { type: 'SLEEP' | 'DIAPER' | 'MEAL' | 'PHOTO' }>, 'type' | 'payload'>
)

const photo = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`

const infantDay: Slot[] = [
  { type: 'FEEDING', minutes: 540, consumedMl: 120, payload: { milkType: 'FORMULA', offeredMl: 120 } },
  { type: 'DIAPER', minutes: 575, payload: { kind: 'WET' } },
  { type: 'SLEEP', minutes: 610, duration: 75, payload: {} },
  { type: 'FEEDING', minutes: 725, consumedMl: 150, payload: { milkType: 'FORMULA', offeredMl: 150 } },
  { type: 'DIAPER', minutes: 780, payload: { kind: 'DIRTY' } },
]
const toddlerDay: Slot[] = [
  {
    type: 'MEAL',
    minutes: 555,
    payload: { mealType: 'BREAKFAST', items: 'لبنة وخبز', amount: 'MOST', note: 'أكل معظم الفطور' },
  },
  { type: 'PHOTO', minutes: 630, payload: { photoUrls: [photo('draw')], caption: 'نشاط رسم' } },
  { type: 'DIAPER', minutes: 660, payload: { kind: 'WET' } },
  {
    type: 'MEAL',
    minutes: 735,
    payload: { mealType: 'LUNCH', items: 'أرز وخضار', amount: 'ALL', note: 'أكل الوجبة كاملة' },
  },
  { type: 'SLEEP', minutes: 780, duration: 60, payload: {} },
]

export const seedActivities: Activity[] = children.flatMap((child, c) =>
  workingDays.slice(0, ACTIVITY_DAYS).flatMap((day, d) => {
    if (!seedAttendance.some((a) => a.childId === child.id && dayInZone(a.checkInAt) === day)) return []
    const slots = (child.feedingInstructions ? infantDay : toddlerDay).filter(
      (slot) => slot.type !== 'PHOTO' || child.photoConsent,
    )
    return slots.flatMap((slot, s): Activity[] => {
      const occurredAt = at(day, slot.minutes + ((c * 3) % 20))
      const endedAt = slot.duration ? addMinutes(occurredAt, slot.duration) : null
      // Every few entries the teacher logs it later than 10 minutes.
      const recordedAt = addMinutes(endedAt ?? occurredAt, (c + s + d) % 6 === 0 ? 34 : 3)
      if (recordedAt > now) return []
      const { minutes: _minutes, duration: _duration, ...typed } = slot
      return [
        {
          consumedMl: null,
          ...typed,
          id: `ac-${c}-${d}-${s}`,
          childId: child.id,
          occurredAt: occurredAt.toISOString(),
          endedAt: endedAt?.toISOString() ?? null,
          recordedAt: recordedAt.toISOString(),
          recordedBy: recorder(child.id),
          deletedAt: null,
        } as Activity,
      ]
    })
  }),
)

export const seedMedicationAuths: MedicationAuth[] = children
  .filter((_, c) => c % 5 === 0)
  .flatMap((child, i) => [
    {
      id: `md-${i}-a`,
      childId: child.id,
      medication: 'باراسيتامول',
      dosage: '5 مل عند الحاجة',
      startDate: dayInZone(subDays(now, 2)),
      endDate: dayInZone(addDays(now, 5)),
      approvedBy: primaryGuardian(child.id),
      revokedAt: null,
    },
    {
      id: `md-${i}-b`,
      childId: child.id,
      medication: 'مضاد حيوي',
      dosage: '2.5 مل مرتين يوميًا',
      startDate: dayInZone(subDays(now, 40)),
      endDate: dayInZone(subDays(now, 33)),
      approvedBy: primaryGuardian(child.id),
      revokedAt: i % 2 ? subDays(now, 36).toISOString() : null,
    },
  ])

export const seedReports: Report[] = children.flatMap((child, c) => [
  {
    id: `rp-${c}-d`,
    childId: child.id,
    period: 'DAILY' as const,
    fromDate: dayInZone(subDays(now, 1)),
    toDate: dayInZone(subDays(now, 1)),
    pdfUrl: null,
  },
  {
    id: `rp-${c}-w`,
    childId: child.id,
    period: 'WEEKLY' as const,
    fromDate: dayInZone(subDays(now, 9)),
    toDate: dayInZone(subDays(now, 3)),
    pdfUrl: null,
  },
])
