import { formatDistanceToNowStrict } from 'date-fns'
import { arSA, enGB } from 'date-fns/locale'
import { useRouter } from 'expo-router'
import { Bell, Camera, ClipboardList, FileText, LogIn, Pill, type LucideIcon } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { PressableCard } from '@/components/ui/card'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { useSessionStore } from '@/features/auth/store'
import { cn } from '@/lib/cn'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { useMarkAllRead, useNotifications } from '../hooks'
import { notificationRoutes } from '../routes'
import type { NotificationCategory } from '../types'

const icons: Record<NotificationCategory, LucideIcon> = {
  ATTENDANCE: LogIn,
  ACTIVITIES: ClipboardList,
  PHOTOS: Camera,
  MEDICATIONS: Pill,
  REPORTS: FileText,
}

export function NotificationsScreen() {
  const colors = useBrandColors()
  const { t } = useTranslation()
  const locale = useLocale()
  const router = useRouter()
  const query = useNotifications()
  const markAll = useMarkAllRead()
  const setSelectedChild = useSessionStore((s) => s.setSelectedChild)
  const items = query.data?.pages.flatMap((page) => page.items) ?? []
  const unread = items.some((n) => !n.readAt)

  return (
    <Screen refreshing={query.isRefetching && !query.isFetchingNextPage} onRefresh={() => void query.refetch()}>
      <ScreenHeader
        title={t('more.notifications')}
        action={unread ? <Button label={t('notifications.markAllRead')} variant="ghost" size="sm" onPress={() => markAll.mutate()} /> : undefined}
      />
      {query.isPending ? (
        <SkeletonList />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title={t('notifications.empty')} />
      ) : (
        <>
        {items.map((n) => {
          const Icon = icons[n.category]
          return (
            <PressableCard
              key={n.id}
              onPress={() => {
                if (n.childId) setSelectedChild(n.childId)
                router.navigate(notificationRoutes[n.category])
              }}
              className={cn('flex-row items-start gap-3', !n.readAt && 'border-primary/40 bg-primary-tint/40')}
            >
              <View className="h-10 w-10 items-center justify-center rounded-full bg-primary-tint">
                <Icon size={18} color={colors.primary} />
              </View>
              <View className="min-w-0 flex-1 gap-0.5">
                <Text className={cn(!n.readAt && 'font-plex-medium')}>{t(`notifications.messages.${n.messageKey}` as never, n.params)}</Text>
                <Text variant="caption" tone="muted">
                  {formatDistanceToNowStrict(new Date(n.createdAt), { addSuffix: true, locale: locale === 'ar' ? arSA : enGB })}
                </Text>
              </View>
              {!n.readAt && <View className="mt-2 h-2.5 w-2.5 rounded-full bg-primary" accessibilityLabel={t('notifications.unread')} />}
            </PressableCard>
          )
        })}
        {query.hasNextPage ? (
          <Button
            label={t('common.loadMore')}
            variant="ghost"
            size="sm"
            loading={query.isFetchingNextPage}
            onPress={() => void query.fetchNextPage()}
          />
        ) : null}
        </>
      )}
    </Screen>
  )
}
