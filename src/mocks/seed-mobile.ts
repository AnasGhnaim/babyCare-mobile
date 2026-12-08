// Mobile demo data on top of the web seed; the web copies it (same ids and times), without notifications.
// Accounts (password babycare123, emails @babycare.test):
//   teacher1  دانا عودة — teacher in n-1 (web seed u-teacher-1)
//   teacher2  سلمى النابلسي — teacher in n-1 AND mother of جود (role picker)
//   parent1   رهام الخطيب — mother of ليان and آدم, rich day today
//   parent2   pending PARENT invitation (no account yet)
//   teacher3  pending TEACHER invitation (no account yet)
//   parent4   father in suspended n-3
//   parent5   expired PARENT invitation
import { addDays, addMinutes, subDays, subMinutes } from 'date-fns'
import type { Activity } from '@/features/activities/types'
import type { Attendance } from '@/features/attendance/types'
import type { Invitation, NurseryMember, User } from '@/features/auth/types'
import type { AuthorizedPickup, Child, ChildGuardian, TeacherAssignment } from '@/features/children/types'
import type { MedicationAuth } from '@/features/medications/types'
import type { AppNotification } from '@/features/notifications/types'
import type { Report } from '@/features/reports/types'
import { dayInZone, todayInZone } from '@/lib/format'
import { testEmail } from './seed'
import { seedChildren } from './seed-people'
import { at, workingDays } from './seed-records'

const now = new Date()
const today = todayInZone()
const user = (id: string, email: string, phone: string, name: string): User => ({
  id,
  email: testEmail(email),
  phone,
  name,
  locale: 'ar',
  platformRole: 'NONE',
})
const monthsAgo = (months: number) => dayInZone(subDays(now, Math.round(months * 30.44)))

// ── People ──────────────────────────────────────────────────────────────────
export const mobileUsers: User[] = [
  user('u-teacher-2', 'teacher2', '+962790000302', 'سلمى النابلسي'),
  user('u-parent-1', 'parent1', '+962790000401', 'رهام الخطيب'),
  user('u-parent-1-b', 'parent1b', '+962770000411', 'أحمد العمري'),
  user('u-parent-4', 'parent4', '+962790000404', 'طارق الزعبي'),
]

export const mobileMembers: NurseryMember[] = [
  { id: 'm-t2', nurseryId: 'n-1', userId: 'u-teacher-2', role: 'TEACHER', active: true },
]

/** Web invitation i-2 (0302, TEACHER) is accepted: 0302 is now teacher + parent. */
export const acceptedWebInvitations: Record<string, string> = { 'i-2': subDays(now, 30).toISOString() }

export const mobileInvitations: Invitation[] = [
  {
    id: 'i-m-1',
    nurseryId: 'n-1',
    email: testEmail('parent2'),
    phone: '+962790000402',
    role: 'PARENT',
    childId: 'c-2',
    expiresAt: addDays(now, 5).toISOString(),
    acceptedAt: null,
    invitedBy: 'u-admin-1',
  },
  {
    id: 'i-m-2',
    nurseryId: 'n-1',
    email: testEmail('teacher3'),
    phone: '+962790000403',
    role: 'TEACHER',
    expiresAt: addDays(now, 6).toISOString(),
    acceptedAt: null,
    invitedBy: 'u-admin-1',
  },
  {
    id: 'i-m-3',
    nurseryId: 'n-1',
    email: testEmail('parent5'),
    phone: '+962790000405',
    role: 'PARENT',
    childId: 'c-3',
    expiresAt: subDays(now, 2).toISOString(),
    acceptedAt: null,
    invitedBy: 'u-admin-1',
  },
]

const child = (id: string, roomId: string, name: string, months: number, extra?: Partial<Child>): Child => ({
  id,
  nurseryId: 'n-1',
  roomId,
  name,
  birthDate: monthsAgo(months),
  photoUrl: null,
  allergies: '',
  medicalNotes: '',
  feedingInstructions: '',
  photoConsent: true,
  archivedAt: null,
  ...extra,
})

