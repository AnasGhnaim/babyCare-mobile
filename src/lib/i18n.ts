import 'intl-pluralrules'
import i18n, { type PostProcessorModule } from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from '@/locales/ar.json'
import en from '@/locales/en.json'
import { readLocale } from './locale'

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof ar }
  }
}

export const initialLocale = readLocale()

/** Unicode "first strong isolate" … "pop directional isolate". */
const FSI = '⁨'
const PDI = '⁩'
const LRM = '‎'
const RLM = '‏'

/**
 * Paragraph direction is guessed from the first strong letter (web dir="auto", Android, iOS),
 * so "ليان’s day" would render right-to-left. A leading mark makes every UI string follow
 * the UI language instead.
 */
const directionMark: PostProcessorModule = {
  type: 'postProcessor',
  name: 'directionMark',
  process: (value: string, _key, _options, translator: { language?: string }) =>
    (translator.language === 'en' ? LRM : RLM) + value,
}

void i18n.use(initReactI18next).use(directionMark).init({
  resources: { ar: { translation: ar }, en: { translation: en } },
  lng: initialLocale,
  fallbackLng: 'ar',
  postProcess: ['directionMark'],
  interpolation: {
    // Not HTML: instead of escaping, wrap every inserted value in direction isolates so an
    // Arabic name inside English text (and the reverse) keeps its own direction.
    escapeValue: true,
    escape: (value: string) => `${FSI}${value}${PDI}`,
  },
})

export default i18n
