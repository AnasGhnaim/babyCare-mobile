import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useSessionStore } from '@/features/auth/store'
import * as api from './api'

/** Every parent query lives under this key. */
export const parentKey = ['parent'] as const

/** Today's timeline stays fresh while the parent is looking at it. */
const LIVE_INTERVAL = 30_000

export function useMyChildren() {
  return useQuery({ queryKey: [...parentKey, 'children'], queryFn: api.listMyChildren })
}

/** The child shown on Home, Photos and Medications. Remembered across restarts. */
export function useSelectedChild() {
  const children = useMyChildren()
  const selectedId = useSessionStore((s) => s.selectedChildId)
  const setSelected = useSessionStore((s) => s.setSelectedChild)
  const list = children.data ?? []
  const child = list.find((c) => c.id === selectedId) ?? list[0] ?? null

  useEffect(() => {
    if (child && child.id !== selectedId) setSelected(child.id)
  }, [child, selectedId, setSelected])

  return { children, list, child, select: setSelected }
}

export function useChildDay(childId: string | undefined, day: string | null) {
  return useQuery({
    queryKey: [...parentKey, 'day', childId, day],
    queryFn: () => api.getChildDay(childId!, day ?? undefined),
    enabled: !!childId,
    refetchInterval: day ? false : LIVE_INTERVAL,
  })
}

export function useChildPhotos(childId: string | undefined) {
  return useInfiniteQuery({
    queryKey: [...parentKey, 'photos', childId],
    queryFn: ({ pageParam }) => api.listChildPhotos(childId!, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: !!childId,
  })
}

export function useChildProfile(childId: string | undefined) {
  return useQuery({
    queryKey: [...parentKey, 'profile', childId],
    queryFn: () => api.getChildProfile(childId!),
    enabled: !!childId,
  })
}
