import type { NotificationCategory } from '@/features/notifications/types'
import { MOCK_PASSWORD, seedInvitations, seedMembers, seedNurseries, seedUsers } from './seed'
import {
  acceptedWebInvitations,
  mobileActivities,
  mobileAssignments,
  mobileAttendance,
  mobileChildren,
  mobileGuardians,
  mobileInvitations,
  mobileMedicationAuths,
  mobileMembers,
  mobileNotifications,
  mobilePickups,
  mobileReports,
  mobileUsers,
} from './seed-mobile'
import {
  seedAssignments,
  seedChildren,
  seedGuardians,
  seedGuardianUsers,
  seedPickups,
  seedRooms,
  seedTeacherMembers,
  seedTeacherUsers,
} from './seed-people'
import { seedActivities, seedAttendance, seedMedicationAuths, seedReports } from './seed-records'
import { seedTeacherProfiles } from './seed-staff'

// Hermes may not ship structuredClone; the seed is plain JSON data.
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const invitations = clone([...seedInvitations, ...mobileInvitations]).map((i) => ({
  ...i,
  acceptedAt: acceptedWebInvitations[i.id] ?? i.acceptedAt,
}))

const users = clone([...seedUsers, ...seedTeacherUsers, ...seedGuardianUsers, ...mobileUsers])

/**
 * In-memory database, same shape as the web's (billing left out: mobile never reads it).
 * Resets when the app restarts. Only src/features/<feature>/api.ts may touch it.
 */
export const db = {
  users,
  /** Password per user id. Mock-only: the real API keeps a hash and never returns it. */
  credentials: new Map(users.map((u) => [u.id, MOCK_PASSWORD])),
  nurseries: clone(seedNurseries),
  members: clone([...seedMembers, ...seedTeacherMembers, ...mobileMembers]),
  /** Teachers only; admins have no profile. */
  teacherProfiles: clone(seedTeacherProfiles),
  invitations,
  rooms: clone(seedRooms),
  children: clone([...seedChildren, ...mobileChildren]),
  guardians: clone([...seedGuardians, ...mobileGuardians]),
  assignments: clone([...seedAssignments, ...mobileAssignments]),
  pickups: clone([...seedPickups, ...mobilePickups]),
  attendance: clone([...seedAttendance, ...mobileAttendance]),
  activities: clone([...seedActivities, ...mobileActivities]),
  medicationAuths: clone([...seedMedicationAuths, ...mobileMedicationAuths]),
  reports: clone([...seedReports, ...mobileReports]),
  notifications: clone(mobileNotifications),
  /** Muted notification categories per user. */
  mutedCategories: {} as Record<string, NotificationCategory[]>,
}
