import { randomUUID } from 'expo-crypto'
import type { Locale } from '@/lib/locale'
import { ApiError } from '@/lib/api-error'
import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import {
  currentPhone,
  currentUser,
  findUserByPhone,
  guardianChildren,
  mockToken,
  teacherMembership,
} from '@/mocks/session'
import {
  profileSchema,
  requestOtpSchema,
  verifyOtpSchema,
  type Invitation,
  type InvitationItem,
  type Me,
  type MobileRole,
  type ProfileInput,
  type RequestOtpInput,
  type User,
  type VerifyOtpInput,
} from './types'

const MOCK_OTP = '123456'

/** TEACHER/PARENT invitations are accepted in the mobile app; ADMIN ones on the web. */
const mobileInvitations = (phone: string) =>
  db.invitations.filter((i) => i.phone === phone && i.role !== 'ADMIN' && !i.acceptedAt)

const isExpired = (invitation: Invitation) => new Date(invitation.expiresAt) < new Date()

const pendingInvitations = (phone: string) => mobileInvitations(phone).filter((i) => !isExpired(i))

function rolesOf(user: User | undefined): MobileRole[] {
  if (!user) return []
  const roles: MobileRole[] = []
  if (teacherMembership(user.id)) roles.push('TEACHER')
  if (guardianChildren(user.id).length) roles.push('PARENT')
  return roles
}

/** Admins and the super admin use the web dashboard. */
const isWebAccount = (user: User) =>
  user.platformRole === 'SUPER_ADMIN' || db.members.some((m) => m.userId === user.id && m.role === 'ADMIN' && m.active)

const nurseryName = (id: string) => db.nurseries.find((n) => n.id === id)?.name ?? ''

function toItem(invitation: Invitation): InvitationItem {
  return {
    ...invitation,
    nurseryName: nurseryName(invitation.nurseryId),
    childName: db.children.find((c) => c.id === invitation.childId)?.name ?? null,
  }
}

function buildMe(phone: string): Me {
  const user = findUserByPhone(phone)
  const roles = rolesOf(user)
  const invitations = pendingInvitations(phone).map(toItem)
  if (!roles.length && !invitations.length) {
    // e.g. a deactivated teacher, or an admin who should use the web dashboard.
    throw new ApiError(user && isWebAccount(user) ? 'webOnly' : 'notRegistered', 403)
  }

  const member = user ? teacherMembership(user.id) : undefined
  const nurseryIds = new Set([
    ...(member ? [member.nurseryId] : []),
    ...(user ? guardianChildren(user.id).map((c) => c.nurseryId) : []),
  ])
  const suspended =
    nurseryIds.size > 0 &&
    [...nurseryIds].every((id) => db.nurseries.find((n) => n.id === id)?.status === 'SUSPENDED')

  return {
    phone,
    user: user ? { ...user } : null,
    roles,
    teacher: member
      ? {
          memberId: member.id,
          nurseryId: member.nurseryId,
          nurseryName: nurseryName(member.nurseryId),
          timezone: db.nurseries.find((n) => n.id === member.nurseryId)?.timezone ?? 'Asia/Amman',
        }
      : null,
    invitations,
    suspended,
  }
}

export async function requestOtp(input: RequestOtpInput): Promise<{ phone: string }> {
  const { phone } = requestOtpSchema.parse(input)
  await delay()
  // Expired invitations still get a code: the precise reason is shown after verification.
  if (!findUserByPhone(phone) && !mobileInvitations(phone).length) throw new ApiError('notRegistered', 404)
  return { phone }
}

/** Returns the auth token. */
export async function verifyOtp(input: VerifyOtpInput): Promise<string> {
  const { phone, code } = verifyOtpSchema.parse(input)
  await delay()
  if (code !== MOCK_OTP) throw new ApiError('invalidOtp', 400)

  const user = findUserByPhone(phone)
  const roles = rolesOf(user)
  if (!roles.length && !pendingInvitations(phone).length) {
    if (mobileInvitations(phone).length) throw new ApiError('invitationExpired', 410)
    if (user && isWebAccount(user)) throw new ApiError('webOnly', 403)
    throw new ApiError('notRegistered', 404)
  }
  return mockToken(phone)
}

export async function getMe(): Promise<Me> {
  await delay(250)
  return buildMe(currentPhone())
}

export async function acceptInvitation(id: string): Promise<Me> {
  await delay()
  const phone = currentPhone()
  const invitation = mobileInvitations(phone).find((i) => i.id === id)
  // Withdrawn (deleted) or expired invitations can no longer be accepted.
  if (!invitation || isExpired(invitation)) throw new ApiError('invitationExpired', 410)

  let user = findUserByPhone(phone)
  if (!user) {
    user = { id: randomUUID(), phone, name: '', locale: 'ar', platformRole: 'NONE' }
    db.users.push(user)
  }
  if (invitation.role === 'TEACHER') {
    if (!teacherMembership(user.id)) {
      db.members.push({ id: randomUUID(), nurseryId: invitation.nurseryId, userId: user.id, role: 'TEACHER', active: true })
    }
  } else if (invitation.childId && !db.guardians.some((g) => g.childId === invitation.childId && g.userId === user.id)) {
    db.guardians.push({ childId: invitation.childId, userId: user.id, relation: '', isPrimary: false })
  }
  invitation.acceptedAt = new Date().toISOString()
  return buildMe(phone)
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