export const mobileChildren: Child[] = [
  child('c-m-lian', 'r-n-1-1', 'ليان أحمد العمري', 20, {
    allergies: 'حساسية من البيض',
    feedingInstructions: 'حليب صناعي 150 مل بعد القيلولة.',
    medicalNotes: 'تنام بدون وسادة.',
  }),
  child('c-m-adam', 'r-n-1-0', 'آدم أحمد العمري', 8, { feedingInstructions: 'حليب صناعي 150 مل كل 3 ساعات.' }),
  child('c-m-jood', 'r-n-1-2', 'جود رامي النابلسي', 30),
]

const suspendedChildId = seedChildren.find((c) => c.nurseryId === 'n-3')!.id

export const mobileGuardians: ChildGuardian[] = [
  { childId: 'c-m-lian', userId: 'u-parent-1', relation: 'الأم', isPrimary: true },
  { childId: 'c-m-lian', userId: 'u-parent-1-b', relation: 'الأب', isPrimary: false },
  { childId: 'c-m-adam', userId: 'u-parent-1', relation: 'الأم', isPrimary: true },
  { childId: 'c-m-adam', userId: 'u-parent-1-b', relation: 'الأب', isPrimary: false },
  { childId: 'c-m-jood', userId: 'u-teacher-2', relation: 'الأم', isPrimary: true },
  { childId: suspendedChildId, userId: 'u-parent-4', relation: 'الأب', isPrimary: false },
]

export const mobileAssignments: TeacherAssignment[] = [
  { childId: 'c-m-lian', memberId: 'm-t2', kind: 'PRIMARY' },
  { childId: 'c-m-lian', memberId: 'm-5', kind: 'BACKUP' },
  { childId: 'c-m-adam', memberId: 'm-t2', kind: 'PRIMARY' },
  { childId: 'c-m-adam', memberId: 'm-5', kind: 'BACKUP' },
  { childId: 'c-m-jood', memberId: 'm-5', kind: 'PRIMARY' },
]

export const mobilePickups: AuthorizedPickup[] = [
  ...['c-m-lian', 'c-m-adam'].flatMap((childId) => [
    { id: `pk-${childId}-1`, childId, name: 'نورة العمري', relation: 'الجدة', phone: '+962790005401', removedAt: null },
    {
      id: `pk-${childId}-2`,
      childId,
      name: 'سامي الخطيب',
      relation: 'الخال',
      phone: '+962780005402',
      removedAt: subDays(now, 10).toISOString(),
    },
  ]),
]

// ── Today and the last few working days ─────────────────────────────────────
/**
 * Arrival 7:45 on the nursery clock. Before 2 pm the day is shifted so the demo
 * always has a few hours of history; entries still in the future are dropped.
 */
const DAY_START = 7 * 60 + 45
function arrival(day: string) {
  const fixed = at(day, DAY_START)
  if (day !== today || now.getTime() - fixed.getTime() > 6 * 60 * 60_000) return fixed
  const shifted = subMinutes(now, 6 * 60)
  return dayInZone(shifted) === today ? shifted : at(today, 5)
}

let seq = 0
type Draft = Omit<Activity, 'id' | 'childId' | 'recordedBy' | 'deletedAt' | 'recordedAt' | 'endedAt' | 'consumedMl' | 'occurredAt'> & {
  offset: number
  duration?: number | 'open'
  lateBy?: number
  consumedMl?: number
}

function build(childId: string, recordedBy: string, start: Date, drafts: Draft[]): Activity[] {
  return drafts.flatMap(({ offset, duration, lateBy, consumedMl, ...rest }): Activity[] => {
    const occurredAt = addMinutes(start, offset)
    const endedAt = typeof duration === 'number' ? addMinutes(occurredAt, duration) : null
    const recordedAt = addMinutes(endedAt ?? occurredAt, lateBy ?? 2)
    if (recordedAt > now) return []
    // Open sleep: only while the nursery day is still running.
    if (duration === 'open' && now.getTime() - occurredAt.getTime() > 3 * 60 * 60_000) return []
    return [
      {
        ...rest,
        id: `ac-m-${++seq}`,
        childId,
        occurredAt: occurredAt.toISOString(),
        endedAt: endedAt?.toISOString() ?? null,
        recordedAt: recordedAt.toISOString(),
        recordedBy,
        consumedMl: consumedMl ?? null,
        deletedAt: null,
      } as Activity,
    ]
  })
}

