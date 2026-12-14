import { delay } from '@/mocks/delay'
import { db } from '@/mocks/db'
import { hasMockUser, requireTeacher } from '@/mocks/session'
import type { MyTeacherProfile } from './types'

/**
 * The teacher's profile as the admin recorded it. Null when there is none yet (teachers invited
 * before "Add teacher" existed). Medical notes and the degree file stay with the admin.
 */
export async function getMyTeacherProfile(): Promise<MyTeacherProfile | null> {
  if (!hasMockUser()) return null
  await delay(250)
  const { member } = requireTeacher()
  const profile = db.teacherProfiles.find((p) => p.memberId === member.id)
  if (!profile) return null
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    birthDate: profile.birthDate,
    degree: profile.degree,
    address: profile.address,
    roomName: db.rooms.find((r) => r.id === profile.roomId)?.name ?? null,
  }
}
