import { saveLocale, type Locale } from './locale'

// Web preview: direction comes from <html dir>, which react-native-web and CSS logical
// properties (start/end) follow. No restart needed, but we reload to rebuild every screen.

export const isRTL = () => document.documentElement.dir === 'rtl'

export async function restartApp() {
  window.location.reload()
}

export function needsDirectionRestart(locale: Locale) {
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = locale
  return false
}

export async function changeLocale(locale: Locale) {
  saveLocale(locale)
  window.location.reload()
}

export const flipStyle = () => (isRTL() ? { transform: [{ scaleX: -1 }] } : undefined)
