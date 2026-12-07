import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { tokenStorage, zustandStorage } from '@/lib/storage'
import type { MobileRole } from './types'

interface SessionState {
  /** Kept in SecureStore; mirrored here so the UI can react to it. */
  token: string | null
  /** Chosen role when the user is both teacher and parent. */
  activeRole: MobileRole | null
  /** Parent: child shown on Home / Photos / Medications. */
  selectedChildId: string | null
  signIn: (token: string) => void
  signOut: () => void
  setActiveRole: (role: MobileRole | null) => void
  setSelectedChild: (childId: string | null) => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: tokenStorage.get(),
      activeRole: null,
      selectedChildId: null,
      signIn: (token) => {
        tokenStorage.set(token)
        set({ token, activeRole: null, selectedChildId: null })
      },
      signOut: () => {
        void tokenStorage.clear()
        set({ token: null, activeRole: null, selectedChildId: null })
      },
      setActiveRole: (activeRole) => set({ activeRole }),
      setSelectedChild: (selectedChildId) => set({ selectedChildId }),
    }),
    {
      name: 'babycare.session',
      storage: createJSONStorage(() => zustandStorage),
      // The token is never written to MMKV.
      partialize: ({ activeRole, selectedChildId }) => ({ activeRole, selectedChildId }),
    },
  ),
)
