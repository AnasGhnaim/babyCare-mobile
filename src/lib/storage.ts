import { isRunningInExpoGo } from 'expo'
import type { StateStorage } from 'zustand/middleware'

interface KeyValueStorage {
  getString: (key: string) => string | undefined
  set: (key: string, value: string) => void
  remove: (key: string) => void
}

/**
 * MMKV in development/production builds. Expo Go has no MMKV native module, so there
 * (preview only) we fall back to expo-sqlite's synchronous key-value store.
 * Modules are required lazily so Expo Go never loads MMKV.
 */
function createStorage(): KeyValueStorage {
  if (isRunningInExpoGo()) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const kv = (require('expo-sqlite/kv-store') as typeof import('expo-sqlite/kv-store')).default
    return {
      getString: (key) => kv.getItemSync(key) ?? undefined,
      set: (key, value) => kv.setItemSync(key, value),
      remove: (key) => {
        kv.removeItemSync(key)
      },
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv')
  return createMMKV({ id: 'babycare' })
}

/** Non-secret persisted state (language, selected role, preferences). */
export const storage = createStorage()

export const zustandStorage: StateStorage = {
  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.remove(name),
}

export { tokenStorage } from './token-storage'
