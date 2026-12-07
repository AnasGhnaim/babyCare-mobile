import { storage } from './storage'

export type Locale = 'ar' | 'en'

const LOCALE_KEY = 'babycare.locale'

/** Saved choice, else Arabic (the default for every new install, per CLAUDE.md). */
export function readLocale(): Locale {
  return storage.getString(LOCALE_KEY) === 'en' ? 'en' : 'ar'
}

export const saveLocale = (locale: Locale) => storage.set(LOCALE_KEY, locale)
