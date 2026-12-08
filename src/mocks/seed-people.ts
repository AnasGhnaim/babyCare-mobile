// Copied from babycare-web/src/mocks (import paths only). Mobile changes live in seed-mobile.ts.
import { subMonths } from 'date-fns'
import type { NurseryMember, User } from '@/features/auth/types'
import type { AuthorizedPickup, Child, ChildGuardian, TeacherAssignment } from '@/features/children/types'
import type { Room } from '@/features/nursery/types'
import { dayInZone } from '@/lib/format'
import { seedMembers, testEmail } from './seed'

/** Deterministic: the same data on every reload. n-5 was just onboarded, so it is empty. */
const sizes: Record<string, { children: number; staff: number }> = {
  'n-1': { children: 52, staff: 11 },
  'n-2': { children: 24, staff: 5 },
  'n-3': { children: 18, staff: 4 },
  'n-4': { children: 118, staff: 22 },
  'n-6': { children: 96, staff: 19 },
  'n-7': { children: 61, staff: 12 },
  'n-8': { children: 73, staff: 14 },
}

const girls = ['سارة', 'ليان', 'جود', 'تالا', 'مريم', 'سلمى', 'زينة', 'حلا']
const boys = ['آدم', 'كرم', 'يوسف', 'عمر', 'ريان', 'زيد', 'جاد', 'حمزة']
const fathers = ['أحمد', 'خالد', 'محمود', 'رامي', 'سامر', 'طارق', 'فادي']
const mothers = ['رهام', 'آلاء', 'نادين', 'سهى', 'ميساء', 'ربى', 'شذى']
const families = ['العمري', 'الحوراني', 'قطيشات', 'الرواشدة', 'خوري', 'عبيدات', 'الشوابكة', 'النابلسي', 'بطاينة']
const teachers = ['إسراء', 'هديل', 'فرح', 'أسيل', 'غدير', 'رزان', 'بتول', 'ملاك', 'سجى']
const roomNames = ['غرفة الفراشات', 'غرفة النجوم', 'غرفة القمر', 'غرفة الغيوم', 'غرفة العصافير', 'غرفة الزهور', 'غرفة الشمس']
const allergies = ['حساسية من الفول السوداني', 'حساسية من الحليب', 'حساسية من البيض']

const ROOM_CAPACITY = 20
const ROOM_FILL = 17
const OLDEST_MONTHS = 54

const pick = <T>(list: T[], index: number): T => list[index % list.length]!
const phone = (prefix: string, index: number) => `+962${prefix}${String(index).padStart(7, '0')}`
const person = (id: string, phoneNumber: string, name: string): User => ({
  id,
  email: testEmail(id.replace(/^u-/, '')),
  phone: phoneNumber,
  name,
  locale: 'ar',
  platformRole: 'NONE',
})

export const seedRooms: Room[] = []
export const seedTeacherUsers: User[] = []
export const seedTeacherMembers: NurseryMember[] = []
export const seedChildren: Child[] = []
export const seedGuardianUsers: User[] = []
export const seedGuardians: ChildGuardian[] = []
export const seedAssignments: TeacherAssignment[] = []
export const seedPickups: AuthorizedPickup[] = []

function addTeachers(nurseryId: string, staff: number) {
  const existing = seedMembers.filter((m) => m.nurseryId === nurseryId).length
  for (let i = existing; i < staff; i++) {
    const n = seedTeacherUsers.length
    const user = person(`u-t-${n}`, phone('78', 1000 + n), `${pick(teachers, n)} ${pick(families, n * 2 + 1)}`)
    seedTeacherUsers.push(user)
    seedTeacherMembers.push({ id: `m-t-${n}`, nurseryId, userId: user.id, role: 'TEACHER', active: true })
  }
}

function addGuardians(child: Child, n: number, family: string, father: string) {
  const mother = person(`u-g-${n}-a`, phone('77', 1000 + n * 2), `${pick(mothers, n)} ${pick(families, n + 4)}`)
  seedGuardianUsers.push(mother)
  seedGuardians.push({ childId: child.id, userId: mother.id, relation: 'الأم', isPrimary: true })
  if (n % 2 === 0) {
    const user = person(`u-g-${n}-b`, phone('77', 1001 + n * 2), `${father} ${family}`)
    seedGuardianUsers.push(user)
    seedGuardians.push({ childId: child.id, userId: user.id, relation: 'الأب', isPrimary: false })
  }
  if (n % 3 === 0) {
    seedPickups.push({
      id: `pk-${n}`,
      childId: child.id,
      name: `${pick(mothers, n + 3)} ${family}`,
      relation: 'الجدة',
      phone: phone('79', 5000 + n),
      removedAt: null,
    })
  }
}

for (const [nurseryId, { children, staff }] of Object.entries(sizes)) {
  addTeachers(nurseryId, staff)
  const teacherIds = [...seedMembers, ...seedTeacherMembers]
    .filter((m) => m.nurseryId === nurseryId && m.role === 'TEACHER')
    .map((m) => m.id)
  const rooms = Array.from({ length: Math.ceil(children / ROOM_FILL) }, (_, i) => ({
    id: `r-${nurseryId}-${i}`,
    nurseryId,
    name: pick(roomNames, i),
    capacity: ROOM_CAPACITY,
  }))
  seedRooms.push(...rooms)

  for (let i = 0; i < children; i++) {
    const n = seedChildren.length
    const family = pick(families, n)
    const father = pick(fathers, n * 3 + 1)
    // Youngest children first, so each room holds one age group.
    const months = 3 + Math.floor((i / children) * (OLDEST_MONTHS - 3))
    const child: Child = {
      id: `c-${n}`,
      nurseryId,
      roomId: rooms[Math.floor(i / ROOM_FILL)]!.id,
      name: `${pick(n % 2 ? girls : boys, n >> 1)} ${father} ${family}`,
      birthDate: dayInZone(subMonths(new Date(), months)),
      photoUrl: null,
      allergies: n % 9 === 4 ? pick(allergies, n) : '',
      medicalNotes: n % 13 === 5 ? 'ربو خفيف، البخاخ في الحقيبة.' : '',
      feedingInstructions: months < 12 ? 'حليب صناعي 150 مل كل 3 ساعات.' : '',
      photoConsent: n % 7 !== 3,
      archivedAt: null,
    }
    seedChildren.push(child)
    addGuardians(child, n, family, father)
    const primary = pick(teacherIds, Math.floor(i / 6))
    const backup = pick(teacherIds, Math.floor(i / 6) + 1)
    seedAssignments.push({ childId: child.id, memberId: primary, kind: 'PRIMARY' })
    if (n % 2 && backup !== primary) seedAssignments.push({ childId: child.id, memberId: backup, kind: 'BACKUP' })
  }
}
