import {
  authControllerChangePassword,
  authControllerForgotPassword,
  authControllerInvitation,
  authControllerLogout,
  authControllerMobileLogin,
  authControllerMobileSignUp,
} from '@/api/generated/auth/auth'
import { meControllerGet, meControllerUpdateLocale, meControllerUpdateProfile } from '@/api/generated/me/me'
import type { MeDto, WebSessionDto } from '@/api/generated/model'
import type { Locale } from '@/lib/locale'
import { ApiError } from '@/lib/api-error'
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  signUpSchema,
  type ChangePasswordInput,
  type ForgotPasswordInput,
  type InvitationPreview,
  type LoginInput,
  type Me,
  type ProfileInput,
  type SignUpInput,
  type User,
} from './types'

/** A mobile session is `Me`. A web session (`role`, no `roles`) is a different body. */
function isMobileMe(body: WebSessionDto | MeDto): body is MeDto {
  return 'roles' in body
}

/** Returns the auth token. Unknown email and wrong password give the same error. */
export async function login(input: LoginInput): Promise<string> {
  const body = loginSchema.parse(input)
  const { token } = await authControllerMobileLogin(body)
  return token
}

/** Creates the account from the invitation link. Returns the token. */
export async function signUp(input: SignUpInput): Promise<string> {
  const { invitationToken, name, password } = signUpSchema.parse(input)
  const { token } = await authControllerMobileSignUp({ invitationToken, name, password })
  return token
}

/** The invited email, role and nursery. The email is not typed and not posted. */
export async function getInvitation(token: string): Promise<InvitationPreview> {
  return authControllerInvitation(token)
}

/** Revokes the session on the server. A failure still lets the caller clear SecureStore. */
export async function logout(): Promise<void> {
  try {
    await authControllerLogout()
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
  }
}

/** Always succeeds, so the form doesn't reveal who has an account. The API emails a reset link. */
export async function requestPasswordReset(input: ForgotPasswordInput): Promise<void> {
  const { email } = forgotPasswordSchema.parse(input)
  await authControllerForgotPassword({ email })
}

export async function changePassword(input: ChangePasswordInput): Promise<void> {
  const { currentPassword, password } = changePasswordSchema.parse(input)
  await authControllerChangePassword({ currentPassword, password })
}

export async function getMe(): Promise<Me> {
  const body = await meControllerGet()
  if (!isMobileMe(body)) throw new ApiError('unknown')
  return body
}

export async function updateProfile(input: ProfileInput): Promise<User> {
  const { name } = profileSchema.parse(input)
  return meControllerUpdateProfile({ name })
}

export async function updateLocale(locale: Locale): Promise<void> {
  await meControllerUpdateLocale({ locale })
}
