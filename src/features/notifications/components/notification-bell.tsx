import { useRouter } from 'expo-router'
import { Bell } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { useBrandColors } from '@/theme/brand'
import { useUnreadCount } from '../hooks'

/** Header button to the notifications inbox, with the unread count (9+ above nine). */
export function NotificationBell() {
  const { t } = useTranslation()
  const router = useRouter()
  const colors = useBrandColors()
  const unread = useUnreadCount()
  const label = unread ? `${t('more.notifications')}, ${unread} ${t('notifications.unread')}` : t('more.notifications')

  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
    >
      {({ pressed }) => (
        <View
          className={cn(
            'h-12 w-12 items-center justify-center rounded-full border-hairline border-border bg-card',
            pressed && 'bg-primary-tint',
          )}
        >
          <Bell size={22} color={colors.primary} />
          {!!unread && (
            <View className="absolute -end-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-destructive px-1">
              <Text variant="caption" className="font-plex-semibold text-[11px] leading-[14px] text-white">
                {unread > 9 ? '9+' : unread}
              </Text>
            </View>
          )}
        </View>
      )}
    </Pressable>
  )
}
