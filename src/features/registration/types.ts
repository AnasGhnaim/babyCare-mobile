import { z } from 'zod'
import { emailSchema } from '@/features/auth/types'
import { JO_MOBILE, nationalDigits, toE164 } from '@/lib/phone'
import { optionalText, requiredText } from '@/lib/text-schema'

/**
 * The nursery's paper registration form, field for field (see docs/WEB_SYNC.md).
 * Messages are i18n keys. Phones are kept as typed and stored as E.164 by api.ts.
 */

const today = () => new Date().toISOString().slice(0, 10)

/** yyyy-MM-dd, not in the future, not before 1900. */
const pastDate = z.iso
  .date('validation.date')
  .refine((v) => v >= '1900-01-01', 'validation.date')
  .refine((v) => v <= today(), 'validation.futureDate')

/** A Jordanian mobile, typed any way (079…, +962 79…). */
const mobile = z.string().refine((v) => JO_MOBILE.test(toE164(v)), 'validation.phone')

/** Any phone (landline or mobile): 8 or 9 national digits. Empty allowed when optional. */
const anyPhone = z.string().refine((v) => /^\d{8,9}$/.test(nationalDigits(v)), 'validation.phone')
const optionalPhone = z.string().refine((v) => !v.trim() || /^\d{8,9}$/.test(nationalDigits(v)), 'validation.phone')

const optionalEmail = z.union([z.literal(''), emailSchema])

/** "Yes / No" questions start unanswered. */
const answer = z
  .boolean({ error: 'validation.chooseOne' })
  .nullable()
  .refine((v) => v !== null, 'validation.chooseOne')

const count = (max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, 'validation.integer')
    .refine((v) => Number(v) >= 1, 'validation.integer')
    .refine((v) => Number(v) <= max, 'validation.tooLarge')

export const MARITAL_STATUSES = ['MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED'] as const
export type MaritalStatus = (typeof MARITAL_STATUSES)[number]

/** The four name parts used on Jordanian documents. */
const names = {
  firstName: requiredText(40),
  fatherName: requiredText(40),
  grandfatherName: requiredText(40),
  familyName: requiredText(40),
}

export const childSchema = z.object({
  ...names,
  nickname: optionalText(40),
  birthDate: pastDate,
  birthPlace: requiredText(80),
  nationality: requiredText(40),
  idNumber: requiredText(20),
})

export const healthSchema = z
  .object({
    hasConditions: answer,
    conditions: optionalText(500),
    hasInsurance: answer,
    insuranceCompany: optionalText(80),
    familySize: count(30),
    childOrder: count(30),
    previousNursery: optionalText(80),
    traits: optionalText(500),
  })
  .refine((v) => !v.hasConditions || v.conditions.trim().length > 0, {
    path: ['conditions'],
    message: 'validation.required',
  })
  .refine((v) => !v.hasInsurance || v.insuranceCompany.trim().length > 0, {
    path: ['insuranceCompany'],
    message: 'validation.required',
  })
  .refine(
    (v) => !/^\d+$/.test(v.familySize) || !/^\d+$/.test(v.childOrder) || Number(v.childOrder) <= Number(v.familySize),
    {
      path: ['childOrder'],
      message: 'validation.childOrder',
    },
  )

export const parentSchema = z.object({
  ...names,
  birthDate: pastDate,
  birthPlace: requiredText(80),
  nationality: requiredText(40),
  religion: requiredText(40),
  idNumber: requiredText(20),
  mobile,
  workplace: optionalText(80),
  workPhone: optionalPhone,
  maritalStatus: z
    .enum(MARITAL_STATUSES, { error: 'validation.chooseOne' })
    .nullable()
    .refine((v) => v !== null, 'validation.chooseOne'),
  address: requiredText(200),
  email: optionalEmail,
})

export const emergencySchema = z.object({
  name: requiredText(80),
  relation: requiredText(40),
  phone: anyPhone,
})

/** Every box must be ticked. */
const accepted = z.boolean().refine((v) => v, 'validation.accept')

export const declarationsSchema = z.object({
  medicalResponsibility: accepted,
  pickupPolicy: accepted,
  accurate: accepted,
  /** Typed full name, in place of a handwritten signature. */
  signatureName: requiredText(120),
})

export const registrationSchema = z.object({
  child: childSchema,
  health: healthSchema,
  father: parentSchema,
  mother: parentSchema,
  emergency: emergencySchema,
  declarations: declarationsSchema,
})

/** What the form holds while it is being filled (before validation). */
export type RegistrationForm = z.input<typeof registrationSchema>
export type ParentInfo = RegistrationForm['father']

/** A submitted registration, as the API returns it. */
export interface ChildRegistration extends RegistrationForm {
  childId: string
  /** UTC ISO. Stands for the "Date" box next to the signature. */
  submittedAt: string
  /** User id of the guardian who submitted. */
  submittedBy: string
}

/** The wizard's steps, in order, each with the form section it validates. */
export const STEPS = ['child', 'health', 'father', 'mother', 'emergency', 'review'] as const
export type Step = (typeof STEPS)[number]
export const STEP_SECTION = {
  child: 'child',
  health: 'health',
  father: 'father',
  mother: 'mother',
  emergency: 'emergency',
  review: 'declarations',
} as const satisfies Record<Step, keyof RegistrationForm>

const emptyParent: ParentInfo = {
  firstName: '',
  fatherName: '',
  grandfatherName: '',
  familyName: '',
  birthDate: '',
  birthPlace: '',
  nationality: '',
  religion: '',
  idNumber: '',
  mobile: '',
  workplace: '',
  workPhone: '',
  maritalStatus: null,
  address: '',
  email: '',
}

/**
 * A blank form, with what the nursery already knows filled in: the child's birth date and
 * the name split into its parts ("آدم أحمد العمري" → first, father's, family).
 */
export function emptyRegistration(child: { name: string; birthDate: string }): RegistrationForm {
  const parts = child.name.trim().split(/\s+/)
  const first = parts[0] ?? ''
  const family = parts.length > 1 ? parts[parts.length - 1]! : ''
  const middle = parts.slice(1, -1)
  return {
    child: {
      firstName: first,
      fatherName: middle[0] ?? '',
      grandfatherName: middle[1] ?? '',
      familyName: family,
      nickname: '',
      birthDate: child.birthDate,
      birthPlace: '',
      nationality: '',
      idNumber: '',
    },
    health: {
      hasConditions: null,
      conditions: '',
      hasInsurance: null,
      insuranceCompany: '',
      familySize: '',
      childOrder: '',
      previousNursery: '',
      traits: '',
    },
    father: { ...emptyParent },
    mother: { ...emptyParent },
    emergency: { name: '', relation: '', phone: '' },
    declarations: { medicalResponsibility: false, pickupPolicy: false, accurate: false, signatureName: '' },
  }
}
