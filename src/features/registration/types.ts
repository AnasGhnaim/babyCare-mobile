import { z } from 'zod'
import { emailSchema } from '@/features/auth/types'
import { nationalDigits, toAsciiDigits } from '@/lib/phone'
import { optionalText, requiredText } from '@/lib/text-schema'
import { COUNTRY_CODES, JORDAN } from './countries'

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

/*
 * Jordanian numbers (TRC numbering plan), checked on the national digits so 079…, +962 79… and
 * 00962 79… are all accepted:
 *   mobile   07 + 7/8/9 + 7 digits (Zain, Orange, Umniah) → 9 national digits 7[789]XXXXXXX
 *   landline 0 + area 2/3/5/6 + 7 digits (north, south, centre, Amman) → 8 national digits
 */
const JO_MOBILE_DIGITS = /^7[789]\d{7}$/
const JO_LANDLINE_DIGITS = /^[2356]\d{7}$/
const isMobile = (v: string) => JO_MOBILE_DIGITS.test(nationalDigits(v))
const isPhone = (v: string) => isMobile(v) || JO_LANDLINE_DIGITS.test(nationalDigits(v))

const mobile = z.string().refine(isMobile, 'validation.mobileJo')
/** A mobile or a landline. Empty allowed when optional. */
const anyPhone = z.string().refine(isPhone, 'validation.phoneJo')
const optionalPhone = z.string().refine((v) => !v.trim() || isPhone(v), 'validation.phoneJo')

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

/** A name: letters in any script, spaces, hyphen and apostrophe (عبد الله, Al-Khatib, O’Neil). No digits. */
const NAME = /^[\p{L}\p{M}][\p{L}\p{M}\s'’-]*$/u
const nameText = (max: number) => requiredText(max).refine((v) => NAME.test(v.trim()), 'validation.nameLetters')

/** The four name parts used on Jordanian documents. */
const names = {
  firstName: nameText(40),
  fatherName: nameText(40),
  grandfatherName: nameText(40),
  familyName: nameText(40),
}

export const RELIGIONS = ['MUSLIM', 'CHRISTIAN'] as const
export type Religion = (typeof RELIGIONS)[number]

const nationality = z
  .string()
  .refine((v) => (COUNTRY_CODES as readonly string[]).includes(v), 'validation.chooseNationality')

/** The ID as compared: ASCII digits, no spaces, capital letters. */
export const normalizeId = (v: string) => toAsciiDigits(v).replace(/\s/g, '').toUpperCase()
/**
 * Jordanian national number: exactly 10 digits. Anyone else gives a passport number:
 * 6 to 15 letters and digits. Checked against the section's own nationality.
 */
const idRule = <T extends { nationality: string; idNumber: string }>(v: T, ctx: z.RefinementCtx) => {
  const id = normalizeId(v.idNumber)
  if (!id) ctx.addIssue({ code: 'custom', path: ['idNumber'], message: 'validation.required' })
  else if (v.nationality === JORDAN && !/^\d{10}$/.test(id))
    ctx.addIssue({ code: 'custom', path: ['idNumber'], message: 'validation.nationalIdJo' })
  else if (v.nationality !== JORDAN && !/^[A-Z0-9]{6,15}$/.test(id))
    ctx.addIssue({ code: 'custom', path: ['idNumber'], message: 'validation.passport' })
}

export const childSchema = z
  .object({
    ...names,
    nickname: optionalText(40),
    birthDate: pastDate,
    birthPlace: requiredText(80),
    nationality,
    idNumber: z.string(),
  })
  .superRefine(idRule)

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

export const parentSchema = z
  .object({
    ...names,
    birthDate: pastDate,
    birthPlace: requiredText(80),
    nationality,
    religion: z
      .enum(RELIGIONS, { error: 'validation.chooseOne' })
      .nullable()
      .refine((v) => v !== null, 'validation.chooseOne'),
    idNumber: z.string(),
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
  .superRefine(idRule)

export const emergencySchema = z.object({
  name: nameText(80),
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

/**
 * A parent as stored. Forms sent before the religion choice existed hold free text there
 * (and free-text nationalities), so reading accepts any text; only a new form is strict.
 */
export type StoredParent = Omit<ParentInfo, 'religion'> & { religion: string | null }

/** Any copy of the form to show: one being filled, or one already stored. */
export type RegistrationView = Omit<RegistrationForm, 'father' | 'mother'> & {
  father: StoredParent
  mother: StoredParent
}

/** A submitted registration, as the API returns it. */
export interface ChildRegistration extends RegistrationView {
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
  nationality: JORDAN,
  religion: null,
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
      nationality: JORDAN,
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
