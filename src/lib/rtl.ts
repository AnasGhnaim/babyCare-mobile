import * as Updates from 'expo-updates'
import { DevSettings, I18nManager } from 'react-native'
import { saveLocale, type Locale } from './locale'
import { storage } from './storage'

/** Locale we already restarted for once; prevents a restart loop if the direction doesn't apply. */
const RESTART_KEY = 'babycare.rtlRestart'

export const isRTL = () => I18nManager.isRTL

/** Full reload. Release builds restart the native host; dev/Expo Go reload the JS. */
export async function restartApp() {
  if (__DEV__) DevSettings.reload()
  else await Updates.reloadAsync()
}

/**
 * Call once at startup (no side effects beyond flags). Returns true when the app should restart
 * to apply the language's direction. Never true twice in a row for the same locale: a JS reload
 * (Expo Go, dev) may not apply the direction until the app is fully closed and reopened.
 */
export function needsDirectionRestart(locale: Locale) {
  const rtl = locale === 'ar'
  I18nManager.allowRTL(true)
  I18nManager.swapLeftAndRightInRTL(true)
  if (I18nManager.isRTL === rtl) {
    storage.remove(RESTART_KEY)
    return false
  }
  I18nManager.forceRTL(rtl)
  if (storage.getString(RESTART_KEY) === locale) return false
  storage.set(RESTART_KEY, locale)
  return true
}

export async function changeLocale(locale: Locale) {
  saveLocale(locale)
  // This reload is the one restart for this locale. Without the mark, startup sees the direction
  // still wrong (Expo Go/dev apply it only on a cold start) and reloads again while the runtime is
  // starting: white screen + "[runtime not ready]: Invariant Violation".
  storage.set(RESTART_KEY, locale)
  I18nManager.forceRTL(locale === 'ar')
  await restartApp()
}

/** scaleX for directional icons (arrows, chevrons) so they point the right way in RTL. */
export const flipStyle = () => (I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined)
