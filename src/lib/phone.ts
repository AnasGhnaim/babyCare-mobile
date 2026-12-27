const COUNTRY = '962'

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits → ASCII. */
export const toAsciiDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))

/** Any user input (079…, 00962 79…, +962 79…) → up to 9 national digits. */
export const nationalDigits = (value: string) =>
  toAsciiDigits(value)
    .replace(/\D/g, '')
    .replace(/^00/, '')
    .replace(new RegExp(`^${COUNTRY}`), '')
    .replace(/^0/, '')
    .slice(0, 9)

export function toE164(value: string) {
  const digits = nationalDigits(value)
  return digits ? `+${COUNTRY}${digits}` : ''
}

/** 791234567 → 79 123 4567 */
export const groupNational = (digits: string) =>
  [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5)].filter(Boolean).join(' ')

/** +962791234567 → +962 79 123 4567. Render inside dir="ltr". */
export const formatPhone = (e164: string) => `+${COUNTRY} ${groupNational(nationalDigits(e164))}`

/** Jordanian mobile operators: 77, 78, 79. */
export const JO_MOBILE = /^\+9627[789]\d{7}$/
