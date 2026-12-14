import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { parentKey } from '@/features/children/parent-hooks'
import { notifyError } from '@/lib/feedback'
import * as api from './api'
import type { NotificationCategory } from './types'

const key = [...parentKey, 'notifications'] as const

export function useNotifications() {
  return useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => api.listNotifications(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    refetchInterval: 30_000,
  })
}

export function useUnreadCount() {
  const { data } = useNotifications()
  return data?.pages.reduce((count, page) => count + page.items.filter((n) => !n.readAt).length, 0) ?? 0
}

export function useMarkAllRead() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.markAllRead,
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  })
}

export function useMutedCategories() {
  return useQuery({ queryKey: [...key, 'muted'], queryFn: api.getMutedCategories })
}

export function useSetCategoryMuted() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ category, muted }: { category: NotificationCategory; muted: boolean }) =>
      api.setCategoryMuted(category, muted),
    onSuccess: (muted) => client.setQueryData([...key, 'muted'], muted),
    onError: notifyError,
  })
}
