import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const myProfileKey = ['teacher', 'myProfile'] as const

export function useMyTeacherProfile() {
  return useQuery({ queryKey: myProfileKey, queryFn: api.getMyTeacherProfile })
}
