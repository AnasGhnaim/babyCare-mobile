import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { teacherKey } from '@/features/children/hooks'
import { notifyError, notifySuccess } from '@/lib/feedback'
import * as api from './api'
import type { CheckOutInput } from './types'

function useAttendanceMutation<V>(mutationFn: (vars: V) => Promise<unknown>, successKey: string) {
  const client = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn,
    onSuccess: () => notifySuccess(t(successKey as never)),
    onError: notifyError,
    onSettled: () => client.invalidateQueries({ queryKey: teacherKey }),
  })
}

export const useCheckIn = () => useAttendanceMutation((childId: string) => api.checkIn(childId), 'attendance.checkedIn')

export const useCheckOut = () =>
  useAttendanceMutation(
    ({ childId, input }: { childId: string; input: CheckOutInput }) => api.checkOut(childId, input),
    'attendance.checkedOut',
  )

export const useUndoCheckIn = () =>
  useAttendanceMutation((childId: string) => api.undoCheckIn(childId), 'attendance.checkInUndone')

export const useUndoCheckOut = () =>
  useAttendanceMutation((childId: string) => api.undoCheckOut(childId), 'attendance.checkOutUndone')

export function useCollectors(childId: string | null) {
  return useQuery({
    queryKey: [...teacherKey, 'collectors', childId],
    queryFn: () => api.listCollectors(childId!),
    enabled: !!childId,
  })
}
