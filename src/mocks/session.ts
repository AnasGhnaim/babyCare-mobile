import { useSessionStore } from '@/features/auth/store'
import type { Child } from '@/features/children/types'
import { ApiError } from '@/lib/api-error'
import { db } from './db'

const TOKEN_PREFIX = 'mock.'

/** What the real API derives from the auth token: the signed-in user. */
export const mockToken = (userId: string) => TOKEN_PREFIX + userId

/**
 * A real API token is not `mock.<userId>`, so it has no row in the mock database.
 * Lists treat that as empty; a missing session is still unauthorized.
 */
export function hasMockUser() {
  const token = useSessionStore.getState().token
  if (!token?.startsWith(TOKEN_PREFIX)) return false
  return db.users.some((user) => user.id === token.slice(TOKEN_PREFIX.length))
}

export function currentUserId() {
  const token = useSessionStore.getState().token
  if (!token?.startsWith(TOKEN_PREFIX)) throw new ApiError(token ? 'notFound' : 'unauthorized', token ? 404 : 401)
  return token.slice(TOKEN_PREFIX.length)
}

/** Emails are stored lower-case. */
export const findUserByEmail = (email: string) => db.users.find((u) => u.email === email)

export function currentUser() {
  const user = db.users.find((u) => u.id === currentUserId())
  if (!user) throw new ApiError('unauthorized', 401)
  return user
}

export const teacherMembership = (userId: string) =>
  db.members.find((m) => m.userId === userId && m.role === 'TEACHER' && m.active)

const assertActiveNursery = (nurseryId: string) => {
  if (db.nurseries.find((n) => n.id === nurseryId)?.status === 'SUSPENDED') {
    throw new ApiError('nurserySuspended', 403)
  }
}

/** The signed-in teacher's membership. Refused while the nursery is suspended. */
export function requireTeacher() {
  const user = currentUser()
  const member = teacherMembership(user.id)
  if (!member) throw new ApiError('unauthorized', 403)
  assertActiveNursery(member.nurseryId)
  return { user, member }
}

/** Children (not archived) the user is a guardian of. */
export function guardianChildren(userId: string): Child[] {
  const ids = new Set(db.guardians.filter((g) => g.userId === userId).map((g) => g.childId))
  return db.children.filter((c) => ids.has(c.id) && !c.archivedAt)
}

/** Parent access to one child. Other children look like they do not exist. */
export function requireGuardianOf(childId: string) {
  const user = currentUser()
  const child = guardianChildren(user.id).find((c) => c.id === childId)
  if (!child) throw new ApiError('notFound', 404)
  assertActiveNursery(child.nurseryId)
  return { user, child }
}

/** Teacher access to one child of their nursery (all children, not only assigned ones). */
export function requireTeacherChild(childId: string) {
  const { user, member } = requireTeacher()
  const child = db.children.find((c) => c.id === childId && c.nurseryId === member.nurseryId)
  if (!child) throw new ApiError('notFound', 404)
  if (child.archivedAt) throw new ApiError('childArchived', 409)
  return { user, member, child }
}
