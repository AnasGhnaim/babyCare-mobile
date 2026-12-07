import { Tabs } from 'expo-router'
import { Ellipsis, House, Images, Pill } from 'lucide-react-native'
import { View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { useTabBarOptions } from '@/components/tab-bar-options'
import { useUnreadCount } from '@/features/notifications/hooks'

export default function ParentTabs() {
  const { t } = useTranslation()
  const unread = useUnreadCount()
  return (
    <Tabs screenOptions={useTabBarOptions()}>
      <Tabs.Screen name="home" options={{ title: t('nav.home'), tabBarIcon: ({ color }) => <House color={color} size={24} /> }} />
      <Tabs.Screen name="photos" options={{ title: t('nav.photos'), tabBarIcon: ({ color }) => <Images color={color} size={24} /> }} />
      <Tabs.Screen
        name="medications"
        options={{ title: t('nav.medications'), tabBarIcon: ({ color }) => <Pill color={color} size={24} /> }}
      />
      <Tabs.Screen name="more" options={{
          title: t('nav.more'),
          tabBarBadge: unread || undefined,
          tabBarIcon: ({ color }) => (
            <View>
              <Ellipsis color={color} size={24} />
            </View>
          ),
        }} />
    </Tabs>
  )
}
