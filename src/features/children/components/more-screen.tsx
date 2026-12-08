import { useRouter, type Href } from 'expo-router'
import { Bell, ChevronRight, FileText, Settings, UserRound, type LucideIcon } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { PressableCard } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { useUnreadCount } from '@/features/notifications/hooks'
import { formatAge } from '@/lib/format'
import { flipStyle } from '@/lib/rtl'
import { useBrandColors } from '@/theme/brand'
import { useSelectedChild } from '../parent-hooks'
import { ChildSwitcher } from './child-switcher'

export function MoreScreen() {
  const { t } = useTranslation()
  const { list, child, select } = useSelectedChild()
  const unread = useUnreadCount()

  return (
    <Screen>
      <Text variant="display" className="pt-2">
        {t('more.title')}
      </Text>
      <ChildSwitcher list={list} selectedId={child?.id} onSelect={select} />
      {child && (
        <View className="flex-row items-center gap-3 rounded-2xl bg-primary-tint p-4">
          <Avatar name={child.name} uri={child.photoUrl} size="lg" />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text variant="heading">{child.name}</Text>
            <Text variant="caption" tone="muted">
              {formatAge(child.birthDate, t)} · {child.roomName}
            </Text>
            <Text variant="caption" tone="muted">
              {child.nurseryName}
            </Text>
          </View>
        </View>
      )}
      <Row icon={UserRound} label={t('more.profile')} href="/child-profile" />
      <Row icon={FileText} label={t('more.reports')} href="/reports" />
      <Row icon={Bell} label={t('more.notifications')} href="/notifications" badge={unread} />
      <Row icon={Settings} label={t('settings.title')} href="/account" />
    </Screen>
  )
}

function Row({ icon: Icon, label, href, badge }: { icon: LucideIcon; label: string; href: Href; badge?: number }) {
  const colors = useBrandColors()
  const router = useRouter()
  return (
    <PressableCard onPress={() => router.push(href)} className="flex-row items-center gap-3" accessibilityLabel={label}>
      <View className="h-10 w-10 items-center justify-center rounded-full bg-primary-tint">
        <Icon size={20} color={colors.primary} />
      </View>
      <Text variant="label" className="flex-1 text-[15px]">
        {label}
      </Text>
      {!!badge && (
        <View className="h-6 min-w-6 items-center justify-center rounded-full bg-destructive px-2">
          <Text variant="caption" tone="inverse" className="font-plex-semibold">
            {badge}
          </Text>
        </View>
      )}
      <View style={flipStyle()}>
        <ChevronRight size={20} color={colors.muted} />
      </View>
    </PressableCard>
  )
}
