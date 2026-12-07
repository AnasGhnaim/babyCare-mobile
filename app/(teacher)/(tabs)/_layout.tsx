import { Tabs } from 'expo-router'
import { ClipboardCheck, House, Settings } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { useTabBarOptions } from '@/components/tab-bar-options'

export default function TeacherTabs() {
  const { t } = useTranslation()
  return (
    <Tabs screenOptions={useTabBarOptions()}>
      <Tabs.Screen name="today" options={{ title: t('nav.today'), tabBarIcon: ({ color }) => <House color={color} size={24} /> }} />
      <Tabs.Screen
        name="attendance"
        options={{ title: t('nav.attendance'), tabBarIcon: ({ color }) => <ClipboardCheck color={color} size={24} /> }}
      />
      <Tabs.Screen name="settings" options={{ title: t('nav.settings'), tabBarIcon: ({ color }) => <Settings color={color} size={24} /> }} />
    </Tabs>
  )
}
