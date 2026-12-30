import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useMyChildren, parentKey } from '@/features/children/parent-hooks'
import { ApiError } from '@/lib/api-error'
import { notifyError, notifySuccess } from '@/lib/feedback'
import { storage } from '@/lib/storage'
import * as api from './api'
import type { RegistrationForm } from './types'

const registrationKey = (childId: string | undefined) => [...parentKey, 'registration', childId] as const

export function useRegistration(childId: string | undefined) {
  return useQuery({
    queryKey: registrationKey(childId),
    queryFn: () => api.getRegistration(childId!),
    enabled: !!childId,
  })
}

/**
 * The parent's first child without a submitted registration. The parent app stays closed
 * until there is none (the paper form, filled once per child).
 */
export function usePendingRegistration() {
  const children = useMyChildren()
  const list = children.data ?? []
  const registrations = useQueries({
    queries: list.map((child) => ({
      queryKey: registrationKey(child.id),
      queryFn: () => api.getRegistration(child.id),
    })),
  })
  // Only a failed first load blocks: a failed background refresh keeps the data it had.
  const failed =
    (children.data ? null : children.error) ?? registrations.find((r) => r.error && r.data === undefined)?.error ?? null
  const isPending = children.isPending || registrations.some((r) => r.isPending)
  const child = isPending || failed ? null : (list.find((_, i) => !registrations[i]?.data) ?? null)
  const retry = () => {
    void children.refetch()
    for (const r of registrations) if (r.error) void r.refetch()
  }
  return { isPending, error: failed, child, retry }
}

export function useSubmitRegistration() {
  const client = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ childId, form }: { childId: string; form: RegistrationForm }) =>
      api.submitRegistration(childId, form),
    onSuccess: (registration) => {
      clearDraft(registration.childId)
      client.setQueryData(registrationKey(registration.childId), registration)
      // The API renames the child to the name on the form: reload the children everywhere.
      void client.invalidateQueries({ queryKey: [...parentKey, 'children'] })
      notifySuccess(t('registration.submitted'))
    },
    onError: (error, { childId }) => {
      // Another guardian sent it first: theirs is the child's form, so load it and open the app.
      if (error instanceof ApiError && error.code === 'registrationSubmitted') {
        clearDraft(childId)
        void client.invalidateQueries({ queryKey: registrationKey(childId) })
        void client.invalidateQueries({ queryKey: [...parentKey, 'children'] })
      }
      notifyError(error)
    },
  })
}

// Draft: the form as typed so far, kept on the device until it is submitted. A language
// change restarts the app, and a parent may stop halfway; neither should lose their answers.
const draftKey = (childId: string) => `babycare.registration.draft.${childId}`

export function loadDraft(childId: string): { form: RegistrationForm; step: number } | null {
  const raw = storage.getString(draftKey(childId))
  if (!raw) return null
  try {
    return JSON.parse(raw) as { form: RegistrationForm; step: number }
  } catch {
    return null
  }
}

export function saveDraft(childId: string, form: RegistrationForm, step: number) {
  storage.set(draftKey(childId), JSON.stringify({ form, step }))
}

export function clearDraft(childId: string) {
  storage.remove(draftKey(childId))
}
