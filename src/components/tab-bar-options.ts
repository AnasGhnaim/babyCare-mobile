import type { Tabs } from 'expo-router'
import type { ComponentProps } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useBrandColors } from '@/theme/brand'

type TabOptions = Exclude<ComponentProps<typeof Tabs>['screenOptions'], ((...args: never[]) => unknown) | undefined>

/** Shared look for the teacher and parent tab bars. Tall enough for Arabic labels, above the home indicator. */
export function useTabBarOptions(): TabOptions {
  const colors = useBrandColors()
  const insets = useSafeAreaInsets()
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: {
      backgroundColor: colors.card,
      borderTopColor: colors.border,
      borderTopWidth: 0.5,
      height: 68 + insets.bottom,
      paddingTop: 6,
      paddingBottom: insets.bottom + 6,
    },
    tabBarLabelStyle: { fontFamily: 'IBMPlexSansArabic_500Medium', fontSize: 12, lineHeight: 20 },
    sceneStyle: { backgroundColor: colors.background },
  }
}
