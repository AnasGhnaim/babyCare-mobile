import { CircleAlert, CircleCheck } from 'lucide-react-native'
import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { create } from 'zustand'
import { Text } from './text'

type Tone = 'success' | 'error'
interface ToastState {
  message: string | null
  tone: Tone
  key: number
  show: (message: string, tone?: Tone) => void
  hide: () => void
}

const useToastStore = create<ToastState>()((set) => ({
  message: null,
  tone: 'success',
  key: 0,
  show: (message, tone = 'success') => set((s) => ({ message, tone, key: s.key + 1 })),
  hide: () => set({ message: null }),
}))

export const toast = {
  success: (message: string) => useToastStore.getState().show(message, 'success'),
  error: (message: string) => useToastStore.getState().show(message, 'error'),
}

const DURATION = 2800

/** Rendered once at the root. Sits above the tab bar, within thumb reach. */
export function Toaster() {
  const { message, tone, key, hide } = useToastStore()
  const insets = useSafeAreaInsets()

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(hide, DURATION)
    return () => clearTimeout(timer)
  }, [message, key, hide])

  if (!message) return null
  const Icon = tone === 'success' ? CircleCheck : CircleAlert
  return (
    <View pointerEvents="none" className="absolute inset-x-0 px-5" style={{ bottom: insets.bottom + 80 }}>
      {/* NativeWind doesn't style Reanimated views: layout lives on the inner View. */}
      <Animated.View key={key} entering={FadeInDown.duration(180)} exiting={FadeOutDown.duration(150)}>
        <View
          className="flex-row items-center gap-3 rounded-2xl px-4 py-3"
          style={{ backgroundColor: '#1F2A2E' }}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          <Icon size={20} color={tone === 'success' ? '#9FD6BC' : '#F2A897'} />
          <Text className="min-w-0 flex-1 text-[14px] text-primary-foreground">{message}</Text>
        </View>
      </Animated.View>
    </View>
  )
}

