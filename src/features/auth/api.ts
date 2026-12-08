import { randomUUID } from 'expo-crypto'
import type { Locale } from '@/lib/locale'
import { toBrand } from '@/features/nursery/types'
import { ApiError } from '@/lib/api-error'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import { currentUser, findUserByEmail, guardianChildren, mockToken, teacherMembership } from '@/mocks/session'
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  signUpSchema,
  type ChangePasswordInput,
  type ForgotPasswordInput,
  type Invitation,
  type LoginInput,
  type Me,
  type MobileRole,
  type ProfileInput,
  type SignUpInput,
  type User,
} from './types'

const isExpired = (invitation: Invitation) => new Date(invitation.expiresAt) < new Date()

/** Pending (not accepted) invitations for an email; withdrawn ones no longer exist. */
const pendingFor = (email: string) => db.invitations.filter((i) => i.email === email && !i.acceptedAt)

/** TEACHER/PARENT invitations are accepted in the mobile app; ADMIN ones on the web. */
const mobileInvitations = (email: string) => pendingFor(email).filter((i) => i.role !== 'ADMIN')

function rolesOf(user: User): MobileRole[] {
  const roles: MobileRole[] = []
  if (teacherMembership(user.id)) roles.push('TEACHER')
  if (guardianChildren(user.id).length) roles.push('PARENT')
  return roles
}

/** Admins and the super admin use the web dashboard. */
const isWebAccount = (user: User) =>
  user.platformRole === 'SUPER_ADMIN' || db.members.some((m) => m.userId === user.id && m.role === 'ADMIN' && m.active)

const nurseryOf = (id: string) => db.nurseries.find((n) => n.id === id)

/**
 * TEACHER: "Add teacher" on the web already created the member, profile and assignments for this
 * user, so the account is only linked. PARENT: becomes a guardian of the invited child.
 */
function accept(invitation: Invitation, user: User) {
  if (invitation.role === 'TEACHER') {
    const member = db.members.find((m) => m.userId === user.id && m.nurseryId === invitation.nurseryId && m.role === 'TEACHER')
    if (!member) {
      // Invitations sent before "Add teacher" existed have no member yet.
      db.members.push({ id: randomUUID(), nurseryId: invitation.nurseryId, userId: user.id, role: 'TEACHER', active: true })
    }
  } else if (invitation.childId && !db.guardians.some((g) => g.childId === invitation.childId && g.userId === user.id)) {
    db.guardians.push({ childId: invitation.childId, userId: user.id, relation: '', isPrimary: false })
  }
  invitation.acceptedAt = new Date().toISOString()
}

/** Signing in (or creating the account) accepts every pending, unexpired mobile invitation for the email. */
const acceptPending = (user: User) => {
  for (const invitation of mobileInvitations(user.email)) if (!isExpired(invitation)) accept(invitation, user)
}

/** Why a user with an account can't use the mobile app. */
function noRoleError(user: User) {
  if (isWebAccount(user)) return new ApiError('webOnly', 403)
  // An expired invitation is the only way in that's left.
  if (db.invitations.some((i) => i.email === user.email && i.role !== 'ADMIN' && !i.acceptedAt)) {
    return new ApiError('invitationExpired', 410)
  }
  // e.g. a deactivated teacher.
  return new ApiError('noInvitation', 403)
}

function buildMe(user: User): Me {
  const roles = rolesOf(user)
  if (!roles.length) throw noRoleError(user)

  const member = teacherMembership(user.id)
  const nurseryIds = new Set([...(member ? [member.nurseryId] : []), ...guardianChildren(user.id).map((c) => c.nurseryId)])
  const suspended = [...nurseryIds].every((id) => nurseryOf(id)?.status === 'SUSPENDED')
  const nursery = member ? nurseryOf(member.nurseryId) : undefined

  return {
    user: { ...user },
    roles,
    teacher: member && nursery
      ? {
          memberId: member.id,
          nurseryId: member.nurseryId,
          nurseryName: nursery.name,
          timezone: nursery.timezone,
          brand: toBrand(nursery),
        }
      : null,
    suspended,
  }
}

/**
 * Returns the auth token. Unknown email and wrong password give the same error, so the form
 * doesn't reveal who has an account.
 */
export async function login(input: LoginInput): Promise<string> {
  const { email, password } = loginSchema.parse(input)
  await delay()
  const user = findUserByEmail(email)
  if (!user || db.credentials.get(user.id) !== password) throw new ApiError('invalidCredentials', 401)
  acceptPending(user)
  if (!rolesOf(user).length) throw noRoleError(user)
  return mockToken(user.id)
}

/** An invited person's first sign-in: creates the account from the pending invitation. Returns the token. */
export async function signUp(input: SignUpInput): Promise<string> {
  const { email, name, password } = signUpSchema.parse(input)
  await delay()
  // Teachers added on the web already have a user, but no password until they sign up here.
  const existing = findUserByEmail(email)
  if (existing && db.credentials.has(existing.id)) throw new ApiError('emailTaken', 409)
  const pending = pendingFor(email)
  const invitation = pending.find((i) => i.role !== 'ADMIN') ?? pending[0]
  if (!invitation) throw new ApiError('noInvitation', 404)
  // Owners create their account on the web.
  if (invitation.role === 'ADMIN') throw new ApiError('webOnly', 403)
  if (isExpired(invitation)) throw new ApiError('invitationExpired', 410)

  const user = existing ?? { id: randomUUID(), email, phone: invitation.phone, name, locale: 'ar', platformRole: 'NONE' }
  user.name = name
  if (!existing) db.users.push(user)
  db.credentials.set(user.id, password)
  acceptPending(user)
  return mockToken(user.id)
}

/** Always succeeds, so the form doesn't reveal who has an account. The API emails a reset link. */
export async function requestPasswordReset(input: ForgotPasswordInput): Promise<void> {
  forgotPasswordSchema.parse(input)
  await delay()
}

export async function changePassword(input: ChangePasswordInput): Promise<void> {
  const { currentPassword, password } = changePasswordSchema.parse(input)
  await delay()
  const user = currentUser()
  if (db.credentials.get(user.id) !== currentPassword) throw new ApiError('wrongPassword', 400)
  db.credentials.set(user.id, password)
}

export async function getMe(): Promise<Me> {
  await delay(250)
  return buildMe(currentUser())
}

export async function updateProfile(input: ProfileInput): Promise<User> {
  const { name } = profileSchema.parse(input)
  await delay()
  const user = currentUser()
  user.name = name
  return { ...user }
}

export async function updateLocale(locale: Locale): Promise<void> {
  await delay(150)
  currentUser().locale = locale
}
