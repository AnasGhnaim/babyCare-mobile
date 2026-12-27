/** Error codes double as i18n keys under `errors.*`. */
export const API_ERROR_CODES = [
  'unknown',
  'network',
  'unauthorized',
  'notFound',
  'invalidCredentials',
  'noInvitation',
  'emailTaken',
  'wrongPassword',
  'invitationExpired',
  'mobileOnly',
  'planInUse',
  'planLimitExceeded',
  'emailInUse',
  'alreadyMember',
  'alreadyInvited',
  'alreadyGuardian',
  'primaryGuardian',
  'cannotDeactivateAdmin',
  'memberInactive',
  'staffLimitReached',
  'childLimitReached',
  'roomFull',
  'roomNotEmpty',
  'roomCapacityTooLow',
  'nurserySuspended',
  'alreadyCheckedIn',
  'alreadyCheckedOut',
  'attendanceClosed',
  'pickupNotAuthorized',
  'childArchived',
  'childPresent',
  // Thrown by the mobile app and the API; listed so both apps share one code list.
  'webOnly',
  'activityLocked',
  'medicationNotAuthorized',
  'photoConsentMissing',
  'childNotPresent',
  'invalidDates',
  // API codes. `validation` carries per-field i18n keys in `fields`.
  'validation',
  'tooManyAttempts',
  'resetLinkInvalid',
  'invitationInvalid',
  'fileInvalid',
  'registrationSubmitted',
] as const

export type ApiErrorCode = (typeof API_ERROR_CODES)[number]

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly status?: number
  /** i18n keys, keyed by the request field that failed. */
  readonly fields?: Record<string, string>

  constructor(code: ApiErrorCode, status?: number, fields?: Record<string, string>) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.fields = fields
  }
}

export const isApiErrorCode = (value: unknown): value is ApiErrorCode =>
  (API_ERROR_CODES as readonly unknown[]).includes(value)

export const errorCode = (error: unknown): ApiErrorCode =>
  error instanceof ApiError ? error.code : 'unknown'
