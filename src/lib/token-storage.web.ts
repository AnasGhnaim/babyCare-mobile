const TOKEN_KEY = 'babycare.token'

/**
 * Web preview only (the app ships on Android/iOS). Browsers have no secure keystore,
 * so the session token goes to localStorage.
 */
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: async () => localStorage.removeItem(TOKEN_KEY),
}
