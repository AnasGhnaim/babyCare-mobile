// Copied from babycare-web/src/mocks (import paths only). Mobile changes live in seed-mobile.ts.
import { subYears } from 'date-fns'
import type { TeacherProfile } from '@/features/staff/types'
import { dayInZone } from '@/lib/format'
import { seedMembers, seedUsers } from './seed'
import { mobileAssignments, mobileChildren, mobileMembers, mobileUsers } from './seed-mobile'
import { seedAssignments, seedChildren, seedRooms, seedTeacherMembers, seedTeacherUsers } from './seed-people'

const degrees = ['بكالوريوس تربية الطفل', 'بكالوريوس معلم صف', 'بكالوريوس علم النفس', 'بكالوريوس رياض الأطفال']
const addresses = ['عمّان - خلدا', 'عمّان - الجبيهة', 'عمّان - مرج الحمام', 'الزرقاء - الزرقاء الجديدة', 'السلط - البقعة', 'عمّان - طبربور']
const pick = <T>(list: T[], index: number): T => list[index % list.length]!

const members = [...seedMembers, ...seedTeacherMembers, ...mobileMembers].filter((m) => m.role === 'TEACHER')
const users = [...seedUsers, ...seedTeacherUsers, ...mobileUsers]
const assignments = [...seedAssignments, ...mobileAssignments]

/** The room of a teacher's first primary child, else the nursery's first room. */
function roomOf(memberId: string, nurseryId: string) {
  const primary = assignments.find((a) => a.memberId === memberId && a.kind === 'PRIMARY')
  const child = [...seedChildren, ...mobileChildren].find((c) => c.id === primary?.childId)
  return child?.roomId ?? seedRooms.find((r) => r.nurseryId === nurseryId)?.id ?? null
}

/** Deterministic profiles for every seeded teacher; names split from the user's name. */
export const seedTeacherProfiles: TeacherProfile[] = members.map((member, n) => {
  const name = users.find((u) => u.id === member.userId)?.name ?? ''
  const [firstName = '', ...rest] = name.split(' ')
  return {
    memberId: member.id,
    firstName,
    lastName: rest.join(' '),
    birthDate: dayInZone(subYears(new Date(), 23 + (n % 15))),
    degree: pick(degrees, n),
    address: pick(addresses, n * 5),
    degreeFile: null,
    medicalNotes: n % 6 === 2 ? 'ربو خفيف، تحمل بخاخًا.' : '',
    roomId: roomOf(member.id, member.nurseryId),
  }
})
