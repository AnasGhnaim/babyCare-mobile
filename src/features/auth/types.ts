import { z } from 'zod'
import { JO_MOBILE, toE164 } from '@/lib/phone'
import { requiredText } from '@/lib/text-schema'

export const userSchema = z.object({
  id: z.string(),
  phone: z.string(),
  name: z.string(),
  locale: z.enum(['ar', 'en']),
  platformRole: z.enum(['NONE', 'SUPER_ADMIN']),
})
export type User = z.infer<typeof userSchema>

export const nurseryMemberSchema = z.object({
  id: z.string(),
  nurseryId: z.string(),
  userId: z.string(),
  role: z.enum(['ADMIN', 'TEACHER']),
  active: z.boolean(),
})
export type NurseryMember = z.infer<typeof nurseryMemberSchema>

export const invitationSchema = z.object({
  id: z.string(),
  nurseryId: z.string(),
  phone: z.string(),
  role: z.enum(['ADMIN', 'TEACHER', 'PARENT']),
  childId: z.string().optional(),
  expiresAt: z.string(),
  acceptedAt: z.string().nullable(),
  invitedBy: z.string(),
})
export type Invitation = z.infer<typeof invitationSchema>

/** Roles that can use the mobile app. */
export type MobileRole = 'TEACHER' | 'PARENT'

export interface InvitationItem extends Invitation {
  nurseryName: string
  childName: string | null
}

/** Who the signed-in phone is, and what it may do. */
export interface Me {
  phone: string
  /** Null until the first invitation is accepted. */
  user: User | null
  roles: MobileRole[]
  /** Set when the phone is an active teacher. */
  teacher: { memberId: string; nurseryId: string; nurseryName: string; timezone: string } | null
  /** Pending, unexpired TEACHER/PARENT invitations. */
  invitations: InvitationItem[]
  /** Every nursery the user belongs to (as teacher or parent) is suspended. */
  suspended: boolean
}

// Messages are i18n keys.
export const phoneSchema = z.string().regex(JO_MOBILE, 'validation.phone')

/** Accepts 079…, 79…, 00962…, +962…, Arabic-Indic digits. */
export const requestOtpSchema = z.object({ phone: z.string().transform(toE164).pipe(phoneSchema) })
export type RequestOtpInput = z.input<typeof requestOtpSchema>

export const otpCodeSchema = z.object({ code: z.string().regex(/^\d{6}$/, 'validation.otp') })

export const verifyOtpSchema = z.object({ phone: phoneSchema, code: otpCodeSchema.shape.code })
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>

export const profileSchema = z.object({ name: requiredText(80) })
export type ProfileInput = z.infer<typeof profileSchema>
