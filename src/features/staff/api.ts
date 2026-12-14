import { teacherViewsControllerProfile } from '@/api/generated/teacher/teacher'
import type { MyTeacherProfile } from './types'

/**
 * The teacher's profile as the admin recorded it. Null when there is none yet.
 * Medical notes and the degree file stay with the admin.
 */
export async function getMyTeacherProfile(): Promise<MyTeacherProfile | null> {
  return teacherViewsControllerProfile()
}
