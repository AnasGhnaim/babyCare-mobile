import { useQuery } from '@tanstack/react-query'
import { parentKey } from '@/features/children/parent-hooks'
import * as api from './api'

export function useReports(childId: string | undefined) {
  return useQuery({
    queryKey: [...parentKey, 'reports', childId],
    queryFn: () => api.listReports(childId!),
    enabled: !!childId,
  })
}
