/** Error codes double as i18n keys under `errors.*`. Same list as web `src/lib/api-error.ts`, plus mobile codes. */
export const API_ERROR_CODES = [
  'unknown',
  'network',
  'unauthorized',
  'notFound',
  'notRegistered',
  'invalidOtp',
  'invitationExpired',
  'mobileOnly',
  'planInUse',
  'planLimitExceeded',
  'phoneInUse',
  'alreadyMember',
  'alreadyInvited',
  'alreadyGuardian',
  'primaryGuardian',
  'cannotDeactivateAdmin',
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
  // Mobile additions (listed in docs/WEB_SYNC.md).
  'webOnly',
  'activityLocked',
  'medicationNotAuthorized',
  'photoConsentMissing',
  'childNotPresent',
  'invalidDates',
] as const

export type ApiErrorCode = (typeof API_ERROR_CODES)[number]

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly status?: number

  constructor(code: ApiErrorCode, status?: number) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export const isApiErrorCode = (value: unknown): value is ApiErrorCode =>
  (API_ERROR_CODES as readonly unknown[]).includes(value)

export const errorCode = (error: unknown): ApiErrorCode =>
  error instanceof ApiError ? error.code : 'unknown'
