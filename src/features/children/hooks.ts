import { useQuery } from '@tanstack/react-query'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { zustandStorage } from '@/lib/storage'
import * as api from './api'

/** Every teacher query lives under this key, so one invalidation refreshes them all. */
export const teacherKey = ['teacher'] as const

export function useTeacherChildren() {
  return useQuery({ queryKey: [...teacherKey, 'children'], queryFn: api.listTeacherChildren })
}

export function useRooms() {
  return useQuery({ queryKey: [...teacherKey, 'rooms'], queryFn: api.listRooms, staleTime: 5 * 60_000 })
}

export function useTeacherChild(id: string) {
  return useQuery({ queryKey: [...teacherKey, 'child', id], queryFn: () => api.getTeacherChild(id) })
}

export type ChildScope = 'MINE' | 'ALL'

interface FiltersState {
  scope: ChildScope
  roomId: string | null
  search: string
  setScope: (scope: ChildScope) => void
  setRoom: (roomId: string | null) => void
  setSearch: (search: string) => void
}

/** Today / Attendance filters. The scope is remembered; room and search reset on restart. */
export const useChildFilters = create<FiltersState>()(
  persist(
    (set) => ({
      scope: 'MINE',
      roomId: null,
      search: '',
      setScope: (scope) => set({ scope }),
      setRoom: (roomId) => set({ roomId }),
      setSearch: (search) => set({ search }),
    }),
    {
      name: 'babycare.childFilters',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ scope }) => ({ scope }),
    },
  ),
)

/** Applies scope, room and search (Arabic-insensitive to hamza/taa marbuta variants). */
export function filterChildren<T extends { name: string; roomId: string; isMine: boolean }>(
  children: T[],
  { scope, roomId, search }: Pick<FiltersState, 'scope' | 'roomId' | 'search'>,
) {
  const query = normalize(search)
  return children.filter(
    (c) =>
      (scope === 'ALL' || c.isMine) && (!roomId || c.roomId === roomId) && (!query || normalize(c.name).includes(query)),
  )
}

const normalize = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ً-ْ]/g, '')