const photo = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`

const lianDay = (dayIndex: number): Draft[] => [
  {
    type: 'MEAL',
    offset: 45,
    payload: { mealType: 'BREAKFAST', items: 'لبنة وخبز وخيار', amount: dayIndex ? 'MOST' : 'ALL' },
  },
  { type: 'DIAPER', offset: 90, payload: { kind: 'WET' } },
  { type: 'SLEEP', offset: 105, duration: 90, payload: {} },
  { type: 'PHOTO', offset: 210, payload: { photoUrls: [photo(`lian-${dayIndex}-a`), photo(`lian-${dayIndex}-b`)], caption: 'نشاط الرسم' } },
  { type: 'MEDICATION', offset: 225, payload: { medicationAuthId: 'md-m-lian-active', doseGiven: '5 مل' } },
  {
    type: 'FEEDING',
    offset: 270,
    consumedMl: 120,
    payload: { milkType: 'FORMULA', offeredMl: 150, note: 'شربت ببطء' },
  },
  // Logged 35 minutes late → "recorded late" badge.
  { type: 'DIAPER', offset: 315, lateBy: 35, payload: { kind: 'DIRTY' } },
  { type: 'MEAL', offset: 330, payload: { mealType: 'LUNCH', items: 'أرز ودجاج وخضار', amount: 'MOST' } },
]

const adamDay = (dayIndex: number): Draft[] => [
  { type: 'FEEDING', offset: 50, consumedMl: 150, payload: { milkType: 'FORMULA', offeredMl: 150 } },
  { type: 'DIAPER', offset: 95, payload: { kind: 'WET' } },
  { type: 'SLEEP', offset: 120, duration: 70, payload: {} },
  { type: 'FEEDING', offset: 230, consumedMl: 90, payload: { milkType: 'FORMULA', offeredMl: 150 } },
  {
    type: 'HEALTH',
    offset: 250,
    payload: { temperatureC: 37.6, symptoms: ['RUNNY_NOSE'], note: 'رشح خفيف، نتابع الحرارة' },
  },
  { type: 'DIAPER', offset: 275, payload: { kind: 'BOTH' } },
  // Today he is asleep right now ("Sleeping since …").
  { type: 'SLEEP', offset: 300, duration: dayIndex ? 60 : 'open', payload: {} },
]

const joodDay: Draft[] = [
  { type: 'MEAL', offset: 50, payload: { mealType: 'BREAKFAST', items: 'زعتر وزيت', amount: 'HALF' } },
  { type: 'SLEEP', offset: 200, duration: 60, payload: {} },
]

const DEMO_DAYS = 4
const demoDays = (workingDays.includes(today) ? workingDays : [today, ...workingDays]).slice(0, DEMO_DAYS)

export const mobileAttendance: Attendance[] = []
export const mobileActivities: Activity[] = []

demoDays.forEach((day, d) => {
  const isToday = day === today
  for (const [childId, minutesLate, drafts] of [
    ['c-m-lian', 0, lianDay(d)],
    ['c-m-adam', 5, adamDay(d)],
    ['c-m-jood', 20, joodDay],
  ] as const) {
    const start = addMinutes(arrival(day), minutesLate)
    if (start > now) continue
    const isOwnChild = childId === 'c-m-jood'
    // Past days: father, grandmother, then mother collect; today they are still at the nursery.
    // Jood (سلمى's daughter) is always collected by her mother.
    const collector = isToday
      ? null
      : isOwnChild
        ? 'u-teacher-2'
        : (['u-parent-1-b', 'pickup', 'u-parent-1'] as const)[d % 3]!
    const recordedBy = isOwnChild ? 'u-teacher-1' : 'u-teacher-2'
    mobileAttendance.push({
      id: `at-m-${childId}-${d}`,
      childId,
      checkInAt: start.toISOString(),
      checkInBy: recordedBy,
      checkOutAt: collector ? at(day, 15 * 60 + 10).toISOString() : null,
      checkOutBy: collector ? recordedBy : null,
      pickupId: collector === 'pickup' ? `pk-${childId}-1` : null,
      collectedByUserId: collector && collector !== 'pickup' ? collector : null,
    })
    mobileActivities.push(...build(childId, recordedBy, start, drafts))
  }
})

// ── Medications, reports, notifications ─────────────────────────────────────
export const mobileMedicationAuths: MedicationAuth[] = [
  {
    id: 'md-m-lian-active',
    childId: 'c-m-lian',
    medication: 'شراب خافض حرارة',
    dosage: '5 مل بعد الغداء',
    startDate: dayInZone(subDays(now, 3)),
    endDate: dayInZone(addDays(now, 2)),
    approvedBy: 'u-parent-1',
    revokedAt: null,
  },
  {
    id: 'md-m-lian-ended',
    childId: 'c-m-lian',
    medication: 'قطرة أنف ملحية',
    dosage: 'قطرتان صباحًا',
    startDate: dayInZone(subDays(now, 20)),
    endDate: dayInZone(subDays(now, 15)),
    approvedBy: 'u-parent-1-b',
    revokedAt: null,
  },
  {
    id: 'md-m-adam-upcoming',
    childId: 'c-m-adam',
    medication: 'فيتامين د',
    dosage: '400 وحدة مع الرضعة الأولى',
    startDate: dayInZone(addDays(now, 1)),
    endDate: dayInZone(addDays(now, 30)),
    approvedBy: 'u-parent-1',
    revokedAt: null,
  },
  {
    id: 'md-m-adam-revoked',
    childId: 'c-m-adam',
    medication: 'مضاد حيوي',
    dosage: '2.5 مل مرتين يوميًا',
    startDate: dayInZone(subDays(now, 6)),
    endDate: dayInZone(addDays(now, 1)),
    approvedBy: 'u-parent-1',
    revokedAt: subDays(now, 4).toISOString(),
  },
]

const SAMPLE_PDF = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'

export const mobileReports: Report[] = ['c-m-lian', 'c-m-adam'].flatMap((childId) => [
  {
    id: `rp-m-${childId}-d0`,
    childId,
    period: 'DAILY' as const,
    fromDate: dayInZone(subDays(now, 1)),
    toDate: dayInZone(subDays(now, 1)),
    pdfUrl: null,
  },
  {
    id: `rp-m-${childId}-d1`,
    childId,
    period: 'DAILY' as const,
    fromDate: dayInZone(subDays(now, 2)),
    toDate: dayInZone(subDays(now, 2)),
    pdfUrl: SAMPLE_PDF,
  },
  {
    id: `rp-m-${childId}-w`,
    childId,
    period: 'WEEKLY' as const,
    fromDate: dayInZone(subDays(now, 9)),
    toDate: dayInZone(subDays(now, 3)),
    pdfUrl: SAMPLE_PDF,
  },
])

const note = (
  id: string,
  childId: string | null,
  category: AppNotification['category'],
  messageKey: string,
  params: Record<string, string>,
  minutesAgo: number,
  read = false,
): AppNotification => ({
  id,
  userId: 'u-parent-1',
  childId,
  category,
  messageKey,
  params,
  createdAt: subMinutes(now, minutesAgo).toISOString(),
  readAt: read ? subMinutes(now, minutesAgo - 5).toISOString() : null,
})

export const mobileNotifications: AppNotification[] = [
  note('nt-m-1', 'c-m-lian', 'ATTENDANCE', 'checkedIn', { child: 'ليان' }, 330, true),
  note('nt-m-2', 'c-m-adam', 'ATTENDANCE', 'checkedIn', { child: 'آدم' }, 325, true),
  note('nt-m-3', 'c-m-lian', 'PHOTOS', 'newPhotos', { child: 'ليان' }, 120),
  note('nt-m-4', 'c-m-lian', 'MEDICATIONS', 'doseGiven', { child: 'ليان', medication: 'شراب خافض حرارة' }, 100),
  note('nt-m-5', 'c-m-adam', 'ACTIVITIES', 'healthNote', { child: 'آدم' }, 70),
  note('nt-m-6', 'c-m-lian', 'REPORTS', 'reportReady', { child: 'ليان' }, 60 * 26, true),
]
