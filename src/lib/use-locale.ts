import { useTranslation } from 'react-i18next'
import type { Locale } from './locale'

/** Current UI language, typed. */
export function useLocale(): Locale {
  const { i18n } = useTranslation()
  return i18n.language === 'en' ? 'en' : 'ar'
}
