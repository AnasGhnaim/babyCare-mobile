import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { unregisterPushDevice } from '@/features/notifications/push'
import { ApiError, type ApiErrorCode } from '@/lib/api-error'
import { DEFAULT_TIMEZONE } from '@/lib/format'
import type { Locale } from '@/lib/locale'
import { create } from 'zustand'
import * as api from './api'
import { useSessionStore } from './store'
import type { Me, MobileRole } from './types'

export const meKey = ['me'] as const

export function useMe() {
  const token = useSessionStore((s) => s.token)
  return useQuery({ queryKey: [...meKey, token], queryFn: api.getMe, enabled: !!token })
}

/** Why the user was sent back to the sign-in screen (shown there once). */
export const useSignOutReason = create<{ code: ApiErrorCode | null; set: (code: ApiErrorCode | null) => void }>()(
  (set) => ({ code: null, set: (code) => set({ code }) }),
)

/** Stores the token returned by sign-in or sign-up. */
function useStartSession() {
  const signIn = useSessionStore((s) => s.signIn)
  return (token: string) => {
    useSignOutReason.getState().set(null)
    signIn(token)
  }
}

export function useLogin() {
  return useMutation({ mutationFn: api.login, onSuccess: useStartSession() })
}

export function useSignUp() {
  return useMutation({ mutationFn: api.signUp, onSuccess: useStartSession() })
}

export function useInvitation(token: string | undefined) {
  return useQuery({
    queryKey: ['auth', 'invitation', token],
    queryFn: () => api.getInvitation(token!),
    enabled: !!token,
    retry: false,
  })
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: api.requestPasswordReset })
}

export function useChangePassword() {
  return useMutation({ mutationFn: api.changePassword })
}

export function useUpdateProfile() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (user) =>
      client.setQueryData<Me>([...meKey, useSessionStore.getState().token], (me) => (me ? { ...me, user } : me)),
  })
}

export function useUpdateLocale() {
  return useMutation({ mutationFn: (locale: Locale) => api.updateLocale(locale) })
}

export function useSignOut() {
  const client = useQueryClient()
  const signOut = useSessionStore((s) => s.signOut)
  return useCallback(() => {
    // Drop the push token while the bearer is still in SecureStore, then revoke the session.
    void unregisterPushDevice()
      .finally(() => api.logout())
      .finally(() => {
        signOut()
        client.clear()
      })
  }, [client, signOut])
}

export type Gate =
  | 'loading'
  | 'error'
  | 'signedOut'
  | 'suspended'
  | 'chooseRole'
  | 'teacher'
  | 'parent'

/** Errors that end the session and send the user back to the sign-in screen. */
const SIGN_OUT_CODES: ApiErrorCode[] = ['unauthorized', 'webOnly', 'noInvitation', 'invitationExpired']

/** Single source of truth for which part of the app the user may see. */
export function useAuthGate(): { gate: Gate; me: Me | undefined; role: MobileRole | null } {
  const token = useSessionStore((s) => s.token)
  const activeRole = useSessionStore((s) => s.activeRole)
  const signOut = useSignOut()
  const me = useMe()

  const fatal = me.error instanceof ApiError && SIGN_OUT_CODES.includes(me.error.code) ? me.error.code : null
  useEffect(() => {
    if (!fatal) return
    useSignOutReason.getState().set(fatal)
    signOut()
  }, [fatal, signOut])

  if (!token || fatal) return { gate: 'signedOut', me: undefined, role: null }
  if (me.isPending) return { gate: 'loading', me: undefined, role: null }
  if (!me.data) return { gate: 'error', me: undefined, role: null }

  const data = me.data
  const role = activeRole && data.roles.includes(activeRole) ? activeRole : data.roles.length === 1 ? data.roles[0]! : null
  if (data.suspended) return { gate: 'suspended', me: data, role }
  if (!role) return { gate: 'chooseRole', me: data, role }
  return { gate: role === 'TEACHER' ? 'teacher' : 'parent', me: data, role }
}

/** The nursery's timezone (nursery day), never the phone's. */
export function useTimezone() {
  const { me } = useAuthGate()
  return me?.teacher?.timezone ?? DEFAULT_TIMEZONE
}
