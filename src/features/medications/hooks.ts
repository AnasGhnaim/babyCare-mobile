import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { parentKey } from '@/features/children/parent-hooks'
import { notifyError, notifySuccess } from '@/lib/feedback'
import * as api from './api'

export function useMedications(childId: string | undefined) {
  return useQuery({
    queryKey: [...parentKey, 'medications', childId],
    queryFn: () => api.listMedications(childId!),
    enabled: !!childId,
  })
}

export function useCreateMedication() {
  const client = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: api.createMedication,
    onSuccess: () => notifySuccess(t('medications.created')),
    onError: notifyError,
    onSettled: () => client.invalidateQueries({ queryKey: parentKey }),
  })
}

export function useRevokeMedication() {
  const client = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: api.revokeMedication,
    onSuccess: () => notifySuccess(t('medications.revoked')),
    onError: notifyError,
    onSettled: () => client.invalidateQueries({ queryKey: parentKey }),
  })
}
