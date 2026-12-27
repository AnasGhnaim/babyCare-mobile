import {
  parentRegistrationsControllerGet,
  parentRegistrationsControllerSubmit,
} from '@/api/generated/parent/parent'
import type { ChildRegistrationDto } from '@/api/generated/model'
import { ApiError } from '@/lib/api-error'
import { registrationSchema, type ChildRegistration, type RegistrationForm } from './types'

/*
 * One registration per child, shared by every guardian (babycare-api registrations module):
 *   GET  /api/v1/parent/children/:id/registration  → ChildRegistration | 404 notFound
 *   POST /api/v1/parent/children/:id/registration  → ChildRegistration (once; 409 registrationSubmitted after)
 * The API stores phones as E.164 and sends the family counts as integers; the form keeps them as text.
 */

function fromDto(dto: ChildRegistrationDto): ChildRegistration {
  return {
    ...dto,
    health: { ...dto.health, familySize: String(dto.health.familySize), childOrder: String(dto.health.childOrder) },
  }
}

/** The child's submitted registration, or null when none has been submitted yet. */
export async function getRegistration(childId: string): Promise<ChildRegistration | null> {
  try {
    return fromDto(await parentRegistrationsControllerGet(childId))
  } catch (error) {
    if (error instanceof ApiError && error.status === 404 && error.code === 'notFound') return null
    throw error
  }
}

/** Submits the whole form for one child. Validated here first, so field errors show without a round trip. */
export async function submitRegistration(childId: string, form: RegistrationForm): Promise<ChildRegistration> {
  const parsed = registrationSchema.safeParse(form)
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message]))
    throw new ApiError('validation', 400, fields)
  }
  const values = parsed.data
  const dto = await parentRegistrationsControllerSubmit(childId, {
    ...values,
    health: {
      ...values.health,
      hasConditions: values.health.hasConditions!,
      hasInsurance: values.health.hasInsurance!,
      familySize: Number(values.health.familySize),
      childOrder: Number(values.health.childOrder),
    },
    father: { ...values.father, maritalStatus: values.father.maritalStatus! },
    mother: { ...values.mother, maritalStatus: values.mother.maritalStatus! },
    declarations: { ...values.declarations, medicalResponsibility: true, pickupPolicy: true, accurate: true },
  })
  return fromDto(dto)
}
