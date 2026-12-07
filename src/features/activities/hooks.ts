import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { teacherKey } from '@/features/children/hooks'
import { notifyError, notifySuccess } from '@/lib/feedback'
import * as api from './api'
import type { ActivityInput } from './input'

function useActivityMutation<V>(mutationFn: (vars: V) => Promise<unknown>, successKey: string) {
  const client = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn,
    onSuccess: () => notifySuccess(t(successKey as never)),
    onError: notifyError,
    onSettled: () => client.invalidateQueries({ queryKey: teacherKey }),
  })
}

export const useCreateActivity = () =>
  useActivityMutation((input: ActivityInput) => api.createActivity(input), 'log.saved')

export const useUpdateActivity = () =>
  useActivityMutation(({ id, input }: { id: string; input: ActivityInput }) => api.updateActivity(id, input), 'log.updated')

export const useEndSleep = () => useActivityMutation((id: string) => api.endSleep(id), 'log.wokeUpSaved')

export const useDeleteActivity = () => useActivityMutation((id: string) => api.deleteActivity(id), 'log.deleted')

export function useActivity(id: string | undefined) {
  return useQuery({
    queryKey: [...teacherKey, 'activity', id],
    queryFn: () => api.getActivity(id!),
    enabled: !!id,
    // The form keeps its own state once loaded.
    staleTime: Infinity,
  })
}
