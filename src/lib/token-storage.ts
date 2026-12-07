import * as SecureStore from 'expo-secure-store'

const TOKEN_KEY = 'babycare.token'

/** The auth token lives in the keychain / keystore, never in MMKV. */
export const tokenStorage = {
  get: () => SecureStore.getItem(TOKEN_KEY),
  set: (token: string) => SecureStore.setItem(TOKEN_KEY, token),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
}
