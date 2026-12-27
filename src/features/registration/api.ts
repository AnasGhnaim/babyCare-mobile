import { ApiError } from '@/lib/api-error'
import { toE164 } from '@/lib/phone'
import { delay, readRegistration, writeRegistration } from './mock'
import { registrationSchema, type ChildRegistration, type ParentInfo, type RegistrationForm } from './types'

/*
 * Mock service until babycare-api has these endpoints. Proposed contract (docs/WEB_SYNC.md):
 *   GET  /api/v1/parent/children/:childId/registration  → ChildRegistration | 404
 *   POST /api/v1/parent/children/:childId/registration  → ChildRegistration (once; 409 after)
 * Switching to the real API is a change in this file only.
 */

/** The child's submitted registration, or null when none has been submitted yet. */
export async function getRegistration(childId: string): Promise<ChildRegistration | null> {
  await delay(200)
  return readRegistration(childId)
}

const withE164 = (p: ParentInfo): ParentInfo => ({ ...p, mobile: toE164(p.mobile), workPhone: toE164(p.workPhone) })

/** Submits the whole form for one child. Phones are stored as E.164. */
export async function submitRegistration(
  childId: string,
  form: RegistrationForm,
  userId: string,
): Promise<ChildRegistration> {
  const parsed = registrationSchema.safeParse(form)
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message]))
    throw new ApiError('validation', 400, fields)
  }
  await delay()
  const values = parsed.data
  const registration: ChildRegistration = {
    ...values,
    father: withE164(values.father),
    mother: withE164(values.mother),
    emergency: { ...values.emergency, phone: toE164(values.emergency.phone) },
    childId,
    submittedAt: new Date().toISOString(),
    submittedBy: userId,
  }
  writeRegistration(registration)
  return registration
}
