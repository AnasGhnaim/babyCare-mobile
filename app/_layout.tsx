import '@/global.css'

import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  useFonts,
} from '@expo-google-fonts/ibm-plex-sans-arabic'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ErrorState } from '@/components/ui/states'
import { Toaster } from '@/components/ui/toast'
import { useActivityQueue } from '@/features/activities/hooks'
import { useAuthGate, useMe } from '@/features/auth/hooks'
import { PushRuntime } from '@/features/notifications/push-runtime'
import { initialLocale } from '@/lib/i18n' // also initializes i18next
import { queryClient } from '@/lib/query-client'
import { needsDirectionRestart, restartApp } from '@/lib/rtl'
import { colors } from '@/theme/tokens'

void SplashScreen.preventAutoHideAsync()

/** RTL for Arabic, LTR for English. If the current direction is wrong, restart once. */
const restartForDirection = needsDirectionRestart(initialLocale)

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
  })
  // Restart only after the app has mounted: reloading while the runtime starts crashes it.
  useEffect(() => {
    if (restartForDirection) void restartApp()
  }, [])
  if (!fontsLoaded || restartForDirection) return null

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <BottomSheetModalProvider>
            <StatusBar style="dark" />
            <RootNavigator />
            <Toaster />
          </BottomSheetModalProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

/** Keeps the teacher offline queue flushing after the teacher screens unmount. */
function ActivityQueueRuntime() {
  useActivityQueue()
  return null
}

function RootNavigator() {
  const { gate, me: account } = useAuthGate()
  const me = useMe()

  useEffect(() => {
    if (gate !== 'loading') void SplashScreen.hideAsync()
  }, [gate])

  return (
    <>
      <PushRuntime />
      {account?.roles.includes('TEACHER') && gate !== 'suspended' ? <ActivityQueueRuntime /> : null}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={gate !== 'teacher' && gate !== 'parent'}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={gate === 'teacher'}>
          <Stack.Screen name="(teacher)" />
        </Stack.Protected>
        <Stack.Protected guard={gate === 'parent'}>
          <Stack.Screen name="(parent)" />
        </Stack.Protected>
      </Stack>
      {gate === 'error' && (
        <View className="absolute inset-0 justify-center bg-background">
          <ErrorState error={me.error} onRetry={() => void me.refetch()} />
        </View>
      )}
    </>
  )
}
