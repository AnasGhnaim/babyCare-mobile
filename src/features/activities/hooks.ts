import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState } from 'react-native'
import { teacherKey } from '@/features/children/hooks'
import { notifySuccess } from '@/lib/feedback'
import { notifyActivityError } from './errors'
import * as api from './api'
import type { ActivityInput } from './input'
import { flushActivityQueue, setQueueListener } from './queue'

function useActivityMutation<V>(mutationFn: (vars: V) => Promise<unknown>, successKey: string) {
  const client = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn,
    onSuccess: () => notifySuccess(t(successKey as never)),
    onError: notifyActivityError,
    onSettled: () => client.invalidateQueries({ queryKey: teacherKey }),
  })
}

export const useCreateActivity = () =>
  useActivityMutation((input: ActivityInput) => api.createActivity(input), 'log.saved')

export const useUpdateActivity = () =>
  useActivityMutation(
    ({ id, input }: { id: string; input: ActivityInput }) => api.updateActivity(id, input),
    'log.updated',
  )

export const useEndSleep = () => useActivityMutation((id: string) => api.endSleep(id), 'log.wokeUpSaved')

export const useDeleteActivity = () => useActivityMutation((id: string) => api.deleteActivity(id), 'log.deleted')

/** Uploads queued activities while a teacher is signed in, including after a switch to the parent app. */
export function useActivityQueue() {
  const client = useQueryClient()
  useEffect(() => {
    setQueueListener(() => {
      void client.invalidateQueries({ queryKey: teacherKey })
    })
    void flushActivityQueue()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void flushActivityQueue()
    })
    const timer = setInterval(() => void flushActivityQueue(), 20_000)
    return () => {
      setQueueListener(() => {})
      subscription.remove()
      clearInterval(timer)
    }
  }, [client])
}

export function useActivity(id: string | undefined) {
  return useQuery({
    queryKey: [...teacherKey, 'activity', id],
    queryFn: () => api.getActivity(id!),
    enabled: !!id,
    // The form keeps its own state once loaded.
    staleTime: Infinity,
  })
}
