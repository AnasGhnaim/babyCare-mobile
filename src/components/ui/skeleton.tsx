import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { cn } from '@/lib/cn'

/** NativeWind doesn't style Reanimated views: the class goes on a plain View, the animation wraps it. */
export function Skeleton({ className }: { className?: string }) {
  const opacity = useSharedValue(1)
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.45, { duration: 800 }), -1, true)
  }, [opacity])
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return (
    <Animated.View style={style}>
      <View className={cn('rounded-xl bg-border', className)} />
    </Animated.View>
  )
}

/** Placeholder for a list of cards while the first page loads. */
export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <View className="gap-3" accessibilityLabel="loading">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="flex-row items-center gap-3 rounded-2xl border-hairline border-border bg-card p-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <View className="flex-1 gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </View>
        </View>
      ))}
    </View>
  )
}
