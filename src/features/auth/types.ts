import { z } from 'zod'
import { JO_MOBILE } from '@/lib/phone'
import { requiredText } from '@/lib/text-schema'
import type { NurseryBrand } from '@/features/nursery/types'

export const userSchema = z.object({
  id: z.string(),
  /** Sign-in identity, stored lower-case and unique. */
  email: z.string(),
  /** Contact number; not used to sign in. */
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
  /** The invited person creates their account with this email. */
  email: z.string(),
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

/** Who is signed in, and what they may do. */
export interface Me {
  user: User
  roles: MobileRole[]
  /** Set when the user is an active teacher. */
  teacher: { memberId: string; nurseryId: string; nurseryName: string; timezone: string; brand: NurseryBrand } | null
  /** Every nursery the user belongs to (as teacher or parent) is suspended. */
  suspended: boolean
}

// Messages are i18n keys. Same schemas as web `src/features/auth/types.ts`.
export const phoneSchema = z.string().regex(JO_MOBILE, 'validation.phone')

export const emailSchema = z.string().trim().toLowerCase().max(254, 'validation.email').pipe(z.email('validation.email'))

export const PASSWORD_MIN = 8

/** For new passwords only; signing in accepts whatever the account has. */
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN, 'validation.passwordShort')
  .max(128, 'validation.passwordLong')
  .regex(/\p{L}/u, 'validation.passwordWeak')
  .regex(/\d/, 'validation.passwordWeak')

const confirmed = <T extends { password: string; confirmPassword: string }>(values: T) =>
  values.password === values.confirmPassword

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'validation.required'),
})
export type LoginInput = z.infer<typeof loginSchema>

/** What `GET /auth/invitations/:token` returns so sign-up can show the email read-only. */
export interface InvitationPreview {
  email: string
  role: 'ADMIN' | 'TEACHER' | 'PARENT'
  nurseryName: string
}

/** The link's token proves the email. The email is shown, not sent. */
export const signUpSchema = z
  .object({
    invitationToken: z.string().min(1, 'validation.required').max(200, 'validation.tooLong'),
    name: requiredText(80),
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine(confirmed, { message: 'validation.passwordMismatch', path: ['confirmPassword'] })
export type SignUpInput = z.infer<typeof signUpSchema>

export const forgotPasswordSchema = z.object({ email: emailSchema })
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'validation.required'),
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine(confirmed, { message: 'validation.passwordMismatch', path: ['confirmPassword'] })
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export const profileSchema = z.object({ name: requiredText(80) })
export type ProfileInput = z.infer<typeof profileSchema>
